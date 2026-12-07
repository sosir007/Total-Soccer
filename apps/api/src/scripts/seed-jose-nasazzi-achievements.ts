import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const achievements = [
  {
    name: '首位世界杯冠军队长',
    season: '1930',
    externalUrl: 'https://en.wikipedia.org/wiki/Jos%C3%A9_Nasazzi#Career',
    remark:
      '纳萨兹作为队长率乌拉圭赢得1930年首届世界杯，并在决赛出场。这是历史里程碑，仅展示、不计分；已关联1930世界杯冠军，不通过成就重复加分。',
    sortOrder: 10
  },
  {
    name: '《法国足球》世界杯百大球员第56名',
    season: '1994',
    externalUrl: 'https://www.rsssf.org/miscellaneous/ff-wc100.html',
    remark:
      '《法国足球》在1994年世界杯前出版《世界杯百大英雄》特刊，评价1930-1990年的世界杯表现，纳萨兹列第56名。不是整个生涯的全球百大榜；仅展示、不计分，不套用《世界足球》1999最终百大统一1分的特殊规则。',
    sortOrder: 11
  },
  {
    name: 'IFFHS二十世纪南美最佳球员并列第26名（乌拉圭第7）',
    season: '1999',
    externalUrl: 'https://www.rsssf.org/miscellaneous/iffhs-century.html#sampoy',
    remark:
      'IFFHS世纪评选南美榜中12票，与安赫尔·拉布鲁纳、尼尔顿·桑托斯、罗纳尔多并列第26。乌拉圭第7来自同一洲际榜的国家子榜，合并一条，不重复计数；不是南美或乌拉圭世纪最佳第一名。仅展示、不计分。',
    sortOrder: 12
  }
].map((achievement) => ({ ...achievement, score: 0, isScoring: false }));

async function main() {
  const playerId = await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid: '41016118' } });
    assert.equal(players.length, 1, '球员UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '何塞·纳萨兹');
    assert.equal(player.englishName, 'José Nasazzi');
    const before = {
      careers: await tx.playerCareer.findMany({
        where: { playerId: player.id },
        orderBy: { id: 'asc' }
      }),
      trophies: await tx.playerTeamHonor.findMany({
        where: { playerId: player.id },
        orderBy: { id: 'asc' }
      }),
      awards: await tx.awardRecipient.findMany({
        where: { playerId: player.id },
        orderBy: { id: 'asc' }
      }),
      achievements: await tx.playerHonor.findMany({ where: { playerId: player.id } })
    };
    const scoring = before.achievements.filter((honor) => honor.isScoring);
    assert.equal(scoring.length, 1);
    assert.equal(scoring[0].name, '《世界足球》二十世纪百大球员并列第75名');
    assert.equal(scoring[0].score, 1);
    let created = 0;
    for (const achievement of achievements) {
      const matches = before.achievements.filter((honor) => honor.name === achievement.name);
      assert.ok(matches.length <= 1, `重复成就：${achievement.name}`);
      const existing = matches[0];
      if (existing) {
        assert.equal(existing.season, achievement.season, '人工记录冲突时停止');
        assert.equal(existing.isScoring, false);
        assert.equal(existing.score, 0);
      } else if (verifyOnly) assert.fail(`成就尚未录入：${achievement.name}`);
      else if (!validateOnly) {
        await tx.playerHonor.create({ data: { playerId: player.id, ...achievement } });
        created += 1;
      }
    }
    if (!validateOnly) {
      const after = await tx.playerHonor.findMany({ where: { playerId: player.id } });
      assert.equal(after.length, 4);
      for (const honor of before.achievements) {
        assert.deepEqual(
          after.find((saved) => saved.id === honor.id),
          honor,
          '保留已有成就'
        );
      }
    }
    assert.deepEqual(await tx.player.findUniqueOrThrow({ where: { id: player.id } }), player);
    assert.deepEqual(
      await tx.playerCareer.findMany({ where: { playerId: player.id }, orderBy: { id: 'asc' } }),
      before.careers
    );
    assert.deepEqual(
      await tx.playerTeamHonor.findMany({ where: { playerId: player.id }, orderBy: { id: 'asc' } }),
      before.trophies
    );
    assert.deepEqual(
      await tx.awardRecipient.findMany({ where: { playerId: player.id }, orderBy: { id: 'asc' } }),
      before.awards
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：3条仅展示成就，新增${created}条。`
    );
    return player.id;
  });
  if (validateOnly) return;

  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  assert.equal(detail.honors.length, 4);
  assert.equal(detail.honors.filter((honor) => !honor.isScoring).length, 3);
  assert.equal(detail.pa, 179);
  assert.equal(detail.honorScore, 99.92);
  const summary = await service.findHonorSummary({ keyword: '41016118' });
  assert.equal(summary.items.length, 1);
  const row = summary.items[0];
  assert.equal(row.achievementCount, 1);
  assert.equal(row.achievementScore, 1);
  assert.equal(row.personalAwardScore, 14.3);
  assert.equal(row.teamHonorCount, 13);
  assert.equal(row.teamHonorScore, 84.62);
  assert.equal(row.totalScore, 99.92);
  assert.equal(row.scoreDetails.achievement.length, 1);
  const list = await service.findHonorListSummary({ keyword: '41016118' });
  assert.equal(list.items.length, 1);
  assert.equal(list.items[0].achievementCount, 1);
  assert.equal(list.items[0].totalScore, 99.92);
  console.log('详情及荣誉统计通过：成就4条，1条计分共1分、3条仅展示；总分99.92、PA179均不变。');
}

void runSeed(prisma, main);
