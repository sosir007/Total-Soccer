import assert from 'node:assert/strict';
import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient
} from '@prisma/client';
import {
  runCompetitionPatchSeed,
  runCompetitionSeed,
  runSeed
} from '../../../../helpers/competition-seed.js';
import { CONFEDERATION_SEEDS, pickSeedCountries } from '../../../../helpers/seed-data.js';
import {
  QATAR_SECOND_DIVISION_CLUBS,
  QATAR_SECOND_DIVISION_CODE,
  QATAR_SECOND_DIVISION_EXPECTED_COUNTS,
  QATAR_SECOND_DIVISION_METADATA,
  QATAR_SECOND_DIVISION_PATCHES,
  QATAR_SECOND_DIVISION_URL
} from '../../../../data/competition-results/club/domestic/qatar-second-division.js';

const prisma = new PrismaClient();
const expected = { editions: 40, standings: 2 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];

function validateData() {
  assert.equal(QATAR_SECOND_DIVISION_PATCHES.length, expected.editions);
  assert.equal(
    QATAR_SECOND_DIVISION_PATCHES.flatMap((edition) => edition.standings).length,
    expected.standings
  );
  const expectedSeasons = Array.from({ length: 47 }, (_, index) => 1979 + index)
    .filter((start) => ![1985, 1987, 1989, 1990, 1991, 1992, 1993].includes(start))
    .map((start) => `${start}-${String(start + 1).slice(-2)}`);
  assert.deepEqual(
    QATAR_SECOND_DIVISION_PATCHES.map((edition) => edition.season),
    expectedSeasons
  );
  assert.deepEqual(
    QATAR_SECOND_DIVISION_PATCHES.filter((edition) => edition.standings.length).map(
      (edition) => edition.season
    ),
    ['1988-89', '2014-15']
  );
  for (const edition of QATAR_SECOND_DIVISION_PATCHES) {
    assert.equal(edition.name, edition.season);
    assert.equal(edition.year, Number(edition.season!.slice(0, 4)) + 1);
    assert.equal(edition.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(edition.quantity, null);
    assert.equal(edition.championGroupKey, null);
    assert.equal(edition.championShare, null);
    assert.equal(edition.externalUrl, 'https://www.rsssf.org/tablesq/qat2champ.html');
    for (const standing of edition.standings) {
      assert.equal(standing.clubName, '赖扬');
      assert.equal(standing.placement, 'CHAMPION');
      assert.equal(standing.standingOrder, 0);
    }
  }
  assert.deepEqual(
    placements.map(
      (placement) =>
        QATAR_SECOND_DIVISION_PATCHES.flatMap((edition) => edition.standings).filter(
          (standing) => standing.placement === placement
        ).length
    ),
    [2, 0, 0]
  );
  assert.deepEqual(QATAR_SECOND_DIVISION_EXPECTED_COUNTS, { 赖扬: [2, 0, 0], 萨德: [0, 0, 0] });
}

async function verifyRule() {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_2_LEAGUE' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '国内');
  assert.equal(rule.level, '二级');
  assert.equal(rule.format, '联赛');
  assert.equal(rule.scopeType, 'COUNTRY');
  assert.equal(rule.enabled, true);
  assert.equal(rule.placementScope, 'LEAGUE_TOP_THREE');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.qualityCoefficient, 0.5);
  assert.equal(rule.coefficient, 1);
  assert.deepEqual([rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore], [2, 0.8, 0.5]);
  assert.equal(rule.coefficients.filter((row) => row.country?.uid === '132').length, 0);
}

async function preflight() {
  for (const club of QATAR_SECOND_DIVISION_CLUBS) {
    const rows = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      include: { countryRef: true }
    });
    assert.equal(rows.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(rows[0].uid, club.uid);
    assert.equal(rows[0].name, club.name);
    assert.equal(rows[0].countryRef?.uid, '132');
  }
  const competitions = await prisma.competition.findMany({
    where: {
      OR: [
        { code: QATAR_SECOND_DIVISION_CODE },
        { name: QATAR_SECOND_DIVISION_METADATA.name },
        { name: '卡塔尔足球乙级联赛' },
        { englishName: 'Qatari Second Division' },
        { englishName: 'Qatar Second Division' },
        { englishName: 'Qatargas League' },
        { shortName: '卡甲', country: { uid: '132' } }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(competitions.length <= 1, '存在重复卡塔尔第二级别赛事');
  if (competitions[0]) {
    assert.equal(competitions[0].code, QATAR_SECOND_DIVISION_CODE, '同名赛事编码不同，停止录入');
    for (const edition of competitions[0].editions) {
      const source = QATAR_SECOND_DIVISION_PATCHES.find((patch) => patch.name === edition.name);
      assert.ok(source, `不覆盖本批以外届次：${edition.name}`);
      for (const standing of edition.standings) {
        assert.ok(
          source.standings.some(
            (row) =>
              row.clubName === standing.club?.name &&
              row.placement === standing.placement &&
              row.standingOrder === standing.standingOrder
          ),
          `${edition.name}已有不同球队或名次`
        );
      }
    }
    await runCompetitionPatchSeed({
      prisma,
      patches: QATAR_SECOND_DIVISION_PATCHES,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  await verifyRule();
  console.log('预检通过：赖扬、萨德UID和国家一致，沿用国内二级联赛及卡塔尔默认0.5系数。');
}

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: QATAR_SECOND_DIVISION_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '卡塔尔足球甲级联赛');
  assert.equal(competition.shortName, '卡甲');
  assert.equal(competition.englishName, 'Qatari Second Division');
  assert.equal(competition.externalUrl, QATAR_SECOND_DIVISION_URL);
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.country?.uid, '132');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.uid),
    ['132']
  );
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '二级');
  assert.equal(competition.format, '联赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.DISCONTINUED);
  assert.equal(competition.sortOrder, 1320);
  assert.equal(competition.enabled, true);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.editions.length, expected.editions);
  const standings = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(standings.length, expected.standings);
  assert.equal(new Set(standings.map((row) => row.clubId)).size, 1);
  assert.deepEqual(
    Object.fromEntries(
      QATAR_SECOND_DIVISION_CLUBS.map((club) => [
        club.name,
        placements.map(
          (placement) =>
            standings.filter((row) => row.club?.name === club.name && row.placement === placement)
              .length
        )
      ])
    ),
    QATAR_SECOND_DIVISION_EXPECTED_COUNTS
  );
  for (const source of QATAR_SECOND_DIVISION_PATCHES) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition, `缺少届次${source.name}`);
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
    ] as const) {
      assert.equal(edition[key], source[key], `${source.name}:${key}`);
    }
    assert.deepEqual(
      edition.standings
        .map((row) => [row.club?.name, row.placement, row.standingOrder, row.remark])
        .sort(),
      source.standings
        .map((row) => [row.clubName, row.placement, row.standingOrder, row.remark])
        .sort()
    );
  }
  await verifyRule();
  console.log(
    '回读通过：卡塔尔甲级联赛40个授冠赛季，赖扬1988-89、2014-15两次冠军共2分；亚季军资料未完整。'
  );
}

async function main() {
  validateData();
  if (process.argv.includes('--verify-only')) return verify();
  const validateOnly = process.argv.includes('--validate-only');
  if (!validateOnly) await preflight();
  if (process.argv.includes('--preflight-only')) return;
  const before = validateOnly
    ? null
    : {
        clubs: await prisma.club.count(),
        playerHonors: await prisma.playerTeamHonor.count(),
        editions: await prisma.competitionEdition.findMany({
          where: { competition: { code: QATAR_SECOND_DIVISION_CODE } },
          select: { id: true }
        }),
        standings: await prisma.competitionStanding.findMany({
          where: { edition: { competition: { code: QATAR_SECOND_DIVISION_CODE } } },
          select: { id: true }
        })
      };
  const profile = {
    name: QATAR_SECOND_DIVISION_METADATA.name,
    englishName: 'Qatari Second Division',
    shortName: '卡甲',
    alias: '卡塔尔足球乙级联赛、卡塔尔乙级联赛、卡乙、Qatar Second Division、Qatargas League',
    externalUrl: QATAR_SECOND_DIVISION_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '二级',
    format: '联赛',
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    description:
      '卡塔尔历史第二级别足球联赛，1979-80创办；中文沿用卡塔尔足球甲级联赛，别称卡塔尔足球乙级联赛。记录至2025-26，2026-27由新设QSL 2取代；仅补已核实的库内球队荣誉，未知名次留空。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${QATAR_SECOND_DIVISION_METADATA.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: QATAR_SECOND_DIVISION_METADATA.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 1320
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['卡塔尔']),
    clubs: validateOnly ? QATAR_SECOND_DIVISION_CLUBS : [],
    competition: {
      code: QATAR_SECOND_DIVISION_CODE,
      primaryCountryName: '卡塔尔',
      create: { code: QATAR_SECOND_DIVISION_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['卡塔尔'] },
    editions: validateOnly ? QATAR_SECOND_DIVISION_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '卡塔尔足球甲级联赛赛事本体已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: QATAR_SECOND_DIVISION_PATCHES,
    expected,
    completedMessage: '卡甲40个授冠赛季及赖扬两次冠军荣誉录入完成。'
  });
  await verify();
  assert.equal(await prisma.club.count(), before!.clubs, '不得新建球队');
  assert.equal(await prisma.playerTeamHonor.count(), before!.playerHonors, '不得自动给球员加荣誉');
  assert.equal(
    await prisma.competitionEdition.count({
      where: { id: { in: before!.editions.map((row) => row.id) } }
    }),
    before!.editions.length,
    '不得重建已有届次'
  );
  assert.equal(
    await prisma.competitionStanding.count({
      where: { id: { in: before!.standings.map((row) => row.id) } }
    }),
    before!.standings.length,
    '不得重建已有名次'
  );
  console.log('边界核对通过：未新增俱乐部或球员奖杯，已有届次及名次ID保留。');
}

void runSeed(prisma, main);
