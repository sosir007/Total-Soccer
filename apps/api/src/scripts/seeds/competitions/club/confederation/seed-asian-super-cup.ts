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
  ASIAN_SUPER_CUP_CLUBS as clubs,
  ASIAN_SUPER_CUP_CODE as code,
  ASIAN_SUPER_CUP_EXPECTED_COUNTS as expectedCounts,
  ASIAN_SUPER_CUP_METADATA as metadata,
  ASIAN_SUPER_CUP_PATCHES as patches,
  ASIAN_SUPER_CUP_URL as url
} from '../../../../data/competition-results/club/confederation/asian-super-cup.js';

const prisma = new PrismaClient();
const expected = { editions: 8, standings: 16 };
const profile = {
  name: metadata.name,
  englishName: 'Asian Super Cup',
  shortName: '亚超杯',
  alias: 'AFC Super Cup、亚洲俱乐部超级杯',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.CONFEDERATION,
  category: '洲际',
  level: '四级',
  format: '杯赛',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  description:
    '亚足联主办的亚洲俱乐部超级杯，1995至2002年由亚洲冠军俱乐部赛事冠军与亚洲优胜者杯冠军进行两回合对决，2002年后停办。',
  dataComplete: true,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 22
};

function validateData() {
  assert.equal(patches.length, expected.editions);
  assert.equal(patches.flatMap((patch) => patch.standings).length, expected.standings);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map(
      (placement) =>
        patches.flatMap((patch) => patch.standings).filter((row) => row.placement === placement)
          .length
    ),
    [8, 8]
  );
  for (const [clubName, counts] of Object.entries(expectedCounts)) {
    const rows = patches.flatMap((patch) =>
      patch.standings.filter((row) => row.clubName === clubName)
    );
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP'].map(
        (placement) => rows.filter((row) => row.placement === placement).length
      ),
      counts,
      clubName
    );
  }
  assert.ok(patches.every((patch) => patch.standingMode === 'FINAL_ONLY'));
  assert.ok(patches.every((patch) => patch.quantity === 2));
  assert.equal(new Set(patches.map((patch) => patch.name)).size, expected.editions);
  assert.equal(
    new Set(patches.flatMap((patch) => patch.standings.map((row) => row.clubName))).size,
    clubs.length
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
        { name: '亚洲超级杯' },
        { englishName: { in: ['Asian Super Cup', 'AFC Super Cup'] } },
        { shortName: '亚超杯' }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(existing.length <= 1, '发现重复亚洲超级杯，停止建档');
  if (existing[0]) {
    assert.equal(existing[0].code, code);
    for (const edition of existing[0].editions) {
      const source = patches.find((patch) => patch.name === edition.name);
      assert.ok(source, `发现非本批亚洲超级杯届次${edition.name}`);
      for (const standing of edition.standings) {
        assert.ok(
          source.standings.some(
            (row) => row.placement === standing.placement && row.clubName === standing.club?.name
          ),
          `${edition.name}已有名次与来源冲突`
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
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_CONTINENTAL_LEVEL_4_CUP' },
    include: { coefficients: { include: { confederation: true } } }
  });
  assert.deepEqual(
    [rule.championScore, rule.runnerUpScore, rule.level, rule.category],
    [2, 1, '四级', '洲际']
  );
  assert.deepEqual(
    [
      rule.enabled,
      rule.isSystem,
      rule.targetType,
      rule.scopeType,
      rule.format,
      rule.placementScope,
      rule.conversionType,
      rule.coefficient
    ],
    [true, true, 'CLUB', 'CONFEDERATION', '杯赛', 'TOP_TWO', 'NONE', 1]
  );
  const coefficients = rule.coefficients.filter((row) => row.confederation?.code === 'AFC');
  assert.equal(coefficients.length, 1);
  assert.equal(coefficients[0].coefficient, 0.6);
  console.log('预检通过：亚洲超级杯8届16条，12队UID/国家/足联一致，沿用洲际四级与亚足联0.6系数。');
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
  for (const field of Object.keys(profile) as Array<keyof typeof profile>)
    assert.deepEqual(competition[field], profile[field], field);
  assert.equal(competition.confederation?.code, 'AFC');
  assert.deepEqual(
    competition.scopeConfederations.map((row) => row.confederation.code),
    ['AFC']
  );
  assert.equal(competition.scopeCountries.length, 0);
  assert.equal(competition.countryId, null);
  assert.equal(competition.editions.length, expected.editions);
  for (const source of patches) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition, `缺少届次${source.name}`);
    assert.equal(edition.year, source.year);
    assert.equal(edition.season, source.season);
    assert.equal(edition.quantity, source.quantity);
    assert.equal(edition.standingMode, source.standingMode);
    assert.equal(edition.championShare, null);
    assert.equal(edition.championGroupKey, null);
    assert.equal(edition.externalUrl, source.externalUrl);
    assert.equal(edition.remark, source.remark);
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
  console.log('回读通过：亚洲超级杯1995至2002共8届，8冠8亚16条，冠军1.2分、亚军0.6分。');
}

async function main() {
  validateData();
  if (process.argv.includes('--verify-only')) return verify();
  await preflight();
  if (process.argv.includes('--validate-only')) return;
  const before = {
    clubs: await prisma.club.count(),
    playerHonors: await prisma.playerTeamHonor.count()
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
    completedMessage: '亚洲超级杯赛事档案已建立。'
  });
  await runCompetitionPatchSeed({
    prisma,
    patches,
    expected,
    completedMessage: '亚洲超级杯8届、16条球队荣誉录入完成。'
  });
  await verify();
  assert.equal(await prisma.club.count(), before.clubs);
  assert.equal(await prisma.playerTeamHonor.count(), before.playerHonors);
}

void runSeed(prisma, main);
