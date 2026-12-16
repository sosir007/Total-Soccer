import assert from 'node:assert/strict';
import {
  CompetitionStandingPlacement as Placement,
  PlayerTeamHonorSourceType,
  PlayerTeamHonorStatus
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://en.wikipedia.org/wiki/Careca#Career_statistics';
const official = 'https://www.saopaulofc.net/careca-completa-50-anos-e-recebe-homenagem/';
type Seed = {
  code: string;
  period: string;
  placement: Placement;
  clubUid?: string;
  team: string;
  evidence: string;
};
const guarani = { clubUid: '325', team: '瓜拉尼' };
const saoPaulo = { clubUid: '337', team: '圣保罗' };
const napoli = { clubUid: '1150', team: '那不勒斯' };
const seeds: Seed[] = [
  {
    ...guarani,
    code: 'BRAZIL_SERIE_A',
    period: '1978',
    placement: Placement.CHAMPION,
    evidence: `官方个人履历确认冠军，本届联赛28场13球。${official}；${wiki}`
  },
  {
    ...guarani,
    code: 'BRAZIL_SERIE_B',
    period: '1981',
    placement: Placement.CHAMPION,
    evidence: `官方明确列出1981巴乙冠军，不能按人物统计表误标的Série A归类。${official}`
  },
  {
    ...guarani,
    code: 'BRAZIL_SERIE_A',
    period: '1982',
    placement: Placement.THIRD_PLACE,
    evidence: `最终排名第三，本届17场18球；非季军赛奖牌。${wiki}；https://en.wikipedia.org/wiki/1982_Campeonato_Brasileiro_S%C3%A9rie_A`
  },
  {
    ...saoPaulo,
    code: 'BRAZIL_SERIE_A',
    period: '1986',
    placement: Placement.CHAMPION,
    evidence: `官方个人履历确认冠军，决赛加时扳平；决赛在1987举行仍归1986届，不给本人同期瓜拉尼亚军。${official}`
  },
  ...['1985', '1987'].map((period) => ({
    ...saoPaulo,
    code: 'CAMPEONATO_PAULISTA',
    period,
    placement: Placement.CHAMPION,
    evidence: `官方将${period}州联赛冠军列入本人履历，沿用已有州赛计分映射，不误作全国巴乙。${official}`
  })),
  {
    ...saoPaulo,
    code: 'CAMPEONATO_PAULISTA',
    period: '1983',
    placement: Placement.RUNNER_UP,
    evidence: `本人当届州联赛33场15球，球队决赛总比分1-2负科林蒂安。${wiki}；https://en.wikipedia.org/wiki/1983_Campeonato_Paulista`
  },
  {
    ...napoli,
    code: 'ITALY_SERIE_A',
    period: '1989-90',
    placement: Placement.CHAMPION,
    evidence: `官方个人履历确认冠军，当季联赛22场10球。${official}；${wiki}`
  },
  ...['1987-88', '1988-89'].map((period) => ({
    ...napoli,
    code: 'ITALY_SERIE_A',
    period,
    placement: Placement.RUNNER_UP,
    evidence: `本人两季分别联赛26场13球、30场19球，各季最终第二。${wiki}；https://en.wikipedia.org/wiki/${period.replace('-', '%E2%80%93')}_SSC_Napoli_season`
  })),
  {
    ...napoli,
    code: 'ITALY_COPPA_ITALIA',
    period: '1988-89',
    placement: Placement.RUNNER_UP,
    evidence: `本人当届杯赛10场2球，球队决赛总比分1-4负桑普多利亚。${wiki}；https://en.wikipedia.org/wiki/1988%E2%80%9389_SSC_Napoli_season`
  },
  {
    ...napoli,
    code: 'ITALY_SUPER_CUP',
    period: '1990',
    placement: Placement.CHAMPION,
    evidence: `官方个人履历确认，本人实际出场并进2球，球队5-1尤文图斯。${official}；${wiki}`
  },
  {
    ...napoli,
    code: 'UEFA_EUROPA_LEAGUE',
    period: '1988-89',
    placement: Placement.CHAMPION,
    evidence: `欧洲联盟杯历史届次复用现有欧联赛事；官方确认冠军，本届12场6球。${official}；${wiki}`
  },
  {
    clubUid: '1190',
    team: '柏太阳神',
    code: 'JAPAN_OLD_JFL',
    period: '1994',
    placement: Placement.RUNNER_UP,
    evidence: `本人旧JFL25场19球，球队最终第二；旧JFL当年是全国第二级，独立于现代J2及1999起的新JFL。${wiki}；https://www.rsssf.org/tablesj/jap94.html`
  },
  {
    team: '巴西',
    code: 'COPA_AMERICA',
    period: '1983',
    placement: Placement.RUNNER_UP,
    evidence:
      '本人本届5场，含决赛次回合；1989未入选且无出场，不录1989冠军。https://www.rsssf.org/miscellaneous/careca-intlg.html；https://en.wikipedia.org/wiki/1989_Copa_Am%C3%A9rica_squads'
  }
];
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  assert.equal(seeds.length, 15);
  for (const [placement, count] of Object.entries({ CHAMPION: 8, RUNNER_UP: 6, THIRD_PLACE: 1 }))
    assert.equal(seeds.filter((seed) => seed.placement === placement).length, count);
  const playerId = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({
        where: { chineseName: '卡雷卡（Careca）', englishName: 'Antônio de Oliveira Filho' },
        include: snapshotInclude
      });
      assert.equal(players.length, 1, '卡雷卡须唯一匹配，不使用占位UID识别');
      const before = players[0];
      const existing = await tx.playerTeamHonor.findMany({ where: { playerId: before.id } });
      const prepared = [];
      for (const seed of seeds) {
        const label = `${seed.team}/${seed.code}/${seed.period}/${seed.placement}`;
        const matches = await tx.competitionStanding.findMany({
          where: {
            placement: seed.placement,
            edition: {
              competition: { code: seed.code },
              ...(seed.period.includes('-')
                ? { season: seed.period }
                : { year: Number(seed.period) })
            },
            ...(seed.clubUid
              ? { club: { uid: seed.clubUid, name: seed.team } }
              : { country: { uid: '1651', name: seed.team } })
          },
          include: { club: true, country: true, edition: { include: { competition: true } } }
        });
        assert.equal(matches.length, 1, `${label}须唯一匹配已有球队名次`);
        const standing = matches[0];
        assert.equal(standing.edition.competition.includeInStats, true);
        const careers = before.careers.filter((row) =>
          seed.clubUid
            ? row.careerType === 'CLUB' && row.clubId === standing.clubId
            : row.careerType === 'COUNTRY' &&
              row.countryId === standing.countryId &&
              row.nationalTeamLevel === 'SENIOR'
        );
        assert.equal(careers.length, 1, `${label}须唯一匹配经历`);
        const career = careers[0];
        assert.ok(career.startSeason && career.endSeason);
        if (seed.period.includes('-')) {
          assert.ok(
            seed.period >= career.startSeason && seed.period <= career.endSeason,
            `${label}超出核实赛季`
          );
        } else {
          const year = Number(seed.period);
          const start = Number(career.startSeason.slice(0, 4));
          const end =
            Number(career.endSeason.slice(0, 4)) + (career.endSeason.includes('-') ? 1 : 0);
          assert.ok(year >= start && year <= end, `${label}超出核实赛季`);
        }
        const data = {
          playerId: before.id,
          standingId: standing.id,
          careerId: career.id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `2026-12-16用户确认15条奖杯（8冠6亚1季），复用既有赛事和计分规则；未核实州际杯及桑托斯杯赛不录。${seed.evidence}`
        };
        const saved = existing.find((row) => row.standingId === standing.id);
        if (saved)
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(saved[key], data[key], `${label}不覆盖已有不同记录`);
        if (verifyOnly) assert.ok(saved, `${label}尚未录入`);
        prepared.push({ data, standing, saved });
      }
      const ids = prepared.map((row) => row.standing.id);
      assert.equal(new Set(ids).size, 15);
      assert.ok(
        existing.every((row) => ids.includes(row.standingId)),
        '存在清单外个人团队荣誉，停止'
      );
      let created = 0;
      if (!validateOnly && !verifyOnly)
        for (const row of prepared)
          if (!row.saved) {
            await tx.playerTeamHonor.create({ data: row.data });
            created += 1;
          }
      const after = await tx.playerTeamHonor.findMany({ where: { playerId: before.id } });
      assert.equal(after.length, existing.length + created);
      if (!validateOnly) assert.equal(after.length, 15);
      for (const row of existing)
        assert.deepEqual(
          after.find((item) => item.id === row.id),
          row
        );
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: before.id }, include: snapshotInclude }),
        before,
        '不得修改基础资料、经历、个人奖项、成就和PA'
      );
      const standings = await tx.competitionStanding.findMany({
        where: { id: { in: ids } },
        include: { club: true, country: true, edition: { include: { competition: true } } }
      });
      for (const row of prepared)
        assert.deepEqual(
          standings.find((item) => item.id === row.standing.id),
          row.standing,
          '不得修改已有球队名次或赛事'
        );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：15条奖杯，新增${created}条。`
      );
      return before.id;
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const service = new PlayersService(prisma);
  const summary = (await service.findHonorSummary({ keyword: '卡雷卡' })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: '卡雷卡' })).items.find(
    (row) => row.id === playerId
  );
  const detail = await service.findOne(playerId);
  assert.ok(summary && list);
  assert.equal(detail.teamHonors.length, 15);
  assert.equal(summary.teamHonorCount, 15);
  assert.equal(list.teamHonorCount, 15);
  assert.equal(summary.teamHonorScore, list.teamHonorScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.careers.length, 6);
  const jfl = detail.teamHonors.filter(
    (row) => row.standing.edition.competition.code === 'JAPAN_OLD_JFL'
  );
  assert.equal(jfl.length, 1);
  assert.ok(jfl[0].careerId);
  assert.equal(jfl[0].standing.placement, Placement.RUNNER_UP);
  assert.ok(
    !detail.teamHonors.some(
      (row) =>
        row.standing.edition.competition.code === 'COPA_AMERICA' &&
        row.standing.edition.year === 1989
    )
  );
  console.log(
    JSON.stringify({
      teamHonorCount: summary.teamHonorCount,
      teamHonorScore: summary.teamHonorScore,
      totalScore: summary.totalScore,
      personalAwardScore: summary.personalAwardScore,
      achievementScore: summary.achievementScore,
      pa: detail.pa,
      breakdown: Object.values(summary.scoreDetails)
        .flat()
        .map((row) => ({
          competition: row.competitionName,
          period: row.label,
          placement: row.placementLabel,
          score: row.score
        }))
    })
  );
}

void runSeed(prisma, main);
