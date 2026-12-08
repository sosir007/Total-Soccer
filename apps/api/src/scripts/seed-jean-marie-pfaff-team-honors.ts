import assert from 'node:assert/strict';
import {
  CompetitionStandingPlacement as Placement,
  PlayerCareerType,
  PlayerTeamHonorSourceType,
  PlayerTeamHonorStatus,
  PrismaClient
} from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://en.wikipedia.org/wiki/Jean-Marie_Pfaff';
const dfb = 'https://datencenter.dfb.de/en/data-center/people/jean-marie-pfaff/player';
const rbfa = 'https://static.rbfa.be/project/publiek/jrinteren/speler_PH_446.htm';

type HonorGroup = {
  competitionCode: string;
  teamUid: string;
  teamName: string;
  country?: boolean;
  editions: Array<{ year: number; season?: string }>;
  placement: Placement;
  remark: string;
};

const groups: HonorGroup[] = [
  {
    competitionCode: 'BELGIUM_SECOND_DIVISION',
    teamUid: '539089',
    teamName: '贝弗伦',
    editions: [{ year: 1973, season: '1972-73' }],
    placement: Placement.CHAMPION,
    remark: `本人职业履历明确1972-73成为主力门将并随队获比乙冠军升级。实际为历史KSK Beveren，按项目已确认合并队史口径关联现有贝弗伦，不继承离队后的荣誉。来源：${wiki}`
  },
  {
    competitionCode: 'BELGIUM_PRO_LEAGUE',
    teamUid: '539089',
    teamName: '贝弗伦',
    editions: [{ year: 1979, season: '1978-79' }],
    placement: Placement.CHAMPION,
    remark: `本人履历明确1978-79主力夺冠并有当季联赛出场。历史KSK Beveren按项目既有合并队史口径关联。来源：${wiki}`
  },
  {
    competitionCode: 'BELGIUM_CUP',
    teamUid: '539089',
    teamName: '贝弗伦',
    editions: [{ year: 1978, season: '1977-78' }],
    placement: Placement.CHAMPION,
    remark: `本人履历记述决赛关键扑救、2-0夺冠；所属届次1977-78，不写成1979。历史KSK Beveren按项目既有口径关联。来源：${wiki}`
  },
  {
    competitionCode: 'BELGIUM_SUPER_CUP',
    teamUid: '539089',
    teamName: '贝弗伦',
    editions: [{ year: 1979, season: '1979' }],
    placement: Placement.CHAMPION,
    remark: `本人荣誉表明确列1979超级杯冠军；按赛事自然年，不按参赛资格赛季归档。历史KSK Beveren按项目既有口径关联。来源：${wiki}#Honours_and_awards`
  },
  {
    competitionCode: 'GERMANY_BUNDESLIGA',
    teamUid: '915',
    teamName: '拜仁慕尼黑',
    editions: [
      { year: 1985, season: '1984-85' },
      { year: 1986, season: '1985-86' },
      { year: 1987, season: '1986-87' }
    ],
    placement: Placement.CHAMPION,
    remark: `德国足协本人档案明确列三届联赛冠军，本人各届有联赛出场；不因部分赛季伤停而认定整届未参与。来源：${dfb} ；${wiki}`
  },
  {
    competitionCode: 'DFB_POKAL',
    teamUid: '915',
    teamName: '拜仁慕尼黑',
    editions: [
      { year: 1984, season: '1983-84' },
      { year: 1986, season: '1985-86' }
    ],
    placement: Placement.CHAMPION,
    remark: `德国足协本人荣誉栏明确列两届德国杯冠军；1984决赛点球大战有本人扑救记录。来源：${dfb} ；${wiki}`
  },
  {
    competitionCode: 'GERMAN_SUPER_CUP',
    teamUid: '915',
    teamName: '拜仁慕尼黑',
    editions: [{ year: 1987, season: '1987' }],
    placement: Placement.CHAMPION,
    remark: `德国足协官方个人荣誉栏明确列1987超级杯冠军，按官方履历归属关联；不宣称已核实该场首发或分钟，不用1987-88赛季标签替换届次。来源：${dfb}`
  },
  {
    competitionCode: 'BELGIUM_CUP',
    teamUid: '539089',
    teamName: '贝弗伦',
    editions: [{ year: 1980, season: '1979-80' }],
    placement: Placement.RUNNER_UP,
    remark: `本人职业履历明确记述半决赛表现及决赛1-2负沃特舍伊；历史KSK Beveren按项目既有口径关联。来源：${wiki}`
  },
  {
    competitionCode: 'BELGIUM_SUPER_CUP',
    teamUid: '539089',
    teamName: '贝弗伦',
    editions: [{ year: 1980, season: '1980' }],
    placement: Placement.RUNNER_UP,
    remark:
      '已目视核对历史报刊汇编PDF第4页、印刷页29，1980-08-24贝弗伦首发名单明确列Pfaff；1-1、点球3-4负布鲁日。历史KSK Beveren按项目既有口径关联。来源：https://www.historical-lineups.com/wp-content/uploads/2016/05/1980-81.pdf ；https://nl.wikipedia.org/wiki/Belgische_Supercup_1980'
  },
  {
    competitionCode: 'GERMANY_BUNDESLIGA',
    teamUid: '915',
    teamName: '拜仁慕尼黑',
    editions: [{ year: 1988, season: '1987-88' }],
    placement: Placement.RUNNER_UP,
    remark: `本人最后一个拜仁赛季有德甲出场，职业履历明确该季联赛亚军；不关联加盟前1981-82季军。来源：${wiki}`
  },
  {
    competitionCode: 'DFB_POKAL',
    teamUid: '915',
    teamName: '拜仁慕尼黑',
    editions: [{ year: 1985, season: '1984-85' }],
    placement: Placement.RUNNER_UP,
    remark:
      '德国足协1984-11-21第二轮拜仁8-0胜Friesen-Hänigsen的首发名单明确列普法夫；参加当届杯赛可关联最终亚军。决赛门将为奥曼，不误称本人踢决赛。来源：https://datencenter.dfb.de/datencenter/dfb-pokal/1984-1985/2-runde/tsv-friesen-haenigsen-bayern-muenchen-561112 ；https://en.wikipedia.org/wiki/1985_DFB-Pokal_final'
  },
  {
    competitionCode: 'UEFA_CHAMPIONS_LEAGUE',
    teamUid: '915',
    teamName: '拜仁慕尼黑',
    editions: [{ year: 1987, season: '1986-87' }],
    placement: Placement.RUNNER_UP,
    remark:
      '本人荣誉表及IFFHS个人回顾明确1987欧洲冠军杯决赛亚军，对应库内欧冠，不是国家队欧洲杯；不关联加盟前1981-82届。来源：https://portal.iffhs.com/posts/210 ；https://en.wikipedia.org/wiki/Jean-Marie_Pfaff'
  },
  {
    competitionCode: 'TURKEY_SUPER_LIG',
    teamUid: '1879',
    teamName: '特拉布宗体育',
    editions: [{ year: 1990, season: '1989-90' }],
    placement: Placement.THIRD_PLACE,
    remark: `本人当季有联赛出场，个人职业回顾明确土超季军；不因效力区间推定1990总理杯参与。来源：${wiki}`
  },
  {
    competitionCode: 'TURKEY_CUP',
    teamUid: '1879',
    teamName: '特拉布宗体育',
    editions: [{ year: 1990, season: '1989-90' }],
    placement: Placement.RUNNER_UP,
    remark: `本人职业履历明确土耳其杯决赛负贝西克塔斯，并称为本人最后职业比赛；之后的总理杯不关联。来源：${wiki} ；https://www.gva.be/cnt/dmf20200513_04957553`
  },
  {
    competitionCode: 'UEFA_EURO',
    teamUid: '757',
    teamName: '比利时',
    country: true,
    editions: [{ year: 1980 }],
    placement: Placement.RUNNER_UP,
    remark: `本人参加1980欧洲杯并守门至决赛，关联已有比利时成年国家队经历。来源：${rbfa} ；${wiki}`
  },
  {
    competitionCode: 'FIFA_WORLD_CUP',
    teamUid: '757',
    teamName: '比利时',
    country: true,
    editions: [{ year: 1986 }],
    placement: Placement.FOURTH_PLACE,
    remark: `本人参加1986世界杯7场，包括三四名赛；殿军按现有世界杯规则计分，不套用其他杯赛殿军不计分口径。来源：${rbfa} ；${wiki}`
  }
];

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({ where: { uid: '40002101' } });
      assert.equal(players.length, 1, '普法夫UID必须唯一');
      const player = players[0];
      assert.equal(player.chineseName, '让-马里·普法夫');
      assert.equal(player.englishName, 'Jean-Marie Pfaff');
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
      const honors = await tx.playerTeamHonor.findMany({
        where: { playerId: player.id },
        orderBy: { id: 'asc' }
      });
      const seeds = groups.flatMap(({ editions, ...group }) =>
        editions.map((edition) => ({ ...group, ...edition }))
      );
      assert.equal(seeds.length, 19);
      const prepared = [];
      for (const seed of seeds) {
        const label = `${seed.competitionCode}/${seed.season ?? seed.year}/${seed.placement}`;
        const standings = await tx.competitionStanding.findMany({
          where: {
            edition: {
              competition: { code: seed.competitionCode },
              year: seed.year,
              ...(seed.season ? { season: seed.season } : {})
            },
            placement: seed.placement,
            ...(seed.country
              ? { country: { uid: seed.teamUid, name: seed.teamName } }
              : { club: { uid: seed.teamUid, name: seed.teamName } })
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
        assert.equal(matched.length, 1, `${label}本人经历须唯一匹配`);
        const career = matched[0];
        assert.ok(
          career.startYear !== null &&
            career.endYear !== null &&
            seed.year >= career.startYear &&
            seed.year <= career.endYear,
          `${label}须在已核实经历内`
        );
        const data = {
          careerId: career.id,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true
        };
        const existing = honors.find((honor) => honor.standingId === standing.id);
        if (existing) {
          for (const [key, value] of Object.entries(data)) {
            assert.equal(
              existing[key as keyof typeof existing],
              value,
              `${label}人工记录冲突，停止`
            );
          }
        }
        if (verifyOnly) assert.ok(existing, `${label}尚未录入`);
        prepared.push({ seed, standing, data, existing });
      }
      const targetIds = new Set(prepared.map((row) => row.standing.id));
      assert.equal(targetIds.size, 19, '不得重复关联');
      const expectedCounts = { CHAMPION: 10, RUNNER_UP: 7, THIRD_PLACE: 1, FOURTH_PLACE: 1 };
      for (const [placement, count] of Object.entries(expectedCounts)) {
        assert.equal(prepared.filter((row) => row.standing.placement === placement).length, count);
      }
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
        assert.equal(after.filter((honor) => targetIds.has(honor.standingId)).length, 19);
        assert.equal(after.length, honors.length + created);
        for (const before of honors)
          assert.deepEqual(
            after.find((honor) => honor.id === before.id),
            before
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
      console.log(
        `${verifyOnly ? '回读通过' : validateOnly ? '预检通过' : '录入完成'}：19条目标荣誉（10冠7亚1季1殿），新增${created}条；未改赛事结果、经历、奖项、成就或PA。`
      );
      console.table(
        prepared.map(({ seed, standing }) => ({
          team: seed.teamName,
          competition: standing.edition.competition.name,
          edition: seed.season ?? seed.year,
          placement: seed.placement
        }))
      );
    },
    { timeout: 30000 }
  );
}

void runSeed(prisma, main);
