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
  JAPAN_SUPER_CUP_CLUBS as clubs,
  JAPAN_SUPER_CUP_CODE as code,
  JAPAN_SUPER_CUP_EXPECTED_COUNTS as counts,
  JAPAN_SUPER_CUP_METADATA as metadata,
  JAPAN_SUPER_CUP_PATCHES as patches,
  JAPAN_SUPER_CUP_URL as url
} from '../../../../data/competition-results/club/domestic/japan-super-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 32, standings: 61 };
const placements = ['CHAMPION', 'RUNNER_UP'];

function validateRows(rows: Array<{ placement: string; clubName?: string }>) {
  assert.deepEqual(
    patches.map((row) => row.year),
    Array.from({ length: 32 }, (_, i) => 1994 + i)
  );
  assert.equal(new Set(patches.map((r) => r.name)).size, 32);
  assert.deepEqual(
    placements.map((v) => rows.filter((r) => r.placement === v).length),
    [32, 29]
  );
  assert.deepEqual(
    Object.fromEntries(
      clubs.map((c) => [
        c.name,
        placements.map((v) => rows.filter((r) => r.clubName === c.name && r.placement === v).length)
      ])
    ),
    counts
  );
}

async function verifyRule() {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_3_CUP' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.equal(rule.enabled, true);
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '国内');
  assert.equal(rule.level, '三级');
  assert.equal(rule.format, '杯赛');
  assert.equal(rule.scopeType, 'COUNTRY');
  assert.equal(rule.placementScope, 'TOP_TWO');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.coefficient, 1);
  const overrides = rule.coefficients.filter((r) => r.country?.uid === '116');
  assert.ok(overrides.length <= 1);
  assert.equal(
    overrides[0]?.coefficient ?? rule.qualityCoefficient,
    0.5,
    '日本系数已变，停止采用过时分值'
  );
  assert.deepEqual([rule.championScore, rule.runnerUpScore], [1, 0.5]);
}

async function preflight() {
  for (const club of clubs) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      include: { countryRef: true }
    });
    assert.equal(matches.length, 1, `${club.name}实体缺失或冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.uid, '116');
  }
  const existing = await prisma.competition.findMany({
    where: {
      OR: [
        { code },
        { name: metadata.name },
        { englishName: 'Japanese Super Cup' },
        { englishName: 'Japan Super Cup' }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(existing.length <= 1, '同义赛事重复，停止建档');
  if (existing[0]) {
    assert.equal(existing[0].code, code);
    for (const edition of existing[0].editions) {
      const source = patches.find((r) => r.name === edition.name);
      assert.ok(source, `不覆盖本批以外届次${edition.name}`);
      for (const standing of edition.standings)
        assert.ok(
          source.standings.some(
            (r) => r.placement === standing.placement && r.clubName === standing.club?.name
          ),
          `${edition.name}已有结果冲突`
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
  assert.equal(competition.name, metadata.name);
  assert.equal(competition.shortName, '日超杯');
  assert.equal(competition.englishName, 'Japanese Super Cup');
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '三级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.targetType, 'CLUB');
  assert.equal(competition.scopeType, 'COUNTRY');
  assert.equal(competition.country?.uid, '116');
  assert.deepEqual(
    competition.scopeCountries.map((r) => r.country.uid),
    ['116']
  );
  assert.equal(competition.enabled, true);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.editions.length, expected.editions);
  const rows = competition.editions.flatMap((e) => e.standings);
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((r) => r.clubId)).size, 15);
  validateRows(rows.map((r) => ({ placement: r.placement, clubName: r.club?.name })));
  for (const source of patches) {
    const edition = competition.editions.find((r) => r.name === source.name);
    assert.ok(edition);
    for (const field of [
      'season',
      'year',
      'host',
      'quantity',
      'externalUrl',
      'standingMode',
      'championShare',
      'championGroupKey',
      'remark'
    ] as const)
      assert.equal(edition[field], source[field], `${source.name}:${field}`);
    assert.deepEqual(
      edition.standings.map((r) => [r.placement, r.club?.name, r.remark]).sort(),
      source.standings.map((r) => [r.placement, r.clubName, r.remark]).sort()
    );
    for (const row of edition.standings) {
      assert.equal(row.club?.uid, clubs.find((c) => c.name === row.club?.name)?.uid);
      assert.equal(row.countryId, null);
      assert.equal(row.standingOrder, 0);
    }
  }
  await verifyRule();
  console.log('回读通过：日本超级杯32届，15队32冠29亚61条，逐届年份及外链一致，冠亚军0.5/0.25分。');
}

async function main() {
  validateRows(patches.flatMap((e) => e.standings));
  if (process.argv.includes('--verify-only')) return verify();
  await preflight();
  if (process.argv.includes('--validate-only')) {
    console.log('只读预检通过：日本超级杯32届61条、15队实体及国内三级杯赛规则一致。');
    return;
  }
  const before = {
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
    englishName: 'Japanese Super Cup',
    shortName: '日超杯',
    alias:
      '日本足球超级杯、Fuji Xerox Super Cup、Fujifilm Super Cup、富士施乐超级杯、富士胶片超级杯',
    externalUrl: url,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '三级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '日本足协与J联赛主办的超级杯，1994首届。通常由上一届联赛冠军与天皇杯冠军参加，双冠时替补按当届规则确定；按超级杯自身年份建档。1994-2021富士施乐冠名，2022起富士胶片冠名，沿用同一赛事。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: metadata.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 1163
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['日本']),
    clubs: [],
    competition: {
      code,
      primaryCountryName: '日本',
      create: { code, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['日本'] },
    editions: [],
    buildStandings: () => [],
    expected: { editions: 0, standings: 0 },
    completedMessage: '日本超级杯赛事本体已建立。'
  });
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: '日本超级杯32届61条库内荣誉录入完成。'
  });
  await verify();
  assert.equal(await prisma.club.count(), before.clubs, '不得额外新增球队');
  assert.equal(await prisma.playerTeamHonor.count(), before.playerHonors, '不得自动关联球员奖杯');
  assert.equal(
    await prisma.competitionEdition.count({
      where: { id: { in: before.editions.map((r) => r.id) } }
    }),
    before.editions.length
  );
  assert.equal(
    await prisma.competitionStanding.count({
      where: { id: { in: before.standings.map((r) => r.id) } }
    }),
    before.standings.length
  );
}

void runSeed(prisma, main);
