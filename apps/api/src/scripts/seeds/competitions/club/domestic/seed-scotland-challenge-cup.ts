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
  SCOTLAND_CHALLENGE_CUP_CLUBS,
  SCOTLAND_CHALLENGE_CUP_CODE,
  SCOTLAND_CHALLENGE_CUP_EXPECTED_COUNTS,
  SCOTLAND_CHALLENGE_CUP_METADATA,
  SCOTLAND_CHALLENGE_CUP_PATCHES,
  SCOTLAND_CHALLENGE_CUP_URL
} from '../../../../data/competition-results/club/domestic/scotland-challenge-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 34, standings: 28 };
const placements = ['CHAMPION', 'RUNNER_UP'];

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.deepEqual(
    SCOTLAND_CHALLENGE_CUP_PATCHES.map((row) => row.season),
    Array.from({ length: 36 }, (_, index) => 1990 + index)
      .filter((start) => start !== 1998 && start !== 2020)
      .map((start) => `${start}-${String(start + 1).slice(-2)}`)
  );
  const shared = SCOTLAND_CHALLENGE_CUP_PATCHES.find((row) => row.season === '2019-20');
  assert.equal(shared?.championShare, 2);
  assert.deepEqual(
    shared?.standings.map((row) => [row.placement, row.clubName]),
    [['CHAMPION', '拉茨流浪者']]
  );
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [17, 11]
  );
  assert.deepEqual(
    Object.fromEntries(
      SCOTLAND_CHALLENGE_CUP_CLUBS.map((club) => [
        club.name,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club.name && row.placement === placement).length
        )
      ])
    ),
    SCOTLAND_CHALLENGE_CUP_EXPECTED_COUNTS
  );
}

async function verifyRule() {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_3_CUP' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '国内');
  assert.equal(rule.level, '三级');
  assert.equal(rule.format, '杯赛');
  assert.equal(rule.scopeType, 'COUNTRY');
  assert.equal(rule.placementScope, 'TOP_TWO');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.enabled, true);
  assert.equal(rule.coefficient, 1);
  const coefficients = rule.coefficients.filter((row) => row.country?.uid === '793');
  assert.equal(coefficients.length, 0, '苏格兰沿用默认国家系数，不创建新系数');
  assert.equal(rule.qualityCoefficient, 0.5);
  assert.deepEqual([rule.championScore, rule.runnerUpScore], [1, 0.5]);
}

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: SCOTLAND_CHALLENGE_CUP_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '苏格兰挑战杯');
  assert.equal(competition.englishName, 'Scottish Challenge Cup');
  assert.equal(competition.shortName, '苏格兰挑战杯');
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '三级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.CURRENT);
  assert.equal(competition.country?.name, '苏格兰');
  assert.equal(competition.country?.uid, '793');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['苏格兰']
  );
  assert.equal(competition.sortOrder, 7930);
  assert.equal(competition.externalUrl, SCOTLAND_CHALLENGE_CUP_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((row) => row.clubId)).size, 10);
  validateCounts(rows.map((row) => ({ placement: row.placement, clubName: row.club?.name })));
  const clubs = new Map(SCOTLAND_CHALLENGE_CUP_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of SCOTLAND_CHALLENGE_CUP_PATCHES) {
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
  const sharedEdition = competition.editions.find((row) => row.season === '2019-20');
  assert.equal(sharedEdition?.championShare, 2);
  assert.equal(sharedEdition?.standings.length, 1);
  assert.equal(sharedEdition?.standings[0].placement, 'CHAMPION');
  assert.equal(sharedEdition?.standings[0].club?.name, '拉茨流浪者');
  await verifyRule();
  console.log(
    '回读通过：苏格兰挑战杯34届，库内10队17冠11亚共28条，决赛外链及历史实体口径一致，正常分值0.5/0.25，共享冠军0.25。'
  );
}

async function preflight() {
  for (const club of SCOTLAND_CHALLENGE_CUP_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true, countryRef: { select: { name: true } } }
    });
    assert.equal(matches.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.name, '苏格兰');
  }
  const competitions = await prisma.competition.findMany({
    where: {
      OR: [
        { code: SCOTLAND_CHALLENGE_CUP_CODE },
        { name: '苏格兰挑战杯' },
        { englishName: 'Scottish Challenge Cup' }
      ]
    },
    include: { editions: { include: { standings: true } } }
  });
  assert.ok(competitions.length <= 1, '存在重复苏格兰挑战杯赛事，停止录入');
  const existing = competitions[0];
  if (existing) {
    assert.equal(
      existing.code,
      SCOTLAND_CHALLENGE_CUP_CODE,
      '已存在不同编码的苏格兰挑战杯，须先核对'
    );
    for (const edition of existing.editions) {
      const source = SCOTLAND_CHALLENGE_CUP_PATCHES.find((row) => row.name === edition.name);
      assert.ok(source, `已有非本批届次${edition.name}，停止录入`);
      for (const standing of edition.standings) {
        assert.ok(
          source.standings.some(
            (row) =>
              row.placement === standing.placement &&
              (row.standingOrder ?? 0) === standing.standingOrder
          ),
          `${edition.name}存在本批应留空的名次`
        );
      }
    }
    await runCompetitionPatchSeed({
      prisma,
      patches: SCOTLAND_CHALLENGE_CUP_PATCHES,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  await verifyRule();
  console.log('数据库预检通过：7家俱乐部UID/名称/国家一致，沿用现有国内三级杯赛及默认0.5系数。');
}

async function main() {
  validateCounts(SCOTLAND_CHALLENGE_CUP_PATCHES.flatMap((edition) => edition.standings));
  if (process.argv.includes('--verify-only')) return verify();
  const validateOnly = process.argv.includes('--validate-only');
  const profile = {
    name: '苏格兰挑战杯',
    englishName: 'Scottish Challenge Cup',
    shortName: '苏格兰挑战杯',
    alias:
      "Scottish League Challenge Cup、B&Q Cup、Bell's Challenge Cup、ALBA Challenge Cup、Ramsdens Cup、Petrofac Training Cup、IRN-BRU Cup、Tunnock's Caramel Wafer Cup、SPFL Trust Trophy、KDM Evolution Trophy",
    externalUrl: SCOTLAND_CHALLENGE_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '三级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '1990-91创办的苏格兰挑战杯，现由SPFL主办，早期由SFL主办，主要面向低级别球队，部分阶段包含青年队及境外受邀队。历年冠名统一建档，与苏格兰杯、苏格兰联赛杯独立。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${SCOTLAND_CHALLENGE_CUP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: SCOTLAND_CHALLENGE_CUP_METADATA.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 7930
  };
  if (!validateOnly) await preflight();
  if (process.argv.includes('--preflight-only')) return;
  const before = validateOnly
    ? null
    : {
        clubs: await prisma.club.count(),
        playerTeamHonors: await prisma.playerTeamHonor.count(),
        editions: await prisma.competitionEdition.findMany({
          where: { competition: { code: SCOTLAND_CHALLENGE_CUP_CODE } },
          select: { id: true, name: true }
        }),
        standings: await prisma.competitionStanding.findMany({
          where: { edition: { competition: { code: SCOTLAND_CHALLENGE_CUP_CODE } } },
          select: { id: true }
        })
      };
  // 仅由通用seed建立赛事本体；届次与名次用patch写入，保留已有ID及球员关联。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['苏格兰']),
    clubs: validateOnly ? SCOTLAND_CHALLENGE_CUP_CLUBS : [],
    competition: {
      code: SCOTLAND_CHALLENGE_CUP_CODE,
      primaryCountryName: '苏格兰',
      create: { code: SCOTLAND_CHALLENGE_CUP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['苏格兰'] },
    editions: validateOnly ? SCOTLAND_CHALLENGE_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '苏格兰挑战杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: SCOTLAND_CHALLENGE_CUP_PATCHES,
    expected,
    completedMessage: '苏格兰挑战杯34届 / 库内10队28条冠亚军荣誉录入完成。'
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
