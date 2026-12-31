import assert from 'node:assert/strict';
import type { CompetitionStandingPlacement } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc700b6knm1650jjkpj';
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://en.wikipedia.org/wiki/Dirk_Kuyt';
const seeds: Array<[string, string, string, CompetitionStandingPlacement, string]> = [
  ['乌德勒支', 'NETHERLANDS_KNVB_CUP', '2002-03', 'CHAMPION', '当届4场2球。'],
  [
    '乌德勒支',
    'NETHERLANDS_KNVB_CUP',
    '2001-02',
    'RUNNER_UP',
    '当届3场3球；决赛停赛，按整届参赛。'
  ],
  ['费耶诺德', 'NETHERLANDS_EREDIVISIE', '2003-04', 'THIRD_PLACE', '联赛出场及排名已核。'],
  ['费耶诺德', 'NETHERLANDS_EREDIVISIE', '2015-16', 'THIRD_PLACE', '联赛出场及排名已核。'],
  ['费耶诺德', 'NETHERLANDS_EREDIVISIE', '2016-17', 'CHAMPION', '联赛出场及排名已核。'],
  ['费耶诺德', 'NETHERLANDS_KNVB_CUP', '2015-16', 'CHAMPION', '当届6场4球。'],
  [
    '费耶诺德',
    'NETHERLANDS_SUPER_CUP',
    '2016',
    'RUNNER_UP',
    '队长首发。https://en.wikipedia.org/wiki/2016_Johan_Cruyff_Shield'
  ],
  ['利物浦', 'ENGLAND_PREMIER_LEAGUE', '2006-07', 'THIRD_PLACE', '联赛34场12球。'],
  ['利物浦', 'ENGLAND_PREMIER_LEAGUE', '2008-09', 'RUNNER_UP', '联赛38场12球。'],
  ['利物浦', 'UEFA_CHAMPIONS_LEAGUE', '2006-07', 'RUNNER_UP', '决赛首发进球。'],
  ['利物浦', 'ENGLAND_LEAGUE_CUP', '2011-12', 'CHAMPION', '决赛替补进球。'],
  [
    '利物浦',
    'ENGLAND_FA_CUP',
    '2011-12',
    'RUNNER_UP',
    '决赛76分钟替补。https://en.wikipedia.org/wiki/2012_FA_Cup_final'
  ],
  ['费内巴切', 'TURKEY_SUPER_LIG', '2012-13', 'RUNNER_UP', '联赛出场及排名已核。'],
  ['费内巴切', 'TURKEY_SUPER_LIG', '2013-14', 'CHAMPION', '联赛出场及排名已核。'],
  ['费内巴切', 'TURKEY_SUPER_LIG', '2014-15', 'RUNNER_UP', '联赛出场及排名已核。'],
  ['费内巴切', 'TURKEY_CUP', '2012-13', 'CHAMPION', '当届7场1球。'],
  [
    '费内巴切',
    'TURKEY_SUPER_CUP',
    '2012',
    'RUNNER_UP',
    '首发并在65分钟进球。https://en.wikipedia.org/wiki/2012_Turkish_Super_Cup'
  ],
  [
    '费内巴切',
    'TURKEY_SUPER_CUP',
    '2013',
    'RUNNER_UP',
    '首发。https://en.wikipedia.org/wiki/2013_Turkish_Super_Cup'
  ],
  ['费内巴切', 'TURKEY_SUPER_CUP', '2014', 'CHAMPION', '个人荣誉表与当届出场记录支持。'],
  ['荷兰', 'FIFA_WORLD_CUP', '2010', 'RUNNER_UP', '7场全部首发。'],
  ['荷兰', 'FIFA_WORLD_CUP', '2014', 'THIRD_PLACE', '季军赛首发打满全场。']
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
      assert.equal(before.englishName, 'Dirk Kuyt');
      const country = await tx.country.findFirstOrThrow({ where: { uid: '784', name: '荷兰' } });
      const careers = before.careers;
      const ids: string[] = [];
      for (const [team, code, period, placement, evidence] of seeds) {
        const national = team === '荷兰';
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
            '用户确认21项（7冠10亚4季），不录欧战四强及2005-06荷甲常规赛第三。' + evidence + source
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
      assert.equal(ids.length, 21);
      assert.ok(before.teamHonors.every((r) => ids.includes(r.standingId)));
      const summary = (
        await new PlayersService(tx as unknown as PrismaService).findHonorSummary({
          keyword: '3700138'
        })
      ).items.find((p) => p.id === playerId);
      assert.ok(summary);
      assert.equal(summary.teamHonorCount, 21);
      if (!verifyOnly)
        await tx.player.update({
          where: { id: playerId },
          data: { honorScore: summary.totalScore }
        });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.teamHonors.length, 21);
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
            placements: { champion: 7, runnerUp: 10, third: 4 }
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
