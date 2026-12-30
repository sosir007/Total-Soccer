import assert from 'node:assert/strict';
import type { CompetitionStandingPlacement } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbz00awknm1rutgqo3a';
const verifyOnly = process.argv.includes('--verify-only');
const validateOnly = process.argv.includes('--validate-only');
assert.ok(!(verifyOnly && validateOnly));
const league = 'https://www.national-football-teams.com/player/20006/Ivan_Curkovic.html';
const asse = 'https://www.asse-stats.com/ivan-curkovic';
const seeds: Array<[string, string, string, CompetitionStandingPlacement, string]> = [
  ['贝尔格莱德游击', 'YUGOSLAV_FIRST_LEAGUE', '1964-65', 'CHAMPION', league],
  ['贝尔格莱德游击', 'YUGOSLAV_FIRST_LEAGUE', '1967-68', 'RUNNER_UP', league],
  ['贝尔格莱德游击', 'YUGOSLAV_FIRST_LEAGUE', '1969-70', 'RUNNER_UP', league],
  ['贝尔格莱德游击', 'YUGOSLAV_FIRST_LEAGUE', '1966-67', 'THIRD_PLACE', league],
  ['贝尔格莱德游击', 'YUGOSLAV_FIRST_LEAGUE', '1968-69', 'THIRD_PLACE', league],
  ['圣埃蒂安', 'FRANCE_LIGUE_1', '1973-74', 'CHAMPION', league],
  ['圣埃蒂安', 'FRANCE_LIGUE_1', '1974-75', 'CHAMPION', league],
  ['圣埃蒂安', 'FRANCE_LIGUE_1', '1975-76', 'CHAMPION', league],
  ['圣埃蒂安', 'FRANCE_LIGUE_1', '1980-81', 'CHAMPION', asse + '/1980-1981 当季联赛3场。'],
  ['圣埃蒂安', 'FRANCE_LIGUE_1', '1978-79', 'THIRD_PLACE', league],
  ['圣埃蒂安', 'FRANCE_LIGUE_1', '1979-80', 'THIRD_PLACE', league],
  ['圣埃蒂安', 'FRANCE_CUP', '1973-74', 'CHAMPION', asse + '个人荣誉列1974冠军。'],
  ['圣埃蒂安', 'FRANCE_CUP', '1974-75', 'CHAMPION', asse + '个人荣誉列1975冠军。'],
  ['圣埃蒂安', 'FRANCE_CUP', '1976-77', 'CHAMPION', asse + '个人荣誉列1977冠军。'],
  [
    '圣埃蒂安',
    'UEFA_CHAMPIONS_LEAGUE',
    '1975-76',
    'RUNNER_UP',
    'https://www.reprezentacija.rs/curkovic-ivan/ 本人参加1976决赛。'
  ]
];
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, '41008952');
      assert.equal(before.englishName, 'Ivan Ćurković');
      assert.equal(before.pa, 165);
      assert.equal(before.careers.length, 4);
      const savedIds: string[] = [];
      for (const [name, code, period, placement, evidence] of seeds) {
        const country = name === '智利';
        const start = Number(period.slice(0, 4));
        const expanded = period.includes('-') ? `${start}-${start + 1}` : period;
        const standings = await tx.competitionStanding.findMany({
          where: {
            placement,
            ...(country ? { country: { name } } : { club: { name } }),
            edition: {
              competition: { code },
              ...(period.includes('-') ? { season: { in: [period, expanded] } } : { year: start })
            }
          },
          include: { edition: { include: { competition: true } } }
        });
        assert.equal(standings.length, 1, `${name}/${code}/${period}名次必须唯一`);
        const standing = standings[0];
        assert.ok(
          standing.edition.competition.enabled && standing.edition.competition.includeInStats
        );
        const careers = before.careers.filter((c) =>
          country
            ? c.careerType === 'COUNTRY' &&
              c.countryId === standing.countryId &&
              c.nationalTeamLevel === (code === 'OLYMPIC_MENS_FOOTBALL' ? 'OLYMPIC' : 'SENIOR')
            : c.careerType === 'CLUB' &&
              c.clubId === standing.clubId &&
              start >= Number(c.startSeason?.slice(0, 4)) &&
              start <= Number(c.endSeason?.slice(0, 4))
        );
        assert.equal(careers.length, 1, `${name}/${period}经历必须唯一`);
        const data = {
          playerId,
          standingId: standing.id,
          careerId: careers[0].id,
          sourceType: 'IMPORT' as const,
          status: 'CONFIRMED' as const,
          isScoring: true,
          remark: `用户确认15项团队荣誉（8冠3亚4季）。${evidence} 游击1965–66欧冠亚军及1971地中海运动会缺本人资格证据，不录；1980–81法国杯无出场，不录。`
        };
        const existing = before.teamHonors.find((h) => h.standingId === standing.id);
        if (existing) {
          for (const [key, value] of Object.entries(data))
            assert.deepEqual(existing[key as keyof typeof existing], value);
        } else {
          assert.ok(!verifyOnly);
          if (!validateOnly) await tx.playerTeamHonor.create({ data });
        }
        savedIds.push(standing.id);
      }
      assert.equal(new Set(savedIds).size, 15);
      assert.ok(
        before.teamHonors.every((h) => savedIds.includes(h.standingId)),
        '不覆盖清单外荣誉'
      );
      if (validateOnly) {
        assert.deepEqual(
          await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
          before
        );
        console.log('预检通过：15项团队荣誉；PA165不变。');
        return;
      }
      const service = new PlayersService(tx as unknown as PrismaService);
      const summary = (await service.findHonorSummary({ keyword: '41008952' })).items.find(
        (p) => p.id === playerId
      );
      assert.ok(summary);
      if (!validateOnly) {
        assert.equal(summary.teamHonorCount, 15);
        if (!verifyOnly)
          await tx.player.update({
            where: { id: playerId },
            data: { honorScore: summary.totalScore }
          });
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      if (!validateOnly) {
        assert.equal(after.teamHonors.length, 15);
        assert.equal(after.honorScore, summary.totalScore);
        for (const [placement, count] of [
          ['CHAMPION', 8],
          ['RUNNER_UP', 3],
          ['THIRD_PLACE', 4],
          ['FOURTH_PLACE', 0]
        ] as const) {
          const rows = await tx.playerTeamHonor.count({
            where: { playerId, standing: { placement } }
          });
          assert.equal(rows, count);
        }
      }
      assert.equal(after.honors.length, before.honors.length);
      assert.deepEqual(
        {
          ...after,
          teamHonors: before.teamHonors,
          honors: before.honors,
          updatedAt: before.updatedAt
        },
        { ...before, honorScore: validateOnly ? before.honorScore : summary.totalScore },
        '仅新增确认奖杯及积分缓存'
      );
      console.log(
        JSON.stringify(
          {
            mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
            count: after.teamHonors.length,
            teamScore: summary.teamHonorScore,
            totalScore: after.honorScore,
            pa: after.pa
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
