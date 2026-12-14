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
  PORTUGAL_LIGA_2_CLUBS,
  PORTUGAL_LIGA_2_CODE,
  PORTUGAL_LIGA_2_EXPECTED_COUNTS,
  PORTUGAL_LIGA_2_METADATA,
  PORTUGAL_LIGA_2_MISSING_NAMES,
  PORTUGAL_LIGA_2_PATCHES,
  PORTUGAL_LIGA_2_URL
} from '../../../../data/competition-results/club/domestic/portugal-liga-2.js';

const prisma = new PrismaClient();
const expected = { editions: 35, standings: 21 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [13, 6, 2]
  );
  assert.deepEqual(
    Object.fromEntries(
      PORTUGAL_LIGA_2_CLUBS.map((club) => [
        club.name,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club.name && row.placement === placement).length
        )
      ])
    ),
    PORTUGAL_LIGA_2_EXPECTED_COUNTS
  );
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
  assert.equal(rule.placementScope, 'LEAGUE_TOP_THREE');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.enabled, true);
  assert.equal(rule.coefficient, 1);
  const coefficients = rule.coefficients.filter((row) => row.country?.uid === '788');
  assert.equal(coefficients.length, 1, '葡萄牙国家系数缺失或重复');
  assert.equal(coefficients[0].country?.name, '葡萄牙');
  assert.equal(coefficients[0].coefficient, 0.65);
  assert.deepEqual([rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore], [2, 0.8, 0.5]);
  assert.deepEqual(
    [rule.championScore!, rule.runnerUpScore!, rule.thirdPlaceScore!].map(
      (score) => Math.round(score * coefficients[0].coefficient * 100) / 100
    ),
    [1.3, 0.52, 0.33]
  );
}

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: PORTUGAL_LIGA_2_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '葡萄牙足球甲级联赛');
  assert.equal(competition.englishName, 'Liga Portugal 2');
  assert.equal(competition.shortName, '葡甲');
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '二级');
  assert.equal(competition.format, '联赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.CURRENT);
  assert.equal(competition.country?.name, '葡萄牙');
  assert.equal(competition.country?.uid, '788');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['葡萄牙']
  );
  assert.equal(competition.sortOrder, 7884);
  assert.equal(competition.externalUrl, PORTUGAL_LIGA_2_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  assert.deepEqual(
    competition.editions.map((edition) => edition.year).sort((a, b) => a! - b!),
    Array.from({ length: 36 }, (_, index) => 1991 + index).filter((year) => year !== 2020)
  );
  assert.ok(competition.editions.every((edition) => edition.standingMode === 'LEAGUE_TOP_THREE'));
  for (const edition of competition.editions) {
    assert.equal(edition.name, edition.season);
    assert.equal(edition.year, Number(edition.season!.slice(0, 4)) + 1);
    assert.ok(edition.quantity && [16, 18, 20, 22, 24].includes(edition.quantity));
  }
  assert.ok(!competition.editions.some((edition) => ['2019-20', '2026-27'].includes(edition.name)));
  assert.ok(
    competition.editions
      .flatMap((edition) => edition.standings)
      .every((standing) => !['1487', '1478', '1489'].includes(standing.club!.uid)),
    '不得把B队名次归入本菲卡、波尔图或葡萄牙体育一队'
  );
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((row) => row.clubId)).size, 7);
  validateCounts(rows.map((row) => ({ placement: row.placement, clubName: row.club?.name })));
  const clubs = new Map(PORTUGAL_LIGA_2_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of PORTUGAL_LIGA_2_PATCHES) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition, `缺少届次${source.name}`);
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
    ] as const) {
      assert.equal(edition[field], source[field], `${source.name}:${field}`);
    }
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.club?.name, row.remark]).sort(),
      source.standings.map((row) => [row.placement, row.clubName, row.remark]).sort()
    );
    for (const standing of edition.standings) {
      assert.ok(standing.club && clubs.has(standing.club.name));
      assert.equal(standing.club.uid, clubs.get(standing.club.name));
      assert.equal(standing.countryId, null);
      assert.equal(standing.standingOrder, 0);
    }
  }
  await verifyRule();
  console.log(
    '回读通过：葡萄牙足球甲级联赛35届，库内7队13冠6亚2季共21条，最终排名、参赛数与届次外链一致，实际冠亚季分值1.3/0.52/0.325。'
  );
}

async function preflight() {
  const missing = await prisma.club.findMany({
    where: {
      countryRef: { uid: '788' },
      OR: [
        { name: { in: PORTUGAL_LIGA_2_MISSING_NAMES } },
        { englishName: { in: PORTUGAL_LIGA_2_MISSING_NAMES } }
      ]
    },
    select: { uid: true, name: true }
  });
  assert.deepEqual(missing, [], '此前库外球队已入库，应先更新关联范围');
  for (const club of PORTUGAL_LIGA_2_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true, countryRef: { select: { name: true } } }
    });
    assert.equal(matches.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.name, '葡萄牙');
  }
  const competitions = await prisma.competition.findMany({
    where: {
      OR: [
        { code: PORTUGAL_LIGA_2_CODE },
        { name: '葡萄牙足球甲级联赛' },
        { englishName: 'Liga Portugal 2' }
      ]
    },
    include: { editions: { include: { standings: true } } }
  });
  assert.ok(competitions.length <= 1, '存在重复葡萄牙足球甲级联赛赛事，停止录入');
  const existing = competitions[0];
  if (existing) {
    assert.equal(
      existing.code,
      PORTUGAL_LIGA_2_CODE,
      '已存在不同编码的葡萄牙足球甲级联赛，须先核对'
    );
    for (const edition of existing.editions) {
      const source = PORTUGAL_LIGA_2_PATCHES.find((row) => row.name === edition.name);
      assert.ok(source, `已有非本批届次${edition.name}，停止录入`);
      for (const standing of edition.standings) {
        assert.ok(
          source.standings.some((row) => row.placement === standing.placement),
          `${edition.name}存在本批应留空的名次`
        );
      }
    }
    await runCompetitionPatchSeed({
      prisma,
      patches: PORTUGAL_LIGA_2_PATCHES,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  await verifyRule();
  console.log(
    '数据库预检通过：11家俱乐部UID/名称/国家一致，沿用现有国内二级联赛及葡萄牙0.65系数。'
  );
}

async function main() {
  assert.deepEqual(
    PORTUGAL_LIGA_2_PATCHES.map((edition) => edition.year),
    Array.from({ length: 36 }, (_, index) => 1991 + index).filter((year) => year !== 2020),
    '仅录现代赛事1990-91至2025-26，排除取消的2019-20'
  );
  assert.equal(
    PORTUGAL_LIGA_2_PATCHES.reduce((count, edition) => count + 3 - edition.standings.length, 0),
    84,
    '84个库外名次留空，包含独立B队'
  );
  validateCounts(PORTUGAL_LIGA_2_PATCHES.flatMap((edition) => edition.standings));
  if (process.argv.includes('--verify-only')) return verify();
  const validateOnly = process.argv.includes('--validate-only');
  const profile = {
    name: '葡萄牙足球甲级联赛',
    englishName: 'Liga Portugal 2',
    shortName: '葡甲',
    alias:
      'LigaPro、Segunda Liga、Segunda Divisão de Honra、Liga de Honra、Liga Vitalis、Liga Orangina、Liga2 Cabovisão、Ledman LigaPro、Liga Portugal 2 SABSEG、Liga Portugal 2 Meu Super',
    externalUrl: PORTUGAL_LIGA_2_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '二级',
    format: '联赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '葡萄牙全国职业第二级别联赛，1990-91创建，1999起由职业足球联盟管理。中文称葡甲，历史名称和商业冠名统一；与葡超及1990年前旧分区第二级别分别建档。B队可参赛夺冠但不能升级至顶级联赛，升级附加赛不改变最终联赛前三。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${PORTUGAL_LIGA_2_METADATA.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: PORTUGAL_LIGA_2_METADATA.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 7884
  };
  await preflight();
  if (process.argv.includes('--preflight-only')) return;
  const before = validateOnly
    ? null
    : {
        clubs: await prisma.club.count(),
        playerTeamHonors: await prisma.playerTeamHonor.count(),
        editions: await prisma.competitionEdition.findMany({
          where: { competition: { code: PORTUGAL_LIGA_2_CODE } },
          select: { id: true, name: true }
        }),
        standings: await prisma.competitionStanding.findMany({
          where: { edition: { competition: { code: PORTUGAL_LIGA_2_CODE } } },
          select: { id: true }
        })
      };
  // 仅由通用seed建立赛事本体；届次与名次用patch写入，保留已有ID及球员关联。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS.filter((row) => row.code === 'UEFA'),
    countries: pickSeedCountries(['葡萄牙']),
    clubs: validateOnly ? PORTUGAL_LIGA_2_CLUBS : [],
    competition: {
      code: PORTUGAL_LIGA_2_CODE,
      primaryCountryName: '葡萄牙',
      create: { code: PORTUGAL_LIGA_2_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['葡萄牙'] },
    editions: validateOnly ? PORTUGAL_LIGA_2_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '葡萄牙足球甲级联赛赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: PORTUGAL_LIGA_2_PATCHES,
    expected,
    completedMessage: '葡萄牙足球甲级联赛35届 / 库内7队21条冠亚季军荣誉录入完成。'
  });
  await verify();
  assert.equal(await prisma.club.count(), before!.clubs, '不得新增俱乐部');
  assert.equal(
    await prisma.playerTeamHonor.count(),
    before!.playerTeamHonors,
    '不得自动关联球员奖杯'
  );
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
  console.log('边界核对通过：未新增俱乐部或球员奖杯，已有届次和名次ID全部保留。');
}

void runSeed(prisma, main);
