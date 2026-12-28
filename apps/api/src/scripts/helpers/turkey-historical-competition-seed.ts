import assert from 'node:assert/strict';
import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient,
  type Prisma
} from '@prisma/client';
import {
  runCompetitionPatchSeed,
  runSeed,
  type SeedClub,
  type SeedCompetitionPatch
} from './competition-seed.js';
import type { CompetitionDataMetadata } from '../data/competition-metadata.js';

type TurkeyHistoricalSeed = {
  code: string;
  englishName: string;
  shortName: string;
  alias: string;
  url: string;
  description: string;
  sortOrder: number;
  metadata: CompetitionDataMetadata;
  clubs: SeedClub[];
  patches: SeedCompetitionPatch[];
  counts: Record<string, [number, number, number]>;
  expected: { editions: number; standings: number };
};

const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];

function validateCounts(
  seed: TurkeyHistoricalSeed,
  rows: Array<{ placement: string; clubName?: string }>
) {
  assert.equal(seed.patches.length, seed.expected.editions);
  assert.equal(new Set(seed.patches.map((row) => row.name)).size, seed.expected.editions);
  assert.equal(rows.length, seed.expected.standings);
  assert.deepEqual(
    Object.fromEntries(
      seed.clubs.map((club) => [
        club.name,
        placements.map(
          (placement) =>
            rows.filter((row) => row.placement === placement && row.clubName === club.name).length
        )
      ])
    ),
    seed.counts
  );
  for (const row of seed.patches) {
    assert.equal(row.competitionCode, seed.code);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.equal(row.includeInStats, true);
  }
}

async function preflight(db: Prisma.TransactionClient, seed: TurkeyHistoricalSeed) {
  const country = await db.country.findFirstOrThrow({ where: { uid: '799', name: '土耳其' } });
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'UEFA' } });
  assert.equal(country.federationId, federation.id);
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_1_LEAGUE' },
    include: { coefficients: true }
  });
  assert.deepEqual(
    [
      rule.targetType,
      rule.category,
      rule.level,
      rule.format,
      rule.scopeType,
      rule.placementScope,
      rule.conversionType,
      rule.isSystem,
      rule.enabled
    ],
    ['CLUB', '国内', '一级', '联赛', 'COUNTRY', 'LEAGUE_TOP_THREE', 'NONE', true, true]
  );
  assert.deepEqual(
    [rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore, rule.qualityCoefficient],
    [8, 3.2, 2, 0.5]
  );
  assert.ok(
    !rule.coefficients.some(
      (row) => row.countryId === country.id || row.confederationId === federation.id
    ),
    '土耳其或欧足联专属系数发生变化，须先重新核对'
  );
  for (const club of seed.clubs) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] }
    });
    assert.equal(matches.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryId, country.id);
    assert.equal(matches[0].federationId, federation.id);
  }
  const matches = await db.competition.findMany({
    where: {
      OR: [
        { code: seed.code },
        { name: seed.metadata.name },
        { englishName: seed.englishName },
        { externalUrl: seed.url }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(matches.length <= 1, `${seed.metadata.name}存在重复赛事`);
  const existing = matches[0];
  if (existing) {
    assert.equal(existing.code, seed.code, '已有不同编码的同一赛事，须先核对');
    for (const edition of existing.editions) {
      const source = seed.patches.find((row) => row.name === edition.name);
      assert.ok(source, `存在非本批届次${edition.name}`);
      for (const row of edition.standings) {
        assert.equal(row.countryId, null);
        assert.equal(row.standingOrder, 0);
        assert.ok(
          source.standings.some(
            (standing) =>
              standing.placement === row.placement && standing.clubName === row.club?.name
          ),
          `${edition.name}名次归属冲突，不能覆盖既有荣誉`
        );
      }
    }
    await runCompetitionPatchSeed({
      prisma: db as PrismaClient,
      patches: seed.patches,
      expected: seed.expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  return { country, federation, existing };
}

async function unrelatedData(db: Prisma.TransactionClient, code: string) {
  return Promise.all([
    db.competition.findMany({ where: { code: { not: code } }, orderBy: { id: 'asc' } }),
    db.competitionEdition.findMany({
      where: { competition: { code: { not: code } } },
      orderBy: { id: 'asc' }
    }),
    db.competitionStanding.findMany({
      where: { edition: { competition: { code: { not: code } } } },
      orderBy: { id: 'asc' }
    }),
    db.club.findMany({ orderBy: { id: 'asc' } }),
    db.country.findMany({ orderBy: { id: 'asc' } }),
    db.confederation.findMany({ orderBy: { id: 'asc' } }),
    db.honorRule.findMany({ orderBy: { id: 'asc' } }),
    db.honorRuleCoefficient.findMany({ orderBy: { id: 'asc' } }),
    db.playerTeamHonor.findMany({ orderBy: { id: 'asc' } })
  ]);
}

export async function runTurkeyHistoricalCompetitionSeed(seed: TurkeyHistoricalSeed) {
  const prisma = new PrismaClient();
  const profile = {
    name: seed.metadata.name,
    englishName: seed.englishName,
    shortName: seed.shortName,
    alias: seed.alias,
    externalUrl: seed.url,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '联赛',
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    description: seed.description,
    dataComplete: false,
    dataUpdatedAt: new Date(`${seed.metadata.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: seed.metadata.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: seed.sortOrder
  };

  async function verify(db: Prisma.TransactionClient) {
    const { country, federation } = await preflight(db, seed);
    const competition = await db.competition.findUniqueOrThrow({
      where: { code: seed.code },
      include: {
        scopeCountries: true,
        scopeConfederations: true,
        editions: { include: { standings: { include: { club: true } } } }
      }
    });
    for (const key of Object.keys(profile) as Array<keyof typeof profile>)
      assert.deepEqual(competition[key], profile[key], key);
    assert.equal(competition.countryId, country.id);
    assert.equal(competition.confederationId, federation.id);
    assert.deepEqual(
      competition.scopeCountries.map((row) => row.countryId),
      [country.id]
    );
    assert.equal(competition.scopeConfederations.length, 0);
    assert.equal(competition.editions.length, seed.expected.editions);
    validateCounts(
      seed,
      competition.editions.flatMap((edition) =>
        edition.standings.map((row) => ({ placement: row.placement, clubName: row.club?.name }))
      )
    );
    for (const source of seed.patches) {
      const edition = competition.editions.find((row) => row.name === source.name);
      assert.ok(edition, `缺少${source.name}`);
      for (const key of [
        'season',
        'year',
        'quantity',
        'host',
        'externalUrl',
        'remark',
        'standingMode',
        'includeInStats',
        'championGroupKey',
        'championShare'
      ] as const)
        assert.equal(edition[key], source[key], `${source.name}:${key}`);
      assert.deepEqual(
        edition.standings.map((row) => [row.placement, row.club?.name, row.remark]).sort(),
        source.standings.map((row) => [row.placement, row.clubName, row.remark]).sort()
      );
    }
    console.log(
      `回读通过：${seed.metadata.name}${seed.expected.editions}届、${seed.expected.standings}条，逐年名次、外链、模式及库内球队累计一致。`
    );
  }

  await runSeed(prisma, async () => {
    validateCounts(
      seed,
      seed.patches.flatMap((row) => row.standings)
    );
    if (process.argv.includes('--verify-only')) return verify(prisma);
    await prisma.$transaction(
      async (tx) => {
        const { country, federation, existing } = await preflight(tx, seed);
        if (process.argv.includes('--validate-only')) {
          console.log(
            `预检通过：${seed.metadata.name}${seed.expected.editions}届、${seed.expected.standings}条；既有赛事${existing ? 1 : 0}项。`
          );
          return;
        }
        const before = await unrelatedData(tx, seed.code);
        const competition = await tx.competition.upsert({
          where: { code: seed.code },
          create: {
            code: seed.code,
            ...profile,
            countryId: country.id,
            confederationId: federation.id
          },
          update: { ...profile, countryId: country.id, confederationId: federation.id }
        });
        await tx.competitionScopeCountry.upsert({
          where: {
            competitionId_countryId: { competitionId: competition.id, countryId: country.id }
          },
          create: { competitionId: competition.id, countryId: country.id },
          update: {}
        });
        await runCompetitionPatchSeed({
          prisma: tx as PrismaClient,
          patches: seed.patches,
          expected: seed.expected,
          validateOnly: false,
          completedMessage: `${seed.metadata.name}录入完成。`
        });
        await verify(tx);
        assert.deepEqual(
          await unrelatedData(tx, seed.code),
          before,
          '其他赛事、国家、俱乐部、计分规则和球员奖杯不得改动'
        );
        if (existing) {
          const editionIds = existing.editions.map((row) => row.id);
          const standingIds = existing.editions.flatMap((row) => row.standings.map((s) => s.id));
          assert.equal(
            await tx.competitionEdition.count({ where: { id: { in: editionIds } } }),
            editionIds.length
          );
          assert.equal(
            await tx.competitionStanding.count({ where: { id: { in: standingIds } } }),
            standingIds.length
          );
        }
        console.log('边界核验通过：仅写入本赛事；既有荣誉ID、其他数据和球员奖杯保留。');
      },
      { timeout: 60000 }
    );
  });
}
