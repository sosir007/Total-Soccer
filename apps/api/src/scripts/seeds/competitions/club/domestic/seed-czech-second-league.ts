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
  CZECH_SECOND_LEAGUE_CLUBS,
  CZECH_SECOND_LEAGUE_CODE,
  CZECH_SECOND_LEAGUE_EXPECTED_COUNTS,
  CZECH_SECOND_LEAGUE_METADATA,
  CZECH_SECOND_LEAGUE_PATCHES,
  CZECH_SECOND_LEAGUE_URL
} from '../../../../data/competition-results/club/domestic/czech-second-league.js';

const prisma = new PrismaClient();
const expected = { editions: 33, standings: 24 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [11, 8, 5]
  );
  assert.deepEqual(
    Object.fromEntries(
      CZECH_SECOND_LEAGUE_CLUBS.map((club) => [
        club.name,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club.name && row.placement === placement).length
        )
      ])
    ),
    CZECH_SECOND_LEAGUE_EXPECTED_COUNTS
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
  assert.equal(rule.qualityCoefficient, 0.5);
  const country = await prisma.country.findFirstOrThrow({ where: { uid: '763' } });
  assert.equal(country.name, '捷克');
  assert.equal(
    rule.coefficients.some(
      (row) => row.countryId === country.id || row.confederationId === country.federationId
    ),
    false,
    '发现捷克或欧足联的特定系数，须重新核对计分'
  );
  assert.deepEqual([rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore], [2, 0.8, 0.5]);
  assert.deepEqual(
    [rule.championScore!, rule.runnerUpScore!, rule.thirdPlaceScore!].map((score) =>
      Number((score * rule.qualityCoefficient).toFixed(2))
    ),
    [1, 0.4, 0.25]
  );
}

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: CZECH_SECOND_LEAGUE_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '捷克足球乙级联赛');
  assert.equal(competition.englishName, 'Czech National Football League');
  assert.equal(competition.shortName, '捷乙');
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '二级');
  assert.equal(competition.format, '联赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.CURRENT);
  assert.equal(competition.country?.name, '捷克');
  assert.equal(competition.country?.uid, '763');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['捷克']
  );
  assert.equal(competition.sortOrder, 7632);
  assert.equal(competition.externalUrl, CZECH_SECOND_LEAGUE_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((row) => row.clubId)).size, 11);
  validateCounts(rows.map((row) => ({ placement: row.placement, clubName: row.club?.name })));
  const clubs = new Map(CZECH_SECOND_LEAGUE_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of CZECH_SECOND_LEAGUE_PATCHES) {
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
    '回读通过：1993-94至2025-26共33个完赛赛季，采用最终积分榜前三。当前库内11队11冠8亚5季共24条；75条库外名次留空并保留来源，不自动关联球员奖杯。2026-27未完赛不录。'
  );
}

async function preflight() {
  for (const club of CZECH_SECOND_LEAGUE_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: {
        uid: true,
        name: true,
        countryRef: { select: { name: true } },
        federationRef: { select: { code: true } }
      }
    });
    assert.equal(matches.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.name, '捷克');
    assert.equal(matches[0].federationRef?.code, 'UEFA');
  }
  const competitions = await prisma.competition.findMany({
    where: {
      OR: [
        { code: CZECH_SECOND_LEAGUE_CODE },
        { name: '捷克足球乙级联赛' },
        { englishName: 'Czech National Football League' }
      ]
    },
    include: { editions: { include: { standings: true } } }
  });
  assert.ok(competitions.length <= 1, '存在重复捷乙赛事，停止录入');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, CZECH_SECOND_LEAGUE_CODE, '已存在不同编码的捷乙，须先核对');
    for (const edition of existing.editions) {
      const source = CZECH_SECOND_LEAGUE_PATCHES.find((row) => row.name === edition.name);
      assert.ok(source, `已有非本批届次${edition.name}，停止录入`);
      for (const standing of edition.standings) {
        assert.ok(
          source.standings.some((row) => row.placement === standing.placement),
          `${edition.name}存在本批应留空的名次`
        );
      }
    }
    assert.ok(existing.editions.length <= expected.editions);
    await runCompetitionPatchSeed({
      prisma,
      patches: CZECH_SECOND_LEAGUE_PATCHES,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  await verifyRule();
  console.log(
    '数据库预检通过：关联俱乐部UID/名称/国家一致，沿用现有国内二级联赛及默认质量系数0.5。'
  );
}

async function main() {
  validateCounts(CZECH_SECOND_LEAGUE_PATCHES.flatMap((edition) => edition.standings));
  if (process.argv.includes('--verify-only')) return verify();
  const validateOnly = process.argv.includes('--validate-only');
  const profile = {
    name: '捷克足球乙级联赛',
    englishName: 'Czech National Football League',
    shortName: '捷乙',
    alias:
      '2. liga、Druhá liga、II. liga、Fotbalová národní liga、Fortuna Národní Liga、Chance Národní Liga',
    externalUrl: CZECH_SECOND_LEAGUE_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '二级',
    format: '联赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '捷克全国第二级别男子足球联赛，1993-94创办。2. liga、Fotbalová národní liga及商业冠名统一建档，1993年前I. ČNL及捷克斯洛伐克第二级赛事独立。采用最终积分榜前三，升级资格不改变联赛名次。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${CZECH_SECOND_LEAGUE_METADATA.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: CZECH_SECOND_LEAGUE_METADATA.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 7632
  };
  await preflight();
  const before = validateOnly
    ? null
    : {
        clubs: await prisma.club.count(),
        playerTeamHonors: await prisma.playerTeamHonor.count(),
        editions: await prisma.competitionEdition.findMany({
          where: { competition: { code: CZECH_SECOND_LEAGUE_CODE } },
          select: { id: true, name: true }
        }),
        standings: await prisma.competitionStanding.findMany({
          where: { edition: { competition: { code: CZECH_SECOND_LEAGUE_CODE } } },
          select: { id: true }
        })
      };
  // 仅由通用seed建立赛事本体；届次与名次用patch写入，保留已有ID及球员关联。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS.filter((row) => row.code === 'UEFA'),
    countries: pickSeedCountries(['捷克']),
    clubs: validateOnly ? CZECH_SECOND_LEAGUE_CLUBS : [],
    competition: {
      code: CZECH_SECOND_LEAGUE_CODE,
      primaryCountryName: '捷克',
      create: { code: CZECH_SECOND_LEAGUE_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['捷克'] },
    editions: validateOnly ? CZECH_SECOND_LEAGUE_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '捷克足球乙级联赛赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: CZECH_SECOND_LEAGUE_PATCHES,
    expected,
    completedMessage: '33届 / 11队24条荣誉录入完成。'
  });
  const remarkUpdates = [
    [
      '5640780',
      '捷克乙级联赛尚未入库，相关荣誉待赛事建立后补录。',
      '捷克乙级联赛已入库，相关荣誉按最终名次录入。'
    ],
    [
      '131288',
      '老杜克拉11次捷克斯洛伐克联赛冠军、8次捷克斯洛伐克杯冠军及本队捷克乙级成绩待对应赛事建立后补录。',
      '老杜克拉11次捷克斯洛伐克联赛冠军、8次捷克斯洛伐克杯冠军待对应赛事建立后补录；本队捷克乙级成绩已按最终名次录入。'
    ]
  ];
  for (const [uid, oldText, newText] of remarkUpdates) {
    const club = await prisma.club.findFirstOrThrow({
      where: { uid },
      select: { id: true, remark: true }
    });
    if (club.remark?.includes(oldText)) {
      await prisma.club.update({
        where: { id: club.id },
        data: { remark: club.remark.replace(oldText, newText) }
      });
    }
  }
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
