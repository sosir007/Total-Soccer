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
  PORTUGAL_PRIMEIRA_LIGA_CLUBS,
  PORTUGAL_PRIMEIRA_LIGA_CODE,
  PORTUGAL_PRIMEIRA_LIGA_EXPECTED_COUNTS,
  PORTUGAL_PRIMEIRA_LIGA_METADATA,
  PORTUGAL_PRIMEIRA_LIGA_PATCHES,
  PORTUGAL_PRIMEIRA_LIGA_URL
} from '../../../../data/competition-results/club/domestic/portugal-primeira-liga.js';

const prisma = new PrismaClient();
const expected = { editions: 92, standings: 262 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [91, 87, 84]
  );
  assert.deepEqual(
    Object.fromEntries(
      PORTUGAL_PRIMEIRA_LIGA_CLUBS.map((club) => [
        club.name,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club.name && row.placement === placement).length
        )
      ])
    ),
    PORTUGAL_PRIMEIRA_LIGA_EXPECTED_COUNTS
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
  const coefficients = rule.coefficients.filter((row) => row.country?.uid === '788');
  assert.equal(coefficients.length, 1, '葡萄牙国家系数缺失或重复');
  assert.equal(coefficients[0].country?.name, '葡萄牙');
  assert.equal(coefficients[0].coefficient, 0.65);
  assert.deepEqual([rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore], [8, 3.2, 2]);
  assert.deepEqual(
    [rule.championScore!, rule.runnerUpScore!, rule.thirdPlaceScore!].map((score) =>
      Number((score * coefficients[0].coefficient).toFixed(2))
    ),
    [5.2, 2.08, 1.3]
  );
}

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: PORTUGAL_PRIMEIRA_LIGA_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '葡萄牙足球超级联赛');
  assert.equal(competition.englishName, 'Primeira Liga');
  assert.equal(competition.shortName, '葡超');
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '一级');
  assert.equal(competition.format, '联赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.CURRENT);
  assert.equal(competition.country?.name, '葡萄牙');
  assert.equal(competition.country?.uid, '788');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['葡萄牙']
  );
  assert.equal(competition.sortOrder, 7880);
  assert.equal(competition.externalUrl, PORTUGAL_PRIMEIRA_LIGA_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((row) => row.clubId)).size, 7);
  validateCounts(rows.map((row) => ({ placement: row.placement, clubName: row.club?.name })));
  const clubs = new Map(PORTUGAL_PRIMEIRA_LIGA_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of PORTUGAL_PRIMEIRA_LIGA_PATCHES) {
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
    '回读通过：葡超92届，库内7队91冠87亚84季共262条，赛季外链及特殊名次一致，实际分值5.2/2.08/1.3。'
  );
}

async function preflight() {
  for (const club of PORTUGAL_PRIMEIRA_LIGA_CLUBS) {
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
        { code: PORTUGAL_PRIMEIRA_LIGA_CODE },
        { name: '葡萄牙足球超级联赛' },
        { englishName: 'Primeira Liga' }
      ]
    },
    include: { editions: { include: { standings: true } } }
  });
  assert.ok(competitions.length <= 1, '存在重复葡超赛事，停止录入');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, PORTUGAL_PRIMEIRA_LIGA_CODE, '已存在不同编码的葡超，须先核对');
    for (const edition of existing.editions) {
      const source = PORTUGAL_PRIMEIRA_LIGA_PATCHES.find((row) => row.name === edition.name);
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
      patches: PORTUGAL_PRIMEIRA_LIGA_PATCHES,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  await verifyRule();
  console.log(
    '数据库预检通过：11家俱乐部UID/名称/国家一致，沿用现有国内一级联赛及葡萄牙0.65系数。'
  );
}

async function main() {
  validateCounts(PORTUGAL_PRIMEIRA_LIGA_PATCHES.flatMap((edition) => edition.standings));
  if (process.argv.includes('--verify-only')) return verify();
  const validateOnly = process.argv.includes('--validate-only');
  const profile = {
    name: '葡萄牙足球超级联赛',
    englishName: 'Primeira Liga',
    shortName: '葡超',
    alias:
      '葡萄牙甲级联赛、Primeira Divisão、Campeonato da Liga、Liga Portugal、Liga Portugal Betclic、Liga NOS',
    externalUrl: PORTUGAL_PRIMEIRA_LIGA_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '联赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '葡萄牙全国最高级别男子足球联赛，1934-35创办。试办联赛、Primeira Divisão、Primeira Liga及商业冠名统一建档；1921-38淘汰制葡萄牙锦标赛独立。仅记录已完赛最终前三名。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${PORTUGAL_PRIMEIRA_LIGA_METADATA.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: PORTUGAL_PRIMEIRA_LIGA_METADATA.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 7880
  };
  await preflight();
  const before = validateOnly
    ? null
    : {
        clubs: await prisma.club.count(),
        playerTeamHonors: await prisma.playerTeamHonor.count(),
        editions: await prisma.competitionEdition.findMany({
          where: { competition: { code: PORTUGAL_PRIMEIRA_LIGA_CODE } },
          select: { id: true, name: true }
        }),
        standings: await prisma.competitionStanding.findMany({
          where: { edition: { competition: { code: PORTUGAL_PRIMEIRA_LIGA_CODE } } },
          select: { id: true }
        })
      };
  // 仅由通用seed建立赛事本体；届次与名次用patch写入，保留已有ID及球员关联。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS.filter((row) => row.code === 'UEFA'),
    countries: pickSeedCountries(['葡萄牙']),
    clubs: validateOnly ? PORTUGAL_PRIMEIRA_LIGA_CLUBS : [],
    competition: {
      code: PORTUGAL_PRIMEIRA_LIGA_CODE,
      primaryCountryName: '葡萄牙',
      create: { code: PORTUGAL_PRIMEIRA_LIGA_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['葡萄牙'] },
    editions: validateOnly ? PORTUGAL_PRIMEIRA_LIGA_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '葡萄牙足球超级联赛赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: PORTUGAL_PRIMEIRA_LIGA_PATCHES,
    expected,
    completedMessage: '葡超92届 / 库内7队262条冠亚季军荣誉录入完成。'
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
