import assert from 'node:assert/strict';
import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  type Prisma,
  type PrismaClient
} from '@prisma/client';
import { PrismaService } from '../../../../../database/prisma.service.js';
import { ClubsService } from '../../../../../clubs/clubs.service.js';
import { CatalogStatsService } from '../../../../../common/catalog-stats.service.js';
import { runCompetitionPatchSeed, runSeed } from '../../../../helpers/competition-seed.js';
import {
  CAMPEONATO_CARIOCA_CODE as code,
  CAMPEONATO_CARIOCA_CLUBS as clubs,
  CAMPEONATO_CARIOCA_EXPECTED_COUNTS as counts,
  CAMPEONATO_CARIOCA_METADATA as metadata,
  CAMPEONATO_CARIOCA_PATCHES as patches
} from '../../../../data/competition-results/club/domestic/campeonato-carioca.js';

const prisma = new PrismaService();
const expected = { editions: 108, standings: 208 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const profile = {
  name: '里约热内卢州锦标赛',
  englishName: 'Campeonato Carioca',
  shortName: '里约州锦标赛',
  alias: '里约热内卢州联赛、里约州联赛、卡里奥卡锦标赛、Cariocão',
  externalUrl: 'https://en.wikipedia.org/wiki/Campeonato_Carioca',
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '二级',
  format: '联赛',
  lifecycleStatus: LifecycleStatus.CURRENT,
  description:
    '1906年创办的巴西里约热内卢州男子成年顶级联赛，现由FERJ主办；每自然年一季。沿用现有州级联赛的国内二级联赛计分映射，并非巴西全国第二级联赛。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 16519
};

function checkCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [98, 71, 39]
  );
  assert.deepEqual(
    Object.fromEntries(
      clubs.map((club) => [
        club.name,
        placements.map(
          (p) => rows.filter((row) => row.clubName === club.name && row.placement === p).length
        )
      ])
    ),
    counts
  );
}

async function preflight(db: Prisma.TransactionClient) {
  const country = await db.country.findFirstOrThrow({ where: { uid: '1651', name: '巴西' } });
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'CONMEBOL' } });
  assert.equal(country.federationId, federation.id);
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_2_LEAGUE' },
    include: { coefficients: true }
  });
  assert.deepEqual(
    [
      rule.enabled,
      rule.targetType,
      rule.category,
      rule.level,
      rule.format,
      rule.scopeType,
      rule.placementScope,
      rule.conversionType
    ],
    [true, 'CLUB', '国内', '二级', '联赛', 'COUNTRY', 'LEAGUE_TOP_THREE', 'NONE']
  );
  assert.deepEqual(
    [rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore, rule.coefficient],
    [2, 0.8, 0.5, 1]
  );
  assert.deepEqual(
    rule.coefficients.filter((row) => row.countryId === country.id).map((row) => row.coefficient),
    [0.75]
  );
  for (const club of clubs) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] }
    });
    assert.equal(matches.length, 1, `${club.name}须唯一匹配`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryId, country.id);
    assert.equal(matches[0].federationId, federation.id);
  }
  const matches = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { englishName: 'Campeonato Carioca' },
        { name: profile.name },
        { name: profile.shortName },
        { externalUrl: profile.externalUrl }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(matches.length <= 1, '已有重复赛事，停止录入');
  const existing = matches[0];
  if (existing) {
    assert.equal(existing.code, code);
    assert.equal(existing.countryId, country.id);
    assert.equal(existing.confederationId, federation.id);
    for (const key of Object.keys(profile) as Array<keyof typeof profile>)
      assert.deepEqual(existing[key], profile[key], `不覆盖人工赛事资料：${key}`);
    for (const edition of existing.editions) {
      const source = patches.find((row) => row.name === edition.name);
      assert.ok(source, `本批以外届次${edition.name}须先核对`);
      for (const row of edition.standings)
        assert.ok(
          source.standings.some(
            (s) =>
              s.placement === row.placement &&
              s.clubName === row.club?.name &&
              (s.standingOrder ?? 0) === row.standingOrder
          ),
          `${edition.name}名次冲突`
        );
    }
  }
  return { country, federation, existing };
}

async function snapshot(db: Prisma.TransactionClient) {
  return {
    competitions: await db.competition.findMany({
      where: { code: { not: code } },
      orderBy: { id: 'asc' }
    }),
    editions: await db.competitionEdition.findMany({
      where: { competition: { code: { not: code } } },
      orderBy: { id: 'asc' }
    }),
    standings: await db.competitionStanding.findMany({
      where: { edition: { competition: { code: { not: code } } } },
      orderBy: { id: 'asc' }
    }),
    clubs: await db.club.findMany({ orderBy: { id: 'asc' } }),
    countries: await db.country.findMany({ orderBy: { id: 'asc' } }),
    rules: await db.honorRule.findMany({
      include: { coefficients: { orderBy: { id: 'asc' } } },
      orderBy: { id: 'asc' }
    }),
    players: await db.player.findMany({
      orderBy: { id: 'asc' },
      include: {
        careers: { orderBy: { id: 'asc' } },
        teamHonors: { orderBy: { id: 'asc' } },
        awardRecipients: { orderBy: { id: 'asc' } },
        honors: { orderBy: { id: 'asc' } },
        paEvaluation: true,
        paAdjustmentEntries: { orderBy: { id: 'asc' } }
      }
    })
  };
}

async function verify(db: Prisma.TransactionClient) {
  await preflight(db);
  const saved = await db.competition.findUniqueOrThrow({
    where: { code },
    include: {
      scopeCountries: true,
      scopeConfederations: true,
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.deepEqual(
    saved.scopeCountries.map((row) => row.countryId),
    [saved.countryId]
  );
  assert.equal(saved.scopeConfederations.length, 0);
  assert.equal(saved.editions.length, expected.editions);
  checkCounts(
    saved.editions.flatMap((e) =>
      e.standings.map((s) => ({ placement: s.placement, clubName: s.club?.name }))
    )
  );
  for (const source of patches) {
    const edition = saved.editions.find((row) => row.name === source.name);
    assert.ok(edition);
    for (const key of [
      'year',
      'season',
      'host',
      'quantity',
      'championGroupKey',
      'championShare',
      'standingMode',
      'remark',
      'externalUrl'
    ] as const)
      assert.deepEqual(edition[key], source[key], `${source.name}:${key}`);
    assert.deepEqual(
      edition.standings.map((s) => [s.placement, s.standingOrder, s.club?.name, s.remark]).sort(),
      source.standings.map((s) => [s.placement, s.standingOrder ?? 0, s.clubName, s.remark]).sort()
    );
    assert.ok(edition.standings.every((s) => s.countryId === null));
  }
  return saved;
}

async function main() {
  const validateOnly = process.argv.includes('--validate-only');
  const verifyOnly = process.argv.includes('--verify-only');
  assert.ok(!(validateOnly && verifyOnly));
  checkCounts(patches.flatMap((p) => p.standings));
  if (verifyOnly) await verify(prisma);
  else
    await prisma.$transaction(
      async (tx) => {
        const { country, federation, existing } = await preflight(tx);
        if (validateOnly) {
          if (existing)
            await runCompetitionPatchSeed({
              prisma: tx as PrismaClient,
              patches,
              expected,
              validateOnly: true,
              completedMessage: ''
            });
          console.log('预检通过：108届208条，仅现有四队，不创建俱乐部、不关联球员。');
          return;
        }
        const before = await snapshot(tx);
        const competition = await tx.competition.upsert({
          where: { code },
          create: { code, ...profile, countryId: country.id, confederationId: federation.id },
          update: {}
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
          patches,
          expected,
          completedMessage: '里约州锦标赛已录入。'
        });
        await verify(tx);
        assert.deepEqual(
          await snapshot(tx),
          before,
          '只写本赛事，保护其他赛事、球队、球员、PA及规则'
        );
        if (existing) {
          assert.equal(
            await tx.competitionEdition.count({
              where: { id: { in: existing.editions.map((e) => e.id) } }
            }),
            existing.editions.length
          );
          const standingIds = existing.editions.flatMap((e) => e.standings.map((s) => s.id));
          assert.equal(
            await tx.competitionStanding.count({ where: { id: { in: standingIds } } }),
            standingIds.length
          );
        }
        console.log('事务校验通过：其他数据保持原样，未给任何球员自动添加州联赛奖杯。');
      },
      { timeout: 60000, isolationLevel: 'Serializable' }
    );
  if (validateOnly) return;
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  const competition = await prisma.competition.findUniqueOrThrow({ where: { code } });
  for (const club of clubs) {
    const row = (
      await service.findHonorSummary({ keyword: club.uid, competitionId: competition.id })
    ).items.find((item) => item.uid === club.uid);
    assert.ok(row);
    const cell = row.competitionStats[competition.id];
    assert.ok(cell);
    assert.deepEqual(
      [cell.championCount, cell.runnerUpCount, cell.thirdPlaceCount],
      counts[club.name]
    );
    for (const placement of placements)
      for (const detail of cell.details[placement as keyof typeof cell.details]) {
        const expectedScore =
          placement === 'CHAMPION'
            ? detail.year === 1907
              ? 0.75
              : 1.5
            : placement === 'RUNNER_UP'
              ? 0.6
              : 0.38;
        assert.equal(detail.score, expectedScore);
      }
  }
  console.log(
    '服务回读通过：108届，98冠71亚39季；通常1.50/0.60/0.38分，1907共享冠军各0.75分；2007年以后及部分名次未补。'
  );
}

void runSeed(prisma, main);
