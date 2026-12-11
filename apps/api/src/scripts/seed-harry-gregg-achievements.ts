import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hb900a6knm1aez0c0gv';
const uid = '41000550';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://www.irishfa.com/news/2020/may/ni-hall-of-fame-harry-gregg';
const achievements = [
  {
    name: '慕尼黑空难救援事迹',
    season: '1958',
    remark:
      '1958-02-06慕尼黑空难后参与救援，从飞机残骸中救助队友和其他乘客，被誉为“慕尼黑英雄”。北爱尔兰足协专题记载其救援事迹；属于人道事迹，不折算球技或PA，不宣称获颁乔治十字勋章或正式FIFA勇敢奖。具体日期保留在备注。',
    sortOrder: 10
  },
  {
    name: '以当时世界纪录门将转会费加盟曼联',
    season: '1957',
    remark:
      '1957年12月从唐卡斯特流浪者转会曼联，北爱尔兰足协专题明确为当时门将世界纪录转会费，不扩大为所有位置球员的世界纪录。足协金额为23750英镑，MUFCInfo为23500英镑，来源存在差异，名称不填具体金额。补充来源：https://www.mufcinfo.com/manupag/a-z_player_archive/a-z_player_archive_pages/gregg_harry.html',
    sortOrder: 11
  },
  {
    name: '获授大英帝国勋章MBE及OBE',
    season: '1995、2019',
    remark:
      '1995年获授MBE，2019年因足球贡献获授OBE，北爱尔兰足协专题明确记载。两次国家授勋合并展示一条，不作为竞技奖项计分，不把年份合并为连续赛事或生涯区间。',
    sortOrder: 12
  }
].map((item) => ({
  ...item,
  score: 0,
  isScoring: false,
  externalUrl: source,
  remark: `${item.remark}2026-12-10用户确认仅展示0分。`
}));
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items;
  const baselineList = (await service.findHonorListSummary({ keyword: uid })).items;
  assert.equal(baseline.length, 1);
  assert.equal(baselineList.length, 1);
  assert.equal(baseline[0].totalScore, 16.9);
  assert.equal(baseline[0].pa, 174);
  const created = await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.equal(before.uid, uid);
    assert.equal(before.chineseName, '哈里·格雷格');
    assert.equal(before.englishName, 'Harry Gregg');
    assert.equal(before.careers.length, 3);
    assert.equal(before.teamHonors.length, 3);
    assert.equal(before.awardRecipients.length, 2);
    let count = 0;
    for (const seed of achievements) {
      const matches = before.honors.filter((row) => row.name === seed.name);
      assert.ok(matches.length <= 1, '成就不得重复');
      if (matches[0]) {
        for (const [key, value] of Object.entries(seed))
          assert.equal(matches[0][key as keyof (typeof matches)[0]], value, '不覆盖人工成就');
      } else if (verifyOnly) assert.fail(`缺少成就：${seed.name}`);
      else if (!validateOnly) {
        await tx.playerHonor.create({ data: { playerId, ...seed } });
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
      '不得改变基本资料、经历、奖杯、奖项、PA或原始参考评分'
    );
    return count;
  });
  assert.deepEqual(
    (await service.findHonorSummary({ keyword: uid })).items,
    baseline,
    '仅展示成就不改变计分矩阵'
  );
  assert.deepEqual(
    (await service.findHonorListSummary({ keyword: uid })).items,
    baselineList,
    '仅展示成就不改变荣誉清单'
  );
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    for (const seed of achievements) {
      const matches = detail.honors.filter((row) => row.name === seed.name);
      assert.equal(matches.length, 1);
      for (const [key, value] of Object.entries(seed))
        assert.equal(matches[0][key as keyof (typeof matches)[0]], value);
    }
    assert.equal(detail.pa, 174);
    assert.equal(detail.honorScore, 16.9);
  }
  console.log(
    JSON.stringify(
      {
        mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
        created,
        achievements: achievements.map(({ name, season, score, isScoring }) => ({
          name,
          season,
          score,
          isScoring
        })),
        totalScore: baseline[0].totalScore,
        pa: baseline[0].pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
