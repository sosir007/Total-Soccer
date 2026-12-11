import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import {
  runCompetitionPatchSeed,
  runCompetitionSeed,
  runSeed
} from '../../../../helpers/competition-seed.js';
import { CONFEDERATION_SEEDS, pickSeedCountries } from '../../../../helpers/seed-data.js';
import {
  QATAR_EMIR_CUP_CLUBS as clubs,
  QATAR_EMIR_CUP_CODE as code,
  QATAR_EMIR_CUP_EXPECTED_COUNTS as counts,
  QATAR_EMIR_CUP_METADATA as metadata,
  QATAR_EMIR_CUP_PATCHES as patches,
  QATAR_EMIR_CUP_URL as url
} from '../../../../data/competition-results/club/domestic/qatar-emir-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 54, standings: 49 };
const placements = ['CHAMPION', 'RUNNER_UP'];

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [25, 24]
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
    patches.map((patch) => patch.year),
    Array.from({ length: 54 }, (_, i) => 1973 + i)
  );
  for (const patch of patches) {
    assert.equal(patch.name, `${patch.year! - 1}-${String(patch.year).slice(-2)}`);
    assert.equal(patch.season, patch.name);
    assert.equal(patch.standingMode, 'FINAL_ONLY');
    assert.equal(patch.championShare, null);
    assert.equal(patch.championGroupKey, null);
    assert.ok(patch.externalUrl?.startsWith('https://www.qfa.qa/'));
    for (const row of patch.standings) {
      assert.ok(placements.includes(row.placement));
      assert.equal(row.standingOrder, 0);
    }
  }
  const seasons: Record<string, number[][]> = {
    萨德: [
      [
        1975, 1977, 1982, 1985, 1986, 1988, 1991, 1994, 2000, 2001, 2003, 2005, 2007, 2014, 2015,
        2017, 2020, 2021, 2024
      ],
      [1974, 1983, 1987, 1993, 2002, 2012, 2013, 2016, 2019, 2023, 2026]
    ],
    赖扬: [
      [1999, 2004, 2006, 2010, 2011, 2013],
      [1973, 1977, 1982, 1991, 1992, 1996, 1997, 2000, 2009, 2017, 2018, 2021, 2025]
    ]
  };
  for (const [name, years] of Object.entries(seasons)) {
    placements.forEach((placement, index) => {
      assert.deepEqual(
        patches
          .filter((patch) =>
            patch.standings.some((row) => row.clubName === name && row.placement === placement)
          )
          .map((patch) => patch.year),
        years[index],
        `${name}:${placement}`
      );
    });
  }
  validateCounts(patches.flatMap((patch) => patch.standings));
}

async function verifyRule() {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_1_CUP' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '国内');
  assert.equal(rule.level, '一级');
  assert.equal(rule.format, '杯赛');
  assert.equal(rule.scopeType, 'COUNTRY');
  assert.equal(rule.enabled, true);
  assert.equal(rule.placementScope, 'TOP_TWO');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.qualityCoefficient, 0.5);
  assert.equal(rule.coefficient, 1);
  assert.deepEqual([rule.championScore, rule.runnerUpScore], [3, 1.5]);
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
        { englishName: 'Amir Cup' },
        { englishName: 'Emir of Qatar Cup' },
        { shortName: '埃米尔杯', country: { uid: '132' } }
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
  console.log('预检通过：仅库内萨德、赖扬，沿用国内一级杯赛及卡塔尔默认0.5系数。');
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
  assert.equal(competition.name, '卡塔尔埃米尔杯');
  assert.equal(competition.shortName, '埃米尔杯');
  assert.equal(competition.englishName, 'Amir Cup');
  assert.equal(competition.externalUrl, url);
  assert.equal(competition.targetType, 'CLUB');
  assert.equal(competition.scopeType, 'COUNTRY');
  assert.equal(competition.country?.uid, '132');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.uid),
    ['132']
  );
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '一级');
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
  console.log('回读通过：埃米尔杯54届，萨德19冠11亚、赖扬6冠13亚，共49条；实际冠亚军1.5/0.75分。');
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
    englishName: 'Amir Cup',
    shortName: '埃米尔杯',
    alias: 'Emir Cup、Emir of Qatar Cup、Amir of Qatar Cup、卡塔尔酋长杯',
    externalUrl: url,
    targetType: 'CLUB' as const,
    scopeType: 'COUNTRY' as const,
    category: '国内',
    level: '一级',
    format: '杯赛',
    lifecycleStatus: 'CURRENT' as const,
    description:
      '卡塔尔足协主办的主要全国杯赛，1972-73创办，现面向甲乙级俱乐部。Emir Cup与Amir Cup统一建档，与卡塔尔杯、QSL杯及谢赫贾西姆杯独立；仅记录决赛冠亚军。',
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
    completedMessage: '卡塔尔埃米尔杯赛事本体已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: '埃米尔杯54届及库内两队49条冠亚军荣誉录入完成。'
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
