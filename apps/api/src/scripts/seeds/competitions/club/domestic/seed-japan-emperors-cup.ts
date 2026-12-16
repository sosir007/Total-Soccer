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
  JAPAN_EMPERORS_CUP_CLUBS as clubs,
  JAPAN_EMPERORS_CUP_CODE as code,
  JAPAN_EMPERORS_CUP_EXPECTED_COUNTS as counts,
  JAPAN_EMPERORS_CUP_METADATA as metadata,
  JAPAN_EMPERORS_CUP_PATCHES as patches,
  JAPAN_EMPERORS_CUP_URL as url
} from '../../../../data/competition-results/club/domestic/japan-emperors-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 96, standings: 121 };
const placements = ['CHAMPION', 'RUNNER_UP'];

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [62, 59]
  );
  assert.deepEqual(
    Object.fromEntries(
      clubs.map((club) => [
        club.name,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club.name && row.placement === placement).length
        )
      ])
    ),
    counts
  );
}

function validateData() {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.year)).size, expected.editions);
  validateCounts(patches.flatMap((row) => row.standings));
  for (const year of [1926, 1934, 1941, 1942, 1943, 1944, 1945, 1947, 1948, 2026]) {
    assert.equal(
      patches.some((row) => row.year === year),
      false,
      `${year}不得预录荣誉`
    );
  }
  const shared = patches.find((row) => row.year === 1964)!;
  assert.equal(shared.championShare, 2);
  assert.equal(shared.championGroupKey, `${code}:1964`);
  assert.deepEqual(
    shared.standings.map((row) => [row.clubName, row.placement, row.standingOrder]),
    [['千叶市原', 'CHAMPION', 2]],
    '仅关联古河电工的并列冠军，不补出亚军'
  );
  for (const patch of patches) {
    assert.equal(patch.name, String(patch.year));
    assert.equal(patch.season, String(patch.year));
    assert.equal(patch.standingMode, 'FINAL_ONLY');
    assert.ok(patch.externalUrl && patch.remark);
    if (patch.year !== 1964) {
      assert.equal(patch.championShare, null);
      assert.equal(patch.championGroupKey, null);
    }
  }
  assert.deepEqual(
    patches.find((row) => row.year === 2019)!.standings.map((row) => row.clubName),
    ['神户胜利船', '鹿岛鹿角']
  );
  assert.deepEqual(
    patches.find((row) => row.year === 1996)!.standings.map((row) => row.clubName),
    ['东京绿茵', '广岛三箭']
  );
  assert.equal(patches.find((row) => row.year === 1993)!.standings.length, 2);
  assert.equal(patches.find((row) => row.year === 1998)!.standings.length, 2);
}

async function verifyRule() {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_1_CUP' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.equal(rule.enabled, true);
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '国内');
  assert.equal(rule.level, '一级');
  assert.equal(rule.format, '杯赛');
  assert.equal(rule.scopeType, 'COUNTRY');
  assert.equal(rule.placementScope, 'TOP_TWO');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.coefficient, 1);
  const overrides = rule.coefficients.filter((row) => row.country?.uid === '116');
  assert.ok(overrides.length <= 1, '日本系数存在重复配置');
  const coefficient = overrides[0]?.coefficient ?? rule.qualityCoefficient;
  assert.equal(coefficient, 0.5, '日本计分系数已变，停止采用过时分值');
  assert.deepEqual([rule.championScore, rule.runnerUpScore], [3, 1.5]);
  assert.deepEqual(
    [rule.championScore!, rule.runnerUpScore!].map((score) => score * coefficient),
    [1.5, 0.75]
  );
}

async function preflight() {
  for (const club of clubs) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      include: { countryRef: true }
    });
    assert.equal(matches.length, 1, `${club.name}实体缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.uid, '116');
  }
  const existing = await prisma.competition.findMany({
    where: {
      OR: [{ code }, { name: { contains: '天皇' } }, { englishName: { contains: 'Emperor' } }]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(existing.length <= 1, '存在同义天皇杯赛事，停止重复建档');
  if (existing[0]) {
    assert.equal(existing[0].code, code);
    for (const edition of existing[0].editions) {
      const source = patches.find((row) => row.name === edition.name);
      assert.ok(source, `${edition.name}不在本批范围，停止覆盖`);
      for (const standing of edition.standings) {
        assert.ok(
          source.standings.some(
            (row) =>
              row.placement === standing.placement &&
              (row.standingOrder ?? 0) === standing.standingOrder &&
              row.clubName === standing.club?.name
          ),
          `${edition.name}已有结果冲突，停止写入`
        );
      }
    }
    await runCompetitionPatchSeed({
      prisma,
      patches,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  await verifyRule();
  console.log('预检通过：22队UID/名称/国家一致，沿用国内一级杯赛及日本0.5系数。');
}

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, metadata.name);
  assert.equal(competition.shortName, '天皇杯');
  assert.equal(competition.englishName, "Emperor's Cup");
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '一级');
  assert.equal(competition.format, '杯赛');
  assert.equal(competition.scopeType, 'COUNTRY');
  assert.equal(competition.targetType, 'CLUB');
  assert.equal(competition.lifecycleStatus, 'CURRENT');
  assert.equal(competition.country?.uid, '116');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.uid),
    ['116']
  );
  assert.equal(competition.enabled, true);
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.externalUrl, url);
  assert.equal(competition.editions.length, expected.editions);
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((row) => row.clubId)).size, 22);
  validateCounts(rows.map((row) => ({ placement: row.placement, clubName: row.club?.name })));
  for (const source of patches) {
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
    for (const row of edition.standings) {
      assert.equal(row.club?.uid, clubs.find((club) => club.name === row.club?.name)?.uid);
      assert.equal(row.countryId, null);
      assert.equal(row.standingOrder, source.year === 1964 ? 2 : 0);
    }
  }
  await verifyRule();
  console.log('回读通过：天皇杯96届、22队62冠59亚共121条；年份、前身、并列冠军及分值一致。');
}

async function main() {
  validateData();
  if (process.argv.includes('--verify-only')) return verify();
  await preflight();
  if (process.argv.includes('--validate-only')) return;
  const before = {
    clubs: await prisma.club.count(),
    playerHonors: await prisma.playerTeamHonor.count(),
    editions: await prisma.competitionEdition.findMany({ where: { competition: { code } } }),
    standings: await prisma.competitionStanding.findMany({
      where: { edition: { competition: { code } } }
    })
  };
  const profile = {
    name: metadata.name,
    englishName: "Emperor's Cup",
    shortName: '天皇杯',
    alias:
      '天皇杯JFA全日本足球锦标赛、天皇杯 JFA 全日本サッカー選手権大会、Japan FA Cup、The JFA Emperor’s Cup',
    externalUrl: url,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '一级',
    format: '杯赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '日本足球协会（JFA）主办、1921年创办的全国主要淘汰制杯赛，职业、业余及大学球队均可参加。历史名称统一建档，企业队前身成绩按同一队史承继；与J联赛杯、日本超级杯独立。按赛事年份记荣誉，翌年元旦决赛不后移。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: metadata.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 1160
  };
  // 本体用通用seed建立，名次用patch写入，保留重跑前的届次、名次及球员关联ID。
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['日本']),
    clubs: [],
    competition: {
      code,
      primaryCountryName: '日本',
      create: { code, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['日本'] },
    editions: [],
    buildStandings: () => [],
    expected: { editions: 0, standings: 0 },
    completedMessage: '日本天皇杯赛事资料已建立。'
  });
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: '日本天皇杯96届、121条库内球队荣誉录入完成。'
  });
  await verify();
  assert.equal(await prisma.club.count(), before.clubs, '不得额外新增球队');
  assert.equal(await prisma.playerTeamHonor.count(), before.playerHonors, '不得自动关联球员奖杯');
  assert.equal(
    await prisma.competitionEdition.count({
      where: { id: { in: before.editions.map((row) => row.id) } }
    }),
    before.editions.length
  );
  assert.equal(
    await prisma.competitionStanding.count({
      where: { id: { in: before.standings.map((row) => row.id) } }
    }),
    before.standings.length
  );
}

void runSeed(prisma, main);
