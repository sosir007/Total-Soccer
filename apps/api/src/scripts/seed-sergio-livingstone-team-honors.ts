import assert from 'node:assert/strict';
import type { CompetitionStandingPlacement } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc000ayknm12mm49rk7';
const verifyOnly = process.argv.includes('--verify-only');
const validateOnly = process.argv.includes('--validate-only');
assert.ok(!(verifyOnly && validateOnly));
const official =
  'https://cruzados.cl/news/detail/hoy-se-cumplen-100-aos-del-natalicio-de-sergio-livingstone/';
const seeds: Array<[string, string, string, CompetitionStandingPlacement, string]> = [
  ['天主教大学', 'CHILE_PRIMERA_DIVISION', '1949', 'CHAMPION', official],
  ['天主教大学', 'CHILE_PRIMERA_DIVISION', '1954', 'CHAMPION', official],
  [
    '天主教大学',
    'CHILE_SECOND_DIVISION',
    '1956',
    'CHAMPION',
    official + ' 官方明确本人参与1956升级，RSSSF当季附加赛3–2夺冠。'
  ],
  [
    '天主教大学',
    'CHILE_CUP',
    '1958',
    'RUNNER_UP',
    'https://es.wikipedia.org/wiki/Copa_Chile_1958#Final 决赛详情明确列Sergio Livingstone为天主教大学首发门将；转引Estadio第813期（1958-12-24）Glosas de la copa，原报扫描件未直接核验。1958-12-20决赛2–2，科洛科洛按全赛事进球率获冠，非点球决胜。'
  ],
  [
    '智利',
    'COPA_AMERICA',
    '1941',
    'THIRD_PLACE',
    'https://www.rsssf.org/tables/41safull.html 本人首发名单。'
  ],
  [
    '智利',
    'COPA_AMERICA',
    '1945',
    'THIRD_PLACE',
    'https://www.rsssf.org/tables/45safull.html 本人首发名单。'
  ],
  [
    '智利',
    'COPA_AMERICA',
    '1947',
    'FOURTH_PLACE',
    'https://www.rsssf.org/tables/47safull.html 本人首发名单。'
  ],
  [
    '智利',
    'COPA_AMERICA',
    '1953',
    'FOURTH_PLACE',
    'https://www.rsssf.org/tables/53safull.html 本人首发名单。'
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
      assert.equal(before.uid, '41006304');
      assert.equal(before.englishName, 'Sergio Livingstone');
      assert.equal(before.pa, 165);
      assert.equal(before.careers.length, 6);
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
          remark: `用户确认8项团队荣誉（3冠1亚2季2殿）。${evidence} 1958智利杯已补明确个人参赛名单来源；历史Serie B依用户约定整项排除。`
        };
        const existing = before.teamHonors.find((h) => h.standingId === standing.id);
        if (existing) {
          const legacyRemark = `用户确认本轮7项（3冠2季2殿）。${evidence} 1958智利杯缺本人参与证据暂不录；历史Serie B依用户约定整项排除，其他奖项及成就另行确认。`;
          for (const [key, value] of Object.entries(data)) {
            if (key === 'remark') {
              assert.ok(
                existing.remark === value || (!verifyOnly && existing.remark === legacyRemark)
              );
            } else
              assert.deepEqual(
                existing[key as keyof typeof existing],
                value,
                `不覆盖人工修改：${key}`
              );
          }
          if (!verifyOnly && !validateOnly && existing.remark !== data.remark)
            await tx.playerTeamHonor.update({
              where: { id: existing.id },
              data: { remark: data.remark }
            });
        } else {
          assert.ok(!verifyOnly, `${code}/${period}尚未录入`);
          if (!validateOnly) await tx.playerTeamHonor.create({ data });
        }
        savedIds.push(standing.id);
      }
      assert.equal(new Set(savedIds).size, 8);
      assert.ok(
        before.teamHonors.every((h) => savedIds.includes(h.standingId)),
        '不覆盖清单外荣誉'
      );
      if (validateOnly) {
        assert.deepEqual(
          await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
          before
        );
        console.log('预检通过：8项团队荣誉；PA165不变。');
        return;
      }
      const service = new PlayersService(tx as unknown as PrismaService);
      const summary = (await service.findHonorSummary({ keyword: '41006304' })).items.find(
        (p) => p.id === playerId
      );
      assert.ok(summary);
      if (!validateOnly) {
        assert.equal(summary.teamHonorCount, 8);
        if (!verifyOnly)
          await tx.player.update({
            where: { id: playerId },
            data: { honorScore: summary.totalScore }
          });
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      if (!validateOnly) {
        assert.equal(after.teamHonors.length, 8);
        assert.equal(after.honorScore, summary.totalScore);
        for (const [placement, count] of [
          ['CHAMPION', 3],
          ['RUNNER_UP', 1],
          ['THIRD_PLACE', 2],
          ['FOURTH_PLACE', 2]
        ] as const) {
          const rows = await tx.playerTeamHonor.count({
            where: { playerId, standing: { placement } }
          });
          assert.equal(rows, count);
        }
      }
      assert.equal(summary.teamHonorScore, 13.65);
      assert.equal(summary.personalAwardScore, 1.15);
      assert.equal(summary.totalScore, 14.8);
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
