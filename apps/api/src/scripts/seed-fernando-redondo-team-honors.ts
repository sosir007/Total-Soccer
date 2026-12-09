import assert from 'node:assert/strict';
import {
  CompetitionStandingPlacement as Placement,
  PlayerCareerType,
  PlayerTeamHonorSourceType,
  PlayerTeamHonorStatus
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const uid = '41011442';
const wiki = 'https://en.wikipedia.org/wiki/Fernando_Redondo#Career_statistics';
const internationals = 'https://www.national-football-teams.com/player/15198/Fernando_Redondo.html';

type HonorGroup = {
  code: string;
  periods: string[];
  placement: Placement;
  clubUid?: string;
  clubName?: string;
  remark: string;
};

const groups: HonorGroup[] = [
  {
    code: 'SPAIN_LA_LIGA',
    periods: ['1994-95', '1996-97'],
    placement: Placement.CHAMPION,
    clubUid: '1736',
    clubName: '皇家马德里',
    remark: `两届联赛出场分别23、33次，个人荣誉表列冠军。来源：${wiki}`
  },
  {
    code: 'SPAIN_LA_LIGA',
    periods: ['1998-99'],
    placement: Placement.RUNNER_UP,
    clubUid: '1736',
    clubName: '皇家马德里',
    remark: `当届联赛23场，匹配最终亚军；荣誉清单有同赛事冠军时隐藏亚军只是展示规则，不影响关联和计分。来源：${wiki}`
  },
  {
    code: 'UEFA_CHAMPIONS_LEAGUE',
    periods: ['1997-98', '1999-00'],
    placement: Placement.CHAMPION,
    clubUid: '1736',
    clubName: '皇家马德里',
    remark: `两届欧冠出场分别11、15次，个人荣誉表列冠军。来源：${wiki}`
  },
  {
    code: 'EUROPEAN_SOUTH_AMERICAN_CUP',
    periods: ['1998'],
    placement: Placement.CHAMPION,
    clubUid: '1736',
    clubName: '皇家马德里',
    remark:
      '决赛首发后腰，洲际杯/丰田杯沿用已有欧洲/南美洲杯，不重复录入。来源：https://en.wikipedia.org/wiki/1998_Intercontinental_Cup'
  },
  {
    code: 'SPAIN_SUPER_CUP',
    periods: ['1995'],
    placement: Placement.RUNNER_UP,
    clubUid: '1736',
    clubName: '皇家马德里',
    remark:
      '次回合首发后腰，关联两回合赛事最终亚军；不关联未确认本人参与的1997冠军。来源：https://en.wikipedia.org/wiki/1995_Supercopa_de_Espa%C3%B1a'
  },
  {
    code: 'UEFA_SUPER_CUP',
    periods: ['1998'],
    placement: Placement.RUNNER_UP,
    clubUid: '1736',
    clubName: '皇家马德里',
    remark:
      '比赛首发中场，皇马负切尔西取得亚军；不关联转会后的2000亚军。来源：https://en.wikipedia.org/wiki/1998_UEFA_Super_Cup'
  },
  {
    code: 'FIFA_CLUB_WORLD_CUP',
    periods: ['2000'],
    placement: Placement.FOURTH_PLACE,
    clubUid: '1736',
    clubName: '皇家马德里',
    remark: `赛事报名名单有本人，逐季统计该届3场；关联真实第四名，按现有世俱杯名次规则计分，不当作冠军或季军。来源：${wiki} ；https://en.wikipedia.org/wiki/2000_FIFA_Club_World_Championship_squads ；https://en.wikipedia.org/wiki/2000_FIFA_Club_World_Championship`
  },
  {
    code: 'ITALY_SERIE_A',
    periods: ['2003-04'],
    placement: Placement.CHAMPION,
    clubUid: '1099',
    clubName: 'AC米兰',
    remark: `当季联赛8场，个人荣誉表明确冠军。来源：${wiki}`
  },
  {
    code: 'ITALY_SERIE_A',
    periods: ['2002-03'],
    placement: Placement.THIRD_PLACE,
    clubUid: '1099',
    clubName: 'AC米兰',
    remark: `当季联赛8场，匹配最终第三名；不关联加盟前1999-00赛季第三名。来源：${wiki} ；${internationals}`
  },
  {
    code: 'ITALY_COPPA_ITALIA',
    periods: ['2002-03'],
    placement: Placement.CHAMPION,
    clubUid: '1099',
    clubName: 'AC米兰',
    remark: `当届意大利杯6场，参加两回合决赛，个人荣誉表列冠军。来源：${wiki}`
  },
  {
    code: 'UEFA_CHAMPIONS_LEAGUE',
    periods: ['2002-03'],
    placement: Placement.CHAMPION,
    clubUid: '1099',
    clubName: 'AC米兰',
    remark: `当届欧冠5场，个人荣誉表列冠军；不因本人未踢决赛排除整届已有出场的冠军。来源：${wiki}`
  },
  {
    code: 'FIFA_CONFEDERATIONS_CUP',
    periods: ['1992'],
    placement: Placement.CHAMPION,
    remark: `本人参加半决赛和决赛；当时名为法赫德国王杯，沿用已有联合会杯，不另建赛事重复计分。来源：${internationals}`
  },
  {
    code: 'COPA_AMERICA',
    periods: ['1993'],
    placement: Placement.CHAMPION,
    remark: `本人当届出场5次，包括半决赛、决赛；只关联美洲杯，不关联本人未出场的同年南美洲-欧洲冠军杯。来源：${internationals}`
  }
];

async function main() {
  const playerId = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({ where: { uid } });
      assert.equal(players.length, 1, '雷东多UID必须唯一');
      const player = players[0];
      assert.equal(player.chineseName, '费尔南多·雷东多');
      assert.equal(player.englishName, 'Fernando Redondo');
      const careers = await tx.playerCareer.findMany({
        where: { playerId: player.id },
        orderBy: { id: 'asc' }
      });
      const awards = await tx.awardRecipient.findMany({
        where: { playerId: player.id },
        orderBy: { id: 'asc' }
      });
      const achievements = await tx.playerHonor.findMany({
        where: { playerId: player.id },
        orderBy: { id: 'asc' }
      });
      const before = await tx.playerTeamHonor.findMany({ where: { playerId: player.id } });
      const seeds = groups.flatMap(({ periods, ...group }) =>
        periods.map((period) => ({ ...group, period }))
      );
      assert.equal(seeds.length, 15);
      const prepared = [];
      for (const seed of seeds) {
        const label = `${seed.code}/${seed.period}/${seed.placement}`;
        const standings = await tx.competitionStanding.findMany({
          where: {
            edition: {
              competition: { code: seed.code },
              ...(seed.period.includes('-')
                ? { season: seed.period }
                : { year: Number(seed.period) })
            },
            placement: seed.placement,
            ...(seed.clubUid
              ? { club: { uid: seed.clubUid, name: seed.clubName } }
              : { country: { uid: '1649', name: '阿根廷' } })
          },
          include: { edition: { include: { competition: true } } }
        });
        assert.equal(standings.length, 1, `${label}赛事名次必须唯一`);
        const standing = standings[0];
        assert.equal(standing.edition.competition.includeInStats, true, `${label}须为计分赛事`);
        const matched = careers.filter((career) =>
          seed.clubUid
            ? career.careerType === PlayerCareerType.CLUB && career.clubId === standing.clubId
            : career.careerType === PlayerCareerType.COUNTRY &&
              career.countryId === standing.countryId
        );
        assert.equal(matched.length, 1, `${label}本人经历必须唯一匹配`);
        const career = matched[0];
        assert.ok(career.startSeason && career.endSeason, `${label}缺已核实赛季边界`);
        const firstYear = Number(career.startSeason.slice(0, 4));
        const lastYear = Number(career.endSeason.slice(0, 4));
        if (seed.period.includes('-'))
          assert.ok(
            seed.period >= career.startSeason && seed.period <= career.endSeason,
            `${label}超出本人已核实赛季范围`
          );
        else
          assert.ok(
            Number(seed.period) >= firstYear && Number(seed.period) <= lastYear + 1,
            `${label}超出本人效力年份`
          );
        const data = {
          careerId: career.id,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true
        };
        const existing = before.find((honor) => honor.standingId === standing.id);
        if (existing)
          for (const [key, value] of Object.entries(data))
            assert.equal(existing[key as keyof typeof existing], value, `${label}人工记录冲突`);
        if (verifyOnly) assert.ok(existing, `${label}尚未录入`);
        prepared.push({ seed, standing, data, existing });
      }
      const targetIds = new Set(prepared.map((row) => row.standing.id));
      assert.equal(targetIds.size, 15);
      for (const [placement, count] of Object.entries({
        CHAMPION: 10,
        RUNNER_UP: 3,
        THIRD_PLACE: 1,
        FOURTH_PLACE: 1
      }))
        assert.equal(prepared.filter((row) => row.seed.placement === placement).length, count);
      let created = 0;
      for (const { seed, standing, data, existing } of prepared) {
        if (!validateOnly && !verifyOnly && !existing) {
          await tx.playerTeamHonor.create({
            data: {
              playerId: player.id,
              standingId: standing.id,
              ...data,
              sourceType: PlayerTeamHonorSourceType.IMPORT,
              remark: `2026-12-09用户确认录入10冠3亚1季1殿。${seed.remark}`
            }
          });
          created += 1;
        }
      }
      if (!validateOnly) {
        const after = await tx.playerTeamHonor.findMany({ where: { playerId: player.id } });
        assert.equal(after.filter((honor) => targetIds.has(honor.standingId)).length, 15);
        assert.equal(after.length, before.length + created);
        for (const honor of before)
          assert.deepEqual(
            after.find((row) => row.id === honor.id),
            honor
          );
      }
      assert.deepEqual(await tx.player.findUniqueOrThrow({ where: { id: player.id } }), player);
      assert.deepEqual(
        await tx.playerCareer.findMany({ where: { playerId: player.id }, orderBy: { id: 'asc' } }),
        careers
      );
      assert.deepEqual(
        await tx.awardRecipient.findMany({
          where: { playerId: player.id },
          orderBy: { id: 'asc' }
        }),
        awards
      );
      assert.deepEqual(
        await tx.playerHonor.findMany({ where: { playerId: player.id }, orderBy: { id: 'asc' } }),
        achievements
      );
      const savedStandings = await tx.competitionStanding.findMany({
        where: { id: { in: [...targetIds] } },
        include: { edition: { include: { competition: true } } }
      });
      for (const { standing } of prepared)
        assert.deepEqual(
          savedStandings.find((row) => row.id === standing.id),
          standing
        );
      console.log(
        `${verifyOnly ? '回读通过' : validateOnly ? '预检通过' : '录入完成'}：雷东多15条团队荣誉（10冠3亚1季1殿），新增${created}条；未改赛事结果、经历、奖项、成就或PA。`
      );
      return player.id;
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;

  const service = new PlayersService(prisma);
  const summary = await service.findHonorSummary({ keyword: uid });
  assert.equal(summary.items.length, 1);
  const row = summary.items[0];
  const detail = await service.findOne(playerId);
  const list = await service.findHonorListSummary({ keyword: uid });
  assert.equal(list.items.length, 1);
  assert.equal(detail.teamHonors.length, row.teamHonorCount);
  assert.ok(row.teamHonorCount >= 15);
  assert.equal(detail.honorScore, row.totalScore);
  assert.equal(list.items[0].teamHonorScore, row.teamHonorScore);
  assert.equal(list.items[0].teamHonorCount, row.teamHonorCount);
  assert.ok(row.teamHonorScore > 0);
  console.log(
    JSON.stringify({
      teamHonorCount: row.teamHonorCount,
      teamHonorScore: row.teamHonorScore,
      awardCount: row.awardCount,
      achievementScore: row.achievementScore,
      totalScore: row.totalScore,
      pa: detail.pa,
      scoreDetails: row.scoreDetails,
      honorList: list.items[0].cells
    })
  );
}

void runSeed(prisma, main);
