import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import {
  runCompetitionPatchSeed,
  runCompetitionSeed,
  runSeed
} from '../../../../helpers/competition-seed.js';
import { CONFEDERATION_SEEDS, pickSeedCountries } from '../../../../helpers/seed-data.js';
import {
  QATAR_STARS_LEAGUE_CLUBS as clubs,
  QATAR_STARS_LEAGUE_CODE as code,
  QATAR_STARS_LEAGUE_METADATA as metadata,
  QATAR_STARS_LEAGUE_PATCHES as patches,
  QATAR_STARS_LEAGUE_URL as url
} from '../../../../data/competition-results/club/domestic/qatar-stars-league.js';

const prisma = new PrismaClient();
const expected = { editions: 54, standings: 57 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const counts: Record<string, number[]> = { 萨德: [18, 7, 7], 赖扬: [8, 8, 9] };

async function verifyRule() {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_1_LEAGUE' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.equal(rule.enabled, true);
  assert.equal(rule.placementScope, 'LEAGUE_TOP_THREE');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.qualityCoefficient, 0.5);
  assert.equal(rule.coefficient, 1);
  assert.deepEqual([rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore], [8, 3.2, 2]);
  assert.equal(rule.coefficients.filter((row) => row.country?.uid === '132').length, 0);
}

function validateData() {
  assert.equal(patches.length, expected.editions);
  assert.equal(patches.flatMap((p) => p.standings).length, expected.standings);
  assert.deepEqual(
    patches.map((p) => p.year),
    Array.from({ length: 54 }, (_, i) => 1973 + i)
  );
  assert.equal(patches.find((p) => p.season === '1974-75')!.standings.length, 0);
  assert.deepEqual(
    patches.find((p) => p.season === '2004-05')!.standings.map((s) => [s.clubName, s.placement]),
    [['赖扬', 'RUNNER_UP']]
  );
  assert.deepEqual(
    patches.find((p) => p.season === '2025-26')!.standings.map((s) => [s.clubName, s.placement]),
    [
      ['萨德', 'CHAMPION'],
      ['赖扬', 'THIRD_PLACE']
    ]
  );
  for (const club of clubs)
    assert.deepEqual(
      placements.map(
        (place) =>
          patches
            .flatMap((p) => p.standings)
            .filter((s) => s.clubName === club.name && s.placement === place).length
      ),
      counts[club.name]
    );
}

async function preflight() {
  validateData();
  for (const club of clubs) {
    const rows = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      include: { countryRef: true }
    });
    assert.equal(rows.length, 1);
    assert.equal(rows[0].uid, club.uid);
    assert.equal(rows[0].name, club.name);
    assert.equal(rows[0].countryRef?.uid, '132');
  }
  const existing = await prisma.competition.findMany({
    where: { OR: [{ code }, { name: metadata.name }, { englishName: 'Qatar Stars League' }] },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(existing.length <= 1, '存在重复赛事');
  if (existing[0]) {
    assert.equal(existing[0].code, code);
    for (const edition of existing[0].editions) {
      const patch = patches.find((p) => p.name === edition.name);
      assert.ok(patch, '不覆盖本批以外届次');
      for (const standing of edition.standings)
        assert.ok(
          patch.standings.some(
            (s) => s.clubName === standing.club?.name && s.placement === standing.placement
          ),
          '不覆盖已有不同名次'
        );
    }
    await runCompetitionPatchSeed({
      prisma,
      patches,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  await verifyRule();
  console.log('预检通过：仅库内2队，54个赛季标签、57条已核实荣誉；早期未知亚季军留空。');
}

async function verify() {
  validateData();
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '卡塔尔星级联赛');
  assert.equal(competition.shortName, '卡塔尔星联');
  assert.equal(competition.englishName, 'Qatar Stars League');
  assert.equal(competition.targetType, 'CLUB');
  assert.equal(competition.scopeType, 'COUNTRY');
  assert.equal(competition.country?.uid, '132');
  assert.deepEqual(
    competition.scopeCountries.map((r) => r.country.uid),
    ['132']
  );
  assert.equal(competition.level, '一级');
  assert.equal(competition.category, '国内');
  assert.equal(competition.format, '联赛');
  assert.equal(competition.enabled, true);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.editions.length, 54);
  assert.equal(competition.editions.flatMap((e) => e.standings).length, 57);
  for (const patch of patches) {
    const edition = competition.editions.find((e) => e.name === patch.name);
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
      'championGroupKey'
    ] as const)
      assert.equal(edition[key], patch[key], `${patch.name}:${key}`);
    assert.deepEqual(
      edition.standings.map((s) => [s.club?.name, s.placement, s.remark]).sort(),
      patch.standings.map((s) => [s.clubName, s.placement, s.remark]).sort()
    );
    for (const row of edition.standings) {
      assert.equal(row.countryId, null);
      assert.equal(row.club?.uid, clubs.find((c) => c.name === row.club?.name)?.uid);
    }
  }
  await verifyRule();
  console.log('回读通过：萨德18冠7亚7季，赖扬8冠8亚9季；实际分值4/1.6/1。');
}

async function main() {
  if (process.argv.includes('--verify-only')) return verify();
  await preflight();
  if (process.argv.includes('--validate-only')) return;
  const before = {
    clubs: await prisma.club.count(),
    playerHonors: await prisma.playerTeamHonor.count()
  };
  const profile = {
    name: metadata.name,
    englishName: 'Qatar Stars League',
    shortName: '卡塔尔星联',
    alias:
      'Qatar League、Q-League、QNB Stars League、Expo Stars League、Ooredoo Stars League、Doha Bank Stars League',
    externalUrl: url,
    targetType: 'CLUB' as const,
    scopeType: 'COUNTRY' as const,
    category: '国内',
    level: '一级',
    format: '联赛',
    lifecycleStatus: 'CURRENT' as const,
    description:
      '卡塔尔最高级别俱乐部足球联赛，正式历史从1972-73赛季起。职业化及赞助商改名不另拆赛事；非正式早期锦标赛不纳入，名次采用最终联赛排名。',
    dataComplete: false,
    dataUpdatedAt: new Date('2026-12-11T00:00:00Z'),
    dataRemark: metadata.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 1320
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['卡塔尔']),
    clubs: [],
    competition: {
      code,
      primaryCountryName: '卡塔尔',
      create: { code, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['卡塔尔'] },
    editions: [],
    buildStandings: () => [],
    expected: { editions: 0, standings: 0 },
    completedMessage: '卡塔尔星级联赛本体已建立。'
  });
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: '卡塔尔星级联赛54个赛季及57条已核实荣誉录入完成。'
  });
  await verify();
  assert.equal(await prisma.club.count(), before.clubs, '不得新建球队');
  assert.equal(await prisma.playerTeamHonor.count(), before.playerHonors, '不得自动给球员加荣誉');
}

void runSeed(prisma, main);
