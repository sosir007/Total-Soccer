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
  FRANCE_SUPER_CUP_CLUBS,
  FRANCE_SUPER_CUP_CODE,
  FRANCE_SUPER_CUP_EXPECTED_COUNTS,
  FRANCE_SUPER_CUP_METADATA,
  FRANCE_SUPER_CUP_PATCHES,
  FRANCE_SUPER_CUP_URL
} from '../../../../data/competition-results/club/domestic/france-super-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 50, standings: 98 };

async function preflight() {
  for (const club of FRANCE_SUPER_CUP_CLUBS) {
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
        { code: FRANCE_SUPER_CUP_CODE },
        { name: '法国超级杯' },
        { englishName: 'Trophée des Champions' }
      ]
    }
  });
  assert.ok(competitions.length <= 1, '存在重复法国超级杯赛事');
  if (competitions[0]) assert.equal(competitions[0].code, FRANCE_SUPER_CUP_CODE);
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_3_CUP' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.equal(rule.enabled, true);
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.placementScope, 'TOP_TWO');
  assert.deepEqual([rule.championScore, rule.runnerUpScore], [1, 0.5]);
  const coefficient = rule.coefficients.filter((row) => row.country?.uid === '769');
  assert.equal(coefficient.length, 1);
  assert.equal(coefficient[0].coefficient, 0.85);
}

async function verify() {
  await preflight();
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: FRANCE_SUPER_CUP_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.shortName, '法超杯');
  assert.equal(competition.targetType, 'CLUB');
  assert.equal(competition.scopeType, 'COUNTRY');
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '三级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.lifecycleStatus, 'CURRENT');
  assert.equal(competition.country?.uid, '769');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['法国']
  );
  assert.equal(competition.externalUrl, FRANCE_SUPER_CUP_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  const clubs = new Map(FRANCE_SUPER_CUP_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of FRANCE_SUPER_CUP_PATCHES) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition);
    for (const field of [
      'year',
      'season',
      'quantity',
      'standingMode',
      'championShare',
      'championGroupKey',
      'externalUrl',
      'remark'
    ] as const)
      assert.equal(edition[field], source[field], `${source.name}:${field}`);
    assert.deepEqual(
      edition.standings
        .map((row) => [row.placement, row.standingOrder, row.club?.name, row.remark])
        .sort(),
      source.standings
        .map((row) => [row.placement, row.standingOrder, row.clubName, row.remark])
        .sort()
    );
    for (const row of edition.standings) {
      assert.ok(row.club && clubs.has(row.club.name));
      assert.equal(row.club.uid, clubs.get(row.club.name));
    }
  }
  for (const [name, counts] of Object.entries(FRANCE_SUPER_CUP_EXPECTED_COUNTS)) {
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP'].map(
        (placement) =>
          rows.filter((row) => row.club?.name === name && row.placement === placement).length
      ),
      counts,
      name
    );
  }
  assert.equal(
    await prisma.playerTeamHonor.count({
      where: { standing: { edition: { competitionId: competition.id } } }
    }),
    0
  );
  console.log(
    '回读通过：法国超级杯50届，22队51冠47亚共98条；1971共享冠军、缺失球队、年份及外链一致。'
  );
}

async function main() {
  if (process.argv.includes('--verify-only')) return verify();
  await preflight();
  const validateOnly = process.argv.includes('--validate-only');
  const profile = {
    name: '法国超级杯',
    englishName: 'Trophée des Champions',
    shortName: '法超杯',
    alias: 'French Super Cup、Challenge des Champions、冠军挑战赛',
    externalUrl: FRANCE_SUPER_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '三级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '法国年度超级杯，通常由法甲冠军与法国杯冠军争夺，历史存在不同递补资格。1955起冠军挑战赛与1995起法国超级杯统一建档，1949非正式前身不计；与法甲、法国杯独立。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${FRANCE_SUPER_CUP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: FRANCE_SUPER_CUP_METADATA.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 7692
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['法国']),
    clubs: [],
    competition: {
      code: FRANCE_SUPER_CUP_CODE,
      primaryCountryName: '法国',
      create: { code: FRANCE_SUPER_CUP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['法国'] },
    editions: [],
    buildStandings: () => [],
    expected: { editions: 0, standings: 0 },
    validateOnly,
    completedMessage: '法国超级杯赛事资料已建立。'
  });
  if (validateOnly) {
    const existing = await prisma.competition.findUnique({
      where: { code: FRANCE_SUPER_CUP_CODE }
    });
    if (!existing) {
      console.log('首次录入预检通过，50届98条静态数据由专项测试验证；未写入数据库。');
      return;
    }
  }
  await runCompetitionPatchSeed({
    prisma,
    patches: FRANCE_SUPER_CUP_PATCHES,
    expected,
    validateOnly,
    completedMessage: '法国超级杯50届98条球队荣誉录入完成。'
  });
  if (!validateOnly) await verify();
}

void runSeed(prisma, main);
