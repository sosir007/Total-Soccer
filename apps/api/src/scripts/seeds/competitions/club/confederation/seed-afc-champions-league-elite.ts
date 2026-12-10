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
import { CONFEDERATION_SEEDS } from '../../../../helpers/seed-data.js';
import {
  AFC_CHAMPIONS_LEAGUE_ELITE_CLUBS as clubs,
  AFC_CHAMPIONS_LEAGUE_ELITE_CODE as code,
  AFC_CHAMPIONS_LEAGUE_ELITE_EXPECTED_COUNTS as counts,
  AFC_CHAMPIONS_LEAGUE_ELITE_METADATA as metadata,
  AFC_CHAMPIONS_LEAGUE_ELITE_PATCHES as patches,
  AFC_CHAMPIONS_LEAGUE_ELITE_URL as url
} from '../../../../data/competition-results/club/confederation/afc-champions-league-elite.js';

const prisma = new PrismaClient();
const expected = { editions: 44, standings: 51 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'];
const profile = {
  name: metadata.name,
  englishName: 'AFC Champions League Elite',
  shortName: '亚冠精英联赛',
  alias:
    '亚冠、亚洲冠军联赛、亚足联冠军联赛、亚俱杯、亚洲俱乐部锦标赛、Asian Club Championship、AFC Champions League',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.CONFEDERATION,
  category: '洲际',
  level: '一级',
  format: '杯赛',
  lifecycleStatus: LifecycleStatus.CURRENT,
  description:
    '亚足联最高级别俱乐部赛事，统一承继1967起亚洲冠军俱乐部赛事、亚俱杯及旧亚冠，2024-25起称亚冠精英联赛。按洲际一级杯赛计分，亚足联系数0.6后冠军9.6分、亚军4.8分；明确季殿军仅展示。亚洲优胜者杯等其他赛事历史荣誉独立保存。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 20
};

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 18);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [24, 20, 5, 2]
  );
  assert.deepEqual(
    Object.fromEntries(
      clubs.map((club) => [
        club.name,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club.name && row.placement === placement).length
        )
      ])
    ),
    counts
  );
}

function validateData() {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  validateCounts(patches.flatMap((row) => row.standings));
  for (const patch of patches) {
    assert.equal(patch.name, patch.season);
    assert.equal(patch.championShare, null);
    assert.equal(patch.championGroupKey, null);
    assert.ok(patch.externalUrl && patch.remark);
    assert.equal(new Set(patch.standings.map((row) => row.placement)).size, patch.standings.length);
  }
  const edition = (season: string) => patches.find((row) => row.season === season)!;
  assert.equal(edition('1986').standingMode, 'LEAGUE_TOP_THREE');
  assert.equal(edition('1987').year, 1988);
  assert.equal(edition('1990-91').year, 1991);
  assert.equal(edition('1991').year, 1991);
  assert.equal(edition('1994-95').year, 1995);
  assert.equal(edition('1995').year, 1995);
  assert.equal(edition('2022').year, 2023);
  assert.equal(edition('2025-26').standings.length, 0);
  assert.ok(!patches.some((row) => ['1972', '2026-27'].includes(row.season!)));
  for (const patch of patches.filter((row) => Number(row.season!.slice(0, 4)) >= 2002)) {
    assert.equal(patch.standingMode, 'FINAL_ONLY', '现代亚冠不推定季殿军');
  }
  assert.deepEqual(
    edition('1987').standings.map((row) => [row.clubName, row.placement]),
    [
      ['东京绿茵', 'CHAMPION'],
      ['利雅得新月', 'RUNNER_UP']
    ]
  );
  assert.deepEqual(
    edition('1969').standings.map((row) => [row.clubName, row.placement]),
    [['广岛三箭', 'THIRD_PLACE']]
  );
  assert.deepEqual(
    edition('2024-25').standings.map((row) => [row.clubName, row.placement]),
    [['川崎前锋', 'RUNNER_UP']]
  );
}

async function verifyRule() {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_CONTINENTAL_LEVEL_1_CUP' },
    include: { coefficients: { include: { confederation: true } } }
  });
  assert.equal(rule.enabled, true);
  assert.equal(rule.isSystem, true);
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '洲际');
  assert.equal(rule.level, '一级');
  assert.equal(rule.format, '杯赛');
  assert.equal(rule.scopeType, 'CONFEDERATION');
  assert.equal(rule.placementScope, 'TOP_TWO');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.coefficient, 1);
  const coefficients = rule.coefficients.filter((row) => row.confederation?.code === 'AFC');
  assert.equal(coefficients.length, 1, '必须唯一命中亚足联系数');
  assert.equal(coefficients[0].coefficient, 0.6);
  assert.deepEqual(
    [rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore, rule.fourthPlaceScore],
    [16, 8, null, null]
  );
  assert.deepEqual(
    [rule.championScore!, rule.runnerUpScore!].map((score) => score * coefficients[0].coefficient),
    [9.6, 4.8]
  );
}

async function preflight() {
  for (const club of clubs) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      include: { countryRef: true, federationRef: true }
    });
    assert.equal(matches.length, 1, `${club.name}实体缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.name, club.countryName);
    assert.equal(matches[0].federationRef?.code, 'AFC');
  }
  const existing = await prisma.competition.findMany({
    where: {
      targetType: CompetitionTargetType.CLUB,
      OR: [
        { code },
        {
          name: {
            in: [
              metadata.name,
              '亚洲冠军联赛',
              '亚足联冠军联赛',
              '亚洲俱乐部锦标赛',
              '亚冠精英联赛',
              '亚冠'
            ]
          }
        },
        {
          englishName: {
            in: [
              'AFC Champions League Elite',
              'AFC Champions League',
              'Asian Club Championship',
              'Asian Champion Club Tournament'
            ],
            mode: 'insensitive'
          }
        },
        { shortName: { in: ['亚冠', '亚冠精英联赛', '亚俱杯'] } }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(existing.length <= 1, '存在同义亚冠赛事，停止重复建档');
  if (existing[0]) {
    assert.equal(existing[0].code, code);
    for (const edition of existing[0].editions) {
      const source = patches.find((row) => row.name === edition.name);
      assert.ok(source, `${edition.name}不在本批范围，停止覆盖`);
      for (const standing of edition.standings) {
        assert.ok(
          source.standings.some(
            (row) =>
              row.placement === standing.placement &&
              (row.standingOrder ?? 0) === standing.standingOrder &&
              row.clubName === standing.club?.name
          ),
          `${edition.name}已有结果冲突，停止写入`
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
  console.log('预检通过：18队UID/国家/足联一致，44届51条，沿用洲际一级与亚足联0.6系数。');
}

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code },
    include: {
      confederation: true,
      scopeConfederations: { include: { confederation: true } },
      scopeCountries: true,
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  for (const field of [
    'name',
    'englishName',
    'shortName',
    'alias',
    'externalUrl',
    'targetType',
    'scopeType',
    'category',
    'level',
    'format',
    'lifecycleStatus',
    'description',
    'dataComplete',
    'dataRemark',
    'enabled',
    'includeInStats',
    'sortOrder'
  ] as const)
    assert.equal(competition[field], profile[field], field);
  assert.equal(competition.dataUpdatedAt?.toISOString(), profile.dataUpdatedAt.toISOString());
  assert.equal(competition.countryId, null);
  assert.equal(competition.confederation?.code, 'AFC');
  assert.deepEqual(
    competition.scopeConfederations.map((row) => row.confederation.code),
    ['AFC']
  );
  assert.equal(competition.scopeCountries.length, 0);
  assert.equal(competition.editions.length, expected.editions);
  validateCounts(
    competition.editions
      .flatMap((edition) => edition.standings)
      .map((row) => ({ placement: row.placement, clubName: row.club?.name }))
  );
  for (const source of patches) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition, `缺少届次${source.name}`);
    for (const field of [
      'season',
      'year',
      'host',
      'quantity',
      'externalUrl',
      'remark',
      'standingMode',
      'championShare',
      'championGroupKey'
    ] as const)
      assert.equal(edition[field], source[field], `${source.name}:${field}`);
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.club?.name, row.remark]).sort(),
      source.standings.map((row) => [row.placement, row.clubName, row.remark]).sort()
    );
    for (const row of edition.standings) {
      assert.equal(row.club?.uid, clubs.find((club) => club.name === row.club?.name)?.uid);
      assert.equal(row.countryId, null);
      assert.equal(row.standingOrder, 0);
    }
  }
  await verifyRule();
  console.log('回读通过：亚冠44届，18队24冠20亚5季2殿共51条，冠亚军9.6/4.8分，季殿军仅展示。');
}

async function main() {
  validateData();
  if (process.argv.includes('--validate-data')) {
    console.log('数据校验通过：44届，18队24冠20亚5季2殿共51条。');
    return;
  }
  if (process.argv.includes('--verify-only')) return verify();
  await preflight();
  if (process.argv.includes('--validate-only')) return;
  const before = {
    clubs: await prisma.club.count(),
    playerHonors: await prisma.playerTeamHonor.count(),
    editions: await prisma.competitionEdition.findMany({ where: { competition: { code } } }),
    standings: await prisma.competitionStanding.findMany({
      where: { edition: { competition: { code } } }
    })
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS.filter((row) => row.code === 'AFC'),
    clubs: [],
    competition: {
      code,
      primaryConfederationCode: 'AFC',
      create: { code, ...profile },
      update: { ...profile, countryId: null },
      forceProfileFields: true
    },
    scope: { confederationCodes: ['AFC'] },
    editions: [],
    buildStandings: () => [],
    expected: { editions: 0, standings: 0 },
    completedMessage: '亚冠精英联赛赛事资料已建立。'
  });
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: '亚冠精英联赛44届、51条库内球队荣誉录入完成。'
  });
  await verify();
  assert.equal(await prisma.club.count(), before.clubs, '不得额外新增球队');
  assert.equal(await prisma.playerTeamHonor.count(), before.playerHonors, '不得自动关联球员奖杯');
  assert.equal(
    await prisma.competitionEdition.count({
      where: { id: { in: before.editions.map((row) => row.id) } }
    }),
    before.editions.length
  );
  assert.equal(
    await prisma.competitionStanding.count({
      where: { id: { in: before.standings.map((row) => row.id) } }
    }),
    before.standings.length
  );
}

void runSeed(prisma, main);
