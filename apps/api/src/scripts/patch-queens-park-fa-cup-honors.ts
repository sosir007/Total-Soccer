import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import type { PrismaService } from '../database/prisma.service.js';
import { ENGLAND_FA_CUP_PATCHES } from './data/competition-patches/club/domestic/fa-cup.js';

const prisma = new PrismaClient();
const seasons = ['1883-84', '1884-85'];
const sourceUrl = 'https://en.wikipedia.org/wiki/List_of_FA_Cup_finals';
const note = `已关联苏格兰女王公园（Queen’s Park，UID1591）亚军，与英格兰女王公园巡游者区分。来源：${sourceUrl}`;
const competitionNote =
  '已补关联女王公园UID1591的1883-84及1884-85足总杯亚军，按英格兰赛事规则计分。';
const oldNote = "亚军为 Queen's Park，当前数据库暂无对应俱乐部，暂不录 standings。";
const ordered = { orderBy: { id: 'asc' as const } };
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const args = process.argv.slice(2).filter((arg) => arg !== '--');
assert.ok(
  args.length <= 1 &&
    args.every((arg) => ['--apply', '--validate-only', '--verify-only'].includes(arg))
);

async function preflight(db: Prisma.TransactionClient) {
  const clubs = await db.club.findMany({ where: { uid: '1591' }, include: { countryRef: true } });
  assert.equal(clubs.length, 1);
  const club = clubs[0];
  assert.equal(club.name, '女王公园');
  assert.equal(club.englishName, "Queen's Park");
  assert.equal(club.countryRef?.name, '苏格兰');
  const competition = await db.competition.findUniqueOrThrow({ where: { code: 'ENGLAND_FA_CUP' } });
  assert.equal(competition.includeInStats, true);
  const editions = await db.competitionEdition.findMany({
    where: { competitionId: competition.id, name: { in: seasons } },
    include: { standings: { ...ordered, include: { club: { select: { uid: true } } } } },
    ...ordered
  });
  assert.equal(editions.length, 2);
  for (const edition of editions) {
    assert.equal(edition.includeInStats, true);
    assert.equal(edition.year, Number(edition.name.slice(0, 4)) + 1);
    const source = ENGLAND_FA_CUP_PATCHES.find((row) => row.name === edition.name)!;
    assert.equal(
      source.standings.find((row) => row.placement === 'RUNNER_UP')?.clubName,
      club.name
    );
    const champion = edition.standings.filter((row) => row.placement === 'CHAMPION');
    assert.equal(champion.length, 1);
    assert.equal(champion[0].club?.uid, '612');
    const runnersUp = edition.standings.filter((row) => row.placement === 'RUNNER_UP');
    assert.ok(runnersUp.length <= 1);
    if (runnersUp.length) {
      assert.equal(runnersUp[0].clubId, club.id);
      assert.equal(runnersUp[0].countryId, null);
      assert.equal(runnersUp[0].standingOrder, 0);
    }
    assert.equal(edition.standings.length, champion.length + runnersUp.length);
  }
  return {
    club,
    competition,
    editions,
    missing: editions.filter((e) => !e.standings.some((s) => s.placement === 'RUNNER_UP'))
  };
}

async function protectedData(
  db: Prisma.TransactionClient,
  plan: Awaited<ReturnType<typeof preflight>>,
  addedIds: string[] = []
) {
  const [clubs, competitions, editions, standings, players, careers, playerTeamHonors, rules] =
    await Promise.all([
      db.club.findMany(ordered),
      db.competition.findMany(ordered),
      db.competitionEdition.findMany(ordered),
      db.competitionStanding.findMany({ ...ordered, where: { id: { notIn: addedIds } } }),
      db.player.findMany(ordered),
      db.playerCareer.findMany(ordered),
      db.playerTeamHonor.findMany(ordered),
      db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } })
    ]);
  return digest({
    clubs: clubs.map((row) =>
      row.id === plan.club.id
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
    competitions: competitions.map((row) =>
      row.id === plan.competition.id
        ? { ...row, dataRemark: null, dataUpdatedAt: null, updatedAt: null }
        : row
    ),
    editions: editions.map((row) =>
      plan.editions.some((e) => e.id === row.id) ? { ...row, remark: null, updatedAt: null } : row
    ),
    standings,
    players,
    careers,
    playerTeamHonors,
    rules
  });
}

async function verify(db: Prisma.TransactionClient) {
  const plan = await preflight(db);
  assert.equal(plan.missing.length, 0);
  const catalog = new CatalogStatsService(db as PrismaService);
  const service = new ClubsService(db as PrismaService, catalog);
  const score = (await service['getClubHonorSummaryStats']([plan.club.id])).get(plan.club.id)!;
  const count = (await catalog.getClubStandingStats([plan.club.id])).get(plan.club.id)!;
  for (const field of ['baseHonorScore', 'bonusHonorScore', 'honorScore'] as const)
    assert.equal(plan.club[field], score[field]);
  assert.equal(plan.club.trophyCount, count.trophyCount);
  assert.equal(plan.club.championCount, count.championCount);
  const detail = await service.findOne(plan.club.id);
  const groups = detail.honorGroups.filter((group) => group.competition.code === 'ENGLAND_FA_CUP');
  assert.equal(groups.length, 1);
  const ids = groups.flatMap((group) => group.placements.RUNNER_UP.map((row) => row.id)).sort();
  assert.deepEqual(
    ids,
    plan.editions
      .flatMap((e) => e.standings.filter((s) => s.clubId === plan.club.id).map((s) => s.id))
      .sort()
  );
  assert.ok(
    plan.editions.every(
      (edition) => edition.remark?.includes(note) && !edition.remark.includes(oldNote)
    )
  );
  return {
    id: plan.club.id,
    uid: plan.club.uid,
    name: plan.club.name,
    seasons,
    honorScore: score.honorScore,
    trophyCount: count.trophyCount
  };
}

async function main() {
  const plan = await preflight(prisma);
  if (args.includes('--verify-only')) {
    console.log(JSON.stringify({ verified: await verify(prisma), writes: 0 }));
    return;
  }
  console.log(
    JSON.stringify({ club: plan.club.name, missingHonors: plan.missing.map((e) => e.name) })
  );
  if (!args.includes('--apply')) return;
  if (!plan.missing.length) {
    console.log(JSON.stringify({ verified: await verify(prisma), writes: 0 }));
    return;
  }
  const snapshot = `/private/tmp/queens-park-fa-cup-before-${Date.now()}.json`;
  await writeFile(snapshot, JSON.stringify(plan, null, 2), { mode: 0o600 });
  const result = await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await preflight(tx)), digest(plan), '预检后数据变化');
      const before = await protectedData(tx, plan);
      const addedIds = [];
      for (const edition of plan.missing) {
        const row = await tx.competitionStanding.create({
          data: {
            editionId: edition.id,
            clubId: plan.club.id,
            placement: 'RUNNER_UP',
            standingOrder: 0,
            remark: `苏格兰女王公园的英格兰足总杯亚军。来源：${sourceUrl}`
          }
        });
        addedIds.push(row.id);
      }
      for (const edition of plan.editions) {
        const previous = (edition.remark ?? '').replace(oldNote, '').trim();
        await tx.competitionEdition.update({
          where: { id: edition.id },
          data: {
            remark: previous.includes(note) ? previous : [previous, note].filter(Boolean).join(' ')
          }
        });
      }
      await tx.competition.update({
        where: { id: plan.competition.id },
        data: {
          dataRemark: plan.competition.dataRemark?.includes(competitionNote)
            ? plan.competition.dataRemark
            : [plan.competition.dataRemark, competitionNote].filter(Boolean).join(' '),
          dataUpdatedAt: new Date()
        }
      });
      const catalog = new CatalogStatsService(tx as PrismaService);
      const service = new ClubsService(tx as PrismaService, catalog);
      const scores = (await service['getClubHonorSummaryStats']([plan.club.id])).get(plan.club.id)!;
      const counts = (await catalog.getClubStandingStats([plan.club.id])).get(plan.club.id)!;
      await tx.club.update({
        where: { id: plan.club.id },
        data: { ...scores, trophyCount: counts.trophyCount, championCount: counts.championCount }
      });
      assert.equal(scores.bonusHonorScore, plan.club.bonusHonorScore);
      assert.equal(counts.championCount, plan.club.championCount);
      assert.equal(counts.trophyCount, (plan.club.trophyCount ?? 0) + addedIds.length);
      assert.equal(await protectedData(tx, plan, addedIds), before, '范围外数据或原名次发生变化');
      return {
        ...(await verify(tx)),
        addedHonors: addedIds.length,
        scoreIncrease: Number((scores.honorScore - (plan.club.honorScore ?? 0)).toFixed(2))
      };
    },
    { isolationLevel: 'Serializable', timeout: 60000 }
  );
  console.log(JSON.stringify({ snapshot, protectedDataUnchanged: true, ...result }, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
