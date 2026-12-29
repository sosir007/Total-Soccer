import assert from 'node:assert/strict';
import type { CompetitionStandingPlacement } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc500b4knm181ap5wye';
const verifyOnly = process.argv.includes('--verify-only');
const validateOnly = process.argv.includes('--validate-only');
assert.ok(!(verifyOnly && validateOnly));
const psg = 'https://histoiredupsg.fr/patrick-mboma/';
const seeds: Array<[string, string, string, CompetitionStandingPlacement, string]> = [
  ['巴黎圣日耳曼', 'FRANCE_CUP', '1994-95', 'CHAMPION', psg],
  ['巴黎圣日耳曼', 'FRANCE_LEAGUE_CUP', '1994-95', 'CHAMPION', psg],
  ['巴黎圣日耳曼', 'FRANCE_LIGUE_1', '1994-95', 'THIRD_PLACE', psg],
  [
    '巴黎圣日耳曼',
    'FRANCE_LIGUE_1',
    '1996-97',
    'RUNNER_UP',
    `${psg} 当季联赛实际出场，中途离队不等同全程主力。`
  ],
  [
    '巴黎圣日耳曼',
    'UEFA_CUP_WINNERS_CUP',
    '1996-97',
    'RUNNER_UP',
    `${psg} 当届对瓦杜兹进球，中途离队。`
  ],
  [
    '梅斯',
    'FRANCE_LEAGUE_CUP',
    '1995-96',
    'CHAMPION',
    'https://www.rsssf.org/tablesf/fran96.html 决赛首发，第35分钟被换下。'
  ],
  [
    '帕尔马',
    'ITALY_COPPA_ITALIA',
    '2000-01',
    'RUNNER_UP',
    'https://www.rsssf.org/tablesi/italcup01.html 两回合决赛第81、85分钟替补出场。'
  ],
  [
    '帕尔马',
    'ITALY_COPPA_ITALIA',
    '2001-02',
    'CHAMPION',
    'https://kids.kiddle.co/Patrick_M%27Boma 二手百科个人荣誉栏明确列出；未取得本人当届出场明细，用户明确接受此来源说明后确认录入，不冒称原始比赛名单已核实。'
  ],
  [
    '的黎波里联合',
    'LIBYA_PREMIER_LEAGUE',
    '2002-03',
    'CHAMPION',
    'https://www.national-football-teams.com/player/1229/Patrick_Mboma.html 当季联赛28场12球；https://www.rsssf.org/tablesl/lib03.html 冠军。'
  ],
  [
    '喀麦隆',
    'AFRICA_CUP',
    '2000',
    'CHAMPION',
    'https://kids.kiddle.co/Patrick_M%27Boma 个人荣誉确认2000、2002非洲杯冠军。'
  ],
  [
    '喀麦隆',
    'AFRICA_CUP',
    '2002',
    'CHAMPION',
    'https://www.rsssf.org/tables/02a.html 本人当届实际出场并进球。'
  ],
  [
    '喀麦隆',
    'OLYMPIC_MENS_FOOTBALL',
    '2000',
    'CHAMPION',
    'https://kids.kiddle.co/Patrick_M%27Boma 2000悉尼奥运金牌，关联独立奥运队经历。'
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
      assert.equal(before.uid, '11103');
      assert.equal(before.englishName, 'Patrick Mboma');
      assert.equal(before.pa, 164);
      assert.equal(before.careers.length, 13);
      const savedIds: string[] = [];
      for (const [name, code, period, placement, evidence] of seeds) {
        const country = name === '喀麦隆';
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
          remark: `用户确认本轮13项（8冠3亚1季1四强）。${evidence} 未确认的超级杯、东京绿茵天皇杯及清单外候选不扩录。`
        };
        const existing = before.teamHonors.find((h) => h.standingId === standing.id);
        if (existing)
          for (const [key, value] of Object.entries(data))
            assert.deepEqual(
              existing[key as keyof typeof existing],
              value,
              `不覆盖人工修改：${key}`
            );
        else {
          assert.ok(!verifyOnly, `${code}/${period}尚未录入`);
          if (!validateOnly) await tx.playerTeamHonor.create({ data });
        }
        savedIds.push(standing.id);
      }
      assert.equal(new Set(savedIds).size, 12);
      assert.ok(
        before.teamHonors.every((h) => savedIds.includes(h.standingId)),
        '不覆盖清单外荣誉'
      );
      const display = {
        name: '巴黎圣日耳曼欧洲冠军联赛四强',
        season: '1994-95',
        score: 0,
        isScoring: false,
        sortOrder: 10,
        externalUrl: psg,
        remark:
          '用户确认本轮13项之一。本人参加当届资格赛；项目欧冠仅收冠亚军，四强按0分展示，不新增赛事名次或更改计分规则。'
      };
      const existingDisplay = before.honors.find(
        (h) => h.name === display.name && h.season === display.season
      );
      if (existingDisplay)
        for (const [key, value] of Object.entries(display))
          assert.deepEqual(existingDisplay[key as keyof typeof existingDisplay], value);
      else {
        assert.ok(!verifyOnly, '四强展示记录缺失');
        if (!validateOnly) await tx.playerHonor.create({ data: { playerId, ...display } });
      }
      if (validateOnly) {
        assert.deepEqual(
          await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
          before
        );
        console.log('预检通过：12项团队荣誉及1项0分欧冠四强展示；PA164不变。');
        return;
      }
      const service = new PlayersService(tx as unknown as PrismaService);
      const summary = (await service.findHonorSummary({ keyword: '11103' })).items.find(
        (p) => p.id === playerId
      );
      assert.ok(summary);
      if (!validateOnly) {
        assert.equal(summary.teamHonorCount, 12);
        if (!verifyOnly)
          await tx.player.update({
            where: { id: playerId },
            data: { honorScore: summary.totalScore }
          });
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      if (!validateOnly) {
        assert.equal(after.teamHonors.length, 12);
        assert.equal(after.honorScore, summary.totalScore);
        for (const [placement, count] of [
          ['CHAMPION', 8],
          ['RUNNER_UP', 3],
          ['THIRD_PLACE', 1]
        ] as const) {
          const rows = await tx.playerTeamHonor.count({
            where: { playerId, standing: { placement } }
          });
          assert.equal(rows, count);
        }
      }
      assert.equal(after.honors.length, 1);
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
