import assert from 'node:assert/strict';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { AUSTRIA_FOOTBALL_CHAMPIONSHIP_PATCHES } from './data/competition-results/club/domestic/austria-football-championship.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

async function main() {
  const club = await prisma.club.findFirstOrThrow({ where: { uid: '155', name: '维也纳快速' } });
  const allStandings = await prisma.competitionStanding.findMany({ orderBy: { id: 'asc' } });
  const allPlayerHonors = await prisma.playerTeamHonor.findMany({ orderBy: { id: 'asc' } });
  const allPlayers = await prisma.player.findMany({ orderBy: { id: 'asc' } });
  const rows = await prisma.competitionStanding.findMany({
    where: { clubId: club.id, placement: 'CHAMPION', edition: { year: 1941 } },
    include: { edition: { include: { competition: true } }, playerTeamHonors: true }
  });
  const regional = rows.filter(
    (row) => row.edition.competition.code === 'AUSTRIA_FOOTBALL_CHAMPIONSHIP'
  );
  const national = rows.filter(
    (row) => row.edition.competition.code === 'GERMAN_FOOTBALL_CHAMPIONSHIP'
  );
  assert.equal(regional.length, 1);
  assert.equal(national.length, 1);
  const target = regional[0];
  assert.equal(target.edition.season, '1940-41');
  assert.equal(target.playerTeamHonors.length, 0, '已有球员关联时须先核对其计分缓存');
  const source = AUSTRIA_FOOTBALL_CHAMPIONSHIP_PATCHES.find((row) => row.season === '1940-41')!;
  const remark = source.standings.find((row) => row.placement === 'CHAMPION')!.remark!;
  assert.ok(target.remark === '来源时名：SK Rapid。' || target.remark === remark, '不覆盖人工备注');

  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  const summary = (await service.findHonorSummary({ clubId: club.id })).items[0];
  assert.ok(summary);
  const history = summary.competitionStats[target.edition.competitionId];
  const modern = await prisma.competition.findUniqueOrThrow({
    where: { code: 'AUSTRIA_BUNDESLIGA' }
  });
  assert.equal(history.championCount + summary.competitionStats[modern.id].championCount, 32);
  const regionalScore = history.details.CHAMPION.find((row) => row.id === target.id)!;
  const nationalScore = summary.competitionStats[
    national[0].edition.competitionId
  ].details.CHAMPION.find((row) => row.id === national[0].id)!;
  assert.ok(regionalScore && nationalScore);
  assert.equal(regionalScore.score, 0);
  assert.match(regionalScore.ruleName, /仅展示/);
  assert.equal(nationalScore.score, 8);
  assert.equal(regionalScore.placementScore * regionalScore.qualityCoefficient, 4);
  if (validateOnly) {
    console.log('预检通过：奥地利历史冠军0分、德国全国冠军8分，奥地利冠军次数仍为32。');
    return;
  }

  await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(await tx.club.findUniqueOrThrow({ where: { id: club.id } }), club);
      if (verifyOnly) {
        assert.equal(target.remark, remark);
        assert.equal(club.honorScore, summary.honorScore);
      } else {
        if (target.remark !== remark)
          await tx.competitionStanding.update({ where: { id: target.id }, data: { remark } });
        if (club.honorScore !== summary.honorScore)
          await tx.club.update({
            where: { id: club.id },
            data: { honorScore: summary.honorScore }
          });
      }
      const saved = await tx.club.findUniqueOrThrow({ where: { id: club.id } });
      assert.deepEqual({ ...saved, honorScore: club.honorScore, updatedAt: club.updatedAt }, club);
      const standings = await tx.competitionStanding.findMany({ orderBy: { id: 'asc' } });
      assert.deepEqual(
        standings,
        allStandings.map((row) =>
          row.id === target.id
            ? { ...row, remark, updatedAt: standings.find((item) => item.id === row.id)!.updatedAt }
            : row
        )
      );
      assert.deepEqual(
        await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
        allPlayerHonors
      );
      assert.deepEqual(await tx.player.findMany({ orderBy: { id: 'asc' } }), allPlayers);
    },
    { timeout: 30000 }
  );

  const detail = await service.findOne(club.id);
  const updatedSummary = (await service.findHonorSummary({ clubId: club.id })).items[0];
  assert.deepEqual(updatedSummary, summary);
  assert.equal(detail.honorScore, summary.honorScore);
  const groups = detail.honorGroups.filter((group) =>
    ['AUSTRIA_FOOTBALL_CHAMPIONSHIP', 'AUSTRIA_BUNDESLIGA'].includes(group.competition.code)
  );
  assert.equal(groups.flatMap((group) => group.placements.CHAMPION).length, 32);
  assert.ok(groups.some((group) => group.placements.CHAMPION.some((row) => row.id === target.id)));
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '保存',
        regionalChampionScore: regionalScore.score,
        germanChampionScore: nationalScore.score,
        austrianChampions: 32,
        championCount: summary.championCount,
        honorScore: summary.honorScore,
        scoreReduction: 4,
        playerHonorsChanged: false
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
