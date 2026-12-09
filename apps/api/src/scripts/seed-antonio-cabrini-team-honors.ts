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
const uid = '2008509';
const wiki = 'https://en.wikipedia.org/wiki/Antonio_Cabrini#Honours';
const stats = 'https://it.wikipedia.org/wiki/Antonio_Cabrini#Statistiche';
const seasons = 'https://en.wikipedia.org/wiki/List_of_Juventus_FC_seasons';
const internationals = 'https://www.rsssf.org/miscellaneous/cabrini-intl.html';

type HonorGroup = {
  code: string;
  periods: string[];
  placement: Placement;
  country?: boolean;
  remark: string;
};

const groups: HonorGroup[] = [
  {
    code: 'ITALY_SERIE_A',
    periods: ['1976-77', '1977-78', '1980-81', '1981-82', '1983-84', '1985-86'],
    placement: Placement.CHAMPION,
    remark: `本人荣誉表明确六次意甲冠军，逐季统计各届有联赛出场；1976-77为7场1球，不因非绝对主力排除。来源：${wiki} ；${stats}`
  },
  {
    code: 'ITALY_SERIE_A',
    periods: ['1979-80', '1982-83', '1986-87'],
    placement: Placement.RUNNER_UP,
    remark: `球队三届最终亚军，本人当届联赛出场分别26、25、17次，不仅按在队年份推定；荣誉清单有冠军时隐藏亚军只属展示压缩，不影响关联和计分。来源：${seasons} ；${stats}`
  },
  {
    code: 'ITALY_SERIE_A',
    periods: ['1978-79'],
    placement: Placement.THIRD_PLACE,
    remark: `球队最终第三，本人当届意甲21场2球；不是1980年因处罚调整的米兰名次。来源：${seasons} ；${stats}`
  },
  {
    code: 'ITALY_COPPA_ITALIA',
    periods: ['1978-79', '1982-83'],
    placement: Placement.CHAMPION,
    remark: `本人荣誉表列两次冠军，逐季意大利杯出场分别9、8次。来源：${wiki} ；${stats}`
  },
  {
    code: 'UEFA_CHAMPIONS_LEAGUE',
    periods: ['1984-85'],
    placement: Placement.CHAMPION,
    remark: `本人履历明确列欧洲冠军杯冠军，当届9场；沿用现有欧冠赛事，不另建欧洲冠军杯重复计分。来源：${wiki} ；${stats}`
  },
  {
    code: 'UEFA_CHAMPIONS_LEAGUE',
    periods: ['1982-83'],
    placement: Placement.RUNNER_UP,
    remark: `本人荣誉表明确列欧洲冠军杯亚军，当届8场1球；不是国家队欧洲杯。来源：${wiki} ；${stats}`
  },
  {
    code: 'UEFA_CUP_WINNERS_CUP',
    periods: ['1983-84'],
    placement: Placement.CHAMPION,
    remark: `本人荣誉表明确列优胜者杯冠军，当届9场1球。来源：${wiki} ；${stats}`
  },
  {
    code: 'UEFA_EUROPA_LEAGUE',
    periods: ['1976-77'],
    placement: Placement.CHAMPION,
    remark: `本人履历明确列欧洲联盟杯冠军，当届参加2场；不要求本人必须在决赛出场，也不另建联盟杯重复计分。来源：${wiki} ；${stats}`
  },
  {
    code: 'UEFA_SUPER_CUP',
    periods: ['1984'],
    placement: Placement.CHAMPION,
    remark: `本人履历列1984届冠军且有本人出场；实际比赛1985-01-16，仍归1984届，不再录1985一冠。来源：${wiki} ；${stats}`
  },
  {
    code: 'EUROPEAN_SOUTH_AMERICAN_CUP',
    periods: ['1985'],
    placement: Placement.CHAMPION,
    remark: `本人履历和出场记录确认1985洲际杯冠军；丰田杯、洲际杯沿用库内欧洲/南美洲杯，不重复关联。来源：${wiki} ；${stats}`
  },
  {
    code: 'FIFA_WORLD_CUP',
    periods: ['1982'],
    placement: Placement.CHAMPION,
    country: true,
    remark: `意大利成年国家队冠军，本人7场全部首发，包括决赛。来源：${wiki} ；${internationals}`
  },
  {
    code: 'FIFA_WORLD_CUP',
    periods: ['1978'],
    placement: Placement.FOURTH_PLACE,
    country: true,
    remark: `本人7场全部首发，包括三四名赛负巴西；按真实第四名而非无三四名赛的四强关联，依现有世界杯规则计分。来源：${wiki} ；${internationals}`
  },
  {
    code: 'UEFA_EURO',
    periods: ['1980'],
    placement: Placement.FOURTH_PLACE,
    country: true,
    remark: `本人参加该届欧洲杯，意大利三四名赛点球负捷克斯洛伐克；按第四名及现有欧洲杯规则计分，不套用其他杯赛殿军不计分口径。来源：${wiki} ；${internationals}`
  }
];

async function main() {
  const playerId = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({ where: { uid } });
      assert.equal(players.length, 1, '卡布里尼UID必须唯一');
      const player = players[0];
      assert.equal(player.chineseName, '安东尼奥·卡布里尼');
      assert.equal(player.englishName, 'Antonio Cabrini');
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
      assert.equal(seeds.length, 21);
      const prepared = [];
      for (const seed of seeds) {
        const label = `${seed.code}/${seed.period}/${seed.placement}`;
        const standings = await tx.competitionStanding.findMany({
          where: {
            edition: {
              competition: { code: seed.code },
              ...(seed.period.includes('-')
                ? { season: seed.period }
                : { year: Number(seed.period), season: null })
            },
            placement: seed.placement,
            ...(seed.country
              ? { country: { uid: '776', name: '意大利' } }
              : { club: { uid: '1139', name: '尤文图斯' } })
          },
          include: { edition: { include: { competition: true } } }
        });
        assert.equal(standings.length, 1, `${label}赛事名次必须唯一`);
        const standing = standings[0];
        assert.equal(standing.edition.competition.includeInStats, true, `${label}须为计分赛事`);
        const matched = careers.filter((career) =>
          seed.country
            ? career.careerType === PlayerCareerType.COUNTRY &&
              career.countryId === standing.countryId
            : career.careerType === PlayerCareerType.CLUB && career.clubId === standing.clubId
        );
        assert.equal(matched.length, 1, `${label}本人经历必须唯一匹配`);
        const career = matched[0];
        assert.ok(career.startSeason && career.endSeason, `${label}缺已核实的赛季边界`);
        assert.ok(
          seed.period >= career.startSeason && seed.period <= career.endSeason,
          `${label}超出本人已核实赛季范围`
        );
        const data = {
          careerId: career.id,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true
        };
        const existing = before.find((honor) => honor.standingId === standing.id);
        if (existing) {
          for (const [key, value] of Object.entries(data))
            assert.equal(existing[key as keyof typeof existing], value, `${label}人工记录冲突`);
        }
        if (verifyOnly) assert.ok(existing, `${label}尚未录入`);
        prepared.push({ seed, standing, data, existing });
      }
      const targetIds = new Set(prepared.map((row) => row.standing.id));
      assert.equal(targetIds.size, 21, '目标名次不得重复');
      for (const [placement, count] of Object.entries({
        CHAMPION: 14,
        RUNNER_UP: 4,
        THIRD_PLACE: 1,
        FOURTH_PLACE: 2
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
              remark: `2026-12-08用户确认录入。${seed.remark}`
            }
          });
          created += 1;
        }
      }
      if (!validateOnly) {
        const after = await tx.playerTeamHonor.findMany({ where: { playerId: player.id } });
        assert.equal(after.filter((honor) => targetIds.has(honor.standingId)).length, 21);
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
        `${verifyOnly ? '回读通过' : validateOnly ? '预检通过' : '录入完成'}：21条奖杯（14冠4亚1季2殿），新增${created}条；未改赛事结果、人工经历、个人奖项、成就或PA。`
      );
      return player.id;
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;

  // 页面按现行规则动态计算；只读取服务结果，不重写规则或其他球员缓存。
  const service = new PlayersService(prisma);
  const summary = await service.findHonorSummary({ keyword: uid });
  assert.equal(summary.items.length, 1);
  const row = summary.items[0];
  const detail = await service.findOne(playerId);
  const list = await service.findHonorListSummary({ keyword: uid });
  assert.equal(list.items.length, 1);
  assert.equal(detail.teamHonors.length, row.teamHonorCount);
  assert.ok(row.teamHonorCount >= 21);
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
