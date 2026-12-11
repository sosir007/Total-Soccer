import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import {
  runCompetitionPatchSeed,
  runCompetitionSeed,
  runSeed
} from '../../../../helpers/competition-seed.js';
import { CONFEDERATION_SEEDS, pickSeedCountries } from '../../../../helpers/seed-data.js';
import {
  QATAR_SHEIKH_JASSIM_CUP_CODE as code,
  QATAR_SHEIKH_JASSIM_CUP_URL as url,
  QATAR_SHEIKH_JASSIM_CUP_CLUBS as clubs,
  QATAR_SHEIKH_JASSIM_CUP_METADATA as metadata,
  QATAR_SHEIKH_JASSIM_CUP_PATCHES as patches
} from '../../../../data/competition-results/club/domestic/qatar-sheikh-jassim-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 42, standings: 25 };
const placements = ['CHAMPION', 'RUNNER_UP'];
const seasons: Record<string, string[][]> = {
  萨德: [
    [
      '1977-78',
      '1978-79',
      '1979-80',
      '1981-82',
      '1985-86',
      '1986-87',
      '1988-89',
      '1990-91',
      '1997-98',
      '1999-00',
      '2001-02',
      '2006-07',
      '2014-15',
      '2017-18',
      '2019-20'
    ],
    ['2012-13', '2015-16']
  ],
  赖扬: [
    ['1992-93', '2000-01', '2012-13', '2013-14', '2018-19'],
    ['2006-07', '2008-09', '2016-17']
  ]
};

async function validate() {
  assert.equal(patches.length, expected.editions);
  assert.equal(patches.flatMap((p) => p.standings).length, expected.standings);
  assert.deepEqual(
    patches.map((p) => p.year),
    Array.from({ length: 43 }, (_, i) => 1978 + i).filter((year) => year !== 1994)
  );
  for (const patch of patches) {
    assert.equal(patch.name, patch.season);
    assert.equal(patch.year, Number(patch.season!.slice(0, 4)) + 1);
    assert.equal(patch.standingMode, 'FINAL_ONLY');
    assert.equal(patch.championShare, null);
    assert.equal(patch.championGroupKey, null);
    assert.equal(patch.quantity, patch.year! >= 2015 ? 2 : null);
  }
  for (const club of clubs) {
    const rows = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      include: { countryRef: true }
    });
    assert.equal(rows.length, 1);
    assert.equal(rows[0].uid, club.uid);
    assert.equal(rows[0].name, club.name);
    assert.equal(rows[0].countryRef?.uid, '132');
    placements.forEach((placement, index) =>
      assert.deepEqual(
        patches
          .filter((p) =>
            p.standings.some((s) => s.clubName === club.name && s.placement === placement)
          )
          .map((p) => p.season),
        seasons[club.name][index]
      )
    );
  }
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_3_CUP' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.deepEqual(
    [rule.targetType, rule.scopeType, rule.category, rule.level, rule.format],
    ['CLUB', 'COUNTRY', '国内', '三级', '杯赛']
  );
  assert.equal(rule.enabled, true);
  assert.equal(rule.placementScope, 'TOP_TWO');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.qualityCoefficient, 0.5);
  assert.equal(rule.coefficient, 1);
  assert.deepEqual([rule.championScore, rule.runnerUpScore], [1, 0.5]);
  assert.ok(!rule.coefficients.some((r) => r.country?.uid === '132'));
}

async function verify() {
  await validate();
  const c = await prisma.competition.findUniqueOrThrow({
    where: { code },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(c.name, metadata.name);
  assert.equal(c.shortName, metadata.name);
  assert.equal(c.englishName, 'Sheikh Jassim Cup');
  assert.deepEqual(
    [c.targetType, c.scopeType, c.category, c.level, c.format],
    ['CLUB', 'COUNTRY', '国内', '三级', '杯赛']
  );
  assert.equal(c.country?.uid, '132');
  assert.deepEqual(
    c.scopeCountries.map((r) => r.country.uid),
    ['132']
  );
  assert.equal(c.lifecycleStatus, 'CURRENT');
  assert.equal(c.enabled, true);
  assert.equal(c.includeInStats, true);
  assert.equal(c.dataComplete, false);
  assert.equal(c.editions.length, expected.editions);
  assert.equal(c.editions.flatMap((e) => e.standings).length, expected.standings);
  for (const patch of patches) {
    const edition = c.editions.find((e) => e.name === patch.name);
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
      assert.equal(edition[key], patch[key]);
    assert.deepEqual(
      edition.standings.map((s) => [s.club?.name, s.placement, s.standingOrder, s.remark]).sort(),
      patch.standings.map((s) => [s.clubName, s.placement, s.standingOrder, s.remark]).sort()
    );
    for (const row of edition.standings) assert.equal(row.countryId, null);
  }
  console.log('回读通过：42届、25条荣誉；萨德15冠2亚，赖扬5冠3亚，亚军仅为已确认次数。');
}

async function main() {
  if (process.argv.includes('--verify-only')) return verify();
  await validate();
  const existing = await prisma.competition.findMany({
    where: {
      OR: [
        { code },
        { name: metadata.name },
        { englishName: 'Sheikh Jassim Cup' },
        { englishName: 'Sheikh Qassim Cup' },
        { name: '卡塔尔超级杯' }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(existing.length <= 1, '赛事实体重复');
  if (existing[0]) {
    assert.equal(existing[0].code, code);
    for (const edition of existing[0].editions) {
      const patch = patches.find((p) => p.name === edition.name);
      assert.ok(patch, '不覆盖本批以外届次');
      for (const row of edition.standings)
        assert.ok(
          patch.standings.some(
            (s) =>
              s.clubName === row.club?.name &&
              s.placement === row.placement &&
              s.standingOrder === row.standingOrder
          ),
          '不覆盖已有不同球队或名次'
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
  console.log('预检通过：沿用国内三级杯赛，实际冠军0.5分、亚军0.25分。');
  if (process.argv.includes('--validate-only')) return;
  const before = {
    clubs: await prisma.club.count(),
    playerHonors: await prisma.playerTeamHonor.count(),
    ids: existing.flatMap((c) => c.editions.flatMap((e) => e.standings.map((s) => s.id)))
  };
  const profile = {
    name: metadata.name,
    shortName: metadata.name,
    englishName: 'Sheikh Jassim Cup',
    alias: '卡塔尔超级杯、Sheikh Qassim Cup、Sheikh Jassem Cup、Qatari Super Cup',
    externalUrl: url,
    targetType: 'CLUB' as const,
    scopeType: 'COUNTRY' as const,
    category: '国内',
    level: '三级',
    format: '杯赛',
    lifecycleStatus: 'CURRENT' as const,
    description:
      '卡塔尔足协正式赛季揭幕赛事，1977年创办，2014-15起改为联赛冠军与埃米尔杯冠军参加的单场超级杯。两阶段沿用同一历史；官方最新记录为2019-20，后续举办状态需持续核实，暂不认定永久停办。',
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
    completedMessage: '谢赫贾西姆杯本体已建立。'
  });
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: '谢赫贾西姆杯42届及库内25条冠亚军录入完成。'
  });
  await verify();
  assert.equal(await prisma.club.count(), before.clubs, '不得新增球队');
  assert.equal(await prisma.playerTeamHonor.count(), before.playerHonors, '不得自动关联球员荣誉');
  assert.equal(
    await prisma.competitionStanding.count({ where: { id: { in: before.ids } } }),
    before.ids.length
  );
}

void runSeed(prisma, main);
