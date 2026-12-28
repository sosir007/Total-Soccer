import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../../../../../clubs/clubs.service.js';
import { CatalogStatsService } from '../../../../../common/catalog-stats.service.js';
import type { PrismaService } from '../../../../../database/prisma.service.js';
import { runCompetitionPatchSeed } from '../../../../helpers/competition-seed.js';
import {
  BALKANS_CUP_CODE as code,
  BALKANS_CUP_URL as url,
  BALKANS_CUP_METADATA as metadata,
  BALKANS_CUP_CLUBS as clubs,
  BALKANS_CUP_PATCHES as patches,
  BALKANS_CUP_EXPECTED as expected,
  BALKANS_CUP_EXPECTED_COUNTS as counts,
  BALKANS_CUP_EXPECTED_SCORES as scores
} from '../../../../data/competition-results/club/confederation/balkans-cup.js';

const prisma = new PrismaClient();
const ordered = { orderBy: { id: 'asc' as const } };
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const round = (value: number) => Math.round(value * 100) / 100;
const placements = ['CHAMPION', 'RUNNER_UP'] as const;
const competitionInclude = {
  scopeCountries: { orderBy: { countryId: 'asc' as const } },
  scopeConfederations: { orderBy: { confederationId: 'asc' as const } },
  editions: { ...ordered, include: { standings: { ...ordered, include: { club: true } } } }
};
const profile = {
  name: '巴尔干俱乐部杯',
  englishName: 'Balkans Cup',
  shortName: null,
  alias: 'Balkan Club Cup、Balkan Cup for clubs',
  externalUrl: url,
  targetType: 'CLUB' as const,
  scopeType: 'CUSTOM' as const,
  category: '其他',
  level: '二级',
  format: '杯赛',
  lifecycleStatus: 'DISCONTINUED' as const,
  description:
    '巴尔干地区跨国俱乐部杯赛，参赛球队来自阿尔巴尼亚、保加利亚、希腊、罗马尼亚、土耳其和南斯拉夫。1960-61至1993-94共28届，现已停办；与国家队巴尔干杯分别记录。',
  countryId: null,
  confederationId: null,
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 20006
};

async function preflight(db: Prisma.TransactionClient) {
  assert.equal(patches.length, expected.editions);
  assert.equal(new Set(patches.map((row) => row.name)).size, expected.editions);
  const standings = patches.flatMap((row) => row.standings);
  assert.equal(standings.length, expected.standings);
  assert.deepEqual(
    placements.map((p) => standings.filter((row) => row.placement === p).length),
    [10, 13]
  );
  for (const [name, expectedCounts] of Object.entries(counts)) {
    assert.deepEqual(
      placements.map(
        (p) => standings.filter((row) => row.clubName === name && row.placement === p).length
      ),
      expectedCounts,
      name
    );
  }
  assert.equal(
    Object.values(scores).reduce((sum, score) => sum + score, 0),
    15
  );
  const mapped = [];
  for (const definition of clubs) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: definition.uid }, { name: definition.name }] },
      include: { countryRef: true, federationRef: true }
    });
    assert.equal(matches.length, 1, `${definition.name} UID或名称冲突`);
    const row = matches[0];
    assert.equal(row.uid, definition.uid);
    assert.equal(row.name, definition.name);
    assert.equal(row.countryRef?.name, definition.countryName);
    assert.equal(row.federationRef?.code, 'UEFA');
    mapped.push(row);
  }
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_OTHER_LEVEL_2_CUP' },
    include: { coefficients: true }
  });
  assert.deepEqual(
    [
      rule.targetType,
      rule.scopeType,
      rule.category,
      rule.level,
      rule.format,
      rule.placementScope,
      rule.conversionType,
      rule.enabled,
      rule.isSystem
    ],
    ['CLUB', null, '其他', '二级', '杯赛', 'TOP_TWO', 'NONE', true, true]
  );
  assert.deepEqual(
    [rule.championScore, rule.runnerUpScore, rule.coefficient, rule.qualityCoefficient],
    [1, 0.5, 1, 1]
  );
  assert.equal(rule.coefficients.length, 0, '出现额外系数，须重新核对');
  const matches = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { englishName: profile.englishName },
        { externalUrl: url }
      ]
    },
    include: competitionInclude
  });
  assert.ok(matches.length <= 1, '存在重复巴尔干俱乐部杯');
  const existing = matches[0] ?? null;
  if (existing) assert.equal(existing.code, code);
  assert.equal(
    await db.competition.count({
      where: {
        targetType: 'CLUB',
        scopeType: 'CUSTOM',
        sortOrder: profile.sortOrder,
        code: { not: code }
      }
    }),
    0,
    '自定义赛事排序号已占用'
  );
  return { mapped, existing };
}

// 除本赛事和16队的荣誉分数/计数缓存外，保留已有实体和名次；包含国家队BALKAN_CUP。
async function protectedData(db: Prisma.TransactionClient, affectedIds: string[]) {
  const clubRows = (await db.club.findMany(ordered)).map((row) =>
    Object.fromEntries(
      Object.entries(row).filter(
        ([key]) =>
          !affectedIds.includes(row.id) ||
          !['baseHonorScore', 'honorScore', 'trophyCount', 'championCount', 'updatedAt'].includes(
            key
          )
      )
    )
  );
  const [countries, competitions, rules, playerTeamHonors, clubHonors] = await Promise.all([
    db.country.findMany(ordered),
    db.competition.findMany({
      ...ordered,
      where: { code: { not: code } },
      include: {
        scopeCountries: competitionInclude.scopeCountries,
        scopeConfederations: competitionInclude.scopeConfederations,
        editions: { ...ordered, include: { standings: ordered } }
      }
    }),
    db.honorRule.findMany({
      ...ordered,
      include: { coefficients: ordered, typicalCompetitions: { orderBy: { competitionId: 'asc' } } }
    }),
    db.playerTeamHonor.findMany(ordered),
    db.clubHonor.findMany(ordered)
  ]);
  return digest({ clubRows, countries, competitions, rules, playerTeamHonors, clubHonors });
}

async function verify(db: Prisma.TransactionClient) {
  const { mapped, existing } = await preflight(db);
  assert.ok(existing, '巴尔干俱乐部杯尚未入库');
  for (const key of Object.keys(profile) as Array<keyof typeof profile>)
    assert.deepEqual(existing[key], profile[key], key);
  assert.equal(existing.scopeCountries.length, 0);
  assert.equal(existing.scopeConfederations.length, 0);
  assert.equal(existing.editions.length, expected.editions);
  assert.equal(existing.editions.flatMap((e) => e.standings).length, expected.standings);
  for (const source of patches) {
    const edition = existing.editions.find((row) => row.name === source.name);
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
      'championGroupKey',
      'includeInStats'
    ] as const)
      assert.equal(edition[key], source[key], `${source.name}:${key}`);
    assert.deepEqual(
      edition.standings
        .map((row) => [row.placement, row.clubId, row.countryId, row.standingOrder, row.remark])
        .sort(),
      source.standings
        .map((row) => [
          row.placement,
          mapped.find((club) => club.name === row.clubName)!.id,
          null,
          0,
          row.remark
        ])
        .sort(),
      `${source.name}名次`
    );
  }
  assert.equal(
    await db.playerTeamHonor.count({
      where: { standing: { edition: { competitionId: existing.id } } }
    }),
    0,
    '本次不自动关联球员'
  );
  return existing;
}

function services(db: Prisma.TransactionClient) {
  const catalog = new CatalogStatsService(db as PrismaService);
  return { catalog, service: new ClubsService(db as PrismaService, catalog) };
}

async function verifyCaches(db: Prisma.TransactionClient) {
  const { mapped, existing } = await preflight(db);
  assert.ok(existing);
  const ids = mapped.map((row) => row.id);
  const { catalog, service } = services(db);
  const summaries = await service['getClubHonorSummaryStats'](ids);
  const stats = await catalog.getClubStandingStats(ids);
  const summary = await service.findHonorSummary({ competitionId: existing.id, pageSize: '100' });
  assert.equal(summary.total, 16);
  assert.equal(round(summary.items.reduce((sum, row) => sum + row.honorScore, 0)), 16.5);
  for (const row of summary.items) {
    assert.deepEqual([row.championCount, row.runnerUpCount], counts[row.name], row.name);
    assert.equal(row.thirdPlaceCount, 0);
    assert.equal(row.fourthPlaceCount, 0);
    assert.equal(row.honorScore, scores[row.name]);
  }
  for (const club of mapped) {
    const computed = summaries.get(club.id)!;
    const counted = stats.get(club.id)!;
    assert.equal(club.baseHonorScore, computed.baseHonorScore, `${club.name}基础分缓存`);
    assert.equal(club.honorScore, computed.honorScore, `${club.name}总分缓存`);
    assert.equal(club.trophyCount, counted.trophyCount, `${club.name}奖牌数缓存`);
    assert.equal(club.championCount, counted.championCount, `${club.name}冠军数缓存`);
    const groups = (await service['getClubHonorGroups'](club.id)).filter(
      (group) => group.competition.code === code
    );
    assert.equal(groups.length, 1, `${club.name}详情展示`);
    assert.deepEqual(
      placements.map((placement) => groups[0].placements[placement].length),
      counts[club.name],
      `${club.name}详情冠亚军`
    );
  }
}

async function main() {
  const args = process.argv.slice(2).filter((arg) => arg !== '--');
  assert.ok(
    args.length <= 1 &&
      args.every((arg) => ['--apply', '--validate-only', '--verify-only'].includes(arg)),
    '请选择单一执行模式'
  );
  const apply = args.includes('--apply');
  const plan = await preflight(prisma);
  if (plan.existing) {
    // 已完整录入时只回读，不改ID、时间戳或重复创建荣誉。
    await verify(prisma);
    await verifyCaches(prisma);
    console.log('回读通过：28届、16队10冠13亚23条、16.5分；无重复写入。');
    return;
  }
  assert.ok(!args.includes('--verify-only'), '赛事尚未录入，不能仅回读');
  console.log(
    JSON.stringify({
      mode: apply ? 'apply' : 'validate-only',
      ...expected,
      clubs: 14,
      champions: 10,
      runnersUp: 13,
      missingPlacements: 33,
      score: 16.5,
      newClubs: 0
    })
  );
  if (!apply) return;
  const ids = plan.mapped.map((row) => row.id);
  const protectedBefore = await protectedData(prisma, ids);
  const snapshot = `/private/tmp/balkans-cup-before-${Date.now()}.json`;
  await writeFile(snapshot, JSON.stringify({ plan, protectedBefore }, null, 2), { mode: 0o600 });
  const deltas: Array<{ name: string; score: number; medals: number; champions: number }> = [];
  await prisma.$transaction(
    async (tx) => {
      assert.equal(await protectedData(tx, ids), protectedBefore, '数据库已变化，请重新预检');
      assert.equal(digest(await preflight(tx)), digest(plan), '关联实体已变化，停止写入');
      const { catalog, service } = services(tx);
      const beforeScores = await service['getClubHonorSummaryStats'](ids);
      const beforeCounts = await catalog.getClubStandingStats(ids);
      await tx.competition.create({ data: { code, ...profile } });
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches,
        expected,
        validateOnly: false,
        completedMessage: '巴尔干俱乐部杯28届23条录入完成。'
      });
      const afterScores = await service['getClubHonorSummaryStats'](ids);
      const afterCounts = await catalog.getClubStandingStats(ids);
      for (const club of plan.mapped) {
        const before = beforeScores.get(club.id) ?? {
          baseHonorScore: 0,
          honorScore: 0,
          bonusHonorScore: 0
        };
        const after = afterScores.get(club.id)!;
        const previous = beforeCounts.get(club.id) ?? catalog.getEmptyStandingStats();
        const current = afterCounts.get(club.id)!;
        const [champions, runners] = counts[club.name];
        const score = scores[club.name];
        assert.equal(
          after.baseHonorScore,
          round(before.baseHonorScore + score),
          `${club.name}基础分增量`
        );
        assert.equal(after.honorScore, round(before.honorScore + score), `${club.name}总分增量`);
        assert.equal(after.bonusHonorScore, before.bonusHonorScore, '不改附加荣誉');
        assert.equal(current.trophyCount, previous.trophyCount + champions + runners);
        assert.equal(current.championCount, previous.championCount + champions);
        await tx.club.update({
          where: { id: club.id },
          data: {
            baseHonorScore: after.baseHonorScore,
            honorScore: after.honorScore,
            trophyCount: current.trophyCount,
            championCount: current.championCount
          }
        });
        deltas.push({ name: club.name, score, medals: champions + runners, champions });
      }
      await verify(tx);
      await verifyCaches(tx);
      assert.equal(await protectedData(tx, ids), protectedBefore, '范围外数据改变，回滚');
    },
    { isolationLevel: 'Serializable', timeout: 120000 }
  );
  await verify(prisma);
  await verifyCaches(prisma);
  assert.equal(await protectedData(prisma, ids), protectedBefore);
  console.log(
    JSON.stringify(
      {
        snapshot,
        deltas,
        standingDelta: deltas.reduce((sum, row) => sum + row.medals, 0),
        scoreDelta: deltas.reduce((sum, row) => sum + row.score, 0),
        unrelatedDataUnchanged: true
      },
      null,
      2
    )
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
