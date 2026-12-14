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
const uid = '85075627';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://en.wikipedia.org/wiki/Rapha%C3%ABl_Varane';
const madrid = 'https://www.realmadrid.com/en-US/the-club/history/football-legends/raphael-varane';

type Group = {
  code: string;
  periods: string[];
  placement: Placement;
  clubUid?: string;
  clubName?: string;
  evidence: string;
};

const realMadrid = { clubUid: '1736', clubName: '皇家马德里' };
const manUnited = { clubUid: '680', clubName: '曼彻斯特联' };
const groups: Group[] = [
  {
    ...realMadrid,
    code: 'SPAIN_LA_LIGA',
    periods: ['2011-12', '2016-17', '2019-20'],
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表和皇马官方18冠履历确认三届联赛冠军。${wiki}；${madrid}`
  },
  {
    ...realMadrid,
    code: 'SPAIN_COPA_DEL_REY',
    periods: ['2013-14'],
    placement: Placement.CHAMPION,
    evidence: `当届国王杯2次出场，个人荣誉表及皇马官方确认冠军。${wiki}；${madrid}`
  },
  {
    ...realMadrid,
    code: 'SPAIN_SUPER_CUP',
    periods: ['2012', '2017', '2020'],
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表及皇马官方确认三冠；2012未出场但列入本人正式冠军履历，不以出场数抹去官方归属。${wiki}；${madrid}`
  },
  {
    ...realMadrid,
    code: 'UEFA_CHAMPIONS_LEAGUE',
    periods: ['2013-14', '2015-16', '2016-17', '2017-18'],
    placement: Placement.CHAMPION,
    evidence: `四届均有欧冠正式出场，个人荣誉表及皇马官方确认四冠。${wiki}；${madrid}`
  },
  {
    ...realMadrid,
    code: 'UEFA_SUPER_CUP',
    periods: ['2014', '2016', '2017'],
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表及皇马官方18冠履历确认三届欧洲超级杯冠军。${wiki}；${madrid}`
  },
  {
    ...realMadrid,
    code: 'FIFA_CLUB_WORLD_CUP',
    periods: ['2014', '2016', '2017', '2018'],
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表及皇马官方18冠履历确认四届世俱杯冠军。${wiki}；${madrid}`
  },
  {
    ...realMadrid,
    code: 'SPAIN_LA_LIGA',
    periods: ['2012-13', '2014-15', '2015-16', '2020-21'],
    placement: Placement.RUNNER_UP,
    evidence: `对应联赛出场15、27、26、31次，与库内联赛最终亚军交叉核对。${wiki}#Career_statistics`
  },
  {
    ...realMadrid,
    code: 'SPAIN_LA_LIGA',
    periods: ['2013-14', '2017-18', '2018-19'],
    placement: Placement.THIRD_PLACE,
    evidence: `对应联赛出场14、27、32次，与库内联赛最终第三名交叉核对。${wiki}#Career_statistics`
  },
  {
    ...realMadrid,
    code: 'SPAIN_COPA_DEL_REY',
    periods: ['2012-13'],
    placement: Placement.RUNNER_UP,
    evidence: `当届7次出场，不因伤缺决赛否定整届参赛成绩。${wiki}#Career_statistics`
  },
  {
    ...realMadrid,
    code: 'SPAIN_SUPER_CUP',
    periods: ['2014'],
    placement: Placement.RUNNER_UP,
    evidence:
      '第二回合首发中卫，皇马总比分1比2负马竞。https://en.wikipedia.org/wiki/2014_Supercopa_de_Espa%C3%B1a'
  },
  {
    ...realMadrid,
    code: 'UEFA_SUPER_CUP',
    periods: ['2018'],
    placement: Placement.RUNNER_UP,
    evidence: '首发中卫，皇马加时2比4负马竞。https://en.wikipedia.org/wiki/2018_UEFA_Super_Cup'
  },
  {
    ...manUnited,
    code: 'ENGLAND_LEAGUE_CUP',
    periods: ['2022-23'],
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表明确列出，本届出场2次。${wiki}`
  },
  {
    ...manUnited,
    code: 'ENGLAND_FA_CUP',
    periods: ['2023-24'],
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表明确列出，决赛首发。${wiki}；https://en.wikipedia.org/wiki/2024_FA_Cup_final`
  },
  {
    ...manUnited,
    code: 'ENGLAND_FA_CUP',
    periods: ['2022-23'],
    placement: Placement.RUNNER_UP,
    evidence: `个人荣誉表明确列出，决赛首发。${wiki}；https://en.wikipedia.org/wiki/2023_FA_Cup_final`
  },
  {
    ...manUnited,
    code: 'ENGLAND_PREMIER_LEAGUE',
    periods: ['2022-23'],
    placement: Placement.THIRD_PLACE,
    evidence: `当届联赛24次出场，匹配最终第三名。${wiki}#Career_statistics`
  },
  {
    code: 'FIFA_WORLD_CUP',
    periods: ['2018'],
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表明确列出，法国最终参赛阵容主力中卫。${wiki}`
  },
  {
    code: 'FIFA_WORLD_CUP',
    periods: ['2022'],
    placement: Placement.RUNNER_UP,
    evidence: `个人荣誉表明确列出，法国决赛首发中卫。${wiki}`
  },
  {
    code: 'UEFA_NATIONS_LEAGUE',
    periods: ['2020-21'],
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表明确列出，决赛首发；不录因伤退出的2016欧洲杯亚军。${wiki}`
  }
];
const seeds = groups.flatMap(({ periods, ...group }) =>
  periods.map((period) => ({ ...group, period }))
);
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  assert.equal(seeds.length, 35);
  for (const [placement, count] of Object.entries({ CHAMPION: 22, RUNNER_UP: 9, THIRD_PLACE: 4 }))
    assert.equal(seeds.filter((seed) => seed.placement === placement).length, count);
  const playerId = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({ where: { uid }, include: snapshotInclude });
      assert.equal(players.length, 1, '瓦拉内UID必须唯一');
      const before = players[0];
      assert.equal(before.chineseName, '拉斐尔·瓦拉内');
      assert.equal(before.englishName, 'Raphaël Varane');
      const existing = await tx.playerTeamHonor.findMany({ where: { playerId: before.id } });
      const prepared = [];
      for (const seed of seeds) {
        const label = `${seed.clubName ?? '法国'}:${seed.code}/${seed.period}/${seed.placement}`;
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
              ? { club: { uid: seed.clubUid, name: seed.clubName } }
              : { country: { uid: '769', name: '法国' } })
          },
          include: { club: true, country: true, edition: { include: { competition: true } } }
        });
        assert.equal(matches.length, 1, `${label}须唯一匹配已有名次`);
        const standing = matches[0];
        assert.equal(standing.edition.competition.includeInStats, true, `${label}须为计分赛事`);
        const careers = before.careers.filter((career) =>
          seed.clubUid
            ? career.careerType === 'CLUB' && career.clubId === standing.clubId
            : career.careerType === 'COUNTRY' && career.countryId === standing.countryId
        );
        assert.equal(careers.length, 1, `${label}须唯一匹配经历`);
        const career = careers[0];
        assert.ok(career.startSeason && career.endSeason);
        if (seed.period.includes('-'))
          assert.ok(
            seed.period >= career.startSeason && seed.period <= career.endSeason,
            `${label}超出已核赛季`
          );
        else
          assert.ok(
            Number(seed.period) >= Number(career.startSeason.slice(0, 4)) &&
              Number(seed.period) <= Number(career.endSeason.slice(0, 4)) + (seed.clubUid ? 1 : 0),
            `${label}超出已核经历`
          );
        const data = {
          playerId: before.id,
          standingId: standing.id,
          careerId: career.id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `2026-12-14用户确认录入奖杯清单22冠9亚4季，沿用现有赛事计分规则。${seed.evidence}`
        };
        const saved = existing.find((honor) => honor.standingId === standing.id);
        if (saved)
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(saved[key], data[key], `${label}不覆盖已有不同记录`);
        if (verifyOnly) assert.ok(saved, `${label}尚未录入`);
        prepared.push({ standing, data, saved });
      }
      const ids = prepared.map((row) => row.standing.id);
      assert.equal(new Set(ids).size, 35);
      assert.ok(
        existing.every((row) => ids.includes(row.standingId)),
        '存在清单外记录，停止'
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
      if (!validateOnly) assert.equal(after.length, 35);
      for (const row of existing)
        assert.deepEqual(
          after.find((honor) => honor.id === row.id),
          row
        );
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: before.id }, include: snapshotInclude }),
        before,
        '不得修改基本资料、经历、个人奖项、成就或PA'
      );
      const standings = await tx.competitionStanding.findMany({
        where: { id: { in: ids } },
        include: { club: true, country: true, edition: { include: { competition: true } } }
      });
      for (const row of prepared)
        assert.deepEqual(
          standings.find((standing) => standing.id === row.standing.id),
          row.standing
        );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：35条球队荣誉，新增${created}条。`
      );
      return before.id;
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const service = new PlayersService(prisma);
  const summary = (await service.findHonorSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  const detail = await service.findOne(playerId);
  assert.ok(summary && list);
  assert.equal(detail.teamHonors.length, 35);
  assert.equal(summary.teamHonorCount, 35);
  assert.equal(list.teamHonorCount, 35);
  assert.equal(summary.teamHonorScore, list.teamHonorScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(summary.totalScore, summary.teamHonorScore);
  assert.equal(summary.awardCount, 0);
  assert.equal(detail.honors.length, 0);
  assert.equal(detail.pa, 174);
  console.log(
    JSON.stringify({
      teamHonorCount: summary.teamHonorCount,
      teamHonorScore: summary.teamHonorScore,
      totalScore: summary.totalScore,
      pa: detail.pa,
      scoreDetails: summary.scoreDetails
    })
  );
}

void runSeed(prisma, main);
