import 'reflect-metadata';
import assert from 'node:assert/strict';
import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient,
  type Prisma
} from '@prisma/client';
import { runSeed } from '../../../../helpers/competition-seed.js';
import { CatalogStatsService } from '../../../../../common/catalog-stats.service.js';
import type { PrismaService } from '../../../../../database/prisma.service.js';
import {
  WAFU_NATIONS_CUP_CODE as code,
  WAFU_NATIONS_CUP_URL as url,
  WAFU_NATIONS_CUP_METADATA as metadata,
  WAFU_NATIONS_CUP_COUNTRIES as countries,
  WAFU_NATIONS_CUP_EXPECTED_COUNTS as expectedCounts,
  buildWafuNationsCupStandings as buildStandings,
  WAFU_NATIONS_CUP_RESULTS as results
} from '../../../../data/competition-results/national-team/confederation/wafu-nations-cup.js';

const prisma = new PrismaClient();
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'];
const scoreByPlacement: Record<string, number> = {
  CHAMPION: 2,
  RUNNER_UP: 1,
  THIRD_PLACE: 0.6,
  FOURTH_PLACE: 0
};
const countryCacheKeys = [
  'baseHonorScore',
  'honorScore',
  'averageHonorScore',
  'medalCount',
  'championCount',
  'majorChampionCount',
  'updatedAt'
];
const round = (value: number) => Math.round(value * 100) / 100;
const profile = {
  name: metadata.name,
  englishName: 'WAFU Nations Cup',
  shortName: '西非国家杯',
  alias: '西非足联国家锦标赛、WAFU Cup of Nations、WAFU Cup、UFOA Nations Cup',
  externalUrl: url,
  targetType: CompetitionTargetType.COUNTRY,
  scopeType: CompetitionScopeType.CONFEDERATION,
  category: '其他',
  level: '二级',
  format: '杯赛',
  description:
    '西非足联WAFU主办的区域国家代表队赛事，以本土或非洲联赛球员选拔阵容为主。独立保存2002年启动的现代赛事及2010至2019五届完赛荣誉；其他二级杯赛2/1/0.6分，殿军仅展示，不自动关联球员奖杯。',
  lifecycleStatus: LifecycleStatus.CURRENT,
  countryId: null,
  dataComplete: true,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 80
};

function editionData(result: (typeof results)[number]) {
  return {
    year: result.year ?? null,
    season: result.season ?? null,
    quantity: result.quantity,
    host: result.host,
    externalUrl: result.externalUrl ?? null,
    remark: result.remark ?? null,
    championGroupKey: null,
    championShare: null,
    includeInStats: true,
    standingMode: result.mode
  };
}

function validateCounts(rows: Array<{ placement: string; countryName?: string }>) {
  assert.equal(results.length, 5);
  assert.equal(new Set(results.map((row) => row.name)).size, 5);
  assert.equal(rows.length, 18);
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [5, 5, 4, 4]
  );
  assert.deepEqual(
    Object.fromEntries(
      countries.map((country) => [
        country.name,
        placements.map(
          (p) =>
            rows.filter((row) => row.countryName === country.name && row.placement === p).length
        )
      ])
    ),
    expectedCounts
  );
}

async function preflight(db: Prisma.TransactionClient) {
  const federations = await db.confederation.findMany({ where: { code: { in: ['CAF'] } } });
  assert.deepEqual(federations.map((row) => row.code).sort(), ['CAF']);
  const countryMap = new Map<string, string>();
  for (const source of countries) {
    const rows = await db.country.findMany({
      where: { OR: [{ uid: source.uid }, { name: source.name }] }
    });
    assert.equal(rows.length, 1, `${source.name}缺失或UID/名称冲突`);
    assert.equal(rows[0].uid, source.uid);
    assert.equal(rows[0].name, source.name);
    assert.equal(
      rows[0].federationId,
      federations.find((row) => row.code === source.confederationCode)!.id
    );
    assert.equal(rows[0].isHistorical, false);
    assert.equal(rows[0].detailRedirectCountryId, null);
    countryMap.set(source.name, rows[0].id);
  }
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'COUNTRY_OTHER_LEVEL_2_CUP' },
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
      rule.enabled,
      rule.isSystem
    ],
    ['COUNTRY', '其他', '二级', '杯赛', null, 'TOP_THREE', 'NONE', true, true]
  );
  assert.deepEqual(
    [
      rule.championScore,
      rule.runnerUpScore,
      rule.thirdPlaceScore,
      rule.fourthPlaceScore,
      rule.coefficient,
      rule.qualityCoefficient
    ],
    [2, 1, 0.6, null, 1, 1]
  );
  assert.ok(
    !rule.coefficients.some(
      (row) =>
        federations.some((federation) => federation.id === row.confederationId) ||
        [...countryMap.values()].includes(row.countryId ?? '')
    ),
    '存在专属系数，须重新核对'
  );
  const competitions = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { shortName: profile.shortName },
        { name: '西非国家杯' },
        { englishName: 'WAFU Cup of Nations' },
        { englishName: profile.englishName },
        { englishName: 'WAFU Cup' },
        { externalUrl: url }
      ]
    },
    include: {
      scopeCountries: true,
      scopeConfederations: true,
      editions: { include: { standings: true } }
    }
  });
  assert.ok(competitions.length <= 1, '存在重复或同义西非足联国家杯赛事');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, code);
    assert.equal(existing.targetType, 'COUNTRY');
    assert.equal(existing.scopeCountries.length, 0);
    assert.ok(
      existing.scopeConfederations.every((row) =>
        federations.some((f) => f.id === row.confederationId)
      )
    );
    for (const edition of existing.editions) {
      const source = results.find((row) => row.name === edition.name);
      assert.ok(source, `已有非本批届次${edition.name}`);
      for (const standing of edition.standings) {
        assert.ok(
          buildStandings(source).some(
            (row) =>
              row.placement === standing.placement &&
              countryMap.get(row.countryName!) === standing.countryId &&
              (row.standingOrder ?? 0) === standing.standingOrder &&
              standing.clubId === null
          ),
          `${edition.name}已有名次归属冲突`
        );
        assert.equal(
          edition.standings.filter(
            (row) =>
              row.placement === standing.placement && row.standingOrder === standing.standingOrder
          ).length,
          1
        );
      }
    }
  }
  return { countryMap, federations, existing };
}

async function contributionScores(db: Prisma.TransactionClient) {
  const rows = await db.competitionStanding.findMany({
    where: { edition: { competition: { code } } }
  });
  const scores = new Map<string, number>();
  for (const row of rows) {
    assert.ok(row.countryId);
    assert.ok(placements.includes(row.placement));
    scores.set(
      row.countryId,
      round((scores.get(row.countryId) ?? 0) + scoreByPlacement[row.placement])
    );
  }
  return scores;
}

async function syncCountryStats(
  db: Prisma.TransactionClient,
  countryMap: Map<string, string>,
  previousScores: Map<string, number>
) {
  const ids = [...countryMap.values()];
  const catalog = new CatalogStatsService(db as PrismaService);
  const [scores, standings, participation] = await Promise.all([
    contributionScores(db),
    catalog.getCountryStandingStats(ids),
    catalog.getCountryParticipationStats(ids)
  ]);
  for (const countryId of ids) {
    const country = await db.country.findUniqueOrThrow({ where: { id: countryId } });
    const stats = standings.get(countryId)!;
    const playerCount = participation.get(countryId)?.playerCount ?? 0;
    const delta = (scores.get(countryId) ?? 0) - (previousScores.get(countryId) ?? 0);
    assert.equal(typeof country.baseHonorScore, 'number', `${country.name}缺少基础分统计`);
    assert.equal(typeof country.honorScore, 'number', `${country.name}缺少总分统计`);
    // 只应用本赛事增量，保留原有赛事“汇总后取整”的贡献，不改为逐条取整。
    const honorScore = round(country.honorScore! + delta);
    const data = {
      baseHonorScore: round(country.baseHonorScore! + delta),
      honorScore,
      averageHonorScore: playerCount > 0 ? round(honorScore / playerCount) : null,
      championCount: stats.championCount,
      majorChampionCount: stats.majorChampionCount,
      medalCount: stats.medalCount
    };
    if (Object.entries(data).some(([key, value]) => country[key as keyof typeof country] !== value))
      await db.country.update({ where: { id: countryId }, data });
  }
}

async function verify(db: Prisma.TransactionClient) {
  const { countryMap, federations } = await preflight(db);
  const competition = await db.competition.findUniqueOrThrow({
    where: { code },
    include: {
      scopeCountries: true,
      scopeConfederations: true,
      editions: { include: { standings: { include: { country: true } } } }
    }
  });
  for (const key of Object.keys(profile) as Array<keyof typeof profile>)
    assert.deepEqual(competition[key], profile[key], key);
  assert.equal(competition.confederationId, federations[0].id);
  assert.equal(competition.scopeCountries.length, 0);
  assert.deepEqual(
    competition.scopeConfederations.map((row) => row.confederationId).sort(),
    federations.map((row) => row.id).sort()
  );
  assert.equal(competition.editions.length, 5);
  validateCounts(
    competition.editions.flatMap((edition) =>
      edition.standings.map((row) => ({ placement: row.placement, countryName: row.country?.name }))
    )
  );
  for (const source of results) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition, `缺少届次${source.name}`);
    for (const [key, value] of Object.entries(editionData(source)))
      assert.deepEqual(edition[key as keyof typeof edition], value, `${source.name}:${key}`);
    assert.deepEqual(
      edition.standings
        .map((row) => [row.placement, row.countryId, row.standingOrder, row.clubId, row.remark])
        .sort(),
      buildStandings(source)
        .map((row) => [
          row.placement,
          countryMap.get(row.countryName!),
          row.standingOrder ?? 0,
          null,
          row.remark ?? null
        ])
        .sort()
    );
  }
  const catalog = new CatalogStatsService(db as PrismaService);
  const ids = [...countryMap.values()];
  const [standings, participation] = await Promise.all([
    catalog.getCountryStandingStats(ids),
    catalog.getCountryParticipationStats(ids)
  ]);
  for (const country of await db.country.findMany({ where: { id: { in: ids } } })) {
    const stats = standings.get(country.id)!;
    const playerCount = participation.get(country.id)?.playerCount ?? 0;
    assert.equal(country.championCount, stats.championCount, `${country.name}冠军统计`);
    assert.equal(country.majorChampionCount, stats.majorChampionCount, `${country.name}冠军统计`);
    assert.equal(country.medalCount, stats.medalCount, `${country.name}奖牌统计`);
    assert.equal(
      country.honorScore,
      round(country.baseHonorScore! + (country.bonusHonorScore ?? 0))
    );
    assert.equal(
      country.averageHonorScore,
      playerCount > 0 ? round(country.honorScore! / playerCount) : null
    );
  }
  console.log(
    '回读通过：西非足联国家杯5届、8国5冠5亚4季4殿共18条，其他二级2/1/0.6分，殿军仅展示，合计17.4分。'
  );
}

async function protectedSnapshot(db: Prisma.TransactionClient) {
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
    countries: (await db.country.findMany({ orderBy: { id: 'asc' } })).map((country) => {
      if (!countries.some((source) => source.uid === country.uid)) return country;
      const countryProfile: Record<string, unknown> = { ...country };
      for (const key of countryCacheKeys) delete countryProfile[key];
      return countryProfile;
    }),
    clubs: await db.club.findMany({ orderBy: { id: 'asc' } }),
    federations: await db.confederation.findMany({ orderBy: { id: 'asc' } }),
    players: await db.player.findMany({ orderBy: { id: 'asc' } }),
    playerHonors: await db.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
    rules: await db.honorRule.findMany({ orderBy: { id: 'asc' } }),
    coefficients: await db.honorRuleCoefficient.findMany({ orderBy: { id: 'asc' } }),
    scopes: await db.competitionScopeConfederation.findMany({
      where: { competition: { code: { not: code } } },
      orderBy: [{ competitionId: 'asc' }, { confederationId: 'asc' }]
    })
  };
}

async function main() {
  validateCounts(results.flatMap(buildStandings));
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const { countryMap, federations, existing } = await preflight(tx);
      if (process.argv.includes('--validate-only')) {
        console.log('预检通过：5届18条，8国UID及足联关联正确，沿用其他二级2/1/0.6分。');
        return;
      }
      const before = await protectedSnapshot(tx);
      const previousScores = await contributionScores(tx);
      const competition = await tx.competition.upsert({
        where: { code },
        create: { code, ...profile, confederationId: federations[0].id },
        update: { ...profile, confederationId: federations[0].id }
      });
      for (const federation of federations)
        await tx.competitionScopeConfederation.upsert({
          where: {
            competitionId_confederationId: {
              competitionId: competition.id,
              confederationId: federation.id
            }
          },
          create: { competitionId: competition.id, confederationId: federation.id },
          update: {}
        });
      for (const result of results) {
        const edition = await tx.competitionEdition.upsert({
          where: { competitionId_name: { competitionId: competition.id, name: result.name! } },
          create: { competitionId: competition.id, name: result.name!, ...editionData(result) },
          update: editionData(result)
        });
        for (const row of buildStandings(result)) {
          const data = { countryId: countryMap.get(row.countryName!)!, remark: row.remark ?? null };
          const standingOrder = row.standingOrder ?? 0;
          const standing = await tx.competitionStanding.findFirst({
            where: { editionId: edition.id, placement: row.placement, standingOrder }
          });
          if (standing) await tx.competitionStanding.update({ where: { id: standing.id }, data });
          else
            await tx.competitionStanding.create({
              data: { editionId: edition.id, placement: row.placement, standingOrder, ...data }
            });
        }
      }
      await syncCountryStats(tx, countryMap, previousScores);
      await verify(tx);
      assert.deepEqual(
        await protectedSnapshot(tx),
        before,
        '其他赛事、国家资料、俱乐部、球员奖杯关联和计分规则不得改动'
      );
      if (existing) {
        const editionIds = existing.editions.map((row) => row.id);
        const standingIds = existing.editions.flatMap((row) =>
          row.standings.map((standing) => standing.id)
        );
        assert.equal(
          await tx.competitionEdition.count({ where: { id: { in: editionIds } } }),
          editionIds.length
        );
        assert.equal(
          await tx.competitionStanding.count({ where: { id: { in: standingIds } } }),
          standingIds.length
        );
      }
      console.log(
        '边界核验通过：仅写入西非足联国家杯并同步8国派生荣誉统计，其他数据和已有名次ID保留。'
      );
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
