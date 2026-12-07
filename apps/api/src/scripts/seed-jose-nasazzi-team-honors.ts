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
const atilio = 'https://atilio.uy/jugador:1267';
const auf = 'https://www.auf.org.uy/jose-nasazzi-yarza/';

const groups = [
  {
    competitionCode: 'URUGUAY_PRIMERA_DIVISION',
    clubUid: '1915',
    clubName: '贝拉维斯塔',
    years: [1924],
    placement: Placement.RUNNER_UP,
    remark:
      '本人职业履历明确记述随贝拉维斯塔获得1924乌甲亚军，不只凭效力年份推定。来源：https://es.wikipedia.org/wiki/Jos%C3%A9_Nasazzi'
  },
  {
    competitionCode: 'URUGUAY_PRIMERA_DIVISION',
    clubUid: '1921',
    clubName: '乌拉圭国民',
    years: [1933, 1934],
    placement: Placement.CHAMPION,
    remark: `国民历史与统计委员会个人档案明确列本人1933、1934乌甲冠军，逐场列表有本人联赛出场；按所属届次记录，不将1933-1937效力年份当作五连冠。来源：${atilio}`
  },
  {
    competitionCode: 'URUGUAY_PRIMERA_DIVISION',
    clubUid: '1921',
    clubName: '乌拉圭国民',
    years: [1935, 1936],
    placement: Placement.RUNNER_UP,
    remark: `国民个人逐场档案确认本人参加1935及1936乌甲联赛，对照已核赛事结果关联亚军；未将1937其他赛事出场推作1937乌甲参赛。来源：${atilio}`
  },
  {
    competitionCode: 'COPA_AMERICA',
    years: [1923, 1924, 1926, 1935],
    placement: Placement.CHAMPION,
    remark: `乌拉圭足协个人冠军清单确认四届美洲杯冠军，逐届出场分别3、3、4、3次；不关联未核实的1927亚军。来源：${auf}`
  },
  {
    competitionCode: 'COPA_AMERICA',
    years: [1929],
    placement: Placement.THIRD_PLACE,
    remark: `乌拉圭足协本人逐场档案确认1929-11-11对秘鲁、11-17对阿根廷出场，匹配当届乌拉圭季军；不是仅按国家队效力区间关联。来源：${auf}`
  },
  {
    competitionCode: 'OLYMPIC_MENS_FOOTBALL',
    years: [1924, 1928],
    placement: Placement.CHAMPION,
    remark: `乌拉圭足协个人冠军清单及逐场记录确认奥运双冠，本人1924出场5次、1928出场4次（含决赛重赛）。按当时成年代表队身份关联已有乌拉圭经历，不另造U23经历，也不重复记作世界杯冠军；沿用系统历史奥运计分规则。来源：${auf}`
  },
  {
    competitionCode: 'FIFA_WORLD_CUP',
    years: [1930],
    placement: Placement.CHAMPION,
    remark: `乌拉圭足协个人冠军清单及逐场记录确认本人参加全部4场并在决赛出场，关联1930世界杯冠军。来源：${auf}`
  }
];

async function main() {
  await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid: '41016118' } });
    assert.equal(players.length, 1, '球员UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '何塞·纳萨兹');
    assert.equal(player.englishName, 'José Nasazzi');
    const careersBefore = await tx.playerCareer.findMany({
      where: { playerId: player.id },
      orderBy: { id: 'asc' }
    });
    const awardsBefore = await tx.awardRecipient.findMany({ where: { playerId: player.id } });
    const achievementsBefore = await tx.playerHonor.findMany({ where: { playerId: player.id } });
    const honorsBefore = await tx.playerTeamHonor.findMany({ where: { playerId: player.id } });
    const seeds = groups.flatMap(({ years, ...group }) =>
      years.map((year) => ({ ...group, year }))
    );
    assert.equal(seeds.length, 13);
    const prepared = [];

    for (const seed of seeds) {
      const standings = await tx.competitionStanding.findMany({
        where: {
          edition: { year: seed.year, competition: { code: seed.competitionCode } },
          placement: seed.placement,
          ...('clubUid' in seed
            ? { club: { uid: seed.clubUid, name: seed.clubName } }
            : { country: { uid: '1657', name: '乌拉圭' } })
        },
        include: { edition: { include: { competition: true } } }
      });
      assert.equal(standings.length, 1, `${seed.competitionCode}/${seed.year}名次必须唯一`);
      const standing = standings[0];
      assert.equal(standing.edition.competition.includeInStats, true);
      const careers = careersBefore.filter((career) =>
        'clubUid' in seed
          ? career.careerType === PlayerCareerType.CLUB && career.clubId === standing.clubId
          : career.careerType === PlayerCareerType.COUNTRY &&
            career.countryId === standing.countryId
      );
      assert.equal(careers.length, 1, '本人已核实经历必须唯一匹配');
      const data = {
        careerId: careers[0].id,
        status: PlayerTeamHonorStatus.CONFIRMED,
        isScoring: true
      };
      const existing = honorsBefore.find((honor) => honor.standingId === standing.id);
      if (existing) {
        for (const [key, value] of Object.entries(data)) {
          assert.equal(existing[key as keyof typeof existing], value, '人工记录冲突时停止');
        }
      }
      if (verifyOnly) assert.ok(existing, `${seed.competitionCode}/${seed.year}未录入`);
      prepared.push({ seed, standing, data, existing });
    }
    const targetIds = new Set(prepared.map((row) => row.standing.id));
    assert.equal(targetIds.size, 13);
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
    }
    if (!validateOnly) {
      const after = await tx.playerTeamHonor.findMany({ where: { playerId: player.id } });
      assert.equal(after.filter((honor) => targetIds.has(honor.standingId)).length, 13);
      for (const before of honorsBefore) {
        assert.deepEqual(
          after.find((honor) => honor.id === before.id),
          before
        );
      }
    }
    assert.deepEqual(
      await tx.playerCareer.findMany({ where: { playerId: player.id }, orderBy: { id: 'asc' } }),
      careersBefore
    );
    assert.deepEqual(
      await tx.awardRecipient.findMany({ where: { playerId: player.id } }),
      awardsBefore
    );
    assert.deepEqual(
      await tx.playerHonor.findMany({ where: { playerId: player.id } }),
      achievementsBefore
    );
    assert.deepEqual(await tx.player.findUniqueOrThrow({ where: { id: player.id } }), player);
    console.log(
      `${verifyOnly ? '回读通过' : validateOnly ? '预检通过' : '录入完成'}：13条目标荣誉（9冠3亚1季），新增${created}条；未改赛事结果、经历、个人资料、奖项、成就或PA。`
    );
  });
}

void runSeed(prisma, main);
