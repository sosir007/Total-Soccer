import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import type { PrismaService } from '../database/prisma.service.js';
import { GERMANY_2_BUNDESLIGA_PATCHES } from './data/competition-patches/club/domestic/germany-2-bundesliga.js';

const prisma = new PrismaClient();
const source = GERMANY_2_BUNDESLIGA_PATCHES.find((row) => row.name === '1975-76 北区')!;
const ordered = { orderBy: { id: 'asc' as const } };
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const args = process.argv.slice(2).filter((arg) => arg !== '--');
assert.ok(
  args.length <= 1 &&
    args.every((arg) => ['--apply', '--validate-only', '--verify-only'].includes(arg))
);
assert.equal(source.standings.length, 1);
assert.equal(source.standings[0].clubName, '多特蒙德');
assert.equal(source.standings[0].placement, 'RUNNER_UP');

async function preflight(db: Prisma.TransactionClient) {
  const clubs = await db.club.findMany({ where: { uid: '907' } });
  assert.equal(clubs.length, 1);
  const club = clubs[0];
  assert.equal(club.name, '多特蒙德');
  assert.equal(club.country, '德国');
  const competition = await db.competition.findUniqueOrThrow({
    where: { code: source.competitionCode }
  });
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.targetType, 'CLUB');
  assert.equal(competition.level, '二级');
  const edition = await db.competitionEdition.findUnique({
    where: { competitionId_name: { competitionId: competition.id, name: source.name! } },
    include: { standings: ordered }
  });
  if (edition) {
    for (const key of [
      'season',
      'year',
      'championGroupKey',
      'championShare',
      'standingMode',
      'externalUrl',
      'remark'
    ] as const)
      assert.equal(edition[key], source[key]);
    assert.equal(edition.includeInStats, true);
    assert.ok(edition.standings.length <= 1);
    for (const row of edition.standings) {
      assert.equal(row.clubId, club.id);
      assert.equal(row.countryId, null);
      assert.equal(row.placement, 'RUNNER_UP');
      assert.equal(row.standingOrder, source.standings[0].standingOrder);
    }
  }
  const catalog = new CatalogStatsService(db as PrismaService);
  const service = new ClubsService(db as PrismaService, catalog);
  const score = (await service['getClubHonorSummaryStats']([club.id])).get(club.id)!;
  const counts = (await catalog.getClubStandingStats([club.id])).get(club.id)!;
  return { club, competition, edition, score, counts, missing: !edition?.standings.length };
}

async function protectedData(
  db: Prisma.TransactionClient,
  clubId: string,
  addedEditionIds: string[] = [],
  addedStandingIds: string[] = []
) {
  const [
    clubs,
    competitions,
    editions,
    standings,
    players,
    careers,
    playerTeamHonors,
    rules,
    links
  ] = await Promise.all([
    db.club.findMany(ordered),
    db.competition.findMany(ordered),
    db.competitionEdition.findMany({ ...ordered, where: { id: { notIn: addedEditionIds } } }),
    db.competitionStanding.findMany({ ...ordered, where: { id: { notIn: addedStandingIds } } }),
    db.player.findMany(ordered),
    db.playerCareer.findMany(ordered),
    db.playerTeamHonor.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } }),
    db.clubSeasonLink.findMany(ordered)
  ]);
  return digest({
    clubs: clubs.map((row) =>
      row.id === clubId
        ? {
            ...row,
            baseHonorScore: null,
            bonusHonorScore: null,
            honorScore: null,
            trophyCount: null,
            championCount: null,
            updatedAt: null
          }
        : row
    ),
    competitions,
    editions,
    standings,
    players,
    careers,
    playerTeamHonors,
    rules,
    links
  });
}

async function verify(db: Prisma.TransactionClient) {
  const plan = await preflight(db);
  assert.equal(plan.missing, false);
  for (const key of ['baseHonorScore', 'bonusHonorScore', 'honorScore'] as const)
    assert.equal(plan.club[key], plan.score[key]);
  assert.equal(plan.club.trophyCount, plan.counts.trophyCount);
  assert.equal(plan.club.championCount, plan.counts.championCount);
  const service = new ClubsService(
    db as PrismaService,
    new CatalogStatsService(db as PrismaService)
  );
  const detail = await service.findOne(plan.club.id);
  const groups = detail.honorGroups.filter(
    (row) => row.competition.code === source.competitionCode
  );
  assert.equal(groups.length, 1);
  assert.deepEqual(
    groups[0].placements.RUNNER_UP.map((row) => row.id),
    plan.edition!.standings.map((row) => row.id)
  );
  const summary = await service.findHonorSummary({
    clubId: plan.club.id,
    competitionId: plan.competition.id
  });
  assert.equal(summary.items.length, 1);
  assert.equal(summary.items[0].runnerUpCount, 1);
  assert.equal(summary.items[0].honorScore, 0.8);
  return {
    club: plan.club.name,
    edition: source.name,
    score: plan.score.honorScore,
    trophyCount: plan.counts.trophyCount,
    championCount: plan.counts.championCount
  };
}

async function main() {
  const plan = await preflight(prisma);
  if (args.includes('--verify-only')) {
    console.log(JSON.stringify({ ...(await verify(prisma)), writes: 0 }));
    return;
  }
  console.log(
    JSON.stringify({ club: plan.club.name, edition: source.name, missingHonor: plan.missing })
  );
  if (!args.includes('--apply')) return;
  if (!plan.missing) {
    console.log(JSON.stringify({ ...(await verify(prisma)), writes: 0 }));
    return;
  }
  const snapshot = `/private/tmp/dortmund-1976-honor-before-${Date.now()}.json`;
  await writeFile(snapshot, JSON.stringify(plan, null, 2), { mode: 0o600 });
  const result = await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await preflight(tx)), digest(plan), '预检后数据变化');
      const protectedBefore = await protectedData(tx, plan.club.id);
      const edition =
        plan.edition ??
        (await tx.competitionEdition.create({
          data: {
            competitionId: plan.competition.id,
            name: source.name!,
            season: source.season,
            year: source.year,
            championGroupKey: source.championGroupKey,
            championShare: source.championShare,
            standingMode: source.standingMode,
            externalUrl: source.externalUrl,
            remark: source.remark
          }
        }));
      const standing = await tx.competitionStanding.create({
        data: {
          editionId: edition.id,
          clubId: plan.club.id,
          placement: 'RUNNER_UP',
          standingOrder: source.standings[0].standingOrder,
          remark: source.standings[0].remark
        }
      });
      const updated = await preflight(tx);
      assert.equal(
        Number((updated.score.baseHonorScore - plan.score.baseHonorScore).toFixed(2)),
        0.8
      );
      assert.equal(Number((updated.score.honorScore - plan.score.honorScore).toFixed(2)), 0.8);
      assert.equal(updated.score.bonusHonorScore, plan.score.bonusHonorScore);
      assert.equal(updated.counts.trophyCount, plan.counts.trophyCount + 1);
      assert.equal(updated.counts.championCount, plan.counts.championCount);
      await tx.club.update({
        where: { id: plan.club.id },
        data: {
          ...updated.score,
          trophyCount: updated.counts.trophyCount,
          championCount: updated.counts.championCount
        }
      });
      assert.equal(
        await protectedData(tx, plan.club.id, plan.edition ? [] : [edition.id], [standing.id]),
        protectedBefore,
        '范围外数据发生变化'
      );
      return { ...(await verify(tx)), addedHonors: 1, scoreIncrease: 0.8 };
    },
    { isolationLevel: 'Serializable', timeout: 60000 }
  );
  console.log(JSON.stringify({ ...result, protectedDataUnchanged: true, snapshot }, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
