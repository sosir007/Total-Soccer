import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import {
  runCompetitionPatchSeed,
  runCompetitionSeed,
  runSeed
} from '../../../../helpers/competition-seed.js';
import { CONFEDERATION_SEEDS, pickSeedCountries } from '../../../../helpers/seed-data.js';
import {
  QATAR_CUP_CODE as code,
  QATAR_CUP_URL as url,
  QATAR_CUP_CLUBS as clubs,
  QATAR_CUP_METADATA as metadata,
  QATAR_CUP_PATCHES as patches
} from '../../../../data/competition-results/club/domestic/qatar-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 29, standings: 22 };
const counts: Record<string, number[]> = { 萨德: [9, 5], 赖扬: [4, 4] };

async function validate() {
  assert.equal(patches.length, expected.editions);
  assert.equal(patches.flatMap((p) => p.standings).length, expected.standings);
  assert.equal(new Set(patches.map((p) => p.year)).size, expected.editions);
  for (const year of [2019, 2022, 2026]) assert.ok(!patches.some((p) => p.year === year));
  for (const club of clubs) {
    const rows = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      include: { countryRef: true }
    });
    assert.equal(rows.length, 1);
    assert.equal(rows[0].uid, club.uid);
    assert.equal(rows[0].name, club.name);
    assert.equal(rows[0].countryRef?.uid, '132');
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP'].map(
        (placement) =>
          patches
            .flatMap((p) => p.standings)
            .filter((s) => s.clubName === club.name && s.placement === placement).length
      ),
      counts[club.name]
    );
  }
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_2_CUP' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.equal(rule.enabled, true);
  assert.equal(rule.placementScope, 'TOP_TWO');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.qualityCoefficient, 0.5);
  assert.equal(rule.coefficient, 1);
  assert.deepEqual([rule.championScore, rule.runnerUpScore], [2, 1]);
  assert.ok(!rule.coefficients.some((row) => row.country?.uid === '132'));
}

async function verify() {
  await validate();
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, metadata.name);
  assert.equal(competition.englishName, 'Qatar Cup');
  assert.equal(competition.shortName, '卡塔尔杯');
  assert.equal(competition.country?.uid, '132');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.uid),
    ['132']
  );
  assert.deepEqual(
    [
      competition.targetType,
      competition.scopeType,
      competition.category,
      competition.level,
      competition.format
    ],
    ['CLUB', 'COUNTRY', '国内', '二级', '杯赛']
  );
  assert.equal(competition.enabled, true);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.editions.length, expected.editions);
  assert.equal(competition.editions.flatMap((e) => e.standings).length, expected.standings);
  for (const patch of patches) {
    const edition = competition.editions.find((e) => e.name === patch.name);
    assert.ok(edition);
    for (const key of [
      'season',
      'year',
      'quantity',
      'externalUrl',
      'remark',
      'standingMode',
      'championShare',
      'championGroupKey'
    ] as const)
      assert.equal(edition[key], patch[key]);
    assert.deepEqual(
      edition.standings.map((s) => [s.club?.name, s.placement, s.remark]).sort(),
      patch.standings.map((s) => [s.clubName, s.placement, s.remark]).sort()
    );
    for (const standing of edition.standings) assert.equal(standing.countryId, null);
  }
  console.log('回读通过：卡塔尔杯29届、22条荣誉；萨德9冠5亚，赖扬4冠4亚。');
}

async function main() {
  if (process.argv.includes('--verify-only')) return verify();
  await validate();
  const existing = await prisma.competition.findMany({
    where: { OR: [{ code }, { name: metadata.name }, { englishName: 'Qatar Cup' }] },
    include: { editions: { include: { standings: true } } }
  });
  assert.ok(existing.length <= 1, '赛事实体重复');
  if (existing[0]) {
    assert.equal(existing[0].code, code);
    assert.ok(
      existing[0].editions.every((e) => patches.some((p) => p.name === e.name)),
      '不覆盖本批以外届次'
    );
    await runCompetitionPatchSeed({
      prisma,
      patches,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  console.log('预检通过：仅关联萨德和赖扬，冠军1分、亚军0.5分。');
  if (process.argv.includes('--validate-only')) return;
  const before = {
    clubs: await prisma.club.count(),
    players: await prisma.playerTeamHonor.count(),
    ids: existing.flatMap((c) => c.editions.flatMap((e) => e.standings.map((s) => s.id)))
  };
  const profile = {
    name: metadata.name,
    englishName: 'Qatar Cup',
    shortName: '卡塔尔杯',
    alias: '卡塔尔王储杯、Qatar Crown Prince Cup、Heir Apparent Cup、Golden Cup',
    externalUrl: url,
    targetType: 'CLUB' as const,
    scopeType: 'COUNTRY' as const,
    category: '国内',
    level: '二级',
    format: '杯赛',
    lifecycleStatus: 'CURRENT' as const,
    description:
      '卡塔尔联赛前四名参加的独立淘汰杯赛。统一包含首届Golden Cup、王储杯和2013-14起更名后的卡塔尔杯，与埃米尔杯及QSL杯独立统计。',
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
    completedMessage: '卡塔尔杯本体已建立。'
  });
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: '卡塔尔杯29届及库内22条冠亚军录入完成。'
  });
  await verify();
  assert.equal(await prisma.club.count(), before.clubs);
  assert.equal(await prisma.playerTeamHonor.count(), before.players);
  assert.equal(
    await prisma.competitionStanding.count({ where: { id: { in: before.ids } } }),
    before.ids.length
  );
}

void runSeed(prisma, main);
