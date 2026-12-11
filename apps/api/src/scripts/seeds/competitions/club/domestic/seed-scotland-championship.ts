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
  SCOTLAND_CHAMPIONSHIP_CLUBS,
  SCOTLAND_CHAMPIONSHIP_CODE,
  SCOTLAND_CHAMPIONSHIP_EXPECTED_COUNTS,
  SCOTLAND_CHAMPIONSHIP_METADATA,
  SCOTLAND_CHAMPIONSHIP_PATCHES,
  SCOTLAND_CHAMPIONSHIP_URL
} from '../../../../data/competition-results/club/domestic/scotland-championship.js';

const prisma = new PrismaClient();
const expected = { editions: 120, standings: 119 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [47, 37, 35]
  );
  assert.deepEqual(
    Object.fromEntries(
      SCOTLAND_CHAMPIONSHIP_CLUBS.map((club) => [
        club.name,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club.name && row.placement === placement).length
        )
      ])
    ),
    SCOTLAND_CHAMPIONSHIP_EXPECTED_COUNTS
  );
}

function validateHistoricalScope() {
  const editions = SCOTLAND_CHAMPIONSHIP_PATCHES;
  const expectedSeasons = Array.from({ length: 133 }, (_, i) => 1893 + i)
    .filter((year) => !(year >= 1915 && year <= 1920) && !(year >= 1939 && year <= 1945))
    .map((year) => `${year}-${String(year + 1).slice(-2)}`);
  assert.deepEqual(
    editions.map((edition) => edition.season),
    expectedSeasons
  );
  const edition = (season: string) => editions.find((row) => row.season === season)!;
  assert.equal(edition('1909-10').championShare, 2);
  assert.deepEqual(
    edition('1909-10').standings.map((row) => [row.clubName, row.placement]),
    [['拉茨流浪者', 'CHAMPION']]
  );
  for (const season of ['1895-96', '1896-97', '1913-14']) {
    assert.equal(edition(season).standingMode, 'DOUBLE_THIRD_PLACE');
    assert.equal(edition(season).standings.length, 1);
    assert.equal(edition(season).standings[0].placement, 'THIRD_PLACE');
  }
  assert.deepEqual(
    edition('1908-09').standings.map((row) => row.placement),
    ['RUNNER_UP']
  );
  assert.equal(edition('1914-15').championShare, null);
  assert.equal(edition('1972-73').standings.length, 0, '官方季军为库外斯特灵阿尔比恩');
  assert.deepEqual(
    edition('2022-23').standings.map((row) => [row.clubName, row.placement]),
    [
      ['邓迪FC', 'CHAMPION'],
      ['女王公园', 'THIRD_PLACE']
    ]
  );
  assert.deepEqual(
    editions.flatMap((row) =>
      row.standings
        .filter((standing) => standing.clubName === '格拉斯哥流浪者')
        .map((standing) => [row.season, standing.placement])
    ),
    [
      ['2014-15', 'THIRD_PLACE'],
      ['2015-16', 'CHAMPION']
    ]
  );
  for (const row of editions) {
    assert.ok(row.quantity && row.quantity >= 10);
    assert.match(row.externalUrl!, /^https:\/\/spfl\.co\.uk\/league\/championship\/archive\/\d+$/);
  }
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
  const coefficients = rule.coefficients.filter((row) => row.country?.uid === '793');
  assert.equal(coefficients.length, 0, '苏格兰沿用默认国家系数，不创建新系数');
  assert.equal(rule.qualityCoefficient, 0.5);
  assert.deepEqual([rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore], [2, 0.8, 0.5]);
}

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: SCOTLAND_CHAMPIONSHIP_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '苏格兰足球冠军联赛');
  assert.equal(competition.englishName, 'Scottish Championship');
  assert.equal(competition.shortName, '苏冠');
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '二级');
  assert.equal(competition.format, '联赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.CURRENT);
  assert.equal(competition.country?.name, '苏格兰');
  assert.equal(competition.country?.uid, '793');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['苏格兰']
  );
  assert.equal(competition.sortOrder, 7930);
  assert.equal(competition.externalUrl, SCOTLAND_CHAMPIONSHIP_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((row) => row.clubId)).size, 11);
  validateCounts(rows.map((row) => ({ placement: row.placement, clubName: row.club?.name })));
  const clubs = new Map(SCOTLAND_CHAMPIONSHIP_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of SCOTLAND_CHAMPIONSHIP_PATCHES) {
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
      const sourceStanding = source.standings.find(
        (row) => row.clubName === standing.club!.name && row.placement === standing.placement
      );
      assert.equal(standing.standingOrder, sourceStanding?.standingOrder ?? 0);
    }
  }
  await verifyRule();
  console.log(
    '回读通过：苏冠120届，库内11队47冠37亚35季共119条，赛季外链及特殊名次一致，正常分值1/0.4/0.25，共享冠军0.5分，并列季军原始分0.125。'
  );
}

async function preflight() {
  for (const club of SCOTLAND_CHAMPIONSHIP_CLUBS) {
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
        { code: SCOTLAND_CHAMPIONSHIP_CODE },
        { name: '苏格兰足球冠军联赛' },
        { englishName: 'Scottish Championship' }
      ]
    },
    include: { editions: { include: { standings: true } } }
  });
  assert.ok(competitions.length <= 1, '存在重复苏冠赛事，停止录入');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, SCOTLAND_CHAMPIONSHIP_CODE, '已存在不同编码的苏冠，须先核对');
    for (const edition of existing.editions) {
      const source = SCOTLAND_CHAMPIONSHIP_PATCHES.find((row) => row.name === edition.name);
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
      patches: SCOTLAND_CHAMPIONSHIP_PATCHES,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  await verifyRule();
  console.log('数据库预检通过：13家俱乐部UID/名称/国家一致，沿用现有国内二级联赛及默认0.5系数。');
}

async function main() {
  validateCounts(SCOTLAND_CHAMPIONSHIP_PATCHES.flatMap((edition) => edition.standings));
  validateHistoricalScope();
  if (process.argv.includes('--verify-only')) return verify();
  const validateOnly = process.argv.includes('--validate-only');
  const profile = {
    name: '苏格兰足球冠军联赛',
    englishName: 'Scottish Championship',
    shortName: '苏冠',
    alias:
      'Scottish Division Two（1893-1975第二级别）、Scottish Division B、Scottish First Division（1975-2013）、Scottish Championship',
    externalUrl: SCOTLAND_CHAMPIONSHIP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '二级',
    format: '联赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '苏格兰第二级别足球联赛，自1893-94赛季起统一记录Division Two、Division B、First Division及现行苏冠。由SPFL主办，排除战时赛事和1975年后的第三级Second Division，按正式最终联赛名次计分。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${SCOTLAND_CHAMPIONSHIP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: SCOTLAND_CHAMPIONSHIP_METADATA.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 7930
  };
  if (!validateOnly) await preflight();
  const before = validateOnly
    ? null
    : {
        clubs: await prisma.club.count(),
        playerTeamHonors: await prisma.playerTeamHonor.count(),
        editions: await prisma.competitionEdition.findMany({
          where: { competition: { code: SCOTLAND_CHAMPIONSHIP_CODE } },
          select: { id: true, name: true }
        }),
        standings: await prisma.competitionStanding.findMany({
          where: { edition: { competition: { code: SCOTLAND_CHAMPIONSHIP_CODE } } },
          select: { id: true }
        })
      };
  // 仅由通用seed建立赛事本体；届次与名次用patch写入，保留已有ID及球员关联。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['苏格兰']),
    clubs: validateOnly ? SCOTLAND_CHAMPIONSHIP_CLUBS : [],
    competition: {
      code: SCOTLAND_CHAMPIONSHIP_CODE,
      primaryCountryName: '苏格兰',
      create: { code: SCOTLAND_CHAMPIONSHIP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['苏格兰'] },
    editions: validateOnly ? SCOTLAND_CHAMPIONSHIP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '苏格兰足球冠军联赛赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: SCOTLAND_CHAMPIONSHIP_PATCHES,
    expected,
    completedMessage: '苏冠120届 / 库内11队119条冠亚季军荣誉录入完成。'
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
