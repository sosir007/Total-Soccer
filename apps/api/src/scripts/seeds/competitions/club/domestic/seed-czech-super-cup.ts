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
  CZECH_SUPER_CUP_CLUBS,
  CZECH_SUPER_CUP_CODE,
  CZECH_SUPER_CUP_EXPECTED_COUNTS,
  CZECH_SUPER_CUP_METADATA,
  CZECH_SUPER_CUP_PATCHES,
  CZECH_SUPER_CUP_URL
} from '../../../../data/competition-results/club/domestic/czech-super-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 6, standings: 12 };
const placements = ['CHAMPION', 'RUNNER_UP'];

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [6, 6]
  );
  assert.deepEqual(
    Object.fromEntries(
      CZECH_SUPER_CUP_CLUBS.map((club) => [
        club.name,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club.name && row.placement === placement).length
        )
      ])
    ),
    CZECH_SUPER_CUP_EXPECTED_COUNTS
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
  assert.deepEqual([rule.championScore, rule.runnerUpScore], [1, 0.5]);
  assert.deepEqual(
    [rule.championScore!, rule.runnerUpScore!].map((score) => score * rule.qualityCoefficient),
    [0.5, 0.25]
  );
}

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: CZECH_SUPER_CUP_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '捷克超级杯');
  assert.equal(competition.englishName, 'Czech Supercup');
  assert.equal(competition.shortName, '捷克超级杯');
  assert.equal(competition.targetType, CompetitionTargetType.CLUB);
  assert.equal(competition.scopeType, CompetitionScopeType.COUNTRY);
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '三级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.lifecycleStatus, LifecycleStatus.DISCONTINUED);
  assert.equal(competition.country?.name, '捷克');
  assert.equal(competition.country?.uid, '763');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['捷克']
  );
  assert.equal(competition.sortOrder, 7633);
  assert.equal(competition.externalUrl, CZECH_SUPER_CUP_URL);
  assert.equal(competition.dataComplete, true);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.editions.length, expected.editions);
  assert.ok(competition.editions.every((edition) => edition.standingMode === 'FINAL_ONLY'));
  assert.ok(competition.editions.every((edition) => edition.quantity === 2));
  assert.ok(
    competition.editions.every((edition) => edition.year! >= 2010 && edition.year! <= 2015)
  );
  assert.ok(
    !competition.editions.some((edition) => ['2009', '2016', '2017'].includes(edition.name))
  );
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((row) => row.clubId)).size, 6);
  validateCounts(rows.map((row) => ({ placement: row.placement, clubName: row.club?.name })));
  const clubs = new Map(CZECH_SUPER_CUP_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of CZECH_SUPER_CUP_PATCHES) {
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
    '回读通过：六届6冠6亚共12条已完整关联：比尔森胜利2冠3亚、布拉格斯巴达2冠、利贝雷茨2亚、亚布洛内茨1冠、奥洛莫茨1冠、博莱斯拉夫1亚。'
  );
}

async function preflight() {
  for (const club of CZECH_SUPER_CUP_CLUBS) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true, countryRef: { select: { name: true } } }
    });
    assert.equal(matches.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.name, '捷克');
  }
  const competitions = await prisma.competition.findMany({
    where: {
      OR: [
        { code: CZECH_SUPER_CUP_CODE },
        { name: '捷克超级杯' },
        { englishName: 'Czech Supercup' }
      ]
    },
    include: { editions: { include: { standings: true } } }
  });
  assert.ok(competitions.length <= 1, '存在重复捷克超级杯赛事，停止录入');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, CZECH_SUPER_CUP_CODE, '已存在不同编码的捷克超级杯，须先核对');
    for (const edition of existing.editions) {
      const source = CZECH_SUPER_CUP_PATCHES.find((row) => row.name === edition.name);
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
      patches: CZECH_SUPER_CUP_PATCHES,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  await verifyRule();
  console.log('数据库预检通过：关联俱乐部UID/名称/国家一致，沿用国内三级杯赛及默认质量系数0.5。');
}

async function main() {
  validateCounts(CZECH_SUPER_CUP_PATCHES.flatMap((edition) => edition.standings));
  if (process.argv.includes('--verify-only')) return verify();
  const validateOnly = process.argv.includes('--validate-only');
  const profile = {
    name: '捷克超级杯',
    englishName: 'Czech Supercup',
    shortName: '捷克超级杯',
    alias: 'Český Superpohár、Synot Tip Supercup',
    externalUrl: CZECH_SUPER_CUP_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '三级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    description:
      '捷克足协主办的国内单场超级杯，2010-2015共六届，由联赛冠军对杯赛冠军，通常在联赛冠军主场举行；双冠时递补。现已停办，2017年起跨国的捷克-斯洛伐克超级杯独立建档。',
    dataComplete: true,
    dataUpdatedAt: new Date(`${CZECH_SUPER_CUP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: CZECH_SUPER_CUP_METADATA.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 7633
  };
  await preflight();
  if (process.argv.includes('--preflight-only')) return;
  const before = validateOnly
    ? null
    : {
        clubs: await prisma.club.count(),
        playerTeamHonors: await prisma.playerTeamHonor.count(),
        editions: await prisma.competitionEdition.findMany({
          where: { competition: { code: CZECH_SUPER_CUP_CODE } },
          select: { id: true, name: true }
        }),
        standings: await prisma.competitionStanding.findMany({
          where: { edition: { competition: { code: CZECH_SUPER_CUP_CODE } } },
          select: { id: true }
        })
      };
  // 仅由通用seed建立赛事本体；届次与名次用patch写入，保留已有ID及球员关联。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS.filter((row) => row.code === 'UEFA'),
    countries: pickSeedCountries(['捷克']),
    clubs: validateOnly ? CZECH_SUPER_CUP_CLUBS : [],
    competition: {
      code: CZECH_SUPER_CUP_CODE,
      primaryCountryName: '捷克',
      create: { code: CZECH_SUPER_CUP_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['捷克'] },
    editions: validateOnly ? CZECH_SUPER_CUP_PATCHES : [],
    buildStandings: (edition) => edition.standings,
    expected: validateOnly ? expected : { editions: 0, standings: 0 },
    allowPartialStandings: true,
    validateOnly,
    completedMessage: '捷克超级杯赛事资料已建立。'
  });
  if (validateOnly) return;
  await runCompetitionPatchSeed({
    prisma,
    patches: CZECH_SUPER_CUP_PATCHES,
    expected,
    completedMessage: '6届 / 6队12条荣誉录入完成。'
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
