import assert from 'node:assert/strict';
import type { CompetitionStandingPlacement } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjsp00jbknqc9ys8u6lj';
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://en.wikipedia.org/wiki/Christoph_Metzelder';
const seeds: Array<[string, string, string, CompetitionStandingPlacement, string]> = [
  ['多特蒙德', 'GERMANY_BUNDESLIGA', '2000-01', 'THIRD_PLACE', '联赛19场。'],
  ['多特蒙德', 'GERMANY_BUNDESLIGA', '2001-02', 'CHAMPION', '联赛25场。'],
  ['多特蒙德', 'GERMANY_BUNDESLIGA', '2002-03', 'THIRD_PLACE', '联赛24场。'],
  ['多特蒙德', 'UEFA_EUROPA_LEAGUE', '2001-02', 'RUNNER_UP', '欧洲联盟杯决赛出场。'],
  ['皇家马德里', 'SPAIN_LA_LIGA', '2007-08', 'CHAMPION', '联赛9场。'],
  ['皇家马德里', 'SPAIN_LA_LIGA', '2008-09', 'RUNNER_UP', '联赛12场。'],
  ['皇家马德里', 'SPAIN_LA_LIGA', '2009-10', 'RUNNER_UP', '联赛2场。'],
  [
    '皇家马德里',
    'SPAIN_SUPER_CUP',
    '2008',
    'CHAMPION',
    '首回合入选替补名单，未出场。https://en.wikipedia.org/wiki/2008_Supercopa_de_Espa%C3%B1a'
  ],
  ['沙尔克04', 'DFB_POKAL', '2010-11', 'CHAMPION', '当届5场，决赛出场。'],
  ['沙尔克04', 'GERMAN_SUPER_CUP', '2010', 'RUNNER_UP', '本届出场。'],
  ['沙尔克04', 'GERMANY_BUNDESLIGA', '2011-12', 'THIRD_PLACE', '联赛16场1球。'],
  ['德国', 'FIFA_WORLD_CUP', '2002', 'RUNNER_UP', '主力中卫。'],
  ['德国', 'FIFA_WORLD_CUP', '2006', 'THIRD_PLACE', '主力中卫。'],
  ['德国', 'UEFA_EURO', '2008', 'RUNNER_UP', '决赛阶段6场出场。']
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
      assert.equal(before.englishName, 'Christoph Metzelder');
      const country = await tx.country.findFirstOrThrow({ where: { uid: '771', name: '德国' } });
      const careers = before.careers;
      const ids: string[] = [];
      for (const [team, code, period, placement, evidence] of seeds) {
        const national = team === '德国';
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
              year >= Number(c.startSeason?.slice(0, 4)) &&
              year <= Number(c.endSeason?.slice(0, 4))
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
            '用户确认14项（4冠6亚4季），排除2003德国联赛杯、2011德国超级杯及2007西班牙超级杯。' +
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
      assert.equal(ids.length, 14);
      assert.ok(before.teamHonors.every((r) => ids.includes(r.standingId)));
      const summary = (
        await new PlayersService(tx as unknown as PrismaService).findHonorSummary({
          keyword: '9000000010'
        })
      ).items.find((p) => p.id === playerId);
      assert.ok(summary);
      assert.equal(summary.teamHonorCount, 14);
      if (!verifyOnly)
        await tx.player.update({
          where: { id: playerId },
          data: { honorScore: summary.totalScore }
        });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.teamHonors.length, 14);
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
            excludedHonors: 3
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
