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
  FRANCE_LIGUE_2_CLUBS,
  FRANCE_LIGUE_2_CODE,
  FRANCE_LIGUE_2_CONFIRMED_ROWS,
  FRANCE_LIGUE_2_GROUP_ROWS,
  FRANCE_LIGUE_2_METADATA,
  FRANCE_LIGUE_2_NATIONAL_FINAL_ROWS,
  FRANCE_LIGUE_2_PATCHES,
  FRANCE_LIGUE_2_URL
} from '../../../../data/competition-results/club/domestic/france-ligue-2.js';

const prisma = new PrismaClient();
const expected = { editions: 89, standings: 156 };
const validateOnly = process.argv.includes('--validate-only');

async function preflight() {
  assert.equal(FRANCE_LIGUE_2_CONFIRMED_ROWS.length, 62);
  assert.equal(FRANCE_LIGUE_2_NATIONAL_FINAL_ROWS.length, 23);
  assert.equal(FRANCE_LIGUE_2_GROUP_ROWS.length, 4);
  assert.equal(FRANCE_LIGUE_2_PATCHES.length, expected.editions);
  assert.equal(FRANCE_LIGUE_2_PATCHES.flatMap((row) => row.standings).length, expected.standings);
  for (const seed of FRANCE_LIGUE_2_CLUBS) {
    const clubs = await prisma.club.findMany({
      where: { OR: [{ uid: seed.uid }, { name: seed.name }] },
      select: { uid: true, name: true, countryRef: { select: { name: true } } }
    });
    assert.equal(clubs.length, 1, `${seed.name}缺失或UID与名称冲突`);
    assert.equal(clubs[0].uid, seed.uid);
    assert.equal(clubs[0].name, seed.name);
    assert.equal(clubs[0].countryRef?.name, '法国');
  }
  const competitions = await prisma.competition.findMany({
    where: {
      OR: [{ code: FRANCE_LIGUE_2_CODE }, { name: '法国足球乙级联赛' }, { englishName: 'Ligue 2' }]
    }
  });
  assert.ok(competitions.length <= 1, '存在重复法乙赛事');
  if (competitions[0]) assert.equal(competitions[0].code, FRANCE_LIGUE_2_CODE);
  const rule = await prisma.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_2_LEAGUE' },
    include: { coefficients: { include: { country: true } } }
  });
  assert.equal(rule.enabled, true);
  assert.equal(rule.placementScope, 'LEAGUE_TOP_THREE');
  assert.equal(rule.conversionType, 'NONE');
  assert.deepEqual([rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore], [2, 0.8, 0.5]);
  const coefficients = rule.coefficients.filter((row) => row.country?.uid === '769');
  assert.equal(coefficients.length, 1);
  assert.equal(coefficients[0].coefficient, 0.85);
}

// 旧空占位改名为北组以保留ID，南组由补丁新建；有任何已有关联时停止迁移。
async function migrateLegacyGroupEditions() {
  const migrations: Array<{ id: string; name: string; target: string }> = [];
  for (const season of ['1933-34', '1945-46']) {
    const editions = await prisma.competitionEdition.findMany({
      where: {
        competition: { code: FRANCE_LIGUE_2_CODE },
        name: { in: [season, `${season} 北组`] }
      },
      include: { _count: { select: { standings: true, awardEditions: true } } }
    });
    const legacy = editions.find((edition) => edition.name === season);
    if (!legacy) continue;
    assert.equal(editions.length, 1, `${season}旧占位与北组同时存在，停止迁移`);
    assert.equal(legacy._count.standings, 0, `${season}已有名次，不能迁移空占位`);
    assert.equal(legacy._count.awardEditions, 0, `${season}已有奖项关联，停止迁移`);
    migrations.push({ id: legacy.id, name: season, target: `${season} 北组` });
  }
  if (validateOnly || !migrations.length) return;
  await prisma.$transaction(async (tx) => {
    for (const migration of migrations) {
      const result = await tx.competitionEdition.updateMany({
        where: {
          id: migration.id,
          name: migration.name,
          standings: { none: {} },
          awardEditions: { none: {} }
        },
        data: { name: migration.target }
      });
      assert.equal(result.count, 1, `${migration.name}预检后已变化，停止迁移`);
    }
  });
}

async function verify() {
  await preflight();
  const competition = await prisma.competition.findUniqueOrThrow({
    where: { code: FRANCE_LIGUE_2_CODE },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  assert.equal(competition.name, '法国足球乙级联赛');
  assert.equal(competition.shortName, '法乙');
  assert.equal(competition.targetType, 'CLUB');
  assert.equal(competition.scopeType, 'COUNTRY');
  assert.equal(competition.category, '国内');
  assert.equal(competition.level, '二级');
  assert.equal(competition.format, '联赛');
  assert.equal(competition.country?.uid, '769');
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.name),
    ['法国']
  );
  assert.equal(competition.lifecycleStatus, 'CURRENT');
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.enabled, true);
  assert.equal(competition.dataComplete, false);
  assert.equal(competition.externalUrl, FRANCE_LIGUE_2_URL);
  assert.equal(competition.editions.length, expected.editions);
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (placement) => rows.filter((row) => row.placement === placement).length
    ),
    [61, 54, 41]
  );
  assert.equal(new Set(rows.map((row) => row.clubId)).size, 30);
  assert.equal(new Set(competition.editions.map((edition) => edition.season)).size, 87);
  assert.equal(competition.editions.filter((edition) => edition.championShare === 2).length, 4);
  assert.equal(
    competition.editions.filter((edition) => edition.standingMode === 'FINAL_ONLY').length,
    21
  );
  const clubs = new Map(FRANCE_LIGUE_2_CLUBS.map((club) => [club.name, club.uid]));
  for (const source of FRANCE_LIGUE_2_PATCHES) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition, source.name);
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
      edition.standings.map((row) => [row.placement, row.club?.name, row.remark]).sort(),
      source.standings.map((row) => [row.placement, row.clubName, row.remark]).sort()
    );
    for (const standing of edition.standings) {
      assert.ok(standing.club && clubs.has(standing.club.name));
      assert.equal(standing.club.uid, clubs.get(standing.club.name));
      assert.equal(standing.standingOrder, 0);
    }
  }
  console.log(
    '回读通过：法乙87个非战时赛季、89份届次，30队61冠54亚41季共156条；两个早期双组赛季冠军各取半分。'
  );
}

async function main() {
  if (process.argv.includes('--verify-only')) return verify();
  await preflight();
  const before = {
    clubs: await prisma.club.count(),
    playerTeamHonors: await prisma.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
    standings: await prisma.competitionStanding.findMany({
      where: { edition: { competition: { code: FRANCE_LIGUE_2_CODE } } },
      select: {
        id: true,
        editionId: true,
        placement: true,
        standingOrder: true,
        clubId: true,
        remark: true
      },
      orderBy: { id: 'asc' }
    })
  };
  await migrateLegacyGroupEditions();
  const profile = {
    name: '法国足球乙级联赛',
    shortName: '法乙',
    englishName: 'Ligue 2',
    alias:
      'Division interrégionale、National、Division 2、French Division 2、Ligue 2 BKT、Domino’s Ligue 2',
    externalUrl: FRANCE_LIGUE_2_URL,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: '二级',
    format: '联赛',
    lifecycleStatus: LifecycleStatus.CURRENT,
    description:
      '1933-34创办的法国全国第二级别联赛。Division interrégionale、National、Division 2及Ligue 2历次名称统一建档，与当前第三级National及业余锦标赛独立。历史分组赛季按全国争冠阶段确认名次，1933-34、1945-46按南北组分别建档。',
    dataComplete: false,
    dataUpdatedAt: new Date(`${FRANCE_LIGUE_2_METADATA.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: FRANCE_LIGUE_2_METADATA.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 7693
  };
  await runCompetitionSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['法国']),
    clubs: [],
    competition: {
      code: FRANCE_LIGUE_2_CODE,
      primaryCountryName: '法国',
      create: { code: FRANCE_LIGUE_2_CODE, ...profile },
      update: profile,
      forceProfileFields: true
    },
    scope: { countryNames: ['法国'] },
    editions: [],
    buildStandings: () => [],
    expected: { editions: 0, standings: 0 },
    validateOnly,
    completedMessage: '法国足球乙级联赛赛事资料已建立。'
  });
  const exists = await prisma.competition.findUnique({ where: { code: FRANCE_LIGUE_2_CODE } });
  if (validateOnly && !exists) {
    console.log('首次入库预检通过，未写入数据库；静态届次与名次由专项测试核对。');
    return;
  }
  await runCompetitionPatchSeed({
    prisma,
    patches: FRANCE_LIGUE_2_PATCHES,
    expected,
    validateOnly,
    completedMessage:
      '法乙156条现有球队荣誉录入完成，原25个分组待核赛季已按全国争冠或南北组口径补齐。'
  });
  if (validateOnly) return;
  await verify();
  assert.equal(await prisma.club.count(), before.clubs, '不得新增俱乐部');
  assert.deepEqual(
    await prisma.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
    before.playerTeamHonors,
    '不得修改或自动添加球员奖杯关联'
  );
  assert.deepEqual(
    await prisma.competitionStanding.findMany({
      where: { id: { in: before.standings.map((row) => row.id) } },
      select: {
        id: true,
        editionId: true,
        placement: true,
        standingOrder: true,
        clubId: true,
        remark: true
      },
      orderBy: { id: 'asc' }
    }),
    before.standings,
    '已有名次及ID必须保留'
  );
}

void runSeed(prisma, main);
