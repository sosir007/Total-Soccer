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
  SCOTLAND_PREMIERSHIP_CLUBS,
  SCOTLAND_PREMIERSHIP_CODE,
  SCOTLAND_PREMIERSHIP_EXPECTED_COUNTS,
  SCOTLAND_PREMIERSHIP_METADATA,
  SCOTLAND_PREMIERSHIP_PATCHES,
  SCOTLAND_PREMIERSHIP_URL
} from '../../../../data/competition-results/club/domestic/scotland-premiership.js';

const prisma = new PrismaClient();
const expected = { editions: 129, standings: 357 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [127, 123, 107]
  );
  assert.deepEqual(
    Object.fromEntries(
      SCOTLAND_PREMIERSHIP_CLUBS.map((club) => [
        club.name,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club.name && row.placement === placement).length
        )
      ])
    ),
    SCOTLAND_PREMIERSHIP_EXPECTED_COUNTS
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
  const coefficients = rule.coefficients.filter((row) => row.country?.uid === '793');
  assert.equal(coefficients.length, 0, '苏格兰沿用默认国家系数，不创建新系数');
  assert.equal(rule.qualityCoefficient, 0.5);
  assert.deepEqual([rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore], [8, 3.2, 2]);
}

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: SCOTLAND_PREMIERSHIP_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '苏格兰足球超级联赛');
  assert.equal(competition.englishName, 'Scottish Premiership');
  assert.equal(competition.shortName, '苏超');
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '一级');
  assert.equal(competition.format, '联赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.CURRENT);
  assert.equal(competition.country?.name, '苏格兰');
  assert.equal(competition.country?.uid, '793');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['苏格兰']
  );
  assert.equal(competition.sortOrder, 7930);
  assert.equal(competition.externalUrl, SCOTLAND_PREMIERSHIP_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((row) => row.clubId)).size, 11);
  validateCounts(rows.map((row) => ({ placement: row.placement, clubName: row.club?.name })));
  const clubs = new Map(SCOTLAND_PREMIERSHIP_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of SCOTLAND_PREMIERSHIP_PATCHES) {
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
    '回读通过：苏超129届，库内11队127冠123亚107季共357条，赛季外链及特殊名次一致，正常分值4/1.6/1，共享冠军2分，并列季军0.5分。'
  );
}

async function preflight() {
  for (const club of SCOTLAND_PREMIERSHIP_CLUBS) {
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
        { code: SCOTLAND_PREMIERSHIP_CODE },
        { name: '苏格兰足球超级联赛' },
        { englishName: 'Scottish Premiership' }
      ]
    },
    include: { editions: { include: { standings: true } } }
  });
  assert.ok(competitions.length <= 1, '存在重复苏超赛事，停止录入');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, SCOTLAND_PREMIERSHIP_CODE, '已存在不同编码的苏超，须先核对');
    for (const edition of existing.editions) {
      const source = SCOTLAND_PREMIERSHIP_PATCHES.find((row) => row.name === edition.name);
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
      patches: SCOTLAND_PREMIERSHIP_PATCHES,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  await verifyRule();
  console.log('数据库预检通过：13家俱乐部UID/名称/国家一致，沿用现有国内一级联赛及默认0.5系数。');
}

async function main() {
  validateCounts(SCOTLAND_PREMIERSHIP_PATCHES.flatMap((edition) => edition.standings));
  if (process.argv.includes('--verify-only')) return verify();
  const validateOnly = process.argv.includes('--validate-only');
  const profile = {
    name: '苏格兰足球超级联赛',
    englishName: 'Scottish Premiership',
    shortName: '苏超',
    alias:
      'Scottish Football League、Scottish Division One、Scottish Division A、Scottish Premier Division、Scottish Premier League、SPL、Scottish Premiership',
    externalUrl: SCOTLAND_PREMIERSHIP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '联赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '苏格兰最高级别足球联赛，自1890-91赛季起连续记录正式顶级联赛，现由苏格兰职业足球联赛（SPFL）主办。历史改制和更名统一建档，不包含二战战时赛事，仅计正式最终名次。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${SCOTLAND_PREMIERSHIP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: SCOTLAND_PREMIERSHIP_METADATA.notes!.join(' '),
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
          where: { competition: { code: SCOTLAND_PREMIERSHIP_CODE } },
          select: { id: true, name: true }
        }),
        standings: await prisma.competitionStanding.findMany({
          where: { edition: { competition: { code: SCOTLAND_PREMIERSHIP_CODE } } },
          select: { id: true }
        })
      };
  // 仅由通用seed建立赛事本体；届次与名次用patch写入，保留已有ID及球员关联。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['苏格兰']),
    clubs: validateOnly ? SCOTLAND_PREMIERSHIP_CLUBS : [],
    competition: {
      code: SCOTLAND_PREMIERSHIP_CODE,
      primaryCountryName: '苏格兰',
      create: { code: SCOTLAND_PREMIERSHIP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['苏格兰'] },
    editions: validateOnly ? SCOTLAND_PREMIERSHIP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '苏格兰足球超级联赛赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: SCOTLAND_PREMIERSHIP_PATCHES,
    expected,
    completedMessage: '苏超129届 / 库内11队357条冠亚季军荣誉录入完成。'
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
