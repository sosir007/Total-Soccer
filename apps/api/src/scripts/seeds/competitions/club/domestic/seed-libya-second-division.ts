import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../../../../../clubs/clubs.service.js';
import { CatalogStatsService } from '../../../../../common/catalog-stats.service.js';
import { CompetitionsService } from '../../../../../competitions/competitions.service.js';
import type { PrismaService } from '../../../../../database/prisma.service.js';
import { runCompetitionPatchSeed, runSeed } from '../../../../helpers/competition-seed.js';
import {
  LIBYA_SECOND_DIVISION_CODE as code,
  LIBYA_SECOND_DIVISION_URL as url,
  LIBYA_SECOND_DIVISION_METADATA as metadata,
  LIBYA_SECOND_DIVISION_CLUBS as clubs,
  LIBYA_SECOND_DIVISION_EXPECTED as expected,
  LIBYA_SECOND_DIVISION_EXPECTED_COUNTS as counts,
  LIBYA_SECOND_DIVISION_EXPECTED_SCORES as scores,
  LIBYA_SECOND_DIVISION_TOTAL_SCORE as totalScore,
  LIBYA_SECOND_DIVISION_PATCHES as patches
} from '../../../../data/competition-results/club/domestic/libya-second-division.js';

const prisma = new PrismaClient();
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'] as const;
const ordered = { orderBy: { id: 'asc' as const } };
const round = (value: number) => Math.round(value * 100) / 100;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const profile = {
  name: '利比亚足球乙级联赛',
  englishName: 'Libyan Second Division',
  shortName: '利比亚乙',
  alias: '利比亚二级联赛、Libyan First Division、League Division 1',
  externalUrl: url,
  targetType: 'CLUB' as const,
  scopeType: 'COUNTRY' as const,
  category: '国内',
  level: '二级',
  format: '联赛',
  lifecycleStatus: 'CURRENT' as const,
  description:
    '利比亚足协组织的第二级足球联赛，升级至利比亚超级联赛。历史Second Division与First Division按实际层级统一，近年同名第三级独立；仅录已核全国最终名次，分组及升级资格不重复授冠。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 281
};

function validateData() {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  const rows = patches.flatMap((row) => row.standings);
  assert.equal(rows.length, expected.standings);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [4, 2, 2]
  );
  assert.equal(clubs.length, 8);
  for (const club of clubs) {
    const actual = placements.map(
      (placement) =>
        rows.filter((row) => row.clubName === club.name && row.placement === placement).length
    );
    assert.deepEqual(actual, counts[club.name], club.name);
    assert.equal(
      round(actual.reduce((sum, n, i) => sum + n * [1, 0.4, 0.25][i], 0)),
      scores[club.name]
    );
  }
  assert.equal(round(Object.values(scores).reduce((sum, score) => sum + score, 0)), totalScore);
  for (const patch of patches) {
    assert.equal(patch.year, Number(patch.season!.slice(0, 4)) + 1);
    assert.equal(patch.quantity, null);
    assert.equal(patch.includeInStats, true);
    assert.equal(patch.championShare, null);
    assert.equal(patch.championGroupKey, null);
  }
}

async function preflight(db: Prisma.TransactionClient) {
  const countries = await db.country.findMany({
    where: { OR: [{ uid: '28' }, { name: '利比亚' }] },
    include: { federationRef: true }
  });
  assert.equal(countries.length, 1, '利比亚缺失或UID/名称冲突');
  const country = countries[0];
  assert.equal(country.uid, '28');
  assert.equal(country.name, '利比亚');
  assert.equal(country.isHistorical, false);
  assert.equal(country.federationRef?.code, 'CAF');
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_2_LEAGUE' },
    include: { coefficients: true }
  });
  assert.deepEqual(
    [
      rule.targetType,
      rule.category,
      rule.level,
      rule.format,
      rule.scopeType,
      rule.placementScope,
      rule.conversionType,
      rule.enabled
    ],
    ['CLUB', '国内', '二级', '联赛', 'COUNTRY', 'LEAGUE_TOP_THREE', 'NONE', true]
  );
  assert.deepEqual(
    [
      rule.championScore,
      rule.runnerUpScore,
      rule.thirdPlaceScore,
      rule.coefficient,
      rule.qualityCoefficient
    ],
    [2, 0.8, 0.5, 1, 0.5]
  );
  assert.ok(
    !rule.coefficients.some(
      (row) => row.countryId === country.id || row.confederationId === country.federationId
    ),
    '利比亚或非足联存在专属系数，须重新核对'
  );
  const mapped = [];
  for (const seed of clubs) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: seed.uid }, { name: seed.name }] }
    });
    assert.equal(matches.length, 1, `${seed.name}缺失或UID冲突`);
    assert.equal(matches[0].uid, seed.uid);
    assert.equal(matches[0].name, seed.name);
    assert.equal(matches[0].countryId, country.id);
    assert.equal(matches[0].federationId, country.federationId);
    mapped.push(matches[0]);
  }
  const matches = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { shortName: profile.shortName },
        { externalUrl: url },
        { englishName: { in: ['Libyan Second Division', 'Libyan First Division'] } }
      ]
    },
    include: {
      editions: {
        ...ordered,
        include: { standings: { ...ordered, include: { club: { select: { name: true } } } } }
      }
    }
  });
  assert.ok(matches.length <= 1, '已有重复或同义利比亚二级赛事');
  const existing = matches[0] ?? null;
  if (existing) {
    assert.equal(existing.code, code);
    assert.equal(existing.countryId, country.id);
    assert.equal(existing.targetType, 'CLUB');
    assert.equal(existing.editions.length, expected.editions);
    for (const edition of existing.editions) {
      const patch = patches.find((row) => row.name === edition.name);
      assert.ok(patch, `非计划赛季${edition.name}`);
      assert.deepEqual(
        edition.standings
          .map((row) => [row.placement, row.standingOrder, row.countryId, row.club?.name])
          .sort(),
        patch.standings
          .map((row) => [row.placement, row.standingOrder ?? 0, null, row.clubName])
          .sort(),
        `${edition.name}名次冲突`
      );
    }
  }
  return { country, mapped, existing };
}

async function protectedData(db: Prisma.TransactionClient, ids: string[]) {
  const clubRows = (await db.club.findMany(ordered)).map((row) =>
    Object.fromEntries(
      Object.entries(row).filter(
        ([key]) =>
          !ids.includes(row.id) ||
          !['baseHonorScore', 'honorScore', 'trophyCount', 'championCount', 'updatedAt'].includes(
            key
          )
      )
    )
  );
  const data = await Promise.all([
    db.competition.findMany({
      ...ordered,
      where: { code: { not: code } },
      include: {
        editions: { ...ordered, include: { standings: ordered } },
        scopeCountries: { orderBy: { countryId: 'asc' } },
        scopeConfederations: { orderBy: { confederationId: 'asc' } }
      }
    }),
    db.country.findMany(ordered),
    db.confederation.findMany(ordered),
    db.countrySuccessor.findMany({
      orderBy: [{ historicalCountryId: 'asc' }, { successorCountryId: 'asc' }]
    }),
    db.player.findMany(ordered),
    db.playerCareer.findMany(ordered),
    db.playerHonor.findMany(ordered),
    db.playerTeamHonor.findMany(ordered),
    db.clubHonor.findMany(ordered),
    db.countryHonor.findMany(ordered),
    db.clubSeasonLink.findMany(ordered),
    db.award.findMany({
      ...ordered,
      include: { editions: { ...ordered, include: { recipients: ordered } } }
    }),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } })
  ]);
  return digest({ clubRows, data });
}

async function verify(db: Prisma.TransactionClient) {
  const plan = await preflight(db);
  assert.ok(plan.existing, '赛事尚未录入');
  const competition = await db.competition.findUniqueOrThrow({
    where: { code },
    include: {
      scopeCountries: true,
      scopeConfederations: true,
      editions: {
        ...ordered,
        include: { standings: { ...ordered, include: { club: { select: { name: true } } } } }
      }
    }
  });
  for (const key of Object.keys(profile) as Array<keyof typeof profile>)
    assert.deepEqual(competition[key], profile[key], key);
  assert.equal(competition.confederationId, plan.country.federationId);
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.countryId),
    [plan.country.id]
  );
  assert.equal(competition.scopeConfederations.length, 0);
  for (const patch of patches) {
    const edition = competition.editions.find((row) => row.name === patch.name)!;
    for (const key of [
      'name',
      'season',
      'year',
      'quantity',
      'host',
      'externalUrl',
      'remark',
      'standingMode',
      'championShare',
      'championGroupKey',
      'includeInStats'
    ] as const)
      assert.deepEqual(edition[key], patch[key], `${patch.name}:${key}`);
    assert.deepEqual(
      edition.standings
        .map((row) => [row.placement, row.standingOrder, row.countryId, row.club?.name, row.remark])
        .sort(),
      patch.standings
        .map((row) => [row.placement, row.standingOrder ?? 0, null, row.clubName, row.remark])
        .sort()
    );
  }
  const catalog = new CatalogStatsService(db as PrismaService);
  const service = new ClubsService(db as PrismaService, catalog);
  const ids = plan.mapped.map((row) => row.id);
  const [computed, stats, summary, detail] = await Promise.all([
    service['getClubHonorSummaryStats'](ids),
    catalog.getClubStandingStats(ids),
    service.findHonorSummary({ competitionId: competition.id, pageSize: '100' }),
    new CompetitionsService(db as PrismaService).findOne(competition.id)
  ]);
  assert.equal(detail.editions.length, 9);
  assert.equal(summary.total, 8);
  assert.equal(round(summary.items.reduce((sum, row) => sum + row.honorScore, 0)), totalScore);
  for (const row of summary.items) {
    assert.deepEqual([row.championCount, row.runnerUpCount, row.thirdPlaceCount], counts[row.name]);
    assert.equal(row.honorScore, scores[row.name]);
  }
  for (const club of plan.mapped) {
    const summary = computed.get(club.id)!;
    const stat = stats.get(club.id)!;
    assert.equal(club.baseHonorScore, summary.baseHonorScore, `${club.name}基础分缓存`);
    assert.equal(club.honorScore, summary.honorScore, `${club.name}总分缓存`);
    assert.equal(club.championCount, stat.championCount);
    assert.equal(club.trophyCount, stat.trophyCount);
    const groups = (await service.findOne(club.id)).honorGroups.filter(
      (group) => group.competition.code === code
    );
    assert.equal(groups.length, 1, `${club.name}详情应合并为一个二级赛事`);
    assert.deepEqual(
      placements.map((placement) => groups[0].placements[placement].length),
      counts[club.name]
    );
  }
  const standingIds = competition.editions.flatMap((edition) =>
    edition.standings.map((row) => row.id)
  );
  assert.equal(standingIds.length, 8);
  assert.equal(await db.playerTeamHonor.count({ where: { standingId: { in: standingIds } } }), 0);
  return {
    competitionId: competition.id,
    editions: competition.editions.length,
    standings: standingIds.length,
    score: totalScore,
    clubs: plan.mapped.map((club) => ({
      uid: club.uid,
      name: club.name,
      addedScore: scores[club.name],
      honorScore: club.honorScore
    })),
    ids: { editionIds: competition.editions.map((row) => row.id), standingIds }
  };
}

async function verifyList() {
  const list = await new CompetitionsService(prisma as PrismaService).findAll({
    keyword: code,
    targetType: 'CLUB'
  });
  assert.equal(list.total, 1);
  assert.equal(list.items[0].code, code);
  assert.equal(list.items[0].shortName, profile.shortName);
}

async function main() {
  validateData();
  const args = process.argv.slice(2).filter((arg) => arg !== '--');
  assert.ok(
    args.length <= 1 &&
      args.every((arg) =>
        ['--apply', '--verify-only', '--validate-only', '--validate-data'].includes(arg)
      )
  );
  if (args.includes('--validate-data')) {
    console.log('离线校验通过：利比亚乙9个已核赛季、8队4冠2亚2季8条5.3分，资料不完整。');
    return;
  }
  const plan = await preflight(prisma);
  if (args.includes('--verify-only') || plan.existing) {
    console.log(JSON.stringify({ verified: await verify(prisma), writes: 0 }));
    return verifyList();
  }
  const ids = plan.mapped.map((club) => club.id);
  const catalog = new CatalogStatsService(prisma as PrismaService);
  const service = new ClubsService(prisma as PrismaService, catalog);
  const [computed, stats] = await Promise.all([
    service['getClubHonorSummaryStats'](ids),
    catalog.getClubStandingStats(ids)
  ]);
  for (const club of plan.mapped) {
    assert.equal(
      club.baseHonorScore,
      computed.get(club.id)!.baseHonorScore,
      `${club.name}原基础分缓存不一致`
    );
    assert.equal(
      club.honorScore,
      computed.get(club.id)!.honorScore,
      `${club.name}原总分缓存不一致`
    );
    assert.equal(club.championCount, stats.get(club.id)!.championCount);
    assert.equal(club.trophyCount, stats.get(club.id)!.trophyCount);
  }
  console.log('预检通过：将创建利比亚足球乙级联赛9个已核赛季，补8队8条5.3分；不新建球队。');
  if (!args.includes('--apply')) return;
  const result = await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await preflight(tx)), digest(plan), '预检后数据发生变化');
      const before = await protectedData(tx, ids);
      const snapshot = `/private/tmp/libya-second-division-before-${Date.now()}.json`;
      await writeFile(snapshot, JSON.stringify({ ...plan, protectedDigest: before }, null, 2), {
        mode: 0o600
      });
      const competition = await tx.competition.create({
        data: {
          code,
          ...profile,
          countryId: plan.country.id,
          confederationId: plan.country.federationId
        }
      });
      await tx.competitionScopeCountry.create({
        data: { competitionId: competition.id, countryId: plan.country.id }
      });
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches,
        expected,
        validateOnly: false,
        completedMessage: '利比亚乙9个赛季、8条荣誉录入完成。'
      });
      const catalog = new CatalogStatsService(tx as PrismaService);
      const service = new ClubsService(tx as PrismaService, catalog);
      const [computed, stats] = await Promise.all([
        service['getClubHonorSummaryStats'](ids),
        catalog.getClubStandingStats(ids)
      ]);
      for (const club of plan.mapped) {
        const summary = computed.get(club.id)!;
        const stat = stats.get(club.id)!;
        assert.equal(summary.bonusHonorScore, club.bonusHonorScore ?? 0);
        assert.equal(summary.honorScore, round((club.honorScore ?? 0) + scores[club.name]));
        assert.equal(summary.baseHonorScore, round((club.baseHonorScore ?? 0) + scores[club.name]));
        assert.equal(stat.championCount, (club.championCount ?? 0) + counts[club.name][0]);
        assert.equal(stat.trophyCount, (club.trophyCount ?? 0) + 1);
        await tx.club.update({
          where: { id: club.id },
          data: {
            baseHonorScore: summary.baseHonorScore,
            honorScore: summary.honorScore,
            championCount: stat.championCount,
            trophyCount: stat.trophyCount
          }
        });
      }
      const verified = await verify(tx);
      assert.equal(
        await protectedData(tx, ids),
        before,
        '其他赛事、既有名次、球队资料、球员、奖项或规则发生变化，事务回滚'
      );
      return { snapshot, protectedDataUnchanged: true, ...verified };
    },
    { timeout: 120000, isolationLevel: 'Serializable' }
  );
  console.log(JSON.stringify(result));
  await verifyList();
}

void runSeed(prisma, main);
