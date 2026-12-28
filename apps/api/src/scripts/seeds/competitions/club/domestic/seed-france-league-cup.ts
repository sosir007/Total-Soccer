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
  FRANCE_LEAGUE_CUP_CLUBS,
  FRANCE_LEAGUE_CUP_CODE,
  FRANCE_LEAGUE_CUP_EXPECTED_COUNTS,
  FRANCE_LEAGUE_CUP_EXPECTED,
  FRANCE_LEAGUE_CUP_METADATA,
  FRANCE_LEAGUE_CUP_MISSING_CLUBS,
  FRANCE_LEAGUE_CUP_PATCHES,
  FRANCE_LEAGUE_CUP_URL
} from '../../../../data/competition-results/club/domestic/france-league-cup.js';

const prisma = new PrismaClient();
const expected = FRANCE_LEAGUE_CUP_EXPECTED;
const placements = ['CHAMPION', 'RUNNER_UP'];

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [30, 27]
  );
  assert.deepEqual(
    Object.fromEntries(
      FRANCE_LEAGUE_CUP_CLUBS.map((club) => [
        club.name,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club.name && row.placement === placement).length
        )
      ])
    ),
    FRANCE_LEAGUE_CUP_EXPECTED_COUNTS
  );
}

async function verifyRule() {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_2_CUP' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '国内');
  assert.equal(rule.level, '二级');
  assert.equal(rule.format, '杯赛');
  assert.equal(rule.scopeType, 'COUNTRY');
  assert.equal(rule.placementScope, 'TOP_TWO');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.enabled, true);
  assert.equal(rule.coefficient, 1);
  const coefficients = rule.coefficients.filter((row) => row.country?.uid === '769');
  assert.equal(coefficients.length, 1, '法国国家系数缺失或重复');
  assert.equal(coefficients[0].country?.name, '法国');
  assert.equal(coefficients[0].coefficient, 0.85);
  assert.deepEqual([rule.championScore, rule.runnerUpScore], [2, 1]);
  assert.deepEqual(
    [rule.championScore!, rule.runnerUpScore!].map(
      (score) => Math.round(score * coefficients[0].coefficient * 100) / 100
    ),
    [1.7, 0.85]
  );
}

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: FRANCE_LEAGUE_CUP_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '法国联赛杯');
  assert.equal(competition.englishName, 'Coupe de la Ligue');
  assert.equal(competition.shortName, '法联杯');
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '二级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.DISCONTINUED);
  assert.equal(competition.country?.name, '法国');
  assert.equal(competition.country?.uid, '769');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['法国']
  );
  assert.equal(competition.sortOrder, 7690);
  assert.equal(competition.externalUrl, FRANCE_LEAGUE_CUP_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((row) => row.clubId)).size, 20);
  validateCounts(rows.map((row) => ({ placement: row.placement, clubName: row.club?.name })));
  const clubs = new Map(FRANCE_LEAGUE_CUP_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of FRANCE_LEAGUE_CUP_PATCHES) {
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
  console.log('回读通过：法国联赛杯34届，库内20队30冠27亚共57条，赛季外链一致，实际分值1.7/0.85。');
}

async function preflight() {
  for (const missing of FRANCE_LEAGUE_CUP_MISSING_CLUBS) {
    const matches = await prisma.club.findMany({
      where: {
        countryRef: { uid: '769' },
        OR: [{ name: { in: missing.names } }, { englishName: { in: missing.names } }]
      },
      select: { uid: true, name: true }
    });
    assert.equal(matches.length, 0, `${missing.sourceName}已入库，应先核对并更新关联范围`);
  }
  for (const club of FRANCE_LEAGUE_CUP_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true, countryRef: { select: { name: true } } }
    });
    assert.equal(matches.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.name, '法国');
  }
  const competitions = await prisma.competition.findMany({
    where: {
      OR: [
        { code: FRANCE_LEAGUE_CUP_CODE },
        { name: '法国联赛杯' },
        { englishName: 'Coupe de la Ligue' }
      ]
    },
    include: { editions: { include: { standings: true } } }
  });
  assert.ok(competitions.length <= 1, '存在重复法国联赛杯赛事，停止录入');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, FRANCE_LEAGUE_CUP_CODE, '已存在不同编码的法国联赛杯，须先核对');
    for (const edition of existing.editions) {
      const source = FRANCE_LEAGUE_CUP_PATCHES.find((row) => row.name === edition.name);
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
      patches: FRANCE_LEAGUE_CUP_PATCHES,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  await verifyRule();
  console.log('数据库预检通过：20家俱乐部UID/名称/国家一致，沿用现有国内二级杯赛及法国0.85系数。');
}

async function main() {
  assert.deepEqual(
    FRANCE_LEAGUE_CUP_PATCHES.map((edition) => edition.year),
    [
      1964,
      1965,
      1982,
      1984,
      1986,
      1991,
      1992,
      1994,
      ...Array.from({ length: 26 }, (_, index) => 1995 + index)
    ],
    '包含早期8届和现代26届'
  );
  assert.equal(
    FRANCE_LEAGUE_CUP_PATCHES.reduce((count, edition) => count + 2 - edition.standings.length, 0),
    11,
    '十一个库外名次留空'
  );
  validateCounts(FRANCE_LEAGUE_CUP_PATCHES.flatMap((edition) => edition.standings));
  if (process.argv.includes('--verify-only')) return verify();
  const validateOnly = process.argv.includes('--validate-only');
  const profile = {
    name: '法国联赛杯',
    englishName: 'Coupe de la Ligue',
    shortName: '法联杯',
    alias: 'French League Cup、Coupe de la Ligue BKT',
    externalUrl: FRANCE_LEAGUE_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '二级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    description:
      '法国联赛杯历史荣誉统一统计：1963-65早期联赛杯两届、1982-1994夏季杯/旧联赛杯六届与LFP主办1994-95至2019-20现代26届，共34届。阶段性质逐届注明，不表示组织制度连续。2020末届后停办，与法国杯、法国超级杯及德拉戈杯独立。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${FRANCE_LEAGUE_CUP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: FRANCE_LEAGUE_CUP_METADATA.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 7690
  };
  if (!validateOnly) await preflight();
  if (process.argv.includes('--preflight-only')) return;
  const before = validateOnly
    ? null
    : {
        clubs: await prisma.club.count(),
        playerTeamHonors: await prisma.playerTeamHonor.count(),
        editions: await prisma.competitionEdition.findMany({
          where: { competition: { code: FRANCE_LEAGUE_CUP_CODE } },
          select: { id: true, name: true }
        }),
        standings: await prisma.competitionStanding.findMany({
          where: { edition: { competition: { code: FRANCE_LEAGUE_CUP_CODE } } },
          select: { id: true }
        })
      };
  // 仅由通用seed建立赛事本体；届次与名次用patch写入，保留已有ID及球员关联。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['法国']),
    clubs: validateOnly ? FRANCE_LEAGUE_CUP_CLUBS : [],
    competition: {
      code: FRANCE_LEAGUE_CUP_CODE,
      primaryCountryName: '法国',
      create: { code: FRANCE_LEAGUE_CUP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['法国'] },
    editions: validateOnly ? FRANCE_LEAGUE_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '法国联赛杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: FRANCE_LEAGUE_CUP_PATCHES,
    expected,
    completedMessage: '法国联赛杯34届 / 库内20队57条冠亚军荣誉录入完成。'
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
