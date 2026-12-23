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
import {
  AFRICAN_GAMES_MENS_FOOTBALL_CODE as code,
  AFRICAN_GAMES_MENS_FOOTBALL_URL as url,
  AFRICAN_GAMES_MENS_FOOTBALL_METADATA as metadata,
  AFRICAN_GAMES_MENS_FOOTBALL_COUNTRIES as countries,
  AFRICAN_GAMES_MENS_FOOTBALL_EXPECTED_COUNTS as expectedCounts,
  buildAfricanGamesMensFootballStandings as buildStandings,
  AFRICAN_GAMES_MENS_FOOTBALL_RESULTS as results
} from '../../../../data/competition-results/national-team/confederation/african-games-mens-football.js';

const prisma = new PrismaClient();
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'];
const profile = {
  name: metadata.name,
  englishName: 'Football at the African Games – Men’s tournament',
  shortName: '非运男足',
  alias: '全非运动会男子足球赛、非洲运动会男足、全非运动会男足、All-Africa Games men’s football',
  externalUrl: url,
  targetType: CompetitionTargetType.COUNTRY,
  scopeType: CompetitionScopeType.CONFEDERATION,
  category: '其他',
  level: null,
  format: '杯赛',
  description:
    '非洲运动会男子足球项目，经历成年、业余、U23国奥和U20青年代表队阶段。1965至2023所属届次共13届，2023届延期于2024年举行；仅展示、不设置计分级别、不纳入国家队荣誉数量和积分，与非洲杯及CHAN独立。',
  lifecycleStatus: LifecycleStatus.CURRENT,
  countryId: null,
  dataComplete: true,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: false,
  sortOrder: 77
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
    standingMode: result.mode
  };
}

function validateCounts(rows: Array<{ placement: string; countryName?: string }>) {
  assert.equal(results.length, 13);
  assert.equal(new Set(results.map((row) => row.name)).size, 13);
  assert.equal(rows.length, 52);
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [13, 13, 13, 13]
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
  const competitions = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { shortName: profile.shortName },
        { name: '全非运动会男子足球赛' },
        { code: 'AFRICAN_GAMES' },
        { englishName: profile.englishName },
        { englishName: 'Football at the African Games' },
        { externalUrl: url }
      ]
    },
    include: {
      scopeCountries: true,
      scopeConfederations: true,
      editions: { include: { standings: true } }
    }
  });
  assert.ok(competitions.length <= 1, '存在重复或同义非洲运动会男子足球赛赛事');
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
  assert.equal(competition.editions.length, 13);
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
  console.log(
    '回读通过：非洲运动会男子足球赛13届、18国13冠13亚13季13殿共52条，全部仅展示，不计荣誉数量和积分。'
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
    countries: await db.country.findMany({ orderBy: { id: 'asc' } }),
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
        console.log('预检通过：13届52条，18国UID及足联关联正确，全部仅展示、不计分。');
        return;
      }
      const before = await protectedSnapshot(tx);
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
      await verify(tx);
      const after = await protectedSnapshot(tx);
      for (const key of Object.keys(before) as Array<keyof typeof before>)
        assert.deepEqual(after[key], before[key], `${key}：本赛事以外的数据不得改动`);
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
        '边界核验通过：仅写入非洲运动会男子足球赛，国家统计及其他数据不变，已有届次和名次ID保留。'
      );
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
