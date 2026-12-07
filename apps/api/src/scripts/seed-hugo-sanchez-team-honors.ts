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
const bdf = 'https://www.bdfutbol.com/en/j/j1040.html';
const international = 'https://www.rsssf.org/miscellaneous/hsanchez-intlg.html';

type HonorGroup = {
  competitionCode: string;
  editions: string[];
  placement: Placement;
  clubUid?: string;
  countryUid?: string;
  careerStartYear?: number;
  isScoring?: boolean;
  remark: string;
};

const groups: HonorGroup[] = [
  {
    competitionCode: 'MEXICO_LIGA_MX',
    editions: ['1976-77', '1980-81'],
    placement: Placement.CHAMPION,
    clubUid: '1260',
    remark:
      '本人个人荣誉及逐季记录确认美洲狮两届联赛冠军，不重复录常规赛第一。来源：https://www.infoatleti.es/jugador/hugo-sanchez'
  },
  {
    competitionCode: 'CONCACAF_CHAMPIONS_CUP',
    editions: ['1980'],
    placement: Placement.CHAMPION,
    clubUid: '1260',
    remark:
      '球员时期个人荣誉确认1980届美洲狮冠军，不以球队夺冠年份自动推定。来源：https://www.infoatleti.es/jugador/hugo-sanchez'
  },
  {
    competitionCode: 'COPA_INTERAMERICANA',
    editions: ['1980年'],
    placement: Placement.CHAMPION,
    clubUid: '1260',
    remark:
      '所属届次1980，实际1981年举行；本人首回合独进两球、决胜场首发，不另建1981届。来源：https://en.wikipedia.org/wiki/1981_Copa_Interamericana'
  },
  {
    competitionCode: 'SPAIN_COPA_DEL_REY',
    editions: ['1984-85'],
    placement: Placement.CHAMPION,
    clubUid: '1687',
    careerStartYear: 1982,
    remark: `本人该届参赛，BDFutbol个人荣誉确认马竞国王杯冠军。来源：${bdf}`
  },
  {
    competitionCode: 'SPAIN_LA_LIGA',
    editions: ['1985-86', '1986-87', '1987-88', '1988-89', '1989-90'],
    placement: Placement.CHAMPION,
    clubUid: '1736',
    remark:
      '皇马官方确认本人是五连冠成员，逐季有联赛出场。来源：https://www.realmadrid.com/en-US/the-club/history/football-legends/hugo-sanchez'
  },
  {
    competitionCode: 'SPAIN_COPA_DEL_REY',
    editions: ['1988-89'],
    placement: Placement.CHAMPION,
    clubUid: '1736',
    remark: `BDFutbol个人荣誉确认本人皇马国王杯冠军。来源：${bdf}`
  },
  {
    competitionCode: 'SPAIN_SUPER_CUP',
    editions: ['1988', '1990'],
    placement: Placement.CHAMPION,
    clubUid: '1736',
    remark: `BDFutbol本人荣誉确认皇马超级杯冠军；使用库内自然年届次，不混用站内跨年赛季标签。来源：${bdf}`
  },
  {
    competitionCode: 'SPAIN_SUPER_CUP',
    editions: ['1989'],
    placement: Placement.CHAMPION,
    clubUid: '1736',
    remark: `皇马联赛、国王杯双冠而自动获授超级杯，无实际比赛；本人两项双冠成员及个人荣誉确认，不捏造超级杯出场。来源：${bdf}`
  },
  {
    competitionCode: 'UEFA_EUROPA_LEAGUE',
    editions: ['1985-86赛季'],
    placement: Placement.CHAMPION,
    clubUid: '1736',
    remark: `当时名欧洲联盟杯；个人荣誉确认1985-86冠军，1984-85夺冠时尚未加盟，不关联前届。来源：${bdf}`
  },
  {
    competitionCode: 'CONCACAF_CHAMPIONS_CUP',
    editions: ['1992'],
    placement: Placement.CHAMPION,
    clubUid: '1253',
    remark:
      '1992届决赛实际于1993-01-05举行，本人攻入对阿拉胡埃拉人的全场唯一进球。来源：https://en.wikipedia.org/wiki/1992_CONCACAF_Champions%27_Cup'
  },
  {
    competitionCode: 'AUSTRIA_2_LIGA',
    editions: ['1995-96'],
    placement: Placement.CHAMPION,
    clubUid: '137962',
    remark:
      '实际效力历史FC Linz，按用户已确认的历史合并口径关联库内蓝白林茨，不表示同一法律实体。奥地利媒体记载本人1995-96赛季实际参赛，球队提前四轮锁定奥乙冠军；本人1996-05-10才告别，确认参与夺冠。报道进球数与其他统计有差异，本条只确认奖杯归属，不改经历统计。来源：https://www.oepb.at/allerlei/hugo-sanchez-fussball-weltstar-1995-beim-fc-linz.html'
  },
  {
    competitionCode: 'MEXICO_LIGA_MX',
    editions: ['1977-78', '1978-79'],
    placement: Placement.RUNNER_UP,
    clubUid: '1260',
    remark:
      '本人两届联赛有出场与进球记录，对照最终名次为亚军。来源：https://www.infoatleti.es/jugador/hugo-sanchez'
  },
  {
    competitionCode: 'SPAIN_LA_LIGA',
    editions: ['1982-83'],
    placement: Placement.THIRD_PLACE,
    clubUid: '1687',
    careerStartYear: 1982,
    remark: `本人联赛31场15球，马竞最终第三；1980-81季军早于本人加盟，不关联。来源：${bdf}`
  },
  {
    competitionCode: 'SPAIN_LA_LIGA',
    editions: ['1984-85'],
    placement: Placement.RUNNER_UP,
    clubUid: '1687',
    careerStartYear: 1982,
    remark: `本人联赛33场19球，马竞最终第二，届次为1984-85而非1984自然年。来源：${bdf}`
  },
  {
    competitionCode: 'SPAIN_LEAGUE_CUP',
    editions: ['1984', '1985'],
    placement: Placement.RUNNER_UP,
    clubUid: '1687',
    careerStartYear: 1982,
    remark: `本人两届代表马竞参加联赛杯；1985决赛结束在转会皇马前，只关联马竞亚军。来源：${bdf} ；https://www.infoatleti.es/jugador/hugo-sanchez`
  },
  {
    competitionCode: 'SPAIN_LA_LIGA',
    editions: ['1990-91'],
    placement: Placement.THIRD_PLACE,
    clubUid: '1736',
    remark: `本人联赛19场12球，皇马最终第三。来源：${bdf}`
  },
  {
    competitionCode: 'SPAIN_LA_LIGA',
    editions: ['1991-92'],
    placement: Placement.RUNNER_UP,
    clubUid: '1736',
    remark: `本人联赛8场2球，皇马最终第二。来源：${bdf}`
  },
  {
    competitionCode: 'SPAIN_COPA_DEL_REY',
    editions: ['1989-90', '1991-92'],
    placement: Placement.RUNNER_UP,
    clubUid: '1736',
    remark: `本人两届均有国王杯出场；按参与该届赛事口径关联亚军，不声称均在决赛上场。来源：${bdf}`
  },
  {
    competitionCode: 'CONCACAF_CHAMPIONS_CUP',
    editions: ['1994'],
    placement: Placement.RUNNER_UP,
    clubUid: '102356',
    remark:
      '所属1994届，实际1995-02-05决赛；本人代表亚特兰特首发，第46分钟由Salas换下。来源：https://www.rsssf.org/tablesc/cacups94.html'
  },
  {
    competitionCode: 'CONCACAF_GOLD_CUP',
    editions: ['1977年'],
    placement: Placement.CHAMPION,
    countryUid: '379',
    remark: `当时为金杯赛前身中北美及加勒比海锦标赛，兼世界杯预选赛；本人参加该届5场。来源：${international}`
  },
  {
    competitionCode: 'CONCACAF_GOLD_CUP',
    editions: ['1981年'],
    placement: Placement.THIRD_PLACE,
    countryUid: '379',
    remark: `当时为中北美及加勒比海锦标赛；本人该届4场3球，墨西哥第三，不凭国家队经历范围关联其他金杯赛。来源：${international}`
  },
  {
    competitionCode: 'COPA_AMERICA',
    editions: ['1993年'],
    placement: Placement.RUNNER_UP,
    countryUid: '379',
    remark:
      '本人六场均参赛、半决赛进球、决赛首发，确认1993美洲杯亚军。来源：https://www.rsssf.org/tables/93safull.html'
  },
  {
    competitionCode: 'PAN_AMERICAN_GAMES_MENS_FOOTBALL',
    editions: ['1975年'],
    placement: Placement.CHAMPION,
    countryUid: '379',
    isScoring: false,
    remark:
      '墨西哥奥运代表队荣誉，本人决赛首发，与巴西共享金牌；仅展示不计分。不绑定1977年开始的成年国家队经历，不将本届出场并入成年A级统计。来源：https://www.rsssf.org/tablesp/panam75det.html'
  }
];

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({
        where: { uid: '5660995' },
        include: { careers: true }
      });
      assert.equal(players.length, 1, '球员UID必须唯一');
      const player = players[0];
      assert.equal(player.chineseName, '乌戈·桑切斯');
      const beforeAwards = await tx.awardRecipient.findMany({ where: { playerId: player.id } });
      const beforeAchievements = await tx.playerHonor.findMany({ where: { playerId: player.id } });
      const seeds = groups.flatMap(({ editions, ...group }) =>
        editions.map((editionName) => ({ ...group, editionName }))
      );
      assert.equal(seeds.length, 32);
      const prepared = [];

      for (const seed of seeds) {
        const standings = await tx.competitionStanding.findMany({
          where: {
            edition: { name: seed.editionName, competition: { code: seed.competitionCode } },
            placement: seed.placement,
            ...(seed.clubUid
              ? { club: { uid: seed.clubUid } }
              : { country: { uid: seed.countryUid } })
          },
          include: { edition: { include: { competition: true } } }
        });
        assert.equal(
          standings.length,
          1,
          `${seed.competitionCode}/${seed.editionName}名次必须唯一`
        );
        const standing = standings[0];
        const isScoring = seed.isScoring ?? true;
        assert.equal(standing.edition.competition.includeInStats, isScoring, '计分范围不一致');
        const careers = player.careers.filter(
          (career) =>
            (seed.clubUid
              ? career.careerType === PlayerCareerType.CLUB && career.clubId === standing.clubId
              : career.careerType === PlayerCareerType.COUNTRY &&
                career.countryId === standing.countryId) &&
            (seed.careerStartYear === undefined || career.startYear === seed.careerStartYear)
        );
        if (isScoring) assert.equal(careers.length, 1, '应唯一匹配本人已核实经历');
        const data = {
          careerId: isScoring ? careers[0].id : null,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring
        };
        const existing = await tx.playerTeamHonor.findUnique({
          where: { playerId_standingId: { playerId: player.id, standingId: standing.id } }
        });
        if (existing) {
          for (const [key, value] of Object.entries(data)) {
            assert.equal(existing[key as keyof typeof existing], value, '保留人工记录，冲突时停止');
          }
        }
        if (verifyOnly) assert.ok(existing, `${seed.competitionCode}/${seed.editionName}未录入`);
        prepared.push({ seed, standing, data, existing });
      }
      assert.equal(new Set(prepared.map((row) => row.standing.id)).size, seeds.length);
      let created = 0;
      for (const { seed, standing, data, existing } of prepared) {
        if (!validateOnly && !verifyOnly && !existing) {
          await tx.playerTeamHonor.create({
            data: {
              playerId: player.id,
              standingId: standing.id,
              ...data,
              sourceType: PlayerTeamHonorSourceType.IMPORT,
              remark: seed.remark
            }
          });
          created += 1;
        }
        console.log(
          `${seed.competitionCode} ${seed.editionName} ${seed.placement} ${data.isScoring ? '计分' : '仅展示'}`
        );
      }
      assert.deepEqual(
        await tx.playerCareer.findMany({ where: { playerId: player.id } }),
        player.careers
      );
      assert.deepEqual(
        await tx.awardRecipient.findMany({ where: { playerId: player.id } }),
        beforeAwards
      );
      assert.deepEqual(
        await tx.playerHonor.findMany({ where: { playerId: player.id } }),
        beforeAchievements
      );
      assert.equal((await tx.player.findUniqueOrThrow({ where: { id: player.id } })).pa, player.pa);
      console.log(
        `${verifyOnly ? '回读通过' : validateOnly ? '预检通过' : '录入完成'}：32条目标荣誉，新增${created}条；保留既有记录，未修改经历、奖项、成就或PA。`
      );
    },
    { timeout: 20000 }
  );
}

void runSeed(prisma, main);
