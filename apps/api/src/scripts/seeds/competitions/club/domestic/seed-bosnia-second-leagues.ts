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
import * as federation from '../../../../data/competition-results/club/domestic/bosnia-federation-first-league.js';
import * as srpska from '../../../../data/competition-results/club/domestic/bosnia-republika-srpska-first-league.js';

const prisma = new PrismaClient();
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const ordered = { orderBy: { id: 'asc' as const } };
const round = (value: number) => Math.round(value * 100) / 100;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const commonProfile = {
  targetType: 'CLUB' as const,
  scopeType: 'COUNTRY' as const,
  category: '国内',
  level: '二级',
  format: '联赛',
  lifecycleStatus: 'CURRENT' as const,
  dataComplete: false,
  dataUpdatedAt: new Date('2026-12-18T00:00:00.000Z'),
  enabled: true,
  includeInStats: true
};
const configs = [
  {
    code: federation.BOSNIA_FEDERATION_FIRST_LEAGUE_CODE,
    url: federation.BOSNIA_FEDERATION_FIRST_LEAGUE_URL,
    patches: federation.BOSNIA_FEDERATION_FIRST_LEAGUE_PATCHES,
    expected: federation.BOSNIA_FEDERATION_FIRST_LEAGUE_EXPECTED,
    clubs: federation.BOSNIA_FEDERATION_FIRST_LEAGUE_CLUBS,
    counts: federation.BOSNIA_FEDERATION_FIRST_LEAGUE_EXPECTED_COUNTS,
    scores: federation.BOSNIA_FEDERATION_FIRST_LEAGUE_EXPECTED_SCORES,
    profile: {
      ...commonProfile,
      name: '波黑联邦甲级联赛',
      shortName: '波黑联邦甲',
      englishName: 'First League of the Federation of Bosnia and Herzegovina',
      alias:
        '波斯尼亚和黑塞哥维那联邦甲级联赛、Prva liga Federacije Bosne i Hercegovine、Prva liga FBiH、WWin Prva liga FBiH、m:tel Prva liga FBiH',
      externalUrl: federation.BOSNIA_FEDERATION_FIRST_LEAGUE_URL,
      description:
        '波黑全国第二级别的联邦赛区联赛，2000年创办。与塞族共和国甲级联赛独立举办，共同组成全国第二级别；保留2000-01起各自最终前三，冠名不拆赛事。',
      dataRemark: federation.BOSNIA_FEDERATION_FIRST_LEAGUE_METADATA.notes!.join(' '),
      sortOrder: 7593
    }
  },
  {
    code: srpska.BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_CODE,
    url: srpska.BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_URL,
    patches: srpska.BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_PATCHES,
    expected: srpska.BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_EXPECTED,
    clubs: srpska.BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_CLUBS,
    counts: srpska.BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_EXPECTED_COUNTS,
    scores: srpska.BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_EXPECTED_SCORES,
    profile: {
      ...commonProfile,
      name: '波黑塞族共和国甲级联赛',
      shortName: '波黑塞族甲',
      englishName: 'First League of the Republika Srpska',
      alias:
        '塞族共和国甲级联赛、波斯尼亚和黑塞哥维那塞族共和国甲级联赛、Prva liga Republike Srpske、Прва лига Републике Српске',
      externalUrl: srpska.BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_URL,
      description:
        '波黑塞族共和国足协举办的联赛，1995年创办，2002-03起为全国第二级别。本档只维护二级时期，与联邦甲级联赛平行，早期地区顶级成绩和第三级赛事不混入。',
      dataRemark: srpska.BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_METADATA.notes!.join(' '),
      sortOrder: 7594
    }
  }
];
type Config = (typeof configs)[number];
const codes = configs.map((config) => config.code);
const patches = configs.flatMap((config) => config.patches);
const seedClubs = configs.flatMap((config) => config.clubs);

function validateRows(config: Config, rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(rows.length, config.expected.standings);
  assert.equal(new Set(config.patches.map((row) => row.name)).size, config.expected.editions);
  for (const club of config.clubs) {
    const counts = placements.map(
      (placement) =>
        rows.filter((row) => row.clubName === club.name && row.placement === placement).length
    );
    assert.deepEqual(counts, config.counts[club.name]);
    const score = config.patches.reduce(
      (sum, edition) =>
        sum +
        edition.standings
          .filter((r) => r.clubName === club.name)
          .reduce(
            (subtotal, row) =>
              subtotal +
              round(
                [1, 0.4, 0.25][placements.indexOf(row.placement)] /
                  (row.placement === 'CHAMPION' ? (edition.championShare ?? 1) : 1)
              ),
            0
          ),
      0
    );
    assert.equal(round(score), config.scores[club.name]);
  }
}

function validateData() {
  assert.deepEqual(
    configs.map((config) => config.patches.length),
    [26, 24]
  );
  assert.equal(patches.length, 50);
  assert.equal(patches.flatMap((edition) => edition.standings).length, 42);
  for (const config of configs) {
    validateRows(
      config,
      config.patches.flatMap((edition) => edition.standings)
    );
    for (const edition of config.patches) {
      const start = Number(edition.season!.slice(0, 4));
      assert.equal(edition.name, edition.season);
      assert.equal(edition.year, start + 1);
      assert.equal(edition.standingMode, 'LEAGUE_TOP_THREE');
      assert.equal(edition.includeInStats, true);
      assert.equal(edition.quantity, null);
      assert.equal(edition.championShare, start >= 2002 ? 2 : null);
      assert.equal(
        edition.championGroupKey,
        start >= 2002 ? `BOSNIA_SECOND_LEVEL:${edition.season}` : null
      );
    }
  }
}

async function preflight(db: Prisma.TransactionClient) {
  const confederation = await db.confederation.findFirstOrThrow({ where: { code: 'UEFA' } });
  const countries = await db.country.findMany({
    where: { OR: [{ uid: '759' }, { name: '波斯尼亚和黑塞哥维那' }] }
  });
  assert.equal(countries.length, 1, '波黑国家缺失或UID/名称冲突');
  const country = countries[0];
  assert.equal(country.uid, '759');
  assert.equal(country.name, '波斯尼亚和黑塞哥维那');
  assert.equal(country.federationId, confederation.id);
  assert.equal(country.isHistorical, false);
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_2_LEAGUE' },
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
      rule.enabled
    ],
    ['CLUB', '国内', '二级', '联赛', 'COUNTRY', 'LEAGUE_TOP_THREE', 'NONE', true]
  );
  assert.deepEqual(
    [
      rule.championScore,
      rule.runnerUpScore,
      rule.thirdPlaceScore,
      rule.coefficient,
      rule.qualityCoefficient
    ],
    [2, 0.8, 0.5, 1, 0.5]
  );
  assert.ok(
    !rule.coefficients.some(
      (r) => r.countryId === country.id || r.confederationId === confederation.id
    ),
    '波黑或欧足联存在专属系数，须先核对'
  );
  const clubs = [];
  for (const expected of seedClubs) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: expected.uid }, { name: expected.name }] }
    });
    assert.equal(matches.length, 1, `${expected.name}缺失或UID/名称冲突`);
    const club = matches[0];
    assert.equal(club.uid, expected.uid);
    assert.equal(club.name, expected.name);
    assert.equal(club.countryId, country.id);
    assert.equal(club.federationId, confederation.id);
    clubs.push(club);
  }
  const existing = [];
  for (const config of configs) {
    const matches = await db.competition.findMany({
      where: {
        OR: [
          { code: config.code },
          { externalUrl: config.url },
          { name: config.profile.name },
          { shortName: config.profile.shortName },
          { englishName: config.profile.englishName }
        ]
      },
      include: { editions: { include: { standings: { include: { club: true } } } } }
    });
    assert.ok(matches.length <= 1, `${config.profile.name}存在重复或同义赛事`);
    const competition = matches[0] ?? null;
    if (competition) {
      assert.equal(competition.code, config.code);
      assert.equal(competition.countryId, country.id);
      assert.equal(competition.targetType, 'CLUB');
      for (const edition of competition.editions) {
        const source = config.patches.find((row) => row.name === edition.name);
        assert.ok(source, `非计划届次${competition.code}:${edition.name}`);
        assert.equal(
          new Set(edition.standings.map((r) => r.placement)).size,
          edition.standings.length
        );
        for (const row of edition.standings) {
          assert.equal(row.countryId, null);
          assert.equal(row.standingOrder, 0);
          assert.ok(
            source.standings.some(
              (s) => s.clubName === row.club?.name && s.placement === row.placement
            ),
            `${edition.name}已有名次冲突`
          );
        }
      }
    }
    existing.push(competition);
  }
  return { country, confederation, clubs, existing };
}

async function protectedData(db: Prisma.TransactionClient, clubIds: string[]) {
  const clubs = (await db.club.findMany(ordered)).map((row) =>
    Object.fromEntries(
      Object.entries(row).filter(
        ([key]) =>
          !clubIds.includes(row.id) ||
          !['baseHonorScore', 'honorScore', 'trophyCount', 'championCount', 'updatedAt'].includes(
            key
          )
      )
    )
  );
  const rows = await Promise.all([
    db.country.findMany(ordered),
    db.countrySuccessor.findMany({
      orderBy: [{ historicalCountryId: 'asc' }, { successorCountryId: 'asc' }]
    }),
    db.competition.findMany({
      ...ordered,
      where: { code: { notIn: codes } },
      include: { editions: { ...ordered, include: { standings: ordered } } }
    }),
    db.competitionScopeCountry.findMany({
      where: { competition: { code: { notIn: codes } } },
      orderBy: [{ competitionId: 'asc' }, { countryId: 'asc' }]
    }),
    db.competitionScopeConfederation.findMany({
      where: { competition: { code: { notIn: codes } } },
      orderBy: [{ competitionId: 'asc' }, { confederationId: 'asc' }]
    }),
    db.player.findMany(ordered),
    db.playerCareer.findMany(ordered),
    db.playerTeamHonor.findMany(ordered),
    db.playerHonor.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } }),
    db.clubHonor.findMany(ordered),
    db.clubSeasonLink.findMany(ordered),
    db.awardRecipient.findMany(ordered),
    db.confederation.findMany(ordered)
  ]);
  return digest([clubs, ...rows]);
}

async function verify(db: Prisma.TransactionClient) {
  const plan = await preflight(db);
  const service = new ClubsService(
    db as PrismaService,
    new CatalogStatsService(db as PrismaService)
  );
  for (const config of configs) {
    const competition = await db.competition.findUniqueOrThrow({
      where: { code: config.code },
      include: {
        scopeCountries: true,
        scopeConfederations: true,
        editions: { include: { standings: { include: { club: true } } } }
      }
    });
    for (const key of Object.keys(config.profile) as Array<keyof typeof config.profile>)
      assert.deepEqual(competition[key], config.profile[key], `${config.code}:${key}`);
    assert.equal(competition.countryId, plan.country.id);
    assert.equal(competition.confederationId, plan.confederation.id);
    assert.deepEqual(
      competition.scopeCountries.map((r) => r.countryId),
      [plan.country.id]
    );
    assert.equal(competition.scopeConfederations.length, 0);
    assert.equal(competition.editions.length, config.expected.editions);
    validateRows(
      config,
      competition.editions.flatMap((edition) =>
        edition.standings.map((row) => ({ placement: row.placement, clubName: row.club?.name }))
      )
    );
    for (const source of config.patches) {
      const edition = competition.editions.find((r) => r.name === source.name);
      assert.ok(edition);
      for (const key of [
        'season',
        'year',
        'quantity',
        'host',
        'externalUrl',
        'remark',
        'standingMode',
        'championShare',
        'championGroupKey',
        'includeInStats'
      ] as const)
        assert.deepEqual(edition[key], source[key], `${config.code}:${source.name}:${key}`);
      assert.deepEqual(
        edition.standings.map((r) => [r.placement, r.club?.name, r.remark]).sort(),
        source.standings.map((r) => [r.placement, r.clubName, r.remark]).sort()
      );
    }
    const [summary, detail] = await Promise.all([
      service.findHonorSummary({ competitionId: competition.id, pageSize: '100' }),
      new CompetitionsService(db as PrismaService).findOne(competition.id)
    ]);
    assert.equal(summary.total, config.clubs.length);
    assert.equal(detail.editions.length, config.expected.editions);
    assert.equal(
      round(summary.items.reduce((sum, row) => sum + row.honorScore, 0)),
      round(Object.values(config.scores).reduce((sum, score) => sum + score, 0))
    );
    for (const row of summary.items) {
      assert.deepEqual(
        [row.championCount, row.runnerUpCount, row.thirdPlaceCount],
        config.counts[row.name]
      );
      assert.equal(row.honorScore, config.scores[row.name]);
    }
  }
  const clubIds = plan.clubs.map((club) => club.id);
  const [computed, stats] = await Promise.all([
    service['getClubHonorSummaryStats'](clubIds),
    new CatalogStatsService(db as PrismaService).getClubStandingStats(clubIds)
  ]);
  for (const club of plan.clubs) {
    assert.equal(club.baseHonorScore, computed.get(club.id)!.baseHonorScore);
    assert.equal(club.honorScore, computed.get(club.id)!.honorScore);
    assert.equal(club.trophyCount, stats.get(club.id)!.trophyCount);
    assert.equal(club.championCount, stats.get(club.id)!.championCount);
    const groups = (await service['getClubHonorGroups'](club.id)).filter((g) =>
      codes.includes(g.competition.code)
    );
    assert.equal(groups.length, 1, '维列兹详情只显示有其荣誉的联邦甲分组');
    assert.equal(groups[0].competition.code, configs[0].code);
    assert.deepEqual(
      placements.map(
        (p) => groups[0].placements[p as keyof (typeof groups)[0]['placements']].length
      ),
      [2, 2, 1]
    );
  }
  console.log(
    '回读通过：联邦甲26届5条、塞族甲24届0条；维列兹2冠2亚1季2.05分，详情分组及缓存一致。'
  );
}

async function verifyLists() {
  for (const config of configs) {
    const result = await new CompetitionsService(prisma as PrismaService).findAll({
      keyword: config.code,
      targetType: 'CLUB'
    });
    assert.equal(result.total, 1);
    assert.equal(result.items[0].code, config.code);
    assert.equal(result.items[0].shortName, config.profile.shortName);
  }
  console.log('赛事列表回读通过：两项独立俱乐部赛事均可检索。');
}

async function main() {
  validateData();
  if (process.argv.includes('--validate-data')) {
    console.log('静态校验通过：两项50届、5条荣誉，分摊与球队映射正确。');
    return;
  }
  if (process.argv.includes('--verify-only')) {
    await verify(prisma);
    return verifyLists();
  }
  const apply = process.argv.includes('--apply') && !process.argv.includes('--validate-only');
  await prisma.$transaction(
    async (tx) => {
      const plan = await preflight(tx);
      if (!apply) {
        for (let i = 0; i < configs.length; i++)
          if (plan.existing[i])
            await runCompetitionPatchSeed({
              prisma: tx as PrismaClient,
              patches: configs[i].patches,
              expected: configs[i].expected,
              validateOnly: true,
              completedMessage: ''
            });
        console.log(
          `预检通过：现有目标赛事${plan.existing.filter(Boolean).length}项；拟录入两项50届、维列兹5条2.05分。`
        );
        return;
      }
      if (plan.existing.every(Boolean)) {
        await verify(tx);
        console.log('两项赛事已完整录入，无须重复写入，writes=0。');
        return;
      }
      const ids = plan.clubs.map((club) => club.id);
      const before = await protectedData(tx, ids);
      const backup = `/private/tmp/bosnia-second-leagues-before-${Date.now()}.json`;
      await writeFile(
        backup,
        JSON.stringify(
          { competitions: plan.existing, clubs: plan.clubs, protectedDigest: before },
          null,
          2
        ),
        { mode: 0o600 }
      );
      console.log(`本批变更前快照：${backup}`);
      for (const config of configs) {
        const competition = await tx.competition.upsert({
          where: { code: config.code },
          create: {
            code: config.code,
            ...config.profile,
            countryId: plan.country.id,
            confederationId: plan.confederation.id
          },
          update: {
            ...config.profile,
            countryId: plan.country.id,
            confederationId: plan.confederation.id
          }
        });
        await tx.competitionScopeCountry.upsert({
          where: {
            competitionId_countryId: { competitionId: competition.id, countryId: plan.country.id }
          },
          create: { competitionId: competition.id, countryId: plan.country.id },
          update: {}
        });
      }
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches,
        expected: { editions: 50, standings: 5 },
        validateOnly: false,
        completedMessage: '波黑两项第二级别联赛及维列兹5条荣誉录入完成。'
      });
      const catalog = new CatalogStatsService(tx as PrismaService);
      const service = new ClubsService(tx as PrismaService, catalog);
      const [computed, stats] = await Promise.all([
        service['getClubHonorSummaryStats'](ids),
        catalog.getClubStandingStats(ids)
      ]);
      for (const club of plan.clubs) {
        const summary = computed.get(club.id)!;
        assert.equal(summary.bonusHonorScore, club.bonusHonorScore ?? 0);
        const data = {
          baseHonorScore: summary.baseHonorScore,
          honorScore: summary.honorScore,
          trophyCount: stats.get(club.id)!.trophyCount,
          championCount: stats.get(club.id)!.championCount
        };
        if (Object.entries(data).some(([key, value]) => club[key as keyof typeof club] !== value))
          await tx.club.update({ where: { id: club.id }, data });
        const beforeCount = await tx.competitionStanding.count({
          where: { clubId: club.id, edition: { competition: { code: { in: codes } } } }
        });
        assert.equal(beforeCount, 5);
      }
      await verify(tx);
      assert.equal(
        await protectedData(tx, ids),
        before,
        '其他赛事、球队资料、球员关联和计分规则不得改变'
      );
      for (const existing of plan.existing)
        if (existing) {
          const editionIds = existing.editions.map((e) => e.id);
          const standingIds = existing.editions.flatMap((e) => e.standings.map((r) => r.id));
          assert.equal(
            await tx.competitionEdition.count({ where: { id: { in: editionIds } } }),
            editionIds.length
          );
          assert.equal(
            await tx.competitionStanding.count({ where: { id: { in: standingIds } } }),
            standingIds.length
          );
        }
      console.log('边界核验通过：只写两项赛事及维列兹荣誉缓存，未新增球队或球员奖杯。');
    },
    { timeout: 60000, isolationLevel: 'RepeatableRead' }
  );
  if (apply) await verifyLists();
}

void runSeed(prisma, main);
