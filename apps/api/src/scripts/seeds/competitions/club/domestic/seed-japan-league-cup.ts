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
  JAPAN_LEAGUE_CUP_CLUBS as clubs,
  JAPAN_LEAGUE_CUP_CODE as code,
  JAPAN_LEAGUE_CUP_EXPECTED_COUNTS as counts,
  JAPAN_LEAGUE_CUP_METADATA as metadata,
  JAPAN_LEAGUE_CUP_PATCHES as patches,
  JAPAN_LEAGUE_CUP_URL as url
} from '../../../../data/competition-results/club/domestic/japan-league-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 33, standings: 61 };
const placements = ['CHAMPION', 'RUNNER_UP'];

function validateRows(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(patches.length, 33);
  assert.deepEqual(
    patches.map((row) => row.year),
    Array.from({ length: 34 }, (_, i) => 1992 + i).filter((year) => year !== 1995)
  );
  assert.equal(new Set(patches.map((row) => row.name)).size, 33);
  assert.deepEqual(
    placements.map((v) => rows.filter((r) => r.placement === v).length),
    [30, 31]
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
    where: { code: 'CLUB_DOMESTIC_LEVEL_2_CUP' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.equal(rule.enabled, true);
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '国内');
  assert.equal(rule.level, '二级');
  assert.equal(rule.format, '杯赛');
  assert.equal(rule.scopeType, 'COUNTRY');
  assert.equal(rule.placementScope, 'TOP_TWO');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.coefficient, 1);
  const overrides = rule.coefficients.filter((r) => r.country?.uid === '116');
  assert.ok(overrides.length <= 1);
  const coefficient = overrides[0]?.coefficient ?? rule.qualityCoefficient;
  assert.equal(coefficient, 0.5, '日本系数已变，停止采用过时分值');
  assert.deepEqual([rule.championScore, rule.runnerUpScore], [2, 1]);
}

async function preflight() {
  for (const club of clubs) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      include: { countryRef: true }
    });
    assert.equal(matches.length, 1, `${club.name}实体缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.uid, '116');
  }
  const existing = await prisma.competition.findMany({
    where: { OR: [{ code }, { name: metadata.name }, { englishName: 'J.League Cup' }] },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(existing.length <= 1, '同义赛事重复，停止建档');
  if (existing[0]) {
    assert.equal(existing[0].code, code);
    for (const edition of existing[0].editions) {
      const source = patches.find((r) => r.name === edition.name);
      assert.ok(source, `不改写本批以外届次${edition.name}`);
      for (const standing of edition.standings)
        assert.ok(
          source.standings.some(
            (r) => r.placement === standing.placement && r.clubName === standing.club?.name
          ),
          `${edition.name}结果冲突`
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
  assert.equal(competition.shortName, '日联杯');
  assert.equal(competition.englishName, 'J.League Cup');
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '二级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.targetType, 'CLUB');
  assert.equal(competition.scopeType, 'COUNTRY');
  assert.equal(competition.lifecycleStatus, 'CURRENT');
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
  assert.equal(new Set(rows.map((r) => r.clubId)).size, 16);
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
      'championGroupKey',
      'championShare',
      'remark'
    ] as const)
      assert.equal(edition[field], source[field], `${source.name}:${field}`);
    assert.deepEqual(
      edition.standings.map((r) => [r.placement, r.club?.name, r.remark]).sort(),
      source.standings.map((r) => [r.placement, r.clubName, r.remark]).sort()
    );
    for (const standing of edition.standings) {
      assert.equal(standing.club?.uid, clubs.find((c) => c.name === standing.club?.name)?.uid);
      assert.equal(standing.countryId, null);
      assert.equal(standing.standingOrder, 0);
    }
  }
  await verifyRule();
  console.log(
    '回读通过：日本联赛杯33届，16队30冠31亚61条，逐届外链及延期年份一致，冠亚军1/0.5分。'
  );
}

async function main() {
  validateRows(patches.flatMap((e) => e.standings));
  if (process.argv.includes('--verify-only')) return verify();
  await preflight();
  if (process.argv.includes('--validate-only')) {
    console.log('只读预检通过：日本联赛杯33届61条，16队实体及国内二级杯赛规则一致。');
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
    englishName: 'J.League Cup',
    shortName: '日联杯',
    alias: 'J联赛杯、J.League YBC Levain Cup、Yamazaki Nabisco Cup、山崎纳比斯克杯、Levain杯',
    externalUrl: url,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '二级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '日本职业足球联赛主办的国内联赛杯，1992首届、1995未举办，纳比斯克与Levain冠名沿用同一赛事。2024起扩展至J1、J2、J3球队，不与旧JSL联赛杯、天皇杯及骏河银行杯混合。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: metadata.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 1162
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
    completedMessage: '日本联赛杯赛事本体已建立。'
  });
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: '日本联赛杯33届61条库内荣誉录入完成。'
  });
  await verify();
  assert.equal(await prisma.club.count(), before.clubs, '不得新增俱乐部');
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
