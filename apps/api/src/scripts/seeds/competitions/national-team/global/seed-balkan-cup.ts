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
  BALKAN_CUP_CODE as code,
  BALKAN_CUP_URL as url,
  BALKAN_CUP_METADATA as metadata,
  BALKAN_CUP_COUNTRIES as countries,
  BALKAN_CUP_EXPECTED_COUNTS as expectedCounts,
  BALKAN_CUP_EXPECTED_SCORES as expectedScores,
  buildBalkanCupStandings as buildStandings,
  BALKAN_CUP_EDITIONS as results
} from '../../../../data/competition-results/national-team/global/balkan-cup.js';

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
  englishName: 'Balkan Cup',
  shortName: '巴尔干杯',
  alias: '巴尔干国家杯、Balkan Cup for Nations、Balkan and Central European Championship',
  externalUrl: url,
  targetType: CompetitionTargetType.COUNTRY,
  scopeType: CompetitionScopeType.CUSTOM,
  category: '其他',
  level: '二级',
  format: '杯赛',
  description:
    '1929至1980年间举行的国家队区域赛事，按用户提供的维基获奖者表录入。1931正常计分，1935采用南斯拉夫冠军口径，末两届记并列季军；1948中止仅保留届次说明。',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  countryId: null,
  confederationId: null,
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
    includeInStats: result.includeInStats ?? true,
    standingMode: result.mode
  };
}

function validateCounts(rows: Array<{ placement: string; countryName?: string }>) {
  assert.equal(results.length, 12);
  assert.equal(new Set(results.map((row) => row.name)).size, 12);
  assert.equal(rows.length, 42);
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [11, 11, 13, 7]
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
  const federations = await db.confederation.findMany({ where: { code: { in: ['UEFA'] } } });
  assert.deepEqual(federations.map((row) => row.code).sort(), ['UEFA']);
  const countryMap = new Map<string, string>();
  for (const source of countries) {
    const rows = await db.country.findMany({
      where: { OR: [{ uid: source.uid }, { name: source.name }] }
    });
    assert.equal(rows.length, 1, `${source.name}缺失或UID/名称冲突`);
    assert.equal(rows[0].uid, source.uid);
    assert.equal(rows[0].name, source.name);
    assert.equal(rows[0].federationId, federations[0].id);
    assert.equal(rows[0].isHistorical, source.isHistorical);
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
        { name: '巴尔干国家杯' },
        { englishName: profile.englishName },
        { englishName: 'Balkan Cup for Nations' },
        { externalUrl: url }
      ]
    },
    include: {
      scopeCountries: true,
      scopeConfederations: true,
      editions: { include: { standings: true } }
    }
  });
  assert.ok(competitions.length <= 1, '存在重复或同义巴尔干杯赛事');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, code);
    assert.equal(existing.targetType, 'COUNTRY');
    assert.ok(
      existing.scopeCountries.every((row) => [...countryMap.values()].includes(row.countryId))
    );
    assert.equal(existing.scopeConfederations.length, 0);
    for (const edition of existing.editions) {
      const source = results.find((row) => row.name === edition.name);
      assert.ok(source, `已有非本批届次${edition.name}`);
      for (const standing of edition.standings) {
        assert.ok(
          (source.name === '1935' &&
            ['CHAMPION', 'RUNNER_UP'].includes(standing.placement) &&
            [countryMap.get('南斯拉夫'), countryMap.get('保加利亚')].includes(
              standing.countryId ?? ''
            ) &&
            standing.standingOrder === 0 &&
            standing.clubId === null) ||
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
    where: { edition: { includeInStats: true, competition: { code, includeInStats: true } } }
  });
  const links = await db.countrySuccessor.findMany();
  const scores = new Map<string, number>();
  for (const row of rows) {
    assert.ok(row.countryId);
    assert.ok(placements.includes(row.placement));
    const successors = links
      .filter((link) => link.historicalCountryId === row.countryId)
      .map((link) => link.successorCountryId);
    for (const targetId of successors.length ? successors : [row.countryId])
      scores.set(targetId, round((scores.get(targetId) ?? 0) + scoreByPlacement[row.placement]));
  }
  return scores;
}

async function cacheCountryIds(db: Prisma.TransactionClient, countryMap: Map<string, string>) {
  const ids = [...countryMap.values()];
  const links = await db.countrySuccessor.findMany({ where: { historicalCountryId: { in: ids } } });
  return [...new Set([...ids, ...links.map((row) => row.successorCountryId)])];
}

async function syncCountryStats(
  db: Prisma.TransactionClient,
  countryMap: Map<string, string>,
  previousScores: Map<string, number>
) {
  const ids = await cacheCountryIds(db, countryMap);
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
  const { countryMap } = await preflight(db);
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
  assert.equal(competition.scopeConfederations.length, 0);
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.countryId).sort(),
    [...countryMap.values()].sort()
  );
  assert.equal(competition.editions.length, 12);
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
  const ownScores = Object.fromEntries(
    countries.map((country) => [
      country.name,
      round(
        competition.editions
          .filter((edition) => edition.includeInStats)
          .flatMap((edition) => edition.standings)
          .filter((row) => row.countryId === countryMap.get(country.name))
          .reduce((total, row) => total + scoreByPlacement[row.placement], 0)
      )
    ])
  );
  assert.deepEqual(ownScores, expectedScores);
  assert.equal(round(Object.values(ownScores).reduce((total, value) => total + value, 0)), 40.8);
  const catalog = new CatalogStatsService(db as PrismaService);
  const ids = await cacheCountryIds(db, countryMap);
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
    '回读通过：巴尔干杯12届（含1948中止）、7国11冠11亚13季7殿共42条，1931正常计分，合计40.8分。'
  );
}

async function protectedSnapshot(db: Prisma.TransactionClient) {
  const { countryMap } = await preflight(db);
  const mutableIds = new Set(await cacheCountryIds(db, countryMap));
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
      if (!mutableIds.has(country.id)) return country;
      const countryProfile: Record<string, unknown> = { ...country };
      for (const key of countryCacheKeys) delete countryProfile[key];
      return countryProfile;
    }),
    successorLinks: await db.countrySuccessor.findMany({
      orderBy: [{ historicalCountryId: 'asc' }, { successorCountryId: 'asc' }]
    }),
    scopeCountries: await db.competitionScopeCountry.findMany({
      where: { competition: { code: { not: code } } },
      orderBy: [{ competitionId: 'asc' }, { countryId: 'asc' }]
    }),
    clubs: await db.club.findMany({ orderBy: { id: 'asc' } }),
    federations: await db.confederation.findMany({ orderBy: { id: 'asc' } }),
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
      const { countryMap, existing } = await preflight(tx);
      if (process.argv.includes('--validate-only')) {
        console.log(
          '预检通过：12届42条，7国UID及历史实体正确；1931正常计分，1935及末两届季军按用户截图。'
        );
        return;
      }
      const before = await protectedSnapshot(tx);
      const previousScores = await contributionScores(tx);
      const competition = await tx.competition.upsert({
        where: { code },
        create: { code, ...profile },
        update: profile
      });
      for (const countryId of countryMap.values())
        await tx.competitionScopeCountry.upsert({
          where: { competitionId_countryId: { competitionId: competition.id, countryId } },
          create: { competitionId: competition.id, countryId },
          update: {}
        });
      for (const result of results) {
        const edition = await tx.competitionEdition.upsert({
          where: { competitionId_name: { competitionId: competition.id, name: result.name! } },
          create: { competitionId: competition.id, name: result.name!, ...editionData(result) },
          update: editionData(result)
        });
        for (const row of buildStandings(result)) {
          const standingOrder = row.standingOrder ?? 0;
          const data = {
            countryId: countryMap.get(row.countryName!)!,
            remark: row.remark ?? null,
            placement: row.placement,
            standingOrder
          };
          // 按国家保留原名次ID；1935改名次时不把另一国写进既有荣誉关联。
          const standing = await tx.competitionStanding.findFirst({
            where: { editionId: edition.id, countryId: data.countryId }
          });
          if (standing) await tx.competitionStanding.update({ where: { id: standing.id }, data });
          else
            await tx.competitionStanding.create({
              data: { editionId: edition.id, ...data }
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
        '边界核验通过：仅写入巴尔干杯并同步七个参赛国家及现有继承国的派生荣誉统计，其他数据和已有名次ID保留。'
      );
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
