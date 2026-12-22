import assert from 'node:assert/strict';
import {
  CompetitionStandingPlacement,
  PlayerTeamHonorSourceType,
  PlayerTeamHonorStatus
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbb00a8knm1sblarzr6';
const playerUid = '2010289';
const clubUid = '1852';
const clubName = '锡永';
const competitionCode = 'SWISS_SUPER_LEAGUE';
const season = '1996-97';
const wiki = 'https://en.wikipedia.org/wiki/Darko_Pan%C4%8Dev';
const swissSeason = 'https://www.rsssf.org/tablesz/zwit97.html';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, playerUid);
  assert.equal(before.chineseName, '达尔科·潘采夫');

  const standings = await prisma.competitionStanding.findMany({
    where: {
      placement: CompetitionStandingPlacement.CHAMPION,
      club: { uid: clubUid, name: clubName },
      countryId: null,
      edition: {
        competition: { code: competitionCode },
        season
      }
    },
    include: { club: true, edition: { include: { competition: true } } }
  });
  assert.equal(standings.length, 1, '锡永1996-97瑞士超冠军名次必须唯一');
  const standing = standings[0];
  assert.equal(standing.edition.competition.includeInStats, true);

  const careers = before.careers.filter(
    (career) =>
      career.careerType === 'CLUB' &&
      career.clubId === standing.clubId &&
      career.startSeason === season &&
      career.endSeason === season
  );
  assert.equal(careers.length, 1, '必须唯一匹配潘采夫的锡永1996-97经历');
  const career = careers[0];
  let created = false;
  await prisma.$transaction(async (tx) => {
    assert.deepEqual(
      await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
      before,
      '数据发生变化时停止，不覆盖人工维护'
    );
    const current = await tx.playerTeamHonor.findUnique({
      where: { playerId_standingId: { playerId, standingId: standing.id } }
    });
    if (current) {
      assert.equal(current.careerId, career.id);
      assert.equal(current.status, PlayerTeamHonorStatus.CONFIRMED);
      assert.equal(current.isScoring, true);
    } else {
      assert.ok(!verifyOnly, '瑞士超冠军关联尚未录入');
      if (!validateOnly) {
        await tx.playerTeamHonor.create({
          data: {
            playerId,
            standingId: standing.id,
            careerId: career.id,
            sourceType: PlayerTeamHonorSourceType.IMPORT,
            status: PlayerTeamHonorStatus.CONFIRMED,
            isScoring: true,
            remark: `潘采夫1996-97赛季代表锡永出战瑞士顶级联赛5场，锡永最终夺冠。${swissSeason}；${wiki}`
          }
        });
        created = true;
      }
    }

    const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.equal(after.teamHonors.length, before.teamHonors.length + Number(created));
    for (const honor of before.teamHonors)
      assert.deepEqual(
        after.teamHonors.find((row) => row.id === honor.id),
        honor
      );
    assert.deepEqual(
      { ...after, teamHonors: before.teamHonors },
      before,
      '除新增球队荣誉外不得改动潘采夫资料及其他关联'
    );
    if (!validateOnly) {
      const linked = await tx.playerTeamHonor.findUniqueOrThrow({
        where: { playerId_standingId: { playerId, standingId: standing.id } }
      });
      assert.equal(linked.careerId, career.id);
      assert.equal(linked.status, PlayerTeamHonorStatus.CONFIRMED);
      assert.equal(linked.isScoring, true);
    }
    assert.deepEqual(
      await tx.competitionStanding.findUniqueOrThrow({
        where: { id: standing.id },
        include: { club: true, edition: { include: { competition: true } } }
      }),
      standing,
      '不得改动俱乐部资料、赛事和球队名次'
    );
  });

  if (validateOnly) {
    console.log('预检通过：锡永1996-97瑞士超冠军名次和潘采夫经历均唯一匹配。');
    return;
  }

  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword: playerUid })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: playerUid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(detail.teamHonors.length, 11);
  assert.equal(summary.teamHonorCount, 11);
  assert.equal(list.teamHonorCount, 11);
  assert.equal(summary.teamHonorScore, 43.2);
  assert.equal(summary.personalAwardScore, 11);
  assert.equal(summary.achievementScore, 0);
  assert.equal(summary.totalScore, 54.2);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(list.teamHonorScore, summary.teamHonorScore);
  assert.equal(detail.pa, before.pa);
  const linked = detail.teamHonors.find((honor) => honor.standingId === standing.id);
  assert.ok(linked);
  assert.equal(linked.careerId, career.id);
  assert.equal(linked.standing.edition.competition.code, competitionCode);
  assert.equal(linked.standing.edition.season, season);
  assert.equal(linked.standing.placement, CompetitionStandingPlacement.CHAMPION);

  if (!verifyOnly && before.honorScore !== summary.totalScore)
    await prisma.player.update({
      where: { id: playerId },
      data: { honorScore: summary.totalScore }
    });

  const saved = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(saved.honorScore, summary.totalScore);
  assert.equal(saved.pa, before.pa);
  assert.equal(saved.teamHonors.length, 11);
  assert.deepEqual(
    {
      ...saved,
      honorScore: before.honorScore,
      updatedAt: before.updatedAt,
      teamHonors: saved.teamHonors.filter((honor) =>
        before.teamHonors.some((row) => row.id === honor.id)
      )
    },
    before,
    '仅新增一条瑞士超冠军并更新荣誉分缓存'
  );
  console.log(
    JSON.stringify(
      {
        created,
        teamHonorCount: summary.teamHonorCount,
        teamHonorScore: summary.teamHonorScore,
        totalScore: summary.totalScore,
        pa: saved.pa,
        trophy: `${clubName} ${season} 瑞士足球超级联赛冠军`
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
