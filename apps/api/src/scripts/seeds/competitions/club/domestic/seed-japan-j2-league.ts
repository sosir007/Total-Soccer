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
  JAPAN_J2_LEAGUE_CLUBS as clubs,
  JAPAN_J2_LEAGUE_CODE as code,
  JAPAN_J2_LEAGUE_EXPECTED_COUNTS as counts,
  JAPAN_J2_LEAGUE_METADATA as metadata,
  JAPAN_J2_LEAGUE_PATCHES as patches,
  JAPAN_J2_LEAGUE_URL as url
} from '../../../../data/competition-results/club/domestic/japan-j2-league.js';

const prisma = new PrismaClient();
const expected = { editions: 27, standings: 60 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const profile = {
  name: metadata.name,
  englishName: 'J2 League',
  shortName: '日乙',
  alias:
    'J.League Division 2、Jリーグ ディビジョン2、J2リーグ、明治安田J2联赛、Meiji Yasuda J2 League',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '二级',
  format: '联赛',
  lifecycleStatus: LifecycleStatus.CURRENT,
  description:
    '1999年创办的日本第二级职业足球联赛。J.League Division 2、J2 League及商业冠名统一建档；只按常规联赛最终积分榜前三记录荣誉，升级附加赛结果不替代联赛排名。此前JSL第二级、旧JFL及2026年J2/J3百年构想过渡赛事独立处理。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 1160
};

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 22);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [22, 18, 20]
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
  assert.deepEqual(
    patches.map((row) => row.year),
    Array.from({ length: 27 }, (_, i) => 1999 + i)
  );
  validateCounts(patches.flatMap((row) => row.standings));
  for (const patch of patches) {
    assert.equal(patch.name, String(patch.year));
    assert.equal(patch.season, String(patch.year));
    assert.equal(patch.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(patch.championShare, null);
    assert.equal(patch.championGroupKey, null);
    assert.ok(patch.externalUrl && patch.remark);
    assert.equal(new Set(patch.standings.map((row) => row.placement)).size, patch.standings.length);
  }
  const yearsFor = (name: string, placement: string) =>
    patches
      .filter((row) => row.standings.some((r) => r.clubName === name && r.placement === placement))
      .map((row) => row.year);
  assert.deepEqual(yearsFor('大分三神', 'THIRD_PLACE'), [1999, 2000]);
  assert.deepEqual(yearsFor('大阪樱花', 'THIRD_PLACE'), []);
  assert.deepEqual(yearsFor('磐田喜悦', 'RUNNER_UP'), [2015, 2023]);
  assert.deepEqual(yearsFor('东京绿茵', 'THIRD_PLACE'), [2023]);
  assert.deepEqual(
    patches.find((row) => row.year === 2003)!.standings.map((row) => row.clubName),
    ['新泻天鹅', '广岛三箭', '川崎前锋']
  );
}

async function verifyRule() {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_2_LEAGUE' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.equal(rule.enabled, true);
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '国内');
  assert.equal(rule.level, '二级');
  assert.equal(rule.format, '联赛');
  assert.equal(rule.scopeType, 'COUNTRY');
  assert.equal(rule.placementScope, 'LEAGUE_TOP_THREE');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.coefficient, 1);
  const overrides = rule.coefficients.filter((row) => row.country?.uid === '116');
  assert.ok(overrides.length <= 1, '日本系数存在重复配置');
  const coefficient = overrides[0]?.coefficient ?? rule.qualityCoefficient;
  assert.equal(coefficient, 0.5, '日本计分系数已变，停止采用过时分值');
  assert.deepEqual([rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore], [2, 0.8, 0.5]);
  assert.deepEqual(
    [rule.championScore!, rule.runnerUpScore!, rule.thirdPlaceScore!].map(
      (score) => score * coefficient
    ),
    [1, 0.4, 0.25]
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
      OR: [{ code }, { name: profile.name }, { englishName: 'J2 League' }, { shortName: '日乙' }]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(existing.length <= 1, '存在同义日乙赛事，停止重复建档');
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
  console.log('预检通过：22队UID/名称/国家一致，27届60条，沿用国内二级联赛及日本0.5系数。');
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
  for (const field of [
    'name',
    'englishName',
    'shortName',
    'alias',
    'externalUrl',
    'targetType',
    'scopeType',
    'category',
    'level',
    'format',
    'lifecycleStatus',
    'description',
    'dataComplete',
    'dataRemark',
    'enabled',
    'includeInStats',
    'sortOrder'
  ] as const)
    assert.equal(competition[field], profile[field], field);
  assert.equal(competition.dataUpdatedAt?.toISOString(), profile.dataUpdatedAt.toISOString());
  assert.equal(competition.country?.uid, '116');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.uid),
    ['116']
  );
  assert.equal(competition.editions.length, expected.editions);
  validateCounts(
    competition.editions
      .flatMap((edition) => edition.standings)
      .map((row) => ({ placement: row.placement, clubName: row.club?.name }))
  );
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
    ] as const)
      assert.equal(edition[field], source[field], `${source.name}:${field}`);
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.club?.name, row.remark]).sort(),
      source.standings.map((row) => [row.placement, row.clubName, row.remark]).sort()
    );
    for (const row of edition.standings) {
      assert.equal(row.club?.uid, clubs.find((club) => club.name === row.club?.name)?.uid);
      assert.equal(row.countryId, null);
      assert.equal(row.standingOrder, 0);
    }
  }
  await verifyRule();
  console.log('回读通过：日乙27届、22队22冠18亚20季共60条，逐年名次、来源及1/0.4/0.25分一致。');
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
    completedMessage: '日本职业足球乙级联赛赛事资料已建立。'
  });
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: '日本职业足球乙级联赛27届、60条库内球队荣誉录入完成。'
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
