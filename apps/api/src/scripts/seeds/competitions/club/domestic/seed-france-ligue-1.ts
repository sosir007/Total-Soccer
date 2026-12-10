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
  FRANCE_LIGUE_1_CLUBS,
  FRANCE_LIGUE_1_CODE,
  FRANCE_LIGUE_1_EXPECTED_COUNTS,
  FRANCE_LIGUE_1_METADATA,
  FRANCE_LIGUE_1_PATCHES,
  FRANCE_LIGUE_1_URL
} from '../../../../data/competition-results/club/domestic/france-ligue-1.js';

const prisma = new PrismaClient();
const expected = { editions: 88, standings: 256 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [85, 85, 86]
  );
  assert.deepEqual(
    Object.fromEntries(
      FRANCE_LIGUE_1_CLUBS.map((club) => [
        club.name,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club.name && row.placement === placement).length
        )
      ])
    ),
    FRANCE_LIGUE_1_EXPECTED_COUNTS
  );
}

async function verifyRule() {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_1_LEAGUE' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '国内');
  assert.equal(rule.level, '一级');
  assert.equal(rule.format, '联赛');
  assert.equal(rule.scopeType, 'COUNTRY');
  assert.equal(rule.placementScope, 'LEAGUE_TOP_THREE');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.enabled, true);
  assert.equal(rule.coefficient, 1);
  const coefficients = rule.coefficients.filter((row) => row.country?.uid === '769');
  assert.equal(coefficients.length, 1, '法国国家系数缺失或重复');
  assert.equal(coefficients[0].country?.name, '法国');
  assert.equal(coefficients[0].coefficient, 0.85);
  assert.deepEqual([rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore], [8, 3.2, 2]);
  assert.deepEqual(
    [rule.championScore!, rule.runnerUpScore!, rule.thirdPlaceScore!].map((score) =>
      Number((score * coefficients[0].coefficient).toFixed(2))
    ),
    [6.8, 2.72, 1.7]
  );
}

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: FRANCE_LIGUE_1_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '法国足球甲级联赛');
  assert.equal(competition.englishName, 'Ligue 1');
  assert.equal(competition.shortName, '法甲');
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '一级');
  assert.equal(competition.format, '联赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.CURRENT);
  assert.equal(competition.country?.name, '法国');
  assert.equal(competition.country?.uid, '769');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['法国']
  );
  assert.equal(competition.sortOrder, 7690);
  assert.equal(competition.externalUrl, FRANCE_LIGUE_1_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((row) => row.clubId)).size, 28);
  validateCounts(rows.map((row) => ({ placement: row.placement, clubName: row.club?.name })));
  const clubs = new Map(FRANCE_LIGUE_1_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of FRANCE_LIGUE_1_PATCHES) {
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
    '回读通过：法甲88届，库内28队85冠85亚86季共256条，赛季外链及特殊名次一致，实际分值6.8/2.72/1.7。'
  );
}

async function preflight() {
  for (const club of FRANCE_LIGUE_1_CLUBS) {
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
      OR: [{ code: FRANCE_LIGUE_1_CODE }, { name: '法国足球甲级联赛' }, { englishName: 'Ligue 1' }]
    },
    include: { editions: { include: { standings: true } } }
  });
  assert.ok(competitions.length <= 1, '存在重复法甲赛事，停止录入');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, FRANCE_LIGUE_1_CODE, '已存在不同编码的法甲，须先核对');
    for (const edition of existing.editions) {
      const source = FRANCE_LIGUE_1_PATCHES.find((row) => row.name === edition.name);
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
      patches: FRANCE_LIGUE_1_PATCHES,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  await verifyRule();
  console.log('数据库预检通过：28家俱乐部UID/名称/国家一致，沿用现有国内一级联赛及法国0.85系数。');
}

async function main() {
  validateCounts(FRANCE_LIGUE_1_PATCHES.flatMap((edition) => edition.standings));
  if (process.argv.includes('--verify-only')) return verify();
  const validateOnly = process.argv.includes('--validate-only');
  const profile = {
    name: '法国足球甲级联赛',
    englishName: 'Ligue 1',
    shortName: '法甲',
    alias:
      "National、Division 1、French Division 1、Ligue 1 Orange、Ligue 1 Conforama、Ligue 1 Uber Eats、Ligue 1 McDonald's",
    externalUrl: FRANCE_LIGUE_1_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '联赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '法国全国最高级别职业足球联赛，1932-33创办，法国职业足球联盟（LFP）主办，包含参加法国联赛体系的摩纳哥。历史名称及商业冠名统一建档，仅计当届正式最终名次。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${FRANCE_LIGUE_1_METADATA.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: FRANCE_LIGUE_1_METADATA.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 7690
  };
  if (!validateOnly) await preflight();
  const before = validateOnly
    ? null
    : {
        clubs: await prisma.club.count(),
        playerTeamHonors: await prisma.playerTeamHonor.count(),
        editions: await prisma.competitionEdition.findMany({
          where: { competition: { code: FRANCE_LIGUE_1_CODE } },
          select: { id: true, name: true }
        }),
        standings: await prisma.competitionStanding.findMany({
          where: { edition: { competition: { code: FRANCE_LIGUE_1_CODE } } },
          select: { id: true }
        })
      };
  // 仅由通用seed建立赛事本体；届次与名次用patch写入，保留已有ID及球员关联。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['法国']),
    clubs: validateOnly ? FRANCE_LIGUE_1_CLUBS : [],
    competition: {
      code: FRANCE_LIGUE_1_CODE,
      primaryCountryName: '法国',
      create: { code: FRANCE_LIGUE_1_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['法国'] },
    editions: validateOnly ? FRANCE_LIGUE_1_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '法国足球甲级联赛赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: FRANCE_LIGUE_1_PATCHES,
    expected,
    completedMessage: '法甲88届 / 库内28队256条冠亚季军荣誉录入完成。'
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
