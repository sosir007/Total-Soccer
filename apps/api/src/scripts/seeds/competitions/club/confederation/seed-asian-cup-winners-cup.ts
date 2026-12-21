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
import { CONFEDERATION_SEEDS } from '../../../../helpers/seed-data.js';
import {
  ASIAN_CUP_WINNERS_CUP_CLUBS as clubs,
  ASIAN_CUP_WINNERS_CUP_CODE as code,
  ASIAN_CUP_WINNERS_CUP_EXPECTED_COUNTS as counts,
  ASIAN_CUP_WINNERS_CUP_METADATA as metadata,
  ASIAN_CUP_WINNERS_CUP_PATCHES as patches,
  ASIAN_CUP_WINNERS_CUP_URL as url
} from '../../../../data/competition-results/club/confederation/asian-cup-winners-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 12, standings: 17 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const profile = {
  name: metadata.name,
  englishName: "Asian Cup Winners' Cup",
  shortName: '亚优杯',
  alias: "AFC Cup Winners' Cup、亚洲杯赛冠军杯、亚洲优胜者杯赛",
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.CONFEDERATION,
  category: '洲际',
  level: '二级',
  format: '杯赛',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  description:
    '亚足联主办、主要由各会员协会国内杯赛冠军参加的洲际俱乐部赛事，1990-91至2001-02共12届。2002年后并入亚洲冠军联赛，历史荣誉独立保存。本项目按洲际二级杯赛计分，使用亚足联系数0.6，冠亚军4.8/2.4分；明确季军仅展示。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 21
};

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(rows.length, expected.standings);
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 12);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [10, 3, 4]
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
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  validateCounts(patches.flatMap((row) => row.standings));
  assert.equal(patches.filter((row) => row.standingMode === 'FINAL_ONLY').length, 5);
  assert.equal(patches.filter((row) => row.standingMode === 'THIRD_PLACE_MATCH').length, 7);
  for (const patch of patches) {
    assert.equal(patch.name, patch.season);
    assert.equal(patch.championShare, null);
    assert.equal(patch.championGroupKey, null);
    assert.ok(patch.externalUrl && patch.remark);
    assert.equal(new Set(patch.standings.map((row) => row.placement)).size, patch.standings.length);
  }
  const edition = (season: string) => patches.find((row) => row.season === season)!;
  assert.equal(edition('1995-96').year, 1995);
  assert.equal(edition('1996-97').year, 1996);
  assert.deepEqual(
    edition('1994-95').standings.map((row) => [row.clubName, row.placement]),
    [
      ['横滨飞翼', 'CHAMPION'],
      ['吉达联合', 'THIRD_PLACE']
    ]
  );
  assert.equal(edition('1993-94').standings.length, 0, '不得推定退出半决赛的横滨水手为季军');
  assert.deepEqual(
    edition('1995-96').standings.map((row) => [row.clubName, row.placement]),
    [['湘南比马', 'CHAMPION']]
  );
  assert.deepEqual(
    edition('2001-02').standings.map((row) => [row.clubName, row.placement]),
    [
      ['利雅得新月', 'CHAMPION'],
      ['萨德', 'THIRD_PLACE']
    ]
  );
}

async function verifyRule() {
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_CONTINENTAL_LEVEL_2_CUP' },
    include: { coefficients: { include: { confederation: true } } }
  });
  assert.equal(rule.enabled, true);
  assert.equal(rule.isSystem, true);
  assert.equal(rule.targetType, 'CLUB');
  assert.equal(rule.category, '洲际');
  assert.equal(rule.level, '二级');
  assert.equal(rule.format, '杯赛');
  assert.equal(rule.scopeType, 'CONFEDERATION');
  assert.equal(rule.placementScope, 'TOP_TWO');
  assert.equal(rule.conversionType, 'NONE');
  assert.equal(rule.coefficient, 1);
  const coefficients = rule.coefficients.filter((row) => row.confederation?.code === 'AFC');
  assert.equal(coefficients.length, 1, '必须唯一命中亚足联系数');
  assert.equal(coefficients[0].coefficient, 0.6);
  assert.deepEqual(
    [rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore, rule.fourthPlaceScore],
    [8, 4, null, null]
  );
  assert.deepEqual(
    [rule.championScore!, rule.runnerUpScore!].map((score) => score * coefficients[0].coefficient),
    [4.8, 2.4]
  );
}

async function preflight() {
  for (const club of clubs) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      include: { countryRef: true, federationRef: true }
    });
    assert.equal(matches.length, 1, `${club.name}实体缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.name, club.countryName);
    assert.equal(matches[0].federationRef?.code, 'AFC');
  }
  const existing = await prisma.competition.findMany({
    where: {
      OR: [
        { code },
        { name: { contains: '亚洲优胜者' } },
        { englishName: { contains: 'Asian Cup Winners', mode: 'insensitive' } },
        { shortName: '亚优杯' }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(existing.length <= 1, '存在同义亚洲优胜者杯，停止重复建档');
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
  console.log('预检通过：12队UID/国家/足联一致，12届17条，沿用洲际二级与亚足联0.6系数。');
}

async function verify() {
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code },
    include: {
      confederation: true,
      scopeConfederations: { include: { confederation: true } },
      scopeCountries: true,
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
  assert.equal(competition.countryId, null);
  assert.equal(competition.confederation?.code, 'AFC');
  assert.deepEqual(
    competition.scopeConfederations.map((row) => row.confederation.code),
    ['AFC']
  );
  assert.equal(competition.scopeCountries.length, 0);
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
      'host',
      'quantity',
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
  console.log('回读通过：亚洲优胜者杯12届，12队10冠3亚4季共17条，冠亚军4.8/2.4分，季军仅展示。');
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
    clubs: [],
    competition: {
      code,
      primaryConfederationCode: 'AFC',
      create: { code, ...profile },
      update: { ...profile, countryId: null },
      forceProfileFields: true
    },
    scope: { confederationCodes: ['AFC'] },
    editions: [],
    buildStandings: () => [],
    expected: { editions: 0, standings: 0 },
    completedMessage: '亚洲优胜者杯赛事资料已建立。'
  });
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: '亚洲优胜者杯12届、17条库内球队荣誉录入完成。'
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
