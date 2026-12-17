import assert from 'node:assert/strict';
import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient,
  type Prisma
} from '@prisma/client';
import { runCompetitionPatchSeed, runSeed } from '../../../../helpers/competition-seed.js';
import {
  CZECHOSLOVAK_FIRST_LEAGUE_CLUBS as clubs,
  CZECHOSLOVAK_FIRST_LEAGUE_CODE as code,
  CZECHOSLOVAK_FIRST_LEAGUE_EXPECTED_COUNTS as expectedCounts,
  CZECHOSLOVAK_FIRST_LEAGUE_METADATA as metadata,
  CZECHOSLOVAK_FIRST_LEAGUE_PATCHES as patches,
  CZECHOSLOVAK_FIRST_LEAGUE_URL as url
} from '../../../../data/competition-results/club/domestic/czechoslovak-first-league.js';

const prisma = new PrismaClient();
const expected = { editions: 67, standings: 143 };
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const profile = {
  name: '捷克斯洛伐克甲级联赛',
  englishName: 'Czechoslovak First League',
  shortName: '捷斯甲',
  alias:
    '捷克斯洛伐克足球甲级联赛、I. liga、1. československá fotbalová liga、Asociační liga、Národní liga',
  externalUrl: url,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.COUNTRY,
  category: '国内',
  level: '一级',
  format: '联赛',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  description:
    '1925至1992-93的捷克斯洛伐克顶级足球联赛。按已确认口径包含1938-39至1943-44波希米亚—摩拉维亚战时6届，同期独立斯洛伐克战时联赛另列；1925年前早期赛事及1993-94起独立的捷甲、斯洛伐克联赛不合并。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 5850
};

function validateCounts(rows: Array<{ placement: string; clubName?: string }>) {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [58, 54, 31]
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
    expectedCounts
  );
}

async function verifyRule(db: Prisma.TransactionClient) {
  const country = await db.country.findFirstOrThrow({ where: { uid: '585' } });
  assert.equal(country.name, '捷克斯洛伐克');
  assert.equal(country.isHistorical, true);
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_1_LEAGUE' },
    include: { coefficients: true }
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
  assert.equal(rule.qualityCoefficient, 0.5);
  assert.ok(
    !rule.coefficients.some(
      (row) => row.countryId === country.id || row.confederationId === country.federationId
    ),
    '发现捷克斯洛伐克或欧足联的特定系数，须重新核对计分'
  );
  assert.deepEqual([rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore], [8, 3.2, 2]);
  return country;
}

async function preflight(db: Prisma.TransactionClient) {
  const country = await verifyRule(db);
  for (const club of clubs) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      include: { countryRef: true, federationRef: true }
    });
    assert.equal(matches.length, 1, `${club.name}缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, club.uid);
    assert.equal(matches[0].name, club.name);
    assert.equal(matches[0].countryRef?.name, club.countryName);
    assert.equal(matches[0].federationRef?.code, 'UEFA');
  }
  const matches = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { name: '捷克斯洛伐克足球甲级联赛' },
        { englishName: profile.englishName },
        { externalUrl: url }
      ]
    },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.ok(matches.length <= 1, '存在重复赛事，停止录入');
  const existing = matches[0];
  if (existing) {
    assert.equal(existing.code, code, '存在不同编码的同义赛事，须先核对');
    for (const edition of existing.editions) {
      const source = patches.find((row) => row.name === edition.name);
      assert.ok(source, `已有非本批届次${edition.name}`);
      for (const row of edition.standings) {
        assert.ok(
          source.standings.some(
            (standing) =>
              standing.placement === row.placement &&
              standing.clubName === row.club?.name &&
              (standing.standingOrder ?? 0) === row.standingOrder
          ),
          `${edition.name}已有名次冲突`
        );
      }
    }
    await runCompetitionPatchSeed({
      prisma: db as PrismaClient,
      patches,
      expected,
      validateOnly: true,
      completedMessage: ''
    });
  }
  console.log('数据库预检通过：关联俱乐部UID/名称一致，历史国家585及一级联赛规则一致。');
  return { country, existing };
}

async function verify(db: Prisma.TransactionClient) {
  const competition = await db.competition.findUniqueOrThrow({
    where: { code },
    include: {
      country: true,
      scopeCountries: { include: { country: true } },
      scopeConfederations: true,
      editions: { include: { standings: { include: { club: true } } } }
    }
  });
  for (const key of Object.keys(profile) as Array<keyof typeof profile>) {
    assert.deepEqual(competition[key], profile[key], key);
  }
  assert.equal(competition.country?.uid, '585');
  assert.equal(competition.country?.isHistorical, true);
  assert.equal(competition.confederationId, competition.country?.federationId);
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.country.uid),
    ['585']
  );
  assert.equal(competition.scopeConfederations.length, 0);
  assert.equal(competition.editions.length, expected.editions);
  const rows = competition.editions.flatMap((edition) => edition.standings);
  assert.equal(new Set(rows.map((row) => row.clubId)).size, 10);
  validateCounts(rows.map((row) => ({ placement: row.placement, clubName: row.club?.name })));
  for (const source of patches) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition, `缺少届次${source.name}`);
    for (const key of [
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
      assert.equal(edition[key], source[key], `${source.name}:${key}`);
    }
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.club?.name, row.remark]).sort(),
      source.standings.map((row) => [row.placement, row.clubName, row.remark]).sort()
    );
    for (const standing of edition.standings) {
      assert.equal(standing.countryId, null);
      assert.equal(standing.standingOrder, 0);
      assert.equal(
        standing.club?.uid,
        clubs.find((club) => club.name === standing.club?.name)?.uid
      );
    }
  }
  await verifyRule(db);
  console.log(
    '回读通过：当前库内10队58冠54亚31季共143条，57条库外名次留空并保留来源；不自动关联球员奖杯，参赛数未逐届核实留空。'
  );
}

async function main() {
  validateCounts(patches.flatMap((edition) => edition.standings));
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const { country, existing } = await preflight(tx);
      if (process.argv.includes('--validate-only')) return;
      const before = {
        clubs: await tx.club.count(),
        countries: await tx.country.count(),
        playerHonors: await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } })
      };
      // 直接关联已有历史国家，避免通用国家种子重写现有国家UID或继承关系。
      const competition = await tx.competition.upsert({
        where: { code },
        create: { code, ...profile, countryId: country.id, confederationId: country.federationId },
        update: { ...profile, countryId: country.id, confederationId: country.federationId }
      });
      await tx.competitionScopeCountry.upsert({
        where: {
          competitionId_countryId: { competitionId: competition.id, countryId: country.id }
        },
        create: { competitionId: competition.id, countryId: country.id },
        update: {}
      });
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches,
        expected,
        completedMessage: '67届 / 10队143条荣誉录入完成。'
      });
      const pribram = await tx.club.findFirstOrThrow({
        where: { uid: '131288', name: '普日布拉姆' }
      });
      const oldText =
        '老杜克拉11次捷克斯洛伐克联赛冠军、8次捷克斯洛伐克杯冠军待对应赛事建立后补录；';
      if (pribram.remark?.includes(oldText)) {
        await tx.club.update({
          where: { id: pribram.id },
          data: {
            remark: pribram.remark.replace(
              oldText,
              '老杜克拉捷克斯洛伐克甲级联赛11冠7亚3季已录入；8次捷克斯洛伐克杯冠军待赛事建立后补录；'
            )
          }
        });
      }
      await verify(tx);
      assert.equal(await tx.club.count(), before.clubs, '不得新增俱乐部');
      assert.equal(await tx.country.count(), before.countries, '不得新增国家');
      assert.deepEqual(
        await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
        before.playerHonors,
        '不得自动关联或修改球员奖杯'
      );
      if (existing) {
        const editionIds = existing.editions.map((row) => row.id);
        const standingIds = existing.editions.flatMap((row) =>
          row.standings.map((standing) => standing.id)
        );
        assert.equal(
          await tx.competitionEdition.count({ where: { id: { in: editionIds } } }),
          editionIds.length
        );
        assert.equal(
          await tx.competitionStanding.count({ where: { id: { in: standingIds } } }),
          standingIds.length
        );
      }
      console.log('边界核对通过：未新增国家、俱乐部或球员奖杯，已有届次及名次ID保留。');
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
