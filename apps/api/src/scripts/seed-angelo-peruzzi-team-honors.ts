import assert from 'node:assert/strict';
import {
  CompetitionStandingPlacement as Placement,
  PlayerTeamHonorSourceType,
  PlayerTeamHonorStatus,
  type PlayerTeamHonor,
  type Prisma
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbd00aaknm1egfx9eik';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const juve = 'https://www.myjuve.it/giocatori-juventus/angelo-peruzzi-stagioni-30-Tot.aspx';
const roma = 'https://www.almanaccogiallorosso.it';
const lazio = 'https://www.laziowiki.org/wiki';
type Seed = {
  uid: string;
  team: string;
  country?: boolean;
  code: string;
  period: string;
  placement: Placement;
  evidence: string;
};
const juventus = { uid: '1139', team: '尤文图斯' };
const seeds: Seed[] = [
  {
    uid: '1100',
    team: '罗马',
    code: 'ITALY_SERIE_A',
    period: '1987-88',
    placement: Placement.THIRD_PLACE,
    evidence: `联赛1次替补出场；对米兰赛后改判不消除本人出场。${roma}/1987-1988/Campionato/11Giornata/Milan-Roma.html`
  },
  {
    uid: '1100',
    team: '罗马',
    code: 'UEFA_EUROPA_LEAGUE',
    period: '1990-91',
    placement: Placement.RUNNER_UP,
    evidence: `联盟杯早轮对本菲卡两回合均首发，共2场；后期停赛不消除早轮参赛资格。${roma}/1990-1991/CoppaUefa/Trentaduesimi-Andata/Roma-Benfica.html ；${roma}/1990-1991/CoppaUefa/Trentaduesimi-Ritorno/Benfica-Roma.html`
  },
  ...['1994-95', '1996-97', '1997-98'].map((period, index) => ({
    ...juventus,
    code: 'ITALY_SERIE_A',
    period,
    placement: Placement.CHAMPION,
    evidence: `当季联赛${[26, 29, 31][index]}场。${juve}`
  })),
  ...['1991-92', '1993-94', '1995-96'].map((period, index) => ({
    ...juventus,
    code: 'ITALY_SERIE_A',
    period,
    placement: Placement.RUNNER_UP,
    evidence: `当季联赛${[6, 32, 30][index]}场；1993-94是联赛亚军，不是意大利杯亚军。${juve}`
  })),
  {
    ...juventus,
    code: 'ITALY_COPPA_ITALIA',
    period: '1994-95',
    placement: Placement.CHAMPION,
    evidence: `本届8场；缺席两回合决赛但此前已参赛，不按决赛门将替换归属。${juve}`
  },
  {
    ...juventus,
    code: 'ITALY_COPPA_ITALIA',
    period: '1991-92',
    placement: Placement.RUNNER_UP,
    evidence: `本届6场，决赛两回合均首发。${juve} ；https://www.rsssf.org/tablesi/italcuphistfull.html`
  },
  ...['1995', '1997'].map((period) => ({
    ...juventus,
    code: 'ITALY_SUPER_CUP',
    period,
    placement: Placement.CHAMPION,
    evidence: `单场赛本人实际出场1次。${juve}`
  })),
  {
    ...juventus,
    code: 'ITALY_SUPER_CUP',
    period: '1998',
    placement: Placement.RUNNER_UP,
    evidence: `单场赛本人出场1次、失2球。${juve}`
  },
  {
    ...juventus,
    code: 'UEFA_CHAMPIONS_LEAGUE',
    period: '1995-96',
    placement: Placement.CHAMPION,
    evidence: `本届欧冠10场。${juve}`
  },
  ...['1996-97', '1997-98'].map((period, index) => ({
    ...juventus,
    code: 'UEFA_CHAMPIONS_LEAGUE',
    period,
    placement: Placement.RUNNER_UP,
    evidence: `本届欧冠${[9, 11][index]}场。${juve}`
  })),
  {
    ...juventus,
    code: 'UEFA_EUROPA_LEAGUE',
    period: '1992-93',
    placement: Placement.CHAMPION,
    evidence: `本届联盟杯10场。${juve}`
  },
  {
    ...juventus,
    code: 'UEFA_EUROPA_LEAGUE',
    period: '1994-95',
    placement: Placement.RUNNER_UP,
    evidence: `本届联盟杯9场。${juve}`
  },
  {
    ...juventus,
    code: 'UEFA_SUPER_CUP',
    period: '1996',
    placement: Placement.CHAMPION,
    evidence: `本人两回合均出场，共2场；实际1997年1月比赛，复用1996届次，不重复建1997冠军。${juve}`
  },
  {
    ...juventus,
    code: 'EUROPEAN_SOUTH_AMERICAN_CUP',
    period: '1996',
    placement: Placement.CHAMPION,
    evidence: `本人1场，对河床1-0。${juve}`
  },
  {
    uid: '1135',
    team: '国际米兰',
    code: 'ITALY_COPPA_ITALIA',
    period: '1999-00',
    placement: Placement.RUNNER_UP,
    evidence: `本届4场，2000-04-12决赛首回合首发，国米1-2拉齐奥。${lazio}/Mercoled%C3%AC_12_aprile_2000_-_Roma,_stadio_Olimpico_-_Lazio-Inter_2-1`
  },
  ...['2000-01', '2006-07'].map((period, index) => ({
    uid: '1140',
    team: '拉齐奥',
    code: 'ITALY_SERIE_A',
    period,
    placement: Placement.THIRD_PLACE,
    evidence: `本人联赛${[29, 28][index]}场；沿用该季最终官方排名。https://it.wikipedia.org/wiki/Angelo_Peruzzi#Statistiche`
  })),
  {
    uid: '1140',
    team: '拉齐奥',
    code: 'ITALY_SUPER_CUP',
    period: '2000',
    placement: Placement.CHAMPION,
    evidence: `2000-09-08首发门将Peruzzi，拉齐奥4-3国米，对方门将Ballotta。${lazio}/Venerd%C3%AC_8_settembre_2000_-_Roma,_stadio_Olimpico_-_Lazio-Inter_4-3`
  },
  {
    uid: '1140',
    team: '拉齐奥',
    code: 'ITALY_SUPER_CUP',
    period: '2004',
    placement: Placement.RUNNER_UP,
    evidence: `2004-08-21首发门将Peruzzi，Sereni替补，拉齐奥0-3米兰。${lazio}/Sabato_21_agosto_2004_-_Milano,_stadio_Giuseppe_Meazza_-_Milan-Lazio_3-0`
  },
  {
    uid: '776',
    team: '意大利',
    country: true,
    code: 'FIFA_WORLD_CUP',
    period: '2006',
    placement: Placement.CHAMPION,
    evidence:
      '正式随意大利队参加2006世界杯，决赛圈0出场。用户确认世界杯、欧洲杯等国家队大赛按正式随队名单认定团队荣誉，不要求实际出场，不修改本人出场统计。https://en.wikipedia.org/wiki/2006_FIFA_World_Cup_squads#Italy'
  }
];
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  assert.equal(seeds.length, 26);
  assert.deepEqual(
    [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE].map(
      (placement) => seeds.filter((seed) => seed.placement === placement).length
    ),
    [12, 11, 3]
  );
  const service = new PlayersService(prisma);
  const baseline = await service.findOne(playerId);
  await prisma.$transaction(
    async (tx) => {
      const snapshot = () =>
        tx.player.findUniqueOrThrow({
          where: { id: playerId },
          include: snapshotInclude
        });
      const before = await snapshot();
      assert.equal(before.uid, '41043784');
      assert.equal(before.chineseName, '安吉洛·佩鲁济');
      assert.equal(before.englishName, 'Angelo Peruzzi');
      const existing = await tx.playerTeamHonor.findMany({ where: { playerId } });
      const prepared: Array<{
        standing: Prisma.CompetitionStandingGetPayload<{
          include: { edition: { include: { competition: true } } };
        }>;
        data: Prisma.PlayerTeamHonorUncheckedCreateInput;
        saved: PlayerTeamHonor | undefined;
      }> = [];
      for (const seed of seeds) {
        const label = `${seed.team}/${seed.code}/${seed.period}/${seed.placement}`;
        const standings = await tx.competitionStanding.findMany({
          where: {
            placement: seed.placement,
            ...(seed.country
              ? { country: { uid: seed.uid, name: seed.team }, clubId: null }
              : { club: { uid: seed.uid, name: seed.team }, countryId: null }),
            edition: {
              competition: { code: seed.code },
              ...(seed.period.includes('-')
                ? { season: seed.period }
                : { year: Number(seed.period) })
            }
          },
          include: { edition: { include: { competition: true } } }
        });
        assert.equal(standings.length, 1, `${label}必须唯一匹配已有名次`);
        const standing = standings[0];
        assert.ok(seed.country ? standing.countryId : standing.clubId);
        assert.equal(standing.edition.competition.includeInStats, true);
        // 同一球队可能有租借前后两段经历，须按已核实赛季选中具体一段。
        const careers = before.careers.filter((career) => {
          if (seed.country) {
            return (
              career.careerType === 'COUNTRY' &&
              career.nationalTeamLevel === 'SENIOR' &&
              career.countryId === standing.countryId &&
              career.startYear !== null &&
              career.endYear !== null &&
              Number(seed.period) >= career.startYear &&
              Number(seed.period) <= career.endYear
            );
          }
          if (career.careerType !== 'CLUB' || career.clubId !== standing.clubId) return false;
          if (!career.startSeason || !career.endSeason) return false;
          return seed.period.includes('-')
            ? seed.period >= career.startSeason && seed.period <= career.endSeason
            : Number(seed.period) >= career.startYear! && Number(seed.period) <= career.endYear!;
        });
        assert.equal(careers.length, 1, `${label}必须匹配唯一赛季经历`);
        const data = {
          playerId,
          standingId: standing.id,
          careerId: careers[0].id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `2026-12-18用户确认团队荣誉：俱乐部赛事以整届实际参赛为准，不要求决赛出场；世界杯、欧洲杯等国家队大赛以正式随队名单为准，未出场亦认定荣誉。本批26条（12冠11亚3季），不改经历、个人奖项、成就或PA。${seed.evidence}`
        };
        const saved = existing.find((row) => row.standingId === standing.id);
        if (saved) {
          assert.equal(saved.careerId, data.careerId, label);
          assert.equal(saved.status, data.status, label);
          assert.equal(saved.isScoring, true, label);
        }
        if (verifyOnly) assert.ok(saved, `${label}尚未录入`);
        prepared.push({ standing, data, saved });
      }
      const ids = prepared.map((row) => row.standing.id);
      assert.equal(new Set(ids).size, 26);
      assert.ok(
        existing.every((row) => ids.includes(row.standingId)),
        '发现清单外人工荣誉，停止'
      );
      let created = 0;
      if (!validateOnly && !verifyOnly) {
        for (const row of prepared) {
          if (row.saved) continue;
          await tx.playerTeamHonor.create({ data: row.data });
          created += 1;
        }
      }
      const after = await tx.playerTeamHonor.findMany({ where: { playerId } });
      assert.equal(after.length, existing.length + created);
      for (const row of existing)
        assert.deepEqual(
          after.find((item) => item.id === row.id),
          row
        );
      if (!validateOnly) assert.equal(after.length, 26);
      assert.deepEqual(await snapshot(), before, '不得修改经历、基础资料、个人奖项、成就或PA');
      const standingsAfter = await tx.competitionStanding.findMany({
        where: { id: { in: ids } },
        include: { edition: { include: { competition: true } } }
      });
      for (const row of prepared) {
        assert.deepEqual(
          standingsAfter.find((item) => item.id === row.standing.id),
          row.standing
        );
      }
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过，新增${created}条。`
      );
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword: 'Angelo Peruzzi' })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: 'Angelo Peruzzi' })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(detail.teamHonors.length, 26);
  assert.equal(summary.teamHonorCount, 26);
  assert.equal(list.teamHonorCount, 26);
  assert.equal(summary.teamHonorScore, 135.6);
  assert.equal(summary.teamHonorScore, list.teamHonorScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, baseline.pa);
  const breakdown = Object.values(summary.scoreDetails).flat();
  const teamBreakdown = Object.entries(summary.scoreDetails)
    .filter(([key]) => key.endsWith('Trophy'))
    .flatMap(([, rows]) => rows);
  assert.equal(teamBreakdown.length, 26);
  assert.ok(breakdown.every((row) => row.score > 0));
  assert.ok(detail.teamHonors.every((row) => row.careerId && row.isScoring));
  assert.deepEqual(
    [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE].map(
      (placement) => detail.teamHonors.filter((row) => row.standing.placement === placement).length
    ),
    [12, 11, 3]
  );
  assert.deepEqual(
    ['罗马', '尤文图斯', '国际米兰', '拉齐奥', '意大利'].map(
      (team) => teamBreakdown.filter((row) => row.sourceName === team).length
    ),
    [2, 18, 1, 4, 1]
  );
  console.log(
    JSON.stringify(
      {
        records: detail.teamHonors.length,
        scoringCount: summary.teamHonorCount,
        teamHonorScore: summary.teamHonorScore,
        totalScore: summary.totalScore,
        pa: detail.pa,
        breakdown: teamBreakdown.map((row) => ({
          team: row.sourceName,
          competition: row.competitionName,
          period: row.label,
          placement: row.placementLabel,
          score: row.score
        }))
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
