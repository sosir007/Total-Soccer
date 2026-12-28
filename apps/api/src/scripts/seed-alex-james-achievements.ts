import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjub00l5knqc99caczgc';
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://en.wikipedia.org/wiki/Alex_James_(footballer)#Honours';
const official = 'https://www.arsenal.com/feature/greatest-50-players-46.-alex-james-aFW5j8M6LbQM';
const seeds = [
  {
    name: '英格兰足球名人堂',
    season: '2005',
    externalUrl: official,
    remark:
      '阿森纳官方生涯介绍确认2005年入选国家足球博物馆名人堂，不是英超名人堂。用户确认仅展示0分。'
  },
  {
    name: '苏格兰足球名人堂',
    season: '2005',
    externalUrl: wiki,
    remark:
      '人物页列2005年入选，引用苏格兰名人堂人物页；原始公告尚未独立复核。用户确认按此来源录入，仅展示0分。'
  },
  {
    name: '拉茨流浪者名人堂',
    season: '2013',
    externalUrl: wiki,
    remark:
      '人物页列2013年入选，引用Fife Today报道；俱乐部原始公告尚未独立复核。用户确认按此来源录入，仅展示0分。'
  },
  {
    name: '阿森纳历史50大球员第46名',
    season: '2008',
    externalUrl: official,
    remark:
      '阿森纳官方说明为2008年注册球迷投票，页面2017年为发布日期。不是历史最佳球员第一名，不作竞技年度奖。用户确认仅展示0分。'
  }
].map((row, index) => ({ ...row, score: 0, isScoring: false, sortOrder: (index + 1) * 10 }));

const include = {
  careers: true,
  teamHonors: true,
  awardRecipients: true,
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: true
};
async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, '9000000008');
      assert.equal(before.pa, 165);
      assert.equal(before.honorScore, 46.7);
      assert.equal(before.teamHonors.length, 11);
      assert.equal(before.awardRecipients.length, 0);
      const service = new PlayersService(tx as unknown as PrismaService);
      const baseline = await service.findHonorSummary({ keyword: '9000000008' });
      const listBefore = await service.findHonorListSummary({ keyword: '9000000008' });
      for (const data of seeds) {
        const matches = before.honors.filter(
          (row) => row.name === data.name && row.season === data.season
        );
        assert.ok(matches.length <= 1);
        if (matches[0])
          for (const [key, value] of Object.entries(data))
            assert.equal(matches[0][key as keyof typeof data], value);
        else {
          assert.ok(!verifyOnly, `${data.name}缺失`);
          await tx.playerHonor.create({ data: { playerId, ...data } });
        }
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.honors.length, 4);
      for (const row of before.honors)
        assert.deepEqual(
          after.honors.find((item) => item.id === row.id),
          row
        );
      assert.deepEqual(
        { ...after, honors: before.honors },
        before,
        '仅补4条成就，其他资料及积分不变'
      );
      assert.deepEqual(await service.findHonorSummary({ keyword: '9000000008' }), baseline);
      assert.deepEqual(await service.findHonorListSummary({ keyword: '9000000008' }), listBefore);
    },
    { timeout: 30000 }
  );
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.honors.length, 4);
  for (const seed of seeds) {
    const row = detail.honors.find(
      (item) => item.name === seed.name && item.season === seed.season
    );
    assert.ok(row && row.score === 0 && row.isScoring === false);
  }
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '录入',
        achievements: detail.honors.map((row) => ({
          name: row.name,
          season: row.season,
          score: row.score,
          isScoring: row.isScoring
        })),
        totalScore: detail.honorScore,
        pa: detail.pa
      },
      null,
      2
    )
  );
}
void runSeed(prisma, main);
