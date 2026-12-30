import assert from 'node:assert/strict';
import type { CompetitionStandingPlacement } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjsj00j5knqc8yzpbsv4';
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://it.wikipedia.org/wiki/Aldo_Serena';
const seeds: Array<[string, string, string, CompetitionStandingPlacement, string]> = [
  ['科莫', 'ITALY_SERIE_B', '1979-80', 'CHAMPION', '联赛18场2球。'],
  ['国际米兰', 'ITALY_COPPA_ITALIA', '1981-82', 'CHAMPION', '当届5场1球，决赛首回合制胜球。'],
  ['AC米兰', 'ITALY_SERIE_B', '1982-83', 'CHAMPION', '联赛20场8球。'],
  ['都灵', 'ITALY_SERIE_A', '1984-85', 'RUNNER_UP', '联赛29场9球。'],
  ['尤文图斯', 'EUROPEAN_SOUTH_AMERICAN_CUP', '1985', 'CHAMPION', '决赛出场并罚进点球大战罚球。'],
  ['尤文图斯', 'ITALY_SERIE_A', '1985-86', 'CHAMPION', '联赛25场11球。'],
  ['尤文图斯', 'ITALY_SERIE_A', '1986-87', 'RUNNER_UP', '联赛26场10球。'],
  ['国际米兰', 'ITALY_SERIE_A', '1988-89', 'CHAMPION', '联赛32场22球。'],
  ['国际米兰', 'ITALY_SUPER_CUP', '1989', 'CHAMPION', '出场并打入1球。'],
  ['国际米兰', 'ITALY_SERIE_A', '1989-90', 'THIRD_PLACE', '联赛30场9球。'],
  ['国际米兰', 'UEFA_EUROPA_LEAGUE', '1990-91', 'CHAMPION', '当届欧洲联盟杯10场1球。'],
  ['国际米兰', 'ITALY_SERIE_A', '1990-91', 'THIRD_PLACE', '联赛30场8球。'],
  ['意大利', 'FIFA_WORLD_CUP', '1990', 'THIRD_PLACE', '决赛阶段3场1球。'],
  ['AC米兰', 'ITALY_SERIE_A', '1991-92', 'CHAMPION', '联赛9场。'],
  ['AC米兰', 'ITALY_SERIE_A', '1992-93', 'CHAMPION', '联赛1场。'],
  ['意大利', 'OLYMPIC_MENS_FOOTBALL', '1984', 'FOURTH_PLACE', '奥运代表队第四名，仅展示不计分。']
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
      assert.equal(before.englishName, 'Aldo Serena');
      const country = await tx.country.findFirstOrThrow({ where: { uid: '776', name: '意大利' } });
      let olympic = before.careers.find((c) => c.nationalTeamLevel === 'OLYMPIC');
      const olympicData = {
        playerId,
        careerType: 'COUNTRY' as const,
        nationalTeamLevel: 'OLYMPIC' as const,
        countryId: country.id,
        startYear: 1984,
        endYear: 1984,
        startSeason: '1984',
        endSeason: '1984',
        appearances: 6,
        goals: 1,
        position: 'ST',
        sortOrder: 13,
        showInProfile: true,
        showInClubProfile: true,
        isLegend: false,
        isRepresentative: false,
        isLoan: false,
        remark: '1984意大利奥运代表队6场1球，第四名；与成年队24场5球分开。' + source
      };
      if (!olympic) {
        assert.ok(!verifyOnly);
        olympic = await tx.playerCareer.create({ data: olympicData });
      } else {
        for (const [key, value] of Object.entries(olympicData))
          assert.deepEqual(olympic[key as keyof typeof olympic], value);
      }
      const careers = [...before.careers.filter((c) => c.id !== olympic.id), olympic];
      const ids: string[] = [];
      for (const [team, code, period, placement, evidence] of seeds) {
        const national = team === '意大利';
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
            '用户确认录入，排除AC米兰1992超级杯及未参赛的1992-93欧冠亚军。' + evidence + source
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
      assert.equal(ids.length, 16);
      assert.ok(before.teamHonors.every((r) => ids.includes(r.standingId)));
      const summary = (
        await new PlayersService(tx as unknown as PrismaService).findHonorSummary({
          keyword: '9000000009'
        })
      ).items.find((p) => p.id === playerId);
      assert.ok(summary);
      assert.equal(summary.teamHonorCount, 15);
      if (!verifyOnly)
        await tx.player.update({
          where: { id: playerId },
          data: { honorScore: summary.totalScore }
        });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.teamHonors.length, 16);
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
            olympicCareer: { appearances: olympic.appearances, goals: olympic.goals }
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
