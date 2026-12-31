import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import type { PrismaService } from '../database/prisma.service.js';
import { NETHERLANDS_FOOTBALL_CHAMPIONSHIP_PATCHES } from './data/competition-results/club/domestic/netherlands-football-championship.js';
import { NETHERLANDS_EREDIVISIE_PATCHES } from './data/competition-results/club/domestic/netherlands-eredivisie.js';
import { NETHERLANDS_EERSTE_DIVISIE_PATCHES } from './data/competition-results/club/domestic/netherlands-eerste-divisie.js';

const prisma = new PrismaClient();
const ordered = { orderBy: { id: 'asc' as const } };
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const args = process.argv.slice(2).filter((arg) => arg !== '--');
assert.ok(
  args.length <= 1 &&
    args.every((arg) => ['--apply', '--validate-only', '--verify-only'].includes(arg))
);

const clubNote =
  '乌德勒支FC于1970年由DOS、Elinkwijk和Velox的职业队合并成立。按用户确认的前身荣誉继承口径，DOS的1953-54荷兰足球锦标赛全国亚军、1957-58荷甲冠军，以及Elinkwijk的1964-65荷乙亚军，直接计入本俱乐部。1953-54属于现代荷甲成立前的全国赛事；本次不计入Velox的荷丙荣誉。来源：https://en.wikipedia.org/wiki/FC_Utrecht#Honours ；https://www.rsssf.org/tablesn/ned1954.html ；https://www.rsssf.org/tablesn/ned65.html';
const targets = [
  {
    source: NETHERLANDS_FOOTBALL_CHAMPIONSHIP_PATCHES.find((row) => row.season === '1953-54')!,
    placement: 'RUNNER_UP' as const,
    score: 2.08,
    oldSummary: '四家',
    newSummary: '五家',
    oldCount: '42 条',
    newCount: '43 条',
    expectedEditions: 29,
    expectedStandings: 43
  },
  {
    source: NETHERLANDS_EREDIVISIE_PATCHES.find((row) => row.season === '1957-58')!,
    placement: 'CHAMPION' as const,
    score: 5.2,
    oldSummary: '',
    newSummary: '',
    oldCount: '182 条',
    newCount: '183 条',
    expectedEditions: 68,
    expectedStandings: 183
  },
  {
    source: NETHERLANDS_EERSTE_DIVISIE_PATCHES.find((row) => row.season === '1964-65')!,
    placement: 'RUNNER_UP' as const,
    score: 0.52,
    oldSummary: '三家现代一线队',
    newSummary: '四家一线队',
    oldCount: '13 届 / 14 条（4 冠、5 亚、5 季）',
    newCount: '14 届 / 15 条（4 冠、6 亚、5 季）',
    expectedEditions: 14,
    expectedStandings: 15
  }
];

async function preflight(db: Prisma.TransactionClient) {
  const clubs = await db.club.findMany({ where: { uid: '1010' } });
  assert.equal(clubs.length, 1);
  const club = clubs[0];
  assert.equal(club.name, '乌德勒支');
  assert.equal(club.country, '荷兰');
  const rows = [];
  for (const target of targets) {
    const sourceStanding = target.source.standings.find((row) => row.clubName === club.name)!;
    assert.equal(sourceStanding.placement, target.placement);
    const competition = await db.competition.findUniqueOrThrow({
      where: { code: target.source.competitionCode }
    });
    assert.equal(competition.includeInStats, true);
    assert.equal(competition.targetType, 'CLUB');
    const edition = await db.competitionEdition.findUnique({
      where: { competitionId_name: { competitionId: competition.id, name: target.source.name! } },
      include: { standings: ordered }
    });
    if (edition) {
      assert.equal(edition.season, target.source.season);
      assert.equal(edition.year, target.source.year);
      assert.equal(edition.standingMode, target.source.standingMode);
      assert.equal(edition.includeInStats, true);
    }
    const standing = edition?.standings.filter((row) => row.placement === target.placement) ?? [];
    assert.ok(standing.length <= 1, '名次重复');
    if (standing.length) {
      assert.equal(standing[0].clubId, club.id, '目标名次已有其他球队');
      assert.equal(standing[0].countryId, null);
      assert.equal(standing[0].standingOrder, 0);
    }
    rows.push({ ...target, competition, edition, missing: standing.length === 0 });
  }
  const catalog = new CatalogStatsService(db as PrismaService);
  const service = new ClubsService(db as PrismaService, catalog);
  const score = (await service['getClubHonorSummaryStats']([club.id])).get(club.id)!;
  const counts = (await catalog.getClubStandingStats([club.id])).get(club.id)!;
  return { club, rows, score, counts };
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
            remark: null,
            updatedAt: null,
            baseHonorScore: null,
            bonusHonorScore: null,
            honorScore: null,
            trophyCount: null,
            championCount: null
          }
        : row
    ),
    competitions: competitions.map((row) =>
      targets.some((t) => t.source.competitionCode === row.code)
        ? { ...row, dataRemark: null, updatedAt: null }
        : row
    ),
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
  assert.ok(plan.rows.every((row) => !row.missing));
  assert.ok(plan.club.remark?.includes(clubNote));
  for (const key of ['baseHonorScore', 'bonusHonorScore', 'honorScore'] as const)
    assert.equal(plan.club[key], plan.score[key]);
  assert.equal(plan.club.trophyCount, plan.counts.trophyCount);
  assert.equal(plan.club.championCount, plan.counts.championCount);
  const service = new ClubsService(
    db as PrismaService,
    new CatalogStatsService(db as PrismaService)
  );
  const detail = await service.findOne(plan.club.id);
  for (const row of plan.rows) {
    const standing = row.edition!.standings.find((s) => s.clubId === plan.club.id)!;
    const group = detail.honorGroups.find((g) => g.competition.id === row.competition.id)!;
    assert.ok(group.placements[row.placement].some((s) => s.id === standing.id));
    const summary = await service.findHonorSummary({
      clubId: plan.club.id,
      competitionId: row.competition.id
    });
    const entries = summary.items[0].competitionStats[row.competition.id].details[row.placement];
    assert.equal(entries.find((entry) => entry.id === standing.id)?.score, row.score);
    assert.equal(
      await db.competitionEdition.count({ where: { competitionId: row.competition.id } }),
      row.expectedEditions
    );
    assert.equal(
      await db.competitionStanding.count({
        where: { edition: { competitionId: row.competition.id } }
      }),
      row.expectedStandings
    );
  }
  return {
    club: plan.club.name,
    honorScore: plan.score.honorScore,
    trophyCount: plan.counts.trophyCount,
    championCount: plan.counts.championCount,
    honors: plan.rows.map((row) => ({
      competition: row.competition.name,
      season: row.source.season,
      placement: row.placement,
      score: row.score
    }))
  };
}

async function main() {
  const plan = await preflight(prisma);
  if (args.includes('--verify-only')) {
    console.log(JSON.stringify({ ...(await verify(prisma)), writes: 0 }, null, 2));
    return;
  }
  const missing = plan.rows.filter((row) => row.missing);
  console.log(
    JSON.stringify({
      club: plan.club.name,
      missingHonors: missing.length,
      scoreIncrease: Number(missing.reduce((sum, row) => sum + row.score, 0).toFixed(2))
    })
  );
  if (!args.includes('--apply')) return;
  if (!missing.length && plan.club.remark?.includes(clubNote)) {
    console.log(JSON.stringify({ ...(await verify(prisma)), writes: 0 }, null, 2));
    return;
  }
  const snapshot = `/private/tmp/utrecht-predecessor-before-${Date.now()}.json`;
  await writeFile(snapshot, JSON.stringify(plan, null, 2), { mode: 0o600 });
  const result = await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await preflight(tx)), digest(plan), '预检后数据变化');
      const before = await protectedData(tx, plan.club.id);
      const editionIds: string[] = [],
        standingIds: string[] = [];
      for (const row of missing) {
        const edition =
          row.edition ??
          (await tx.competitionEdition.create({
            data: {
              competitionId: row.competition.id,
              name: row.source.name!,
              season: row.source.season,
              year: row.source.year,
              externalUrl: row.source.externalUrl,
              standingMode: row.source.standingMode,
              remark: row.source.remark
            }
          }));
        if (!row.edition) editionIds.push(edition.id);
        const standing = await tx.competitionStanding.create({
          data: {
            editionId: edition.id,
            clubId: plan.club.id,
            placement: row.placement,
            standingOrder: 0
          }
        });
        standingIds.push(standing.id);
        let dataRemark = row.competition.dataRemark ?? '';
        if (row.oldSummary) dataRemark = dataRemark.replace(row.oldSummary, row.newSummary);
        dataRemark = dataRemark.replace(row.oldCount, row.newCount);
        await tx.competition.update({ where: { id: row.competition.id }, data: { dataRemark } });
      }
      const after = await preflight(tx);
      const increase = Number(missing.reduce((sum, row) => sum + row.score, 0).toFixed(2));
      assert.equal(Number((after.score.honorScore - plan.score.honorScore).toFixed(2)), increase);
      assert.equal(after.score.bonusHonorScore, plan.score.bonusHonorScore);
      assert.equal(after.counts.trophyCount, plan.counts.trophyCount + missing.length);
      assert.equal(
        after.counts.championCount,
        plan.counts.championCount + missing.filter((row) => row.placement === 'CHAMPION').length
      );
      const remark = plan.club.remark?.includes(clubNote)
        ? plan.club.remark
        : [plan.club.remark, clubNote].filter(Boolean).join('\n');
      await tx.club.update({
        where: { id: plan.club.id },
        data: {
          ...after.score,
          remark,
          trophyCount: after.counts.trophyCount,
          championCount: after.counts.championCount
        }
      });
      assert.equal(
        await protectedData(tx, plan.club.id, editionIds, standingIds),
        before,
        '范围外数据或现有荣誉被修改'
      );
      return { ...(await verify(tx)), addedHonors: missing.length, scoreIncrease: increase };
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
