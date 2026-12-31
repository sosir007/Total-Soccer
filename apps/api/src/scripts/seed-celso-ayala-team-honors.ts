import assert from 'node:assert/strict';
import type { CompetitionStandingPlacement } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hcd00bcknm1nxf12w36';
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://en.wikipedia.org/wiki/Celso_Ayala';
const seeds: Array<[string, string, string, CompetitionStandingPlacement, string]> = [
  [
    '亚松森奥林匹亚',
    'PARAGUAY_REPUBLIC_CUP',
    '1992',
    'CHAMPION',
    '用户确认的保守名单；证据见临时荣誉核对文件。'
  ],
  [
    '亚松森奥林匹亚',
    'PARAGUAY_PRIMERA_DIVISION',
    '1993',
    'CHAMPION',
    '用户确认的保守名单；证据见临时荣誉核对文件。'
  ],
  [
    '河床竞技',
    'CONMEBOL_LIBERTADORES',
    '1996',
    'CHAMPION',
    '用户确认的保守名单；证据见临时荣誉核对文件。'
  ],
  [
    '河床竞技',
    'SUPERCOPA_LIBERTADORES',
    '1997',
    'CHAMPION',
    '用户确认的保守名单；证据见临时荣誉核对文件。'
  ],
  [
    '河床竞技',
    'ARGENTINE_PRIMERA_DIVISION',
    '1996 Apertura',
    'CHAMPION',
    '用户确认的保守名单；证据见临时荣誉核对文件。'
  ],
  [
    '河床竞技',
    'ARGENTINE_PRIMERA_DIVISION',
    '1997 Clausura',
    'CHAMPION',
    '用户确认的保守名单；证据见临时荣誉核对文件。'
  ],
  [
    '河床竞技',
    'ARGENTINE_PRIMERA_DIVISION',
    '1997 Apertura',
    'CHAMPION',
    '用户确认的保守名单；证据见临时荣誉核对文件。'
  ],
  [
    '河床竞技',
    'ARGENTINE_PRIMERA_DIVISION',
    '2002 Clausura',
    'CHAMPION',
    '用户确认的保守名单；证据见临时荣誉核对文件。'
  ],
  [
    '河床竞技',
    'ARGENTINE_PRIMERA_DIVISION',
    '2003 Clausura',
    'CHAMPION',
    '用户确认的保守名单；证据见临时荣誉核对文件。'
  ],
  [
    '河床竞技',
    'EUROPEAN_SOUTH_AMERICAN_CUP',
    '1996',
    'RUNNER_UP',
    '用户确认的保守名单；证据见临时荣誉核对文件。'
  ],
  [
    '河床竞技',
    'RECOPA_SUDAMERICANA',
    '1997',
    'RUNNER_UP',
    '用户确认的保守名单；证据见临时荣誉核对文件。'
  ],
  [
    '河床竞技',
    'ARGENTINE_PRIMERA_DIVISION',
    '2001 Clausura',
    'RUNNER_UP',
    '用户确认的保守名单；证据见临时荣誉核对文件。'
  ],
  [
    '河床竞技',
    'ARGENTINE_PRIMERA_DIVISION',
    '2001 Apertura',
    'RUNNER_UP',
    '用户确认的保守名单；证据见临时荣誉核对文件。'
  ],
  [
    '河床竞技',
    'ARGENTINE_PRIMERA_DIVISION',
    '2002 Apertura',
    'THIRD_PLACE',
    '用户确认的保守名单；证据见临时荣誉核对文件。'
  ],
  [
    '马德里竞技',
    'SPAIN_COPA_DEL_REY',
    '1999-2000',
    'RUNNER_UP',
    '用户确认的保守名单；证据见临时荣誉核对文件。'
  ],
  [
    '科洛科洛',
    'CHILE_PRIMERA_DIVISION',
    '2006 Apertura',
    'CHAMPION',
    '用户确认的保守名单；证据见临时荣誉核对文件。'
  ]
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
      assert.equal(before.englishName, 'Celso Ayala');
      const country = await tx.country.findFirstOrThrow({ where: { uid: '1655', name: '巴拉圭' } });
      const careers = before.careers;
      const ids: string[] = [];
      for (const [team, code, period, placement, evidence] of seeds) {
        const national = team === '巴拉圭';
        const year = Number(period.slice(0, 4));
        const standings = await tx.competitionStanding.findMany({
          where: {
            placement,
            ...(national ? { countryId: country.id } : { club: { name: team } }),
            edition: {
              competition: { code },
              ...(period.includes('-') || period.includes(' ')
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
              (period.includes('-') || period.includes(' ')
                ? year >= c.startYear! && year <= c.endYear!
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
          remark: '用户确认16项（10冠5亚1季）；邀请赛及证据不足项目不录。' + evidence + source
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
          keyword: '4200612'
        })
      ).items.find((p) => p.id === playerId);
      assert.ok(summary);
      assert.equal(summary.teamHonorCount, 16);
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
            placements: { champion: 10, runnerUp: 5, third: 1 }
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
