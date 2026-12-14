import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const uid = '23038737';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const romaFacts = 'https://www.asroma.com/en/news/45375/aldair-at-50-13-facts-you-need-to-know';
const achievements = [
  {
    name: '入选罗马历史最佳十一人（利德霍尔姆评选）',
    season: '1997',
    externalUrl: romaFacts,
    remark:
      '罗马官方专题第5条和本人名人堂档案记载，利德霍尔姆于1997年将阿尔代尔选入罗马历史最佳十一人。这是名帅个人历史评选，不是年度最佳阵容，也不扩大为俱乐部全体球迷或全球历史评选。补充来源：https://www.asroma.com/it/club/storia/hall-of-fame/15264/aldair',
    sortOrder: 10
  },
  {
    name: '入选FIFA世界联队参加SOS儿童村慈善赛',
    season: '2000',
    externalUrl: 'https://www.rsssf.org/miscellaneous/fifa-xi.html',
    remark:
      'RSSSF完整阵容列明阿尔代尔参加2000-08-16马赛FIFA世界联队1-5法国的SOS儿童村慈善赛。属于单场邀请阵容，不是FIFA/FIFPRO或《世界足球》年度最佳阵容，不新增个人竞技奖项，不计入巴西成年国家队出场。',
    sortOrder: 11
  },
  {
    name: '罗马6号球衣退役纪念及恢复使用',
    season: '2003-2013',
    externalUrl: romaFacts,
    remark:
      '罗马官方专题第12条记载，阿尔代尔2003年离队后俱乐部封存6号球衣，2013年经本人同意由斯特罗曼使用。2003-2013表示封存到恢复使用的时期，不是连续获奖年份，不表述为永久退役，也不拆成两次荣誉。补充来源：https://en.wikipedia.org/wiki/Aldair',
    sortOrder: 12
  },
  {
    name: '金足奖传奇人物',
    season: '2008',
    externalUrl: 'https://en.wikipedia.org/wiki/Golden_Foot#Award_legends',
    remark:
      'Golden Foot Legends历届名单与人物荣誉表均列阿尔代尔于2008年入选传奇人物，属于回顾性生涯表彰。当年金足主奖得主为罗伯托·卡洛斯，不混为同一奖。本轮未直接读取主办方历史原件，保留二手名单来源限制。补充来源：https://en.wikipedia.org/wiki/Aldair#Honours',
    sortOrder: 13
  },
  {
    name: '罗马名人堂首届入选者',
    season: '2012',
    externalUrl: 'https://www.asroma.com/it/club/storia/hall-of-fame/15264/aldair',
    remark:
      '罗马官方设有本人名人堂档案；2012年首届十一人名单包含阿尔代尔。属于俱乐部生涯表彰，不是年度竞技奖项。年份与首届名单补充来源：https://en.wikipedia.org/wiki/AS_Roma_Hall_of_Fame；https://en.wikipedia.org/wiki/Aldair#Honours',
    sortOrder: 14
  }
].map((row) => ({
  ...row,
  remark: `2026-12-14用户确认五项成就仅展示、不计分，不改变经历与PA。${row.remark}`,
  score: 0,
  isScoring: false
}));
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const players = await prisma.player.findMany({ where: { uid }, include: snapshotInclude });
  assert.equal(players.length, 1, '阿尔代尔UID必须唯一');
  const before = players[0];
  assert.equal(before.chineseName, '阿尔代尔（Aldair）');
  assert.equal(before.englishName, 'Aldair Nascimento dos Santos');
  const playerId = before.id;
  const service = new PlayersService(prisma);
  const getSummary = async () => {
    const row = (await service.findHonorSummary({ keyword: uid })).items.find(
      (item) => item.id === playerId
    );
    assert.ok(row);
    return row;
  };
  const baseline = await getSummary();
  const created = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: snapshotInclude }),
        before,
        '球员资料已变化，停止以保护人工修改'
      );
      let count = 0;
      for (const achievement of achievements) {
        const matches = before.honors.filter((row) => row.name === achievement.name);
        assert.ok(matches.length <= 1, `成就重复：${achievement.name}`);
        if (matches[0]) {
          for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
            assert.equal(
              matches[0][key],
              achievement[key],
              `不覆盖已有成就：${achievement.name}/${key}`
            );
        } else if (verifyOnly) assert.fail(`缺少成就：${achievement.name}`);
        else if (!validateOnly) {
          await tx.playerHonor.create({ data: { playerId, ...achievement } });
          count += 1;
        }
      }
      const after = await tx.player.findUniqueOrThrow({
        where: { id: playerId },
        include: snapshotInclude
      });
      assert.equal(after.honors.length, before.honors.length + count);
      for (const honor of before.honors)
        assert.deepEqual(
          after.honors.find((row) => row.id === honor.id),
          honor
        );
      assert.deepEqual(
        { ...after, honors: before.honors },
        before,
        '不得修改基本资料、经历、团队荣誉、奖项和PA'
      );
      return count;
    },
    { timeout: 20000 }
  );
  const summary = await getSummary();
  assert.deepEqual(summary, baseline, '仅展示成就不得改变计分与演算统计');
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    const rows = detail.honors.filter((row) => achievements.some((seed) => seed.name === row.name));
    assert.equal(rows.length, 5);
    assert.ok(rows.every((row) => row.score === 0 && row.isScoring === false));
    assert.equal(detail.teamHonors.length, before.teamHonors.length);
    assert.equal(detail.personalHonors.length, before.awardRecipients.length);
    assert.equal(detail.pa, before.pa);
    assert.equal(detail.honorScore, summary.totalScore);
    const list = (await service.findHonorListSummary({ keyword: uid })).items.find(
      (row) => row.id === playerId
    );
    assert.ok(list);
    assert.equal(list.totalScore, summary.totalScore);
    assert.equal(list.achievementCount, summary.achievementCount);
    for (const row of achievements)
      assert.ok(!JSON.stringify(list.cells).includes(row.name), '仅展示成就不进入计分荣誉清单');
  }
  console.log(
    JSON.stringify({
      mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
      created,
      achievements: achievements.map(({ name, season, score, isScoring }) => ({
        name,
        season,
        score,
        isScoring
      })),
      totalScore: summary.totalScore,
      achievementScore: summary.achievementScore,
      teamHonorCount: summary.teamHonorCount,
      pa: summary.pa
    })
  );
}

void runSeed(prisma, main);
