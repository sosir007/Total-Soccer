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
  ARAB_GAMES_MENS_FOOTBALL_CODE as code,
  ARAB_GAMES_MENS_FOOTBALL_URL as url,
  ARAB_GAMES_MENS_FOOTBALL_METADATA as metadata,
  ARAB_GAMES_MENS_FOOTBALL_COUNTRIES as countries,
  ARAB_GAMES_NEW_COUNTRIES as newCountries,
  ARAB_GAMES_MENS_FOOTBALL_EXPECTED_COUNTS as expectedCounts,
  buildArabGamesMensFootballStandings as buildStandings,
  ARAB_GAMES_MENS_FOOTBALL_RESULTS as results
} from '../../../../data/competition-results/national-team/global/arab-games-mens-football.js';

const prisma = new PrismaClient();
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'];
const profile = {
  name: metadata.name,
  englishName: 'Football at the Arab Games – Men’s tournament',
  shortName: '阿拉伯运动会男足',
  alias: '阿拉伯运动会足球赛男子组、阿拉伯运动会男足、Arab Games men’s football',
  externalUrl: url,
  targetType: CompetitionTargetType.COUNTRY,
  scopeType: CompetitionScopeType.CUSTOM,
  category: '其他',
  level: null,
  format: '杯赛',
  description:
    '阿拉伯运动会男子足球项目，1953至2023共12届；各国及各届有成年、业余、B队、国奥或青年队等不同参赛性质。仅展示、不设置计分级别、不纳入国家队荣誉数量和积分；与阿拉伯杯独立，1992兼两项赛事但本档案不重复计分；女子项目独立。',
  lifecycleStatus: LifecycleStatus.CURRENT,
  countryId: null,
  confederationId: null,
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
    championGroupKey: result.championGroupKey ?? null,
    championShare: result.championShare ?? null,
    standingMode: result.mode ?? 'THIRD_PLACE_MATCH'
  };
}

function validateCounts(rows: Array<{ placement: string; countryName?: string }>) {
  assert.equal(results.length, 12);
  assert.equal(new Set(results.map((row) => row.name)).size, 12);
  assert.equal(rows.length, 48);
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [12, 12, 13, 11]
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

async function preflight(db: Prisma.TransactionClient, allowMissing = false) {
  const federations = await db.confederation.findMany({
    where: { code: { in: ['CAF', 'AFC'] } }
  });
  assert.deepEqual(federations.map((row) => row.code).sort(), ['AFC', 'CAF']);
  const countryMap = new Map<string, string>();
  for (const source of countries) {
    const rows = await db.country.findMany({
      where:
        source.uid === '-'
          ? {
              OR: [
                { name: source.name },
                { importKey: `seed:country:${source.name}` },
                { englishName: newCountries.find((row) => row.name === source.name)?.englishName }
              ]
            }
          : { OR: [{ uid: source.uid }, { name: source.name }] }
    });
    const newProfile = newCountries.find((row) => row.name === source.name);
    if (rows.length === 0 && allowMissing && newProfile) continue;
    assert.equal(rows.length, 1, `${source.name}缺失或UID/名称冲突`);
    assert.equal(rows[0].uid, source.uid);
    assert.equal(rows[0].name, source.name);
    assert.equal(
      rows[0].federationId,
      federations.find((row) => row.code === source.confederationCode)!.id
    );
    assert.equal(rows[0].isHistorical, source.name === '南也门');
    assert.equal(rows[0].detailRedirectCountryId, null);
    countryMap.set(source.name, rows[0].id);
  }
  const competitions = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { shortName: profile.shortName },
        { name: '阿拉伯运动会足球赛' },
        { code: 'ARAB_GAMES' },
        { code: 'PAN_ARAB_GAMES' },
        { englishName: 'Football at the Pan Arab Games' },
        { englishName: profile.englishName },
        { englishName: 'Football at the Arab Games' },
        { externalUrl: url }
      ]
    },
    include: {
      scopeCountries: true,
      scopeConfederations: true,
      editions: { include: { standings: true } }
    }
  });
  assert.ok(competitions.length <= 1, '存在重复或同义阿拉伯运动会男子足球赛赛事');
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
  assert.equal(competition.confederationId, null);
  assert.equal(competition.scopeCountries.length, 0);
  assert.deepEqual(
    competition.scopeConfederations.map((row) => row.confederationId).sort(),
    federations.map((row) => row.id).sort()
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
  console.log(
    '回读通过：阿拉伯运动会男子足球赛12届、16国12冠12亚13季11殿共48条，全部仅展示，不计荣誉数量和积分。'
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
    countries: await db.country.findMany({
      where: { name: { notIn: newCountries.map((row) => row.name) } },
      orderBy: { id: 'asc' }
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
      const { countryMap, federations, existing } = await preflight(tx, true);
      if (process.argv.includes('--validate-only')) {
        console.log(
          '预检通过：12届48条，已有国家关联正确；仅允许补建巴勒斯坦及历史南也门，未知UID使用占位符，全部仅展示、不计分。'
        );
        return;
      }
      const before = await protectedSnapshot(tx);
      const existingNewCountries = await tx.country.findMany({
        where: { name: { in: newCountries.map((row) => row.name) } },
        orderBy: { id: 'asc' }
      });
      for (const source of newCountries) {
        if (countryMap.has(source.name)) continue;
        const federation = federations.find((row) => row.code === source.confederationCode)!;
        const country = await tx.country.create({
          data: {
            importKey: `seed:country:${source.name}`,
            uid: source.uid,
            uidSort: null,
            name: source.name,
            englishName: source.englishName,
            shortName: source.shortName,
            externalUrl: source.externalUrl,
            federationId: federation.id,
            federation: federation.name,
            isHistorical: source.isHistorical,
            visibleInCatalog: source.visibleInCatalog,
            detailRedirectCountryId: null
          }
        });
        countryMap.set(source.name, country.id);
      }

      const competition = await tx.competition.upsert({
        where: { code },
        create: { code, ...profile },
        update: profile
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
      if (existingNewCountries.length)
        assert.deepEqual(
          await tx.country.findMany({
            where: { id: { in: existingNewCountries.map((row) => row.id) } },
            orderBy: { id: 'asc' }
          }),
          existingNewCountries,
          '已存在的补充国家资料不得改动'
        );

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
        '边界核验通过：仅写入阿拉伯运动会男子足球赛，国家统计及其他数据不变，已有届次和名次ID保留。'
      );
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
