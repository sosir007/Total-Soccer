import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbj00agknm1wiuzq21r';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const achievements = [
  {
    name: '帕尔梅拉斯102球冠军攻击线的主要组织者',
    season: '1996',
    score: 0,
    isScoring: false,
    externalUrl: 'https://www.palmeiras.com.br/craques/djalminha/',
    sortOrder: 10,
    remark:
      '用户确认仅展示、不计分。帕尔梅拉斯官方人物档案明确肯定他在1996年保利斯塔锦标赛冠军球队中的组织作用。102球为该届球队总进球，不是本人进球或助攻数；属于生涯贡献摘要，不是独立个人奖项，不与州联赛冠军重复计分。'
  },
  {
    name: '拉科鲁尼亚历史首座西甲冠军的重要成员',
    season: '1999-00',
    score: 0,
    isScoring: false,
    externalUrl: 'https://www.laliga.com/en-GB/news/what-became-of-djalminha',
    sortOrder: 20,
    remark:
      '用户确认仅展示、不计分。西甲官方2014年9月11日人物回顾将他列为1999-00冠军球队的主要成员之一，球队该季首次夺得西甲冠军。属于历史首冠贡献摘要，不是另一次最佳球员评选；冠军奖杯已单独计分，此处不重复加分。'
  }
];
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, '7749188');
  assert.ok(before.chineseName.includes('德贾明哈'));
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  const listBefore = (await service.findHonorListSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline && listBefore);
  assert.equal(baseline.totalScore, 48.54);
  const created = await prisma.$transaction(async (tx) => {
    assert.deepEqual(
      await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
      before,
      '数据已变化，停止以保护人工修改'
    );
    let count = 0;
    for (const achievement of achievements) {
      const matches = before.honors.filter((row) => row.name === achievement.name);
      assert.ok(matches.length <= 1, '成就不得重复');
      if (matches[0]) {
        for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
          assert.equal(matches[0][key], achievement[key], `不覆盖人工成就字段：${key}`);
      } else if (verifyOnly) assert.fail(`${achievement.name}尚未录入`);
      else if (!validateOnly) {
        await tx.playerHonor.create({ data: { playerId, ...achievement } });
        count += 1;
      }
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.equal(after.honors.length, before.honors.length + count);
    for (const row of before.honors)
      assert.deepEqual(
        after.honors.find((item) => item.id === row.id),
        row
      );
    assert.deepEqual(
      { ...after, honors: before.honors },
      before,
      '只增加指定成就，不改球员资料、经历、国籍、奖杯、奖项、统计或PA'
    );
    return count;
  });
  const summary = (await service.findHonorSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  const listAfter = (await service.findHonorListSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  assert.deepEqual(summary, baseline, '仅展示成就不改变计分汇总');
  assert.deepEqual(listAfter, listBefore, '仅展示成就不改变荣誉清单');
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    for (const achievement of achievements) {
      const records = detail.honors.filter((row) => row.name === achievement.name);
      assert.equal(records.length, 1);
      for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
        assert.equal(records[0][key], achievement[key]);
      assert.ok(!JSON.stringify(listAfter!.cells).includes(achievement.name));
    }
    assert.equal(detail.pa, before.pa);
    assert.equal(detail.honorScore, baseline.totalScore);
    const saved = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual({ ...saved, honors: before.honors }, before);
  }
  console.log(
    JSON.stringify(
      {
        mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
        created,
        achievements,
        totalScore: summary!.totalScore,
        achievementScore: summary!.achievementScore,
        pa: before.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
