import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../../../../../clubs/clubs.service.js';
import { CatalogStatsService } from '../../../../../common/catalog-stats.service.js';
import { CompetitionsService } from '../../../../../competitions/competitions.service.js';
import type { PrismaService } from '../../../../../database/prisma.service.js';
import { runCompetitionPatchSeed, runSeed } from '../../../../helpers/competition-seed.js';
import { SANTIAGO_MORNING_CLUB_SEED as morning } from '../../../../data/chile-morning-club-seed.js';
import {
  CHILE_CHAMPIONS_CUP_CODE as code,
  CHILE_CHAMPIONS_CUP_URL as url,
  CHILE_CHAMPIONS_CUP_METADATA as metadata,
  CHILE_CHAMPIONS_CUP_CLUBS as clubs,
  CHILE_CHAMPIONS_CUP_EXPECTED as expected,
  CHILE_CHAMPIONS_CUP_EXPECTED_COUNTS as counts,
  CHILE_CHAMPIONS_CUP_EXPECTED_SCORES as scores,
  CHILE_CHAMPIONS_CUP_PATCHES as patches
} from '../../../../data/competition-results/club/domestic/chile-champions-cup.js';
import {
  CHILE_PRIMERA_DIVISION_METADATA as primeraMetadata,
  CHILE_PRIMERA_DIVISION_PATCHES as primeraPatches
} from '../../../../data/competition-results/club/domestic/chile-primera-division.js';
import {
  CHILE_SECOND_DIVISION_METADATA as secondMetadata,
  CHILE_SECOND_DIVISION_PATCHES as secondPatches
} from '../../../../data/competition-results/club/domestic/chile-second-division.js';
import {
  CHILE_CUP_METADATA as cupMetadata,
  CHILE_CUP_PATCHES as cupPatches
} from '../../../../data/competition-results/club/domestic/chile-cup.js';

const prisma = new PrismaClient();
const ordered = { orderBy: { id: 'asc' as const } };
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const round = (value: number) => Math.round(value * 100) / 100;
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'] as const;
const existingSources = [
  { metadata: primeraMetadata, patches: primeraPatches, counts: [1, 2, 0], score: 7.2 },
  { metadata: secondMetadata, patches: secondPatches, counts: [3, 3, 4], score: 5.2 },
  { metadata: cupMetadata, patches: cupPatches, counts: [0, 1, 0], score: 0.75 }
];
const morningPatches = existingSources.flatMap((source) =>
  source.patches.flatMap((edition) => {
    const standings = edition.standings.filter((row) => row.clubName === morning.name);
    return standings.length ? [{ ...edition, standings }] : [];
  })
);
const profile = {
  name: '智利冠军杯',
  englishName: 'Campeonato de Campeones de Chile',
  shortName: '智利冠军杯',
  alias: 'Campeonato de Campeones、Chilean Championship of Champions',
  externalUrl: url,
  targetType: 'CLUB' as const,
  scopeType: 'COUNTRY' as const,
  category: '国内',
  level: '二级',
  format: '杯赛',
  lifecycleStatus: 'DISCONTINUED' as const,
  description:
    'ACF主办的正式历史杯赛，1943至1945共三届，仅历届甲级联赛冠军球队参赛；1943五队、1944及1945六队单循环，1943同分后附加决赛决定冠军。与旧开幕锦标赛、智利杯、超级杯及共和国杯独立。',
  dataComplete: true,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 16525
};

function validateData() {
  assert.equal(patches.length, expected.editions);
  assert.equal(patches.flatMap((row) => row.standings).length, expected.standings);
  assert.deepEqual(
    patches.map((row) => [row.name, row.quantity]),
    [
      ['1943', 5],
      ['1944', 6],
      ['1945', 6]
    ]
  );
  for (const club of clubs) {
    assert.deepEqual(
      placements
        .slice(0, 2)
        .map(
          (placement) =>
            patches
              .flatMap((row) => row.standings)
              .filter((row) => row.clubName === club.name && row.placement === placement).length
        ),
      counts[club.name]
    );
  }
  assert.equal(morningPatches.length, 14);
  assert.equal(morningPatches.flatMap((row) => row.standings).length, 14);
  for (const source of existingSources) {
    assert.deepEqual(
      placements.map(
        (placement) =>
          source.patches
            .flatMap((row) => row.standings)
            .filter((row) => row.clubName === morning.name && row.placement === placement).length
      ),
      source.counts
    );
  }
  assert.equal(round(existingSources.reduce((sum, source) => sum + source.score, 2)), 15.15);
}

async function preflight(db: Prisma.TransactionClient) {
  const countries = await db.country.findMany({
    where: { OR: [{ uid: '1652' }, { name: '智利' }] },
    include: { federationRef: true }
  });
  assert.equal(countries.length, 1);
  const country = countries[0];
  assert.equal(country.uid, '1652');
  assert.equal(country.name, '智利');
  assert.equal(country.federationRef?.code, 'CONMEBOL');
  const ruleSpecs = [
    ['CLUB_DOMESTIC_LEVEL_2_CUP', 2, 1, null],
    ['CLUB_DOMESTIC_LEVEL_1_LEAGUE', 8, 3.2, 2],
    ['CLUB_DOMESTIC_LEVEL_2_LEAGUE', 2, 0.8, 0.5],
    ['CLUB_DOMESTIC_LEVEL_1_CUP', 3, 1.5, null]
  ] as const;
  for (const [ruleCode, champion, runner, third] of ruleSpecs) {
    const rule = await db.honorRule.findUniqueOrThrow({
      where: { code: ruleCode },
      include: { coefficients: true }
    });
    assert.equal(rule.enabled, true);
    assert.equal(rule.targetType, 'CLUB');
    assert.equal(rule.conversionType, 'NONE');
    assert.deepEqual(
      [rule.championScore, rule.runnerUpScore, rule.coefficient, rule.qualityCoefficient],
      [champion, runner, 1, 0.5]
    );
    if (third !== null) assert.equal(rule.thirdPlaceScore, third);
    assert.ok(
      !rule.coefficients.some(
        (row) => row.countryId === country.id || row.confederationId === country.federationId
      ),
      '出现专属系数，须核对'
    );
  }
  const mapped = [];
  for (const seed of clubs) {
    const candidates = await db.club.findMany({
      where: {
        OR: [
          { uid: seed.uid },
          { name: seed.name },
          ...(seed.name === morning.name
            ? [
                { importKey: morning.importKey },
                { englishName: { contains: 'Santiago Morning', mode: 'insensitive' as const } },
                { externalUrl: morning.externalUrl! }
              ]
            : [])
        ]
      }
    });
    assert.ok(candidates.length <= 1, `${seed.name}重复或UID冲突`);
    if (!candidates.length) {
      assert.equal(seed.name, morning.name);
      continue;
    }
    const club = candidates[0];
    assert.equal(club.uid, seed.uid);
    assert.equal(club.name, seed.name);
    assert.equal(club.countryId, country.id);
    assert.equal(club.federationId, country.federationId);
    mapped.push(club);
  }
  const matches = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { englishName: profile.englishName },
        { externalUrl: url }
      ]
    }
  });
  assert.ok(matches.length <= 1, '冠军杯同义赛事冲突');
  const existing = matches[0] ?? null;
  if (existing) {
    assert.equal(existing.code, code);
    assert.equal(existing.countryId, country.id);
  }
  const targetClub = mapped.find((row) => row.name === morning.name);
  if (!existing && targetClub)
    assert.equal(await db.competitionStanding.count({ where: { clubId: targetClub.id } }), 0);
  const old = [];
  for (const source of existingSources) {
    const competition = await db.competition.findUniqueOrThrow({
      where: { code: source.metadata.competitionCode },
      include: {
        editions: {
          ...ordered,
          include: { standings: { ...ordered, include: { club: { select: { name: true } } } } }
        }
      }
    });
    assert.equal(competition.countryId, country.id);
    assert.equal(competition.editions.length, source.patches.length);
    for (const patch of source.patches) {
      const edition = competition.editions.find((row) => row.name === patch.name);
      assert.ok(edition, `${competition.code}:${patch.name}缺失`);
      for (const key of [
        'name',
        'season',
        'year',
        'quantity',
        'host',
        'externalUrl',
        'standingMode',
        'includeInStats',
        'championShare',
        'championGroupKey'
      ] as const)
        assert.deepEqual(
          edition[key],
          patch[key] ?? (key === 'includeInStats' ? true : null),
          `${competition.code}:${patch.name}:${key}`
        );
      const expectedRows = patch.standings.filter(
        (row) => existing || row.clubName !== morning.name
      );
      assert.deepEqual(
        edition.standings
          .map((row) => [row.placement, row.standingOrder, row.club?.name, row.remark])
          .sort(),
        expectedRows
          .map((row) => [row.placement, row.standingOrder ?? 0, row.clubName, row.remark ?? null])
          .sort(),
        `${competition.code}:${patch.name}既有名次冲突`
      );
      if (existing || !patch.standings.some((row) => row.clubName === morning.name))
        assert.equal(
          edition.remark
            ?.replaceAll('马加拉内斯', '麦哲伦')
            .replaceAll('圣地亚哥漫游者', '圣地亚哥流浪者')
            .replaceAll('帕莱斯蒂诺', '巴勒斯坦人'),
          patch.remark
        );
    }
    old.push(competition);
  }
  return { country, mapped, existing, old };
}

async function protectedData(
  db: Prisma.TransactionClient,
  affectedIds: string[],
  morningId?: string
) {
  const clubRows = (await db.club.findMany(ordered))
    .filter((row) => row.id !== morningId)
    .map((row) =>
      Object.fromEntries(
        Object.entries(row).filter(
          ([key]) =>
            !affectedIds.includes(row.id) ||
            !['baseHonorScore', 'honorScore', 'championCount', 'trophyCount', 'updatedAt'].includes(
              key
            )
        )
      )
    );
  const competitions = await db.competition.findMany({
    ...ordered,
    where: { code: { not: code } },
    include: {
      editions: { ...ordered, include: { standings: ordered } },
      scopeCountries: { orderBy: { countryId: 'asc' } },
      scopeConfederations: { orderBy: { confederationId: 'asc' } }
    }
  });
  const competitionRows = competitions.map((competition) => {
    const { editions, ...rest } = competition;
    const isOld = existingSources.some(
      (source) => source.metadata.competitionCode === competition.code
    );
    const fields = Object.fromEntries(
      Object.entries(rest).filter(
        ([key]) => !isOld || !['dataRemark', 'dataUpdatedAt', 'updatedAt'].includes(key)
      )
    );
    return {
      ...fields,
      editions: editions.map((edition) => {
        const { standings, ...rest } = edition;
        const targeted = morningPatches.some(
          (patch) => patch.competitionCode === competition.code && patch.name === edition.name
        );
        return {
          ...Object.fromEntries(
            Object.entries(rest).filter(
              ([key]) => !targeted || !['remark', 'updatedAt'].includes(key)
            )
          ),
          standings: standings.filter((row) => !morningId || row.clubId !== morningId)
        };
      })
    };
  });
  const rest = await Promise.all([
    db.country.findMany(ordered),
    db.confederation.findMany(ordered),
    db.player.findMany(ordered),
    db.playerCareer.findMany(ordered),
    db.playerTeamHonor.findMany(ordered),
    db.playerHonor.findMany(ordered),
    db.clubHonor.findMany(ordered),
    db.clubSeasonLink.findMany(ordered),
    db.awardRecipient.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } })
  ]);
  return digest({ clubRows, competitionRows, rest });
}

async function verify(db: Prisma.TransactionClient) {
  const plan = await preflight(db);
  assert.ok(plan.existing);
  for (const key of Object.keys(profile) as Array<keyof typeof profile>)
    assert.deepEqual(plan.existing[key], profile[key], key);
  const target = plan.mapped.find((row) => row.name === morning.name)!;
  assert.ok(target);
  for (const key of [
    'uid',
    'name',
    'importKey',
    'englishName',
    'externalUrl',
    'remark',
    'exists',
    'visibleInCatalog'
  ] as const)
    assert.deepEqual(target[key], morning[key], `Morning:${key}`);
  const competition = await db.competition.findUniqueOrThrow({
    where: { code },
    include: {
      scopeCountries: true,
      scopeConfederations: true,
      editions: { ...ordered, include: { standings: { ...ordered, include: { club: true } } } }
    }
  });
  assert.equal(competition.confederationId, plan.country.federationId);
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.countryId),
    [plan.country.id]
  );
  assert.equal(competition.scopeConfederations.length, 0);
  assert.equal(competition.editions.length, 3);
  for (const patch of patches) {
    const edition = competition.editions.find((row) => row.name === patch.name)!;
    assert.ok(edition);
    for (const key of [
      'name',
      'season',
      'year',
      'quantity',
      'host',
      'externalUrl',
      'standingMode',
      'includeInStats',
      'championShare',
      'championGroupKey',
      'remark'
    ] as const)
      assert.deepEqual(edition[key], patch[key]);
    assert.deepEqual(
      edition.standings
        .map((row) => [row.placement, row.standingOrder, row.club?.name, row.countryId, row.remark])
        .sort(),
      patch.standings
        .map((row) => [row.placement, row.standingOrder ?? 0, row.clubName, null, row.remark])
        .sort()
    );
  }
  for (const source of existingSources) {
    const competition = plan.old.find((row) => row.code === source.metadata.competitionCode)!;
    assert.equal(competition.dataRemark, source.metadata.notes!.join(' '));
    assert.deepEqual(
      competition.dataUpdatedAt,
      new Date(`${source.metadata.lastVerifiedAt}T00:00:00.000Z`)
    );
  }
  const catalog = new CatalogStatsService(db as PrismaService);
  const service = new ClubsService(db as PrismaService, catalog);
  const ids = plan.mapped.map((row) => row.id);
  const [summary, computed, stats, detail] = await Promise.all([
    service.findHonorSummary({ competitionId: competition.id, pageSize: '100' }),
    service['getClubHonorSummaryStats'](ids),
    catalog.getClubStandingStats(ids),
    service.findOne(target.id)
  ]);
  assert.equal(summary.total, 4);
  assert.equal(round(summary.items.reduce((sum, row) => sum + row.honorScore, 0)), 4.5);
  for (const row of summary.items) {
    assert.deepEqual([row.championCount, row.runnerUpCount], counts[row.name]);
    assert.equal(row.honorScore, scores[row.name]);
  }
  for (const club of plan.mapped) {
    assert.equal(club.baseHonorScore, computed.get(club.id)!.baseHonorScore);
    assert.equal(club.honorScore, computed.get(club.id)!.honorScore);
    assert.equal(club.championCount, stats.get(club.id)!.championCount);
    assert.equal(club.trophyCount, stats.get(club.id)!.trophyCount);
  }
  const rows = await db.competitionStanding.findMany({
    where: { clubId: target.id },
    include: { edition: { include: { competition: true } } }
  });
  assert.equal(rows.length, 16);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [6, 6, 4]
  );
  assert.equal(detail.honorScore, 15.15);
  assert.equal(detail.honorGroups.length, 4);
  for (const [competitionCode, count] of [
    [code, 2],
    [primeraMetadata.competitionCode, 3],
    [secondMetadata.competitionCode, 10],
    [cupMetadata.competitionCode, 1]
  ] as const) {
    const groups = detail.honorGroups.filter((group) => group.competition.code === competitionCode);
    assert.equal(groups.length, 1);
    assert.equal(Object.values(groups[0].placements).flat().length, count);
  }
  const addedIds = [
    ...competition.editions.flatMap((edition) => edition.standings.map((row) => row.id)),
    ...rows.filter((row) => row.edition.competition.code !== code).map((row) => row.id)
  ];
  assert.equal(addedIds.length, 20);
  assert.equal(await db.playerTeamHonor.count({ where: { standingId: { in: addedIds } } }), 0);
  return {
    competitionId: competition.id,
    clubId: target.id,
    temporaryUid: target.uid,
    morningStandings: rows.length,
    morningCounts: [6, 6, 4],
    morningHonorScore: detail.honorScore
  };
}

async function verifyList() {
  const result = await new CompetitionsService(prisma as PrismaService).findAll({
    keyword: code,
    targetType: 'CLUB'
  });
  assert.equal(result.total, 1);
  assert.equal(result.items[0].code, code);
}

async function main() {
  validateData();
  const args = process.argv.slice(2).filter((arg) => arg !== '--');
  assert.ok(
    args.length <= 1 &&
      args.every((arg) =>
        ['--apply', '--verify-only', '--validate-only', '--validate-data'].includes(arg)
      )
  );
  if (args.includes('--validate-data')) {
    console.log('离线校验通过：冠军杯3届6条4.5分，圣地亚哥早晨4项赛事16条15.15分。');
    return;
  }
  const plan = await preflight(prisma);
  if (args.includes('--verify-only') || plan.existing) {
    console.log(JSON.stringify({ verified: await verify(prisma), writes: 0 }));
    return verifyList();
  }
  console.log(
    '预检通过：将创建临时UID9000000011圣地亚哥早晨；冠军杯3届6条及既有赛事Morning14条，总增20条17.65分。'
  );
  if (!args.includes('--apply')) return;
  const snapshot = `/private/tmp/chile-champions-cup-before-${Date.now()}.json`;
  await writeFile(snapshot, JSON.stringify(plan, null, 2), { mode: 0o600 });
  const result = await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await preflight(tx)), digest(plan), '预检后数据变化');
      const before = await protectedData(
        tx,
        plan.mapped.map((row) => row.id)
      );
      assert.ok(!plan.mapped.some((row) => row.name === morning.name), 'Morning已存在，须先核对');
      const target = await tx.club.create({
        data: {
          importKey: morning.importKey,
          uid: morning.uid,
          name: morning.name,
          englishName: morning.englishName,
          externalUrl: morning.externalUrl,
          remark: morning.remark,
          exists: morning.exists,
          visibleInCatalog: morning.visibleInCatalog,
          countryId: plan.country.id,
          countryUid: plan.country.uid,
          country: plan.country.name,
          federationId: plan.country.federationId,
          federation: plan.country.federationRef!.name
        }
      });
      const competition = await tx.competition.create({
        data: {
          code,
          ...profile,
          countryId: plan.country.id,
          confederationId: plan.country.federationId
        }
      });
      await tx.competitionScopeCountry.create({
        data: { competitionId: competition.id, countryId: plan.country.id }
      });
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches,
        expected,
        validateOnly: false,
        completedMessage: '智利冠军杯3届6条录入完成。'
      });
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches: morningPatches,
        validateOnly: false,
        completedMessage: '圣地亚哥早晨既有三项赛事14条录入完成。'
      });
      for (const source of existingSources)
        await tx.competition.update({
          where: { code: source.metadata.competitionCode },
          data: {
            dataUpdatedAt: new Date(`${source.metadata.lastVerifiedAt}T00:00:00.000Z`),
            dataRemark: source.metadata.notes!.join(' ')
          }
        });
      const affected = [...plan.mapped, target];
      const ids = affected.map((row) => row.id);
      const catalog = new CatalogStatsService(tx as PrismaService);
      const service = new ClubsService(tx as PrismaService, catalog);
      const [computed, stats] = await Promise.all([
        service['getClubHonorSummaryStats'](ids),
        catalog.getClubStandingStats(ids)
      ]);
      for (const club of affected) {
        const summary = computed.get(club.id)!;
        const stat = stats.get(club.id)!;
        const delta = club.id === target.id ? 15.15 : scores[club.name];
        const champions = club.id === target.id ? 6 : counts[club.name][0];
        const medals = club.id === target.id ? 16 : counts[club.name].reduce((a, b) => a + b, 0);
        assert.equal(summary.bonusHonorScore, club.bonusHonorScore ?? 0);
        assert.equal(summary.honorScore, round((club.honorScore ?? 0) + delta));
        assert.equal(summary.baseHonorScore, round((club.baseHonorScore ?? 0) + delta));
        assert.equal(stat.championCount, (club.championCount ?? 0) + champions);
        assert.equal(stat.trophyCount, (club.trophyCount ?? 0) + medals);
        await tx.club.update({
          where: { id: club.id },
          data: {
            baseHonorScore: summary.baseHonorScore,
            honorScore: summary.honorScore,
            championCount: stat.championCount,
            trophyCount: stat.trophyCount
          }
        });
      }
      const verified = await verify(tx);
      assert.equal(await protectedData(tx, ids, target.id), before, '范围外数据变化，事务回滚');
      return verified;
    },
    { timeout: 120000, isolationLevel: 'Serializable' }
  );
  console.log(
    JSON.stringify({
      snapshot,
      addedStandings: 20,
      addedScore: 17.65,
      protectedDataUnchanged: true,
      ...result
    })
  );
  await verifyList();
}

void runSeed(prisma, main);
