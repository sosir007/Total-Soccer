import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const guardian =
  'https://www.theguardian.com/football/2023/may/17/hugo-sanchez-38-goals-real-madrid-first-touch-erling-haaland-manchester-city';
const achievements = [
  {
    name: 'IFFHS二十世纪中北美及加勒比海最佳球员',
    season: '1999',
    isScoring: true,
    externalUrl: 'https://www.rsssf.org/miscellaneous/iffhs-century.html#cnpoy',
    remark:
      'IFFHS世纪评选中北美区第一、墨西哥第一、世界第26。国家榜为洲际榜国家子榜，三个范围合并为一条，按用户确认计1分，不拆分重复加分。',
    sortOrder: 1
  },
  {
    name: '入选IFFHS中北美及加勒比海历史最佳阵容',
    season: '2021',
    isScoring: true,
    externalUrl:
      'https://espndeportes.espn.com/futbol/nota/_/id/8742974/once-ideal-historia-concacaf-jugadores-destacados-keylor-navas-hugo-sanchez',
    remark:
      'ESPN于2021-06-05报道IFFHS会员投票的历史梦之队，明确桑切斯入选第一阵容中锋。按洲际级权威历史最佳阵容计1分；不与未核实的IFFHS二十世纪阵容混写。',
    sortOrder: 2
  },
  {
    name: '入选FIFA 100',
    season: '2004',
    isScoring: false,
    externalUrl: 'https://en.wikipedia.org/wiki/FIFA_100#Players',
    remark:
      '贝利为FIFA百年纪念评选的在世伟大球员名单，实际共125人，名单明确列本人；不是排名或年度奖，仅展示、不计分。',
    sortOrder: 10
  },
  {
    name: '入选国际足球名人堂（帕丘卡）',
    season: '2011',
    isScoring: false,
    externalUrl: 'https://salondelafamadelfutbol.com/investiduras',
    remark:
      '国际足球名人堂官方Generación 2011首届名单Nacionales第8位为Hugo Sánchez，编号不是评选排名。不写为FIFA官方年度奖；仅展示、不计分。',
    sortOrder: 11
  },
  {
    name: '入选万事达卡中北美世纪最佳阵容',
    season: '1998',
    isScoring: false,
    externalUrl:
      'https://web.archive.org/web/20161005115509/http://www.socceramerica.com/article/18669/balboa-ramos-named-to-concacaf-team-of-the-centu.html',
    remark:
      'Soccer America于1998-05-14报道MasterCard CONCACAF Team of the Century，前锋名单含Hugo Sanchez。保留MasterCard主办身份，不写成足联官方或IFFHS阵容；按用户确认仅展示、不计分。',
    sortOrder: 12
  },
  {
    name: '五次西甲皮奇奇奖，其中连续四季获奖',
    season: '1984-85至1989-90',
    isScoring: false,
    externalUrl: guardian,
    remark:
      '获奖赛季为1984-85、1985-86、1986-87、1987-88、1989-90，四连庄为1984-85至1987-88。已有五条逐季奖项计分，此处为生涯累计成就，仅展示，不重复加分。',
    sortOrder: 13
  },
  {
    name: '西甲单季38球，全部一次触球完成',
    season: '1989-90',
    isScoring: false,
    externalUrl: guardian,
    remark:
      '《卫报》2023-05-17专题确认该赛季38个联赛进球全部以一次触球完成，当时追平萨拉的单季38球纪录。不是现行西甲单季纪录；仅展示，不与金靴奖重复加分。',
    sortOrder: 14
  },
  {
    name: '西甲生涯234球',
    season: '1981-1994',
    isScoring: false,
    externalUrl: 'https://www.bdfutbol.com/en/j/j1040.html',
    remark:
      '西甲联赛口径：马德里竞技54球、皇家马德里164球、巴列卡诺16球，合计234球。与经历表全部正式赛事进球口径不同，不修改经历；不固定写会变化的历史排名，仅展示、不计分。',
    sortOrder: 15
  },
  {
    name: '皇家马德里正式比赛208球',
    season: '1985-1992',
    isScoring: false,
    externalUrl: 'https://www.realmadrid.com/en-US/the-club/history/football-legends/hugo-sanchez',
    remark:
      '皇家马德里官方传奇档案确认282场正式比赛208球，属于俱乐部生涯里程碑；不另拆皇马传奇身份或历史射手排名重复录入，仅展示、不计分。',
    sortOrder: 16
  }
];

async function main() {
  const playerId = await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid: '5660995' } });
    assert.equal(players.length, 1, '球员UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '乌戈·桑切斯');
    const protectedBefore = {
      player,
      careers: await tx.playerCareer.findMany({
        where: { playerId: player.id },
        orderBy: { id: 'asc' }
      }),
      awards: await tx.awardRecipient.findMany({
        where: { playerId: player.id },
        orderBy: { id: 'asc' }
      }),
      trophies: await tx.playerTeamHonor.findMany({
        where: { playerId: player.id },
        orderBy: { id: 'asc' }
      })
    };
    let created = 0;
    for (const achievement of achievements) {
      const existing = await tx.playerHonor.findMany({
        where: { playerId: player.id, name: achievement.name, season: achievement.season }
      });
      assert.ok(existing.length <= 1, `重复成就：${achievement.name}`);
      if (existing[0]) {
        assert.equal(existing[0].isScoring, achievement.isScoring, '计分状态冲突，保留人工记录');
        assert.equal(existing[0].score, 1, '分值冲突，保留人工记录');
      } else if (verifyOnly) assert.fail(`尚未录入：${achievement.name}`);
      else if (!validateOnly) {
        await tx.playerHonor.create({ data: { playerId: player.id, score: 1, ...achievement } });
        created++;
      }
      console.log(
        `${achievement.season} ${achievement.name} ${achievement.isScoring ? '1分' : '仅展示'}`
      );
    }
    assert.deepEqual(
      await tx.player.findUniqueOrThrow({ where: { id: player.id } }),
      protectedBefore.player
    );
    assert.deepEqual(
      await tx.playerCareer.findMany({ where: { playerId: player.id }, orderBy: { id: 'asc' } }),
      protectedBefore.careers
    );
    assert.deepEqual(
      await tx.awardRecipient.findMany({ where: { playerId: player.id }, orderBy: { id: 'asc' } }),
      protectedBefore.awards
    );
    assert.deepEqual(
      await tx.playerTeamHonor.findMany({ where: { playerId: player.id }, orderBy: { id: 'asc' } }),
      protectedBefore.trophies
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}：目标9条，新增${created}条。`
    );
    return player.id;
  });
  if (validateOnly) return;

  const service = new PlayersService(prisma);
  const summary = await service.findHonorSummary({ keyword: '5660995' });
  assert.equal(summary.items.length, 1);
  const row = summary.items[0];
  assert.equal(row.achievementCount, 2);
  assert.equal(row.achievementScore, 2);
  assert.equal(row.personalAwardScore, 19.15);
  assert.equal(row.awardCount, 21);
  assert.equal(row.teamHonorScore, 114.05);
  assert.equal(row.totalScore, 135.2);
  const detail = await service.findOne(playerId);
  assert.equal(detail.honors.length, 9);
  assert.equal(detail.honors.filter((honor) => !honor.isScoring).length, 7);
  assert.equal(detail.pa, 179);
  if (!verifyOnly) {
    const current = await prisma.player.findUniqueOrThrow({ where: { id: playerId } });
    if (current.honorScore !== row.awardScore) {
      await prisma.player.update({ where: { id: playerId }, data: { honorScore: row.awardScore } });
    }
  }
  assert.equal(
    (await prisma.player.findUniqueOrThrow({ where: { id: playerId } })).honorScore,
    21.15
  );
  console.log('回读通过：成就9条，2条计分共2分、7条仅展示；总荣誉分135.2，PA179不变。');
}

void runSeed(prisma, main);
