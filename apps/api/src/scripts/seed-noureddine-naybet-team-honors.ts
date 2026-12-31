import assert from 'node:assert/strict';
import type { CompetitionStandingPlacement } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc200b0knm1hvgkyulv';
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://en.wikipedia.org/wiki/Noureddine_Naybet';
const seeds: Array<[string, string, string, CompetitionStandingPlacement, string]> = [
  ['卡萨布兰卡维达德', 'MOROCCO_BOTOLA_PRO', '1989-90', 'CHAMPION', '效力期联赛冠军。'],
  ['卡萨布兰卡维达德', 'MOROCCO_BOTOLA_PRO', '1990-91', 'CHAMPION', '效力期联赛冠军。'],
  ['卡萨布兰卡维达德', 'MOROCCO_BOTOLA_PRO', '1992-93', 'CHAMPION', '效力期联赛冠军。'],
  [
    '卡萨布兰卡维达德',
    'MOROCCO_BOTOLA_PRO',
    '1991-92',
    'THIRD_PLACE',
    'RSSSF积分榜第三。https://www.rsssf.org/tablesm/maro92.html '
  ],
  [
    '卡萨布兰卡维达德',
    'MOROCCO_THRONE_CUP',
    '1988-89',
    'CHAMPION',
    '个人荣誉清单归属，未取得独立决赛名单。'
  ],
  ['卡萨布兰卡维达德', 'CAF_CHAMPIONS_LEAGUE', '1992', 'CHAMPION', 'FIFA本人采访确认。'],
  [
    '卡萨布兰卡维达德',
    'ARAB_CLUB_CHAMPIONS_CUP',
    '1989',
    'CHAMPION',
    '个人荣誉清单归属，未取得独立决赛名单。'
  ],
  [
    '卡萨布兰卡维达德',
    'CAF_SUPER_CUP',
    '1993',
    'RUNNER_UP',
    '1993-01-10决赛首发。https://www.rsssf.org/tablesa/afcup92.html#sc '
  ],
  ['葡萄牙体育', 'PORTUGAL_CUP', '1994-95', 'CHAMPION', 'Wiki Sporting赛季统计支持。'],
  ['葡萄牙体育', 'PORTUGAL_SUPER_CUP', '1995', 'CHAMPION', '含1996年重赛，仅记1995一届。'],
  ['葡萄牙体育', 'PORTUGAL_PRIMEIRA_LIGA', '1994-95', 'RUNNER_UP', '赛季积分榜确认。'],
  ['葡萄牙体育', 'PORTUGAL_PRIMEIRA_LIGA', '1995-96', 'THIRD_PLACE', '赛季积分榜确认。'],
  [
    '葡萄牙体育',
    'PORTUGAL_CUP',
    '1995-96',
    'RUNNER_UP',
    '1996-05-18决赛首发。https://www.wikisporting.com/index.php?title=1995/96 '
  ],
  ['拉科鲁尼亚', 'SPAIN_LA_LIGA', '1999-2000', 'CHAMPION', '西甲冠军主力。'],
  ['拉科鲁尼亚', 'SPAIN_LA_LIGA', '2000-01', 'RUNNER_UP', '效力期联赛亚军。'],
  ['拉科鲁尼亚', 'SPAIN_LA_LIGA', '2001-02', 'RUNNER_UP', '效力期联赛亚军。'],
  ['拉科鲁尼亚', 'SPAIN_LA_LIGA', '1996-97', 'THIRD_PLACE', 'RSSSF逐季积分榜确认。'],
  ['拉科鲁尼亚', 'SPAIN_LA_LIGA', '2002-03', 'THIRD_PLACE', 'RSSSF逐季积分榜确认。'],
  ['拉科鲁尼亚', 'SPAIN_LA_LIGA', '2003-04', 'THIRD_PLACE', 'RSSSF逐季积分榜确认。'],
  ['拉科鲁尼亚', 'SPAIN_COPA_DEL_REY', '2001-02', 'CHAMPION', '国王杯冠军。'],
  ['拉科鲁尼亚', 'SPAIN_SUPER_CUP', '2000', 'CHAMPION', '西班牙超级杯冠军。'],
  ['拉科鲁尼亚', 'SPAIN_SUPER_CUP', '2002', 'CHAMPION', '西班牙超级杯冠军。'],
  [
    '拉科鲁尼亚',
    'UEFA_CHAMPIONS_LEAGUE',
    '2003-04',
    'THIRD_PLACE',
    '四强，按项目并列季军规则；参加半决赛。'
  ],
  ['摩洛哥', 'AFRICA_CUP', '2004', 'RUNNER_UP', '决赛阶段6场均出场。']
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
      assert.equal(before.englishName, 'Noureddine Naybet');
      const country = await tx.country.findFirstOrThrow({ where: { uid: '34', name: '摩洛哥' } });
      const careers = before.careers;
      const ids: string[] = [];
      for (const [team, code, period, placement, evidence] of seeds) {
        const national = team === '摩洛哥';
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
        if (
          standings.length === 0 &&
          team === '拉科鲁尼亚' &&
          placement === 'THIRD_PLACE' &&
          code === 'UEFA_CHAMPIONS_LEAGUE' &&
          period === '2003-04'
        ) {
          assert.ok(!verifyOnly, '缺少已核实四强名次');
          const club = await tx.club.findFirstOrThrow({ where: { uid: '1705', name: team } });
          const editions = await tx.competitionEdition.findMany({
            where: { competition: { code }, season: period }
          });
          assert.equal(editions.length, 1);
          const standing = await tx.competitionStanding.create({
            data: {
              editionId: editions[0].id,
              clubId: club.id,
              placement,
              standingOrder: 0,
              remark: '四强，按项目口径关联并列季军，不代表赛事官方独占第三名。' + evidence
            },
            include: { edition: { include: { competition: true } } }
          });
          standings.push(standing);
        }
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
        assert.equal(matches.length, 1, team + '/' + code + '/' + period + ' career');
        const data = {
          playerId,
          standingId: standing.id,
          careerId: matches[0].id,
          sourceType: 'IMPORT' as const,
          status: 'CONFIRMED' as const,
          isScoring: placement !== 'FOURTH_PLACE',
          remark:
            '用户确认24项（12冠6亚5联赛季军1次欧冠四强）；排除哈桑二世杯两项、1993亚非杯、国王杯四强及1992非正式阿拉伯精英杯。' +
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
      assert.equal(ids.length, 24);
      assert.ok(before.teamHonors.every((r) => ids.includes(r.standingId)));
      const summary = (
        await new PlayersService(tx as unknown as PrismaService).findHonorSummary({
          keyword: '18057398'
        })
      ).items.find((p) => p.id === playerId);
      assert.ok(summary);
      assert.equal(summary.teamHonorCount, 24);
      if (!verifyOnly)
        await tx.player.update({
          where: { id: playerId },
          data: { honorScore: summary.totalScore }
        });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.teamHonors.length, 24);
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
            excludedHonors: 4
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
