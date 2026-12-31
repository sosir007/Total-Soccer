import assert from 'node:assert/strict';
import type { CompetitionStandingPlacement } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03heg00daknm1lrv35qjg';
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://en.wikipedia.org/wiki/Ciriaco_Sforza';
const seeds: Array<[string, string, string, CompetitionStandingPlacement, string]> = [
  ['草蜢', 'SWISS_CUP', '1987-88', 'CHAMPION', '人物荣誉及生涯正文确认。'],
  ['草蜢', 'SWISS_SUPER_LEAGUE', '1990-91', 'CHAMPION', '联赛28场1球。'],
  ['凯泽斯劳滕', 'GERMANY_BUNDESLIGA', '1997-98', 'CHAMPION', '夺冠队长，联赛32场3球。'],
  ['拜仁慕尼黑', 'UEFA_EUROPA_LEAGUE', '1995-96', 'CHAMPION', '两回合决赛均首发打满。'],
  ['拜仁慕尼黑', 'GERMAN_LEAGUE_CUP', '2000', 'CHAMPION', '当届2场。'],
  ['拜仁慕尼黑', 'GERMANY_BUNDESLIGA', '2000-01', 'CHAMPION', '联赛20场。'],
  [
    '拜仁慕尼黑',
    'UEFA_CHAMPIONS_LEAGUE',
    '2000-01',
    'CHAMPION',
    '当届9场，决赛未出场，按整届参与。'
  ],
  ['拜仁慕尼黑', 'EUROPEAN_SOUTH_AMERICAN_CUP', '2001', 'CHAMPION', '决赛76分钟替补。'],
  ['国际米兰', 'UEFA_EUROPA_LEAGUE', '1996-97', 'RUNNER_UP', '当届11场3球。'],
  ['草蜢', 'SWISS_SUPER_LEAGUE', '1986-87', 'RUNNER_UP', '当季联赛21场。'],
  ['草蜢', 'SWISS_SUPER_LEAGUE', '1991-92', 'THIRD_PLACE', '联赛出场及最终排名已核。'],
  ['草蜢', 'SWISS_CUP', '1992-93', 'RUNNER_UP', '当届杯赛3场。'],
  ['草蜢', 'SWISS_SUPER_CUP', '1990', 'RUNNER_UP', '1990-07-21回归首场正式比赛，归第二段。'],
  ['凯泽斯劳滕', 'GERMANY_BUNDESLIGA', '1993-94', 'RUNNER_UP', '联赛29场8球。'],
  ['凯泽斯劳滕', 'DFB_POKAL', '2002-03', 'RUNNER_UP', '当届4场，决赛伤缺，按整届参与。'],
  ['拜仁慕尼黑', 'GERMANY_BUNDESLIGA', '1995-96', 'RUNNER_UP', '联赛30场2球。'],
  ['拜仁慕尼黑', 'GERMANY_BUNDESLIGA', '2001-02', 'THIRD_PLACE', '联赛16场1球。'],
  ['拜仁慕尼黑', 'UEFA_SUPER_CUP', '2001', 'RUNNER_UP', '当场出场记录已核。'],
  ['国际米兰', 'ITALY_SERIE_A', '1996-97', 'THIRD_PLACE', '联赛26场1球。']
];
const include = {
  careers: { orderBy: { sortOrder: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: true,
  honors: true,
  paEvaluation: true
};

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.englishName, 'Ciriaco Sforza');
      const country = await tx.country.findFirstOrThrow({ where: { uid: '798', name: '瑞士' } });
      const careers = before.careers;
      const ids: string[] = [];
      for (const [team, code, period, placement, evidence] of seeds) {
        const national = team === '瑞士';
        const year = Number(period.slice(0, 4));
        const standings = await tx.competitionStanding.findMany({
          where: {
            placement,
            ...(national ? { countryId: country.id } : { club: { name: team } }),
            edition: {
              competition: { code },
              ...(period.includes('-')
                ? { season: { in: [period, year + '-' + (year + 1)] } }
                : { year })
            }
          },
          include: { edition: { include: { competition: true } } }
        });
        assert.equal(standings.length, 1, team + '/' + code + '/' + period);
        const standing = standings[0];
        const matches = careers.filter((c) =>
          national
            ? c.countryId === country.id &&
              c.nationalTeamLevel === (code === 'OLYMPIC_MENS_FOOTBALL' ? 'OLYMPIC' : 'SENIOR')
            : c.clubId === standing.clubId &&
              (period.includes('-')
                ? year >= Number(c.startSeason?.slice(0, 4)) &&
                  year <= Number(c.endSeason?.slice(0, 4))
                : year >= c.startYear! && year <= c.endYear!)
        );
        assert.equal(matches.length, 1);
        const data = {
          playerId,
          standingId: standing.id,
          careerId: matches[0].id,
          sourceType: 'IMPORT' as const,
          status: 'CONFIRMED' as const,
          isScoring: placement !== 'FOURTH_PLACE',
          remark:
            '用户确认19项（8冠8亚3季）；1988瑞士超级杯、1988-89瑞士杯归属及1998德国联赛杯候选暂不录；不录欧战四强。' +
            evidence +
            source
        };
        const existing = before.teamHonors.find((r) => r.standingId === standing.id);
        if (existing) {
          for (const [key, value] of Object.entries(data))
            assert.deepEqual(existing[key as keyof typeof existing], value);
        } else {
          assert.ok(!verifyOnly);
          await tx.playerTeamHonor.create({ data });
        }
        ids.push(standing.id);
      }
      assert.equal(ids.length, 19);
      assert.ok(before.teamHonors.every((r) => ids.includes(r.standingId)));
      const summary = (
        await new PlayersService(tx as unknown as PrismaService).findHonorSummary({
          keyword: '7929'
        })
      ).items.find((p) => p.id === playerId);
      assert.ok(summary);
      assert.equal(summary.teamHonorCount, 19);
      if (!verifyOnly)
        await tx.player.update({
          where: { id: playerId },
          data: { honorScore: summary.totalScore }
        });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.teamHonors.length, 19);
      assert.equal(after.honorScore, summary.totalScore);
      assert.deepEqual(
        {
          ...after,
          careers: before.careers,
          teamHonors: before.teamHonors,
          updatedAt: before.updatedAt
        },
        { ...before, honorScore: summary.totalScore }
      );
      console.log(
        JSON.stringify(
          {
            mode: verifyOnly ? '回读' : '录入',
            honors: after.teamHonors.length,
            scoringHonors: summary.teamHonorCount,
            teamScore: summary.teamHonorScore,
            pa: after.pa,
            placements: { champion: 8, runnerUp: 8, third: 3 }
          },
          null,
          2
        )
      );
    },
    { timeout: 30000 }
  );
}
void runSeed(prisma, main);
