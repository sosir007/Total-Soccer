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
  FRANCE_CUP_CLUBS,
  FRANCE_CUP_CODE,
  FRANCE_CUP_EXPECTED_COUNTS,
  FRANCE_CUP_METADATA,
  FRANCE_CUP_PATCHES,
  FRANCE_CUP_URL
} from '../../../../data/competition-results/club/domestic/france-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 108, standings: 177 };
const placements = ['CHAMPION', 'RUNNER_UP'];

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [93, 84]
  );
  assert.deepEqual(
    Object.fromEntries(
      FRANCE_CUP_CLUBS.map((club) => [
        club.name,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club.name && row.placement === placement).length
        )
      ])
    ),
    FRANCE_CUP_EXPECTED_COUNTS
  );
}

async function verifyRule() {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_1_CUP' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '国内');
  assert.equal(rule.level, '一级');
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
  assert.deepEqual([rule.championScore, rule.runnerUpScore], [3, 1.5]);
  assert.deepEqual(
    [rule.championScore!, rule.runnerUpScore!].map(
      (score) => Math.round(score * coefficients[0].coefficient * 100) / 100
    ),
    [2.55, 1.27]
  );
}

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: FRANCE_CUP_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '法国杯');
  assert.equal(competition.englishName, 'Coupe de France');
  assert.equal(competition.shortName, '法国杯');
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '一级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.CURRENT);
  assert.equal(competition.country?.name, '法国');
  assert.equal(competition.country?.uid, '769');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['法国']
  );
  assert.equal(competition.sortOrder, 7690);
  assert.equal(competition.externalUrl, FRANCE_CUP_URL);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((row) => row.clubId)).size, 28);
  validateCounts(rows.map((row) => ({ placement: row.placement, clubName: row.club?.name })));
  const clubs = new Map(FRANCE_CUP_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of FRANCE_CUP_PATCHES) {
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
    '回读通过：法国杯108届，库内28队93冠84亚共177条，决赛外链及历史实体口径一致，两位小数分值2.55/1.27。'
  );
}

async function preflight() {
  for (const club of FRANCE_CUP_CLUBS) {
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
      OR: [{ code: FRANCE_CUP_CODE }, { name: '法国杯' }, { englishName: 'Coupe de France' }]
    },
    include: { editions: { include: { standings: true } } }
  });
  assert.ok(competitions.length <= 1, '存在重复法国杯赛事，停止录入');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, FRANCE_CUP_CODE, '已存在不同编码的法国杯，须先核对');
    for (const edition of existing.editions) {
      const source = FRANCE_CUP_PATCHES.find((row) => row.name === edition.name);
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
      patches: FRANCE_CUP_PATCHES,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  await verifyRule();
  console.log('数据库预检通过：28家俱乐部UID/名称/国家一致，沿用现有国内一级杯赛及法国0.85系数。');
}

async function main() {
  validateCounts(FRANCE_CUP_PATCHES.flatMap((edition) => edition.standings));
  if (process.argv.includes('--verify-only')) return verify();
  const validateOnly = process.argv.includes('--validate-only');
  const profile = {
    name: '法国杯',
    englishName: 'Coupe de France',
    shortName: '法国杯',
    alias: 'French Cup、France Cup、Coupe Charles Simon',
    externalUrl: FRANCE_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '法国足协（FFF）主办的全国主要淘汰制杯赛，1917-18创办。Coupe Charles Simon等历史名称统一建档，保留职业化以前及战时正式授冠届次，与法国联赛杯、超级杯独立。1991-92取消且未授冠。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${FRANCE_CUP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: FRANCE_CUP_METADATA.notes!.join(' '),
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
          where: { competition: { code: FRANCE_CUP_CODE } },
          select: { id: true, name: true }
        }),
        standings: await prisma.competitionStanding.findMany({
          where: { edition: { competition: { code: FRANCE_CUP_CODE } } },
          select: { id: true }
        })
      };
  // 仅由通用seed建立赛事本体；届次与名次用patch写入，保留已有ID及球员关联。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['法国']),
    clubs: validateOnly ? FRANCE_CUP_CLUBS : [],
    competition: {
      code: FRANCE_CUP_CODE,
      primaryCountryName: '法国',
      create: { code: FRANCE_CUP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['法国'] },
    editions: validateOnly ? FRANCE_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '法国杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: FRANCE_CUP_PATCHES,
    expected,
    completedMessage: '法国杯108届 / 库内28队177条冠亚军荣誉录入完成。'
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
