import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import {
  runCompetitionPatchSeed,
  runCompetitionSeed,
  runSeed
} from '../../../../helpers/competition-seed.js';
import { CONFEDERATION_SEEDS, pickSeedCountries } from '../../../../helpers/seed-data.js';
import {
  QATAR_QSL_CUP_CLUBS as clubs,
  QATAR_QSL_CUP_CODE as code,
  QATAR_QSL_CUP_EXPECTED_COUNTS as counts,
  QATAR_QSL_CUP_METADATA as metadata,
  QATAR_QSL_CUP_PATCHES as patches,
  QATAR_QSL_CUP_URL as url
} from '../../../../data/competition-results/club/domestic/qatar-qsl-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 14, standings: 6 };
const placements = ['CHAMPION', 'RUNNER_UP'];

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [3, 3]
  );
  for (const club of clubs) {
    assert.deepEqual(
      placements.map(
        (placement) =>
          rows.filter((row) => row.clubName === club.name && row.placement === placement).length
      ),
      counts[club.name],
      club.name
    );
  }
}

function validateData() {
  assert.equal(patches.length, expected.editions);
  assert.equal(patches.flatMap((patch) => patch.standings).length, expected.standings);
  assert.deepEqual(
    patches.map((patch) => patch.season),
    Array.from({ length: 17 }, (_, i) => 2009 + i)
      .filter((year) => year < 2014 || year > 2016)
      .map((year) => `${year}-${String(year + 1).slice(-2)}`)
  );
  for (const patch of patches) {
    assert.equal(patch.name, patch.season);
    assert.equal(patch.year, Number(patch.season!.slice(0, 4)) + 1);
    assert.equal(patch.standingMode, 'FINAL_ONLY');
    assert.equal(patch.championShare, null);
    assert.equal(patch.championGroupKey, null);
    assert.match(patch.externalUrl!, /^https:\/\/www\.qsl\.qa\/en\/qsl_cup\/archives\?id=\d+$/);
    for (const row of patch.standings) {
      assert.ok(placements.includes(row.placement));
      assert.equal(row.standingOrder, 0);
    }
  }
  const seasons: Record<string, string[][]> = {
    萨德: [['2010-11', '2019-20'], ['2013-14']],
    赖扬: [['2025-26'], ['2017-18', '2020-21']]
  };
  for (const [name, seasonsByPlacement] of Object.entries(seasons)) {
    placements.forEach((placement, index) => {
      assert.deepEqual(
        patches
          .filter((patch) =>
            patch.standings.some((row) => row.clubName === name && row.placement === placement)
          )
          .map((patch) => patch.season),
        seasonsByPlacement[index],
        `${name}:${placement}`
      );
    });
  }
  const latest = patches.find((patch) => patch.season === '2025-26')!;
  assert.equal(latest.quantity, 20);
  assert.deepEqual(
    latest.standings.map((row) => [row.clubName, row.placement]),
    [['赖扬', 'CHAMPION']]
  );
  validateCounts(patches.flatMap((patch) => patch.standings));
}

async function verifyRule() {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_2_CUP' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '国内');
  assert.equal(rule.level, '二级');
  assert.equal(rule.format, '杯赛');
  assert.equal(rule.scopeType, 'COUNTRY');
  assert.equal(rule.enabled, true);
  assert.equal(rule.placementScope, 'TOP_TWO');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.qualityCoefficient, 0.5);
  assert.equal(rule.coefficient, 1);
  assert.deepEqual([rule.championScore, rule.runnerUpScore], [2, 1]);
  assert.equal(rule.coefficients.filter((row) => row.country?.uid === '132').length, 0);
}

async function preflight() {
  for (const club of clubs) {
    const rows = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      include: { countryRef: true }
    });
    assert.equal(rows.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(rows[0].uid, club.uid);
    assert.equal(rows[0].name, club.name);
    assert.equal(rows[0].countryRef?.uid, '132');
  }
  const existing = await prisma.competition.findMany({
    where: {
      OR: [
        { code },
        { name: metadata.name },
        { englishName: 'QSL Cup' },
        { englishName: 'Qatari Stars Cup' },
        { englishName: 'Qatar Stars Cup' },
        { englishName: 'Ooredoo Cup' },
        { shortName: '卡塔尔明星杯', country: { uid: '132' } }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(existing.length <= 1, '存在重复赛事');
  if (existing[0]) {
    assert.equal(existing[0].code, code, '同名赛事编码不同，停止录入');
    for (const edition of existing[0].editions) {
      const patch = patches.find((row) => row.name === edition.name);
      assert.ok(patch, '不覆盖本批以外届次');
      for (const standing of edition.standings) {
        assert.ok(
          patch.standings.some(
            (row) =>
              row.clubName === standing.club?.name &&
              row.placement === standing.placement &&
              row.standingOrder === standing.standingOrder
          ),
          '不覆盖已有不同球队或名次'
        );
      }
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
  console.log('预检通过：仅库内萨德、赖扬，沿用国内二级杯赛及卡塔尔默认0.5系数。');
}

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '卡塔尔明星杯');
  assert.equal(competition.shortName, '卡塔尔明星杯');
  assert.equal(competition.englishName, 'QSL Cup');
  assert.equal(competition.externalUrl, url);
  assert.equal(competition.targetType, 'CLUB');
  assert.equal(competition.scopeType, 'COUNTRY');
  assert.equal(competition.country?.uid, '132');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.uid),
    ['132']
  );
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '二级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.lifecycleStatus, 'CURRENT');
  assert.equal(competition.sortOrder, 1320);
  assert.equal(competition.enabled, true);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.editions.length, expected.editions);
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((row) => row.clubId)).size, 2);
  validateCounts(rows.map((row) => ({ placement: row.placement, clubName: row.club?.name })));
  for (const patch of patches) {
    const edition = competition.editions.find((row) => row.name === patch.name);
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
    ] as const) {
      assert.equal(edition[key], patch[key], `${patch.name}:${key}`);
    }
    assert.deepEqual(
      edition.standings
        .map((row) => [row.club?.name, row.placement, row.standingOrder, row.remark])
        .sort(),
      patch.standings
        .map((row) => [row.clubName, row.placement, row.standingOrder, row.remark])
        .sort()
    );
    for (const standing of edition.standings) {
      assert.equal(standing.countryId, null);
      assert.equal(
        standing.club?.uid,
        clubs.find((club) => club.name === standing.club?.name)?.uid
      );
    }
  }
  await verifyRule();
  console.log('回读通过：明星杯14届，萨德2冠1亚、赖扬1冠2亚，共6条；实际冠亚军1/0.5分。');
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
          where: { competition: { code } },
          select: { id: true }
        }),
        standings: await prisma.competitionStanding.findMany({
          where: { edition: { competition: { code } } },
          select: { id: true }
        })
      };
  const profile = {
    name: metadata.name,
    englishName: 'QSL Cup',
    shortName: '卡塔尔明星杯',
    alias: 'Qatari Stars Cup、Qatar Stars Cup、Ooredoo Cup、QSL Cup',
    externalUrl: url,
    targetType: 'CLUB' as const,
    scopeType: 'COUNTRY' as const,
    category: '国内',
    level: '二级',
    format: '杯赛',
    lifecycleStatus: 'CURRENT' as const,
    description:
      'QSL主办的联赛杯，2009-10创办，Qatari Stars Cup、Ooredoo Cup与QSL Cup统一建档。2014-15至2016-17停办，2025-26扩至甲乙级20队；与埃米尔杯、卡塔尔杯独立，仅记录决赛冠亚军。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: metadata.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 1320
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['卡塔尔']),
    clubs: validateOnly ? clubs : [],
    competition: {
      code,
      primaryCountryName: '卡塔尔',
      create: { code, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['卡塔尔'] },
    editions: validateOnly ? patches : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '卡塔尔明星杯赛事本体已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: '明星杯14届及库内两队6条冠亚军荣誉录入完成。'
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
