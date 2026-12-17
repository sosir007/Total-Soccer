import assert from 'node:assert/strict';
import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient,
  type Prisma
} from '@prisma/client';
import { runSeed } from '../../../../helpers/competition-seed.js';
import {
  NORDIC_FOOTBALL_CHAMPIONSHIP_CODE as code,
  NORDIC_FOOTBALL_CHAMPIONSHIP_URL as url,
  NORDIC_FOOTBALL_CHAMPIONSHIP_METADATA as metadata,
  NORDIC_FOOTBALL_CHAMPIONSHIP_COUNTRIES as countries,
  NORDIC_FOOTBALL_CHAMPIONSHIP_EXPECTED_COUNTS as expectedCounts,
  NORDIC_FOOTBALL_CHAMPIONSHIP_RESULTS as results,
  buildNordicFootballChampionshipStandings as buildStandings
} from '../../../../data/competition-results/national-team/global/nordic-football-championship.js';

const prisma = new PrismaClient();
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'];
const profile = {
  name: '北欧足球锦标赛',
  englishName: 'Nordic Football Championship',
  shortName: '北欧锦标赛',
  alias:
    'Nordiska Mästerskapet、Nordisk Mesterskab、Nordisk Mesterskap、Pohjoismaiden-mestaruusturnaus',
  externalUrl: url,
  targetType: CompetitionTargetType.COUNTRY,
  scopeType: CompetitionScopeType.CUSTOM,
  category: '其他',
  level: '二级',
  format: '杯赛',
  description:
    '北欧男子国家队的历史区域锦标赛，1924-28至2000-01共14届，采用跨年主客场累计积分，现已停办。与英国本土锦标赛一致，仅展示，不纳入国家队荣誉统计和积分；非正式年度冠军不另录。',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  countryId: null,
  confederationId: null,
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: false,
  sortOrder: 79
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
    standingMode: result.mode!
  };
}

function validateCounts(rows: Array<{ placement: string; countryName?: string }>) {
  assert.equal(results.length, 14);
  assert.equal(new Set(results.map((row) => row.name)).size, 14);
  assert.equal(rows.length, 53);
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [14, 14, 13, 12]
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
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'UEFA' } });
  const countryMap = new Map<string, string>();
  for (const source of countries) {
    const rows = await db.country.findMany({
      where: { OR: [{ uid: source.uid }, { name: source.name }] }
    });
    assert.equal(rows.length, 1, `${source.name}缺失或UID/名称冲突`);
    assert.equal(rows[0].uid, source.uid);
    assert.equal(rows[0].name, source.name);
    assert.equal(rows[0].federationId, federation.id);
    assert.equal(rows[0].isHistorical, false);
    countryMap.set(source.name, rows[0].id);
  }
  const competitions = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { englishName: profile.englishName },
        { externalUrl: url }
      ]
    },
    include: {
      scopeCountries: true,
      scopeConfederations: true,
      editions: { include: { standings: true } }
    }
  });
  assert.ok(competitions.length <= 1, '北欧锦标赛存在重复赛事');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, code);
    assert.equal(existing.targetType, 'COUNTRY');
    assert.equal(existing.includeInStats, false, '已有北欧锦标赛计分口径不同，须先核对');
    assert.equal(existing.scopeConfederations.length, 0);
    assert.ok(
      existing.scopeCountries.every((row) => [...countryMap.values()].includes(row.countryId))
    );
    for (const edition of existing.editions) {
      const source = results.find((row) => row.name === edition.name);
      assert.ok(source, `存在非本批届次${edition.name}`);
      for (const standing of edition.standings) {
        assert.ok(
          buildStandings(source).some(
            (row) =>
              row.placement === standing.placement &&
              countryMap.get(row.countryName!) === standing.countryId &&
              standing.standingOrder === 0 &&
              standing.clubId === null
          ),
          `${edition.name}已有名次归属冲突`
        );
        assert.equal(
          edition.standings.filter((row) => row.placement === standing.placement).length,
          1
        );
      }
    }
  }
  return { countryMap, existing };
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
  for (const key of Object.keys(profile) as Array<keyof typeof profile>) {
    assert.deepEqual(competition[key], profile[key], key);
  }
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.countryId).sort(),
    [...countryMap.values()].sort()
  );
  assert.equal(competition.scopeConfederations.length, 0);
  assert.equal(competition.editions.length, 14);
  validateCounts(
    competition.editions.flatMap((e) =>
      e.standings.map((row) => ({ placement: row.placement, countryName: row.country?.name }))
    )
  );
  for (const source of results) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition);
    for (const [key, value] of Object.entries(editionData(source))) {
      assert.deepEqual(edition[key as keyof typeof edition], value, `${source.name}:${key}`);
    }
    assert.deepEqual(
      edition.standings
        .map((row) => [row.placement, row.country?.name, row.remark, row.standingOrder, row.clubId])
        .sort(),
      buildStandings(source)
        .map((row) => [row.placement, row.countryName, row.remark, 0, null])
        .sort()
    );
  }
  console.log('回读通过：北欧足球锦标赛14届53条名次，14冠14亚13季12殿；全部仅展示、不计分。');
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
    countries: await db.country.findMany({ orderBy: { id: 'asc' } }),
    successors: await db.countrySuccessor.findMany({
      orderBy: [{ historicalCountryId: 'asc' }, { successorCountryId: 'asc' }]
    }),
    confederations: await db.confederation.findMany({ orderBy: { id: 'asc' } }),
    clubs: await db.club.findMany({ orderBy: { id: 'asc' } }),
    players: await db.player.findMany({ orderBy: { id: 'asc' } }),
    playerHonors: await db.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
    rules: await db.honorRule.findMany({ orderBy: { id: 'asc' } }),
    coefficients: await db.honorRuleCoefficient.findMany({ orderBy: { id: 'asc' } }),
    scopes: await db.competitionScopeCountry.findMany({
      where: { competition: { code: { not: code } } },
      orderBy: [{ competitionId: 'asc' }, { countryId: 'asc' }]
    }),
    confederationScopes: await db.competitionScopeConfederation.findMany({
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
        console.log(`预检通过：14届53条，六个国家UID和关联一致，已有赛事${existing ? 1 : 0}项。`);
        return;
      }
      const before = await protectedSnapshot(tx);
      const competition = await tx.competition.upsert({
        where: { code },
        create: { code, ...profile },
        update: profile
      });
      for (const countryId of countryMap.values()) {
        await tx.competitionScopeCountry.upsert({
          where: { competitionId_countryId: { competitionId: competition.id, countryId } },
          create: { competitionId: competition.id, countryId },
          update: {}
        });
      }
      for (const result of results) {
        const edition = await tx.competitionEdition.upsert({
          where: { competitionId_name: { competitionId: competition.id, name: result.name! } },
          create: { competitionId: competition.id, name: result.name!, ...editionData(result) },
          update: editionData(result)
        });
        for (const row of buildStandings(result)) {
          const standingData = { countryId: countryMap.get(row.countryName!)!, remark: row.remark };
          const existingStanding = await tx.competitionStanding.findFirst({
            where: { editionId: edition.id, placement: row.placement, standingOrder: 0 }
          });
          if (existingStanding) {
            await tx.competitionStanding.update({
              where: { id: existingStanding.id },
              data: standingData
            });
          } else {
            await tx.competitionStanding.create({
              data: { editionId: edition.id, placement: row.placement, ...standingData }
            });
          }
        }
      }
      await verify(tx);
      assert.deepEqual(
        await protectedSnapshot(tx),
        before,
        '其他赛事、国家、俱乐部、球员、奖杯关联与计分规则不得改动'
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
      console.log('边界核验通过：仅写入北欧足球锦标赛，其他数据及已有名次ID全部保留。');
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
