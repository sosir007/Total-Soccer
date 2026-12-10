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
  JAPAN_J1_LEAGUE_CLUBS as clubs,
  JAPAN_J1_LEAGUE_CODE as code,
  JAPAN_J1_LEAGUE_METADATA as metadata,
  JAPAN_J1_LEAGUE_PATCHES as patches,
  JAPAN_J1_LEAGUE_URL as url
} from '../../../../data/competition-results/club/domestic/japan-j1-league.js';

const prisma = new PrismaClient();
const expected = { editions: 33, standings: 93 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];

async function verifyRule() {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_1_LEAGUE' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.equal(rule.enabled, true);
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '国内');
  assert.equal(rule.level, '一级');
  assert.equal(rule.format, '联赛');
  assert.equal(rule.scopeType, 'COUNTRY');
  assert.equal(rule.placementScope, 'LEAGUE_TOP_THREE');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.coefficient, 1);
  const overrides = rule.coefficients.filter((row) => row.country?.uid === '116');
  assert.ok(overrides.length <= 1);
  const coefficient = overrides[0]?.coefficient ?? rule.qualityCoefficient;
  assert.equal(coefficient, 0.5, '日本实际系数已变，停止采用过时分值');
  assert.deepEqual([rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore], [8, 3.2, 2]);
  assert.deepEqual(
    [rule.championScore!, rule.runnerUpScore!, rule.thirdPlaceScore!].map((v) => v * coefficient),
    [4, 1.6, 1]
  );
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
    where: { OR: [{ code }, { name: metadata.name }, { englishName: 'J1 League' }] },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(existing.length <= 1, '存在同义赛事，停止重复建档');
  if (existing[0]) {
    assert.equal(existing[0].code, code);
    for (const edition of existing[0].editions) {
      const source = patches.find((row) => row.name === edition.name);
      assert.ok(source, '不覆盖本批以外届次');
      for (const standing of edition.standings)
        assert.ok(
          source.standings.some(
            (row) => row.placement === standing.placement && row.clubName === standing.club?.name
          ),
          `${edition.name}已有结果冲突，停止写入`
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
  assert.equal(competition.shortName, '日职联');
  assert.equal(competition.englishName, 'J1 League');
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '一级');
  assert.equal(competition.format, '联赛');
  assert.equal(competition.scopeType, 'COUNTRY');
  assert.equal(competition.targetType, 'CLUB');
  assert.equal(competition.lifecycleStatus, 'CURRENT');
  assert.equal(competition.country?.uid, '116');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.uid),
    ['116']
  );
  assert.equal(competition.enabled, true);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.editions.length, expected.editions);
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((row) => row.clubId)).size, 14);
  assert.deepEqual(
    placements.map((v) => rows.filter((r) => r.placement === v).length),
    [33, 32, 28]
  );
  for (const source of patches) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition);
    for (const field of [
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
  console.log(
    '回读通过：J1共33届、14队93条（33冠32亚28季），赛季外链及特殊年度名次一致，实际分值4/1.6/1。'
  );
}

async function main() {
  if (process.argv.includes('--verify-only')) return verify();
  await preflight();
  if (process.argv.includes('--validate-only')) {
    assert.equal(patches.length, expected.editions);
    assert.equal(patches.flatMap((row) => row.standings).length, expected.standings);
    console.log('只读预检通过：J1本体、33届93条、14队UID/名称/国家及计分规则一致。');
    return;
  }
  const before = {
    clubs: await prisma.club.count(),
    playerHonors: await prisma.playerTeamHonor.count(),
    editions: await prisma.competitionEdition.findMany({ where: { competition: { code } } }),
    standings: await prisma.competitionStanding.findMany({
      where: { edition: { competition: { code } } }
    })
  };
  const profile = {
    name: metadata.name,
    englishName: 'J1 League',
    shortName: '日职联',
    alias: '日本职业足球联赛、J联赛、J.League Division 1、明治安田J1联赛',
    externalUrl: url,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '联赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '日本最高级别职业足球联赛，1992年成立、1993年首届。1993-1998顶级J联赛与1999起J1统一建档，旧JSL独立；两阶段赛季只统计年度最终名次。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: metadata.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 1160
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
    completedMessage: '日本职业足球甲级联赛本体已建立。'
  });
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: 'J1联赛33届93条库内俱乐部荣誉录入完成。'
  });
  await verify();
  assert.equal(await prisma.club.count(), before.clubs, '赛事脚本不得额外建队');
  assert.equal(await prisma.playerTeamHonor.count(), before.playerHonors, '不得自动给球员关联奖杯');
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
