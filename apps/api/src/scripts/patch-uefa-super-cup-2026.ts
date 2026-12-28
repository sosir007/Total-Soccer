import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import type { PrismaService } from '../database/prisma.service.js';
import { runCompetitionPatchSeed, type SeedCompetitionPatch } from './helpers/competition-seed.js';
import {
  buildUefaSuperCupStandings,
  UEFA_SUPER_CUP_METADATA as metadata,
  UEFA_SUPER_CUP_RESULTS
} from './data/competition-results/club/confederation/uefa-super-cup.js';

const prisma = new PrismaClient();
const code = 'UEFA_SUPER_CUP';
const result = UEFA_SUPER_CUP_RESULTS.find((row) => row.year === 2026)!;
const patch: SeedCompetitionPatch = {
  ...result,
  competitionCode: code,
  standingMode: 'FINAL_ONLY',
  includeInStats: true,
  standings: buildUefaSuperCupStandings(result)
};
const definitions = [
  { uid: '868', name: '巴黎圣日耳曼', country: '法国', placement: 'CHAMPION', score: 2 },
  { uid: '603', name: '阿斯顿维拉', country: '英格兰', placement: 'RUNNER_UP', score: 1 }
];
const ordered = { orderBy: { id: 'asc' as const } };
const editionInclude = { standings: { ...ordered, include: { club: true } } };
const updatedMetadata = {
  dataComplete: true,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00Z`),
  dataRemark: metadata.notes!.join(' ')
};
const round = (value: number) => Math.round(value * 100) / 100;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

async function preflight(db: Prisma.TransactionClient) {
  const competition = await db.competition.findUniqueOrThrow({ where: { code } });
  assert.deepEqual(
    [
      competition.targetType,
      competition.scopeType,
      competition.category,
      competition.level,
      competition.format,
      competition.enabled,
      competition.includeInStats
    ],
    ['CLUB', 'CONFEDERATION', '洲际', '四级', '杯赛', true, true]
  );
  const federation = await db.confederation.findUniqueOrThrow({ where: { uid: '3' } });
  assert.equal(federation.code, 'UEFA');
  assert.equal(competition.confederationId, federation.id);
  const clubs = [];
  for (const definition of definitions) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: definition.uid }, { name: definition.name }] },
      include: { countryRef: true }
    });
    assert.equal(matches.length, 1, `${definition.name}UID或名称冲突`);
    const club = matches[0];
    assert.equal(club.uid, definition.uid);
    assert.equal(club.name, definition.name);
    assert.equal(club.countryRef?.name, definition.country);
    assert.equal(club.federationId, federation.id);
    clubs.push(club);
  }
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_CONTINENTAL_LEVEL_4_CUP' },
    include: { coefficients: true }
  });
  assert.deepEqual(
    [
      rule.enabled,
      rule.isSystem,
      rule.placementScope,
      rule.conversionType,
      rule.championScore,
      rule.runnerUpScore,
      rule.coefficient,
      rule.qualityCoefficient
    ],
    [true, true, 'TOP_TWO', 'NONE', 2, 1, 1, 1]
  );
  assert.deepEqual(
    rule.coefficients
      .filter((row) => row.confederationId === federation.id)
      .map((row) => row.coefficient),
    [1]
  );
  const candidates = await db.competitionEdition.findMany({
    where: { competitionId: competition.id, OR: [{ year: 2026 }, { name: result.name }] },
    include: editionInclude
  });
  assert.ok(candidates.length <= 1, '2026届重复');
  const existing = candidates[0] ?? null;
  if (existing) {
    assert.equal(existing.name, result.name);
    assert.deepEqual(
      existing.standings.map((row) => [row.placement, row.club?.uid]).sort(),
      definitions.map((row) => [row.placement, row.uid]).sort(),
      '既有2026名次冲突'
    );
  }
  return { competition, clubs, existing };
}

// 保留历史50届及其他赛事、球员关联；只允许两队荣誉缓存和本赛事资料更新时间变化。
async function protectedData(db: Prisma.TransactionClient, ids: string[]) {
  const clubs = (await db.club.findMany(ordered)).map((row) =>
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
  const [competitions, editions, teamHonors, rules] = await Promise.all([
    db.competition
      .findMany(ordered)
      .then((rows) =>
        rows.map((row) =>
          row.code === code
            ? Object.fromEntries(
                Object.entries(row).filter(
                  ([key]) =>
                    !['dataComplete', 'dataUpdatedAt', 'dataRemark', 'updatedAt'].includes(key)
                )
              )
            : row
        )
      ),
    db.competitionEdition.findMany({
      ...ordered,
      where: { NOT: { competition: { code }, year: 2026 } },
      include: { standings: ordered }
    }),
    db.playerTeamHonor.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } })
  ]);
  return digest({ clubs, competitions, editions, teamHonors, rules });
}

function services(db: Prisma.TransactionClient) {
  const catalog = new CatalogStatsService(db as PrismaService);
  return { catalog, service: new ClubsService(db as PrismaService, catalog) };
}

async function verify(db: Prisma.TransactionClient) {
  const { competition, clubs, existing } = await preflight(db);
  assert.ok(existing, '缺少2026届');
  for (const key of ['year', 'host', 'quantity', 'externalUrl', 'remark'] as const)
    assert.equal(existing[key], result[key]);
  assert.equal(existing.standingMode, 'FINAL_ONLY');
  assert.equal(existing.includeInStats, true);
  assert.equal(existing.championShare, null);
  for (const key of Object.keys(updatedMetadata) as Array<keyof typeof updatedMetadata>)
    assert.deepEqual(competition[key], updatedMetadata[key]);
  assert.equal(await db.competitionEdition.count({ where: { competitionId: competition.id } }), 51);
  assert.equal(
    await db.competitionStanding.count({
      where: { edition: { competitionId: competition.id } }
    }),
    102
  );
  assert.equal(
    await db.playerTeamHonor.count({ where: { standing: { editionId: existing.id } } }),
    0
  );
  const { catalog, service } = services(db);
  const ids = clubs.map((row) => row.id);
  const scores = await service['getClubHonorSummaryStats'](ids);
  const stats = await catalog.getClubStandingStats(ids);
  for (const club of clubs) {
    const expected = definitions.find((row) => row.uid === club.uid)!;
    const summary = await service.findHonorSummary({
      competitionId: competition.id,
      clubId: club.id
    });
    assert.equal(summary.total, 1);
    assert.equal(summary.items[0].honorScore, expected.uid === '868' ? 5 : 3);
    assert.deepEqual(
      [summary.items[0].championCount, summary.items[0].runnerUpCount],
      expected.uid === '868' ? [2, 1] : [1, 1]
    );
    assert.equal(club.baseHonorScore, scores.get(club.id)!.baseHonorScore);
    assert.equal(club.honorScore, scores.get(club.id)!.honorScore);
    assert.equal(club.trophyCount, stats.get(club.id)!.trophyCount);
    assert.equal(club.championCount, stats.get(club.id)!.championCount);
    const groups = await service['getClubHonorGroups'](club.id);
    const group = groups.find((row) => row.competition.code === code)!;
    const placement = expected.placement as 'CHAMPION' | 'RUNNER_UP';
    assert.ok(group.placements[placement].some((row) => row.year === 2026));
  }
}

async function main() {
  const args = process.argv.slice(2);
  assert.ok(
    args.length <= 1 &&
      args.every((arg) => ['--validate-only', '--apply', '--verify-only'].includes(arg)),
    '请选择单一执行模式'
  );
  const before = await preflight(prisma);
  if (before.existing) {
    await verify(prisma);
    console.log('回读通过：2026巴黎冠军2分、维拉亚军1分；51届102条，无重复写入。');
    return;
  }
  assert.ok(!args.includes('--verify-only'), '2026尚未录入');
  console.log('预检通过：仅新增2026一届两条，巴黎2分、维拉1分，不自动关联球员。');
  if (!args.includes('--apply')) return;
  const ids = before.clubs.map((row) => row.id);
  const protectedBefore = await protectedData(prisma, ids);
  const snapshot = `/private/tmp/uefa-super-cup-2026-before-${Date.now()}.json`;
  await writeFile(snapshot, JSON.stringify({ before, protectedBefore }, null, 2), { mode: 0o600 });
  await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await preflight(tx)), digest(before), '数据已变化，停止覆盖');
      assert.equal(await protectedData(tx, ids), protectedBefore);
      const { catalog, service } = services(tx);
      const beforeScores = await service['getClubHonorSummaryStats'](ids);
      const beforeCounts = await catalog.getClubStandingStats(ids);
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches: [patch],
        expected: { editions: 1, standings: 2 },
        validateOnly: false,
        completedMessage: '2026欧洲超级杯冠亚军补录完成。'
      });
      await tx.competition.update({ where: { id: before.competition.id }, data: updatedMetadata });
      const afterScores = await service['getClubHonorSummaryStats'](ids);
      const afterCounts = await catalog.getClubStandingStats(ids);
      for (const club of before.clubs) {
        const definition = definitions.find((row) => row.uid === club.uid)!;
        const oldScore = beforeScores.get(club.id)!;
        const score = afterScores.get(club.id)!;
        const stats = afterCounts.get(club.id)!;
        const previous = beforeCounts.get(club.id)!;
        assert.equal(score.baseHonorScore, round(oldScore.baseHonorScore + definition.score));
        assert.equal(score.honorScore, round(oldScore.honorScore + definition.score));
        assert.equal(score.bonusHonorScore, oldScore.bonusHonorScore);
        assert.equal(stats.trophyCount, previous.trophyCount + 1);
        assert.equal(
          stats.championCount,
          previous.championCount + Number(definition.placement === 'CHAMPION')
        );
        await tx.club.update({
          where: { id: club.id },
          data: {
            baseHonorScore: score.baseHonorScore,
            honorScore: score.honorScore,
            trophyCount: stats.trophyCount,
            championCount: stats.championCount
          }
        });
      }
      await verify(tx);
      assert.equal(await protectedData(tx, ids), protectedBefore, '范围外数据变化，回滚');
    },
    { isolationLevel: 'Serializable', timeout: 120000 }
  );
  await verify(prisma);
  assert.equal(await protectedData(prisma, ids), protectedBefore);
  console.log(
    JSON.stringify({
      snapshot,
      newEditions: 1,
      newStandings: 2,
      scores: definitions.map(({ name, score }) => ({ name, score })),
      unrelatedDataUnchanged: true
    })
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
