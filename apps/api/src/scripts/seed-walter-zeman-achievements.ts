import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbp00amknm1l3lgxvhy';
const keyword = '41010515';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const achievements = [
  {
    name: '首位获奥地利年度最佳运动员的足球运动员',
    season: '1950',
    externalUrl: 'https://rapidarchiv.at/player-detail.php?id=1491',
    remark:
      '快速官方人物档案明确1950年成为首位获奥地利Sportler des Jahres的足球运动员。这是跨运动项目的年度体育人物评选，不是奥地利足球先生；获奖与首位足球运动员身份合并为一条，不重复计分。'
  },
  {
    name: '入选FIFA世界选拔队',
    season: '1953',
    externalUrl: 'https://rapidarchiv.at/player-detail.php?id=1491',
    remark:
      '快速官方档案明确1953年被征召参加对英格兰的FIFA-Weltauswahl。保守记录入选历史世界选拔队，不等同FIFA年度最佳阵容、FIFPRO或IFFHS年度阵容，不套现代阵容分值。'
  },
  {
    name: '长期保持奥地利国家队门将出场纪录',
    season: '1952-1978',
    externalUrl: 'https://www.rsssf.org/miscellaneous/zeman-intl.html',
    remark:
      'RSSSF国家队逐场档案记载：自1952-03-23追平Peter Platzer的门将纪录起保持纪录，至1978-06-18被Friedl Koncilia超越，泽曼最终代表奥地利出场41次。起点是追平，不宣称当日已独占；仅限奥地利成年国家队门将，不是全位置出场纪录，不额外增加出场数据或积分。'
  },
  {
    name: 'IFFHS世纪门将评选欧洲第26、奥地利第2',
    season: '20世纪评选',
    externalUrl: 'https://www.rsssf.org/miscellaneous/iffhs-century.html',
    remark:
      'RSSSF转载IFFHS世纪评选：欧洲门将榜Walter Zeman第26、19票；奥地利子榜列Rudi Hiden第一、泽曼第二、Michael Konsel第三。奥地利榜从欧洲榜筛出，合并一条历史排名成就，不当成两次独立获奖；不误用Walter Zenga的世界第20名，不套年度世界最佳门将奖分值。'
  },
  {
    name: '维也纳街道以其命名',
    season: '2009',
    externalUrl: 'https://www.geschichtewiki.wien.gv.at/Walter-Zeman-Gasse',
    remark:
      '维也纳市史资料明确：第22区Walter-Zeman-Gasse以其命名，文化与科学委员会命名决议日期为2009-05-05。Simple Wikipedia此前记2010年4月，保留来源分歧并采用官方市史命名决议日期；不将2010年日期无依据解释为揭幕时间。纪念性成就仅展示、不计分。'
  }
].map((row, index) => ({
  ...row,
  score: 0,
  isScoring: false,
  sortOrder: 10 + index,
  remark: `用户确认本批五项成就仅展示、不计分。${row.remark}`
}));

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
  assert.equal(achievements.length, 5);
  assert.equal(new Set(achievements.map((row) => row.name)).size, 5);
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, keyword);
  assert.equal(before.chineseName, '沃尔特·泽曼');
  assert.equal(before.englishName, 'Walter Zeman');
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  const listBefore = (await service.findHonorListSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline && listBefore);
  assert.equal(baseline.totalScore, 61.45);
  assert.equal(baseline.teamHonorCount, 20);
  assert.equal(baseline.teamHonorScore, 55.45);
  assert.equal(baseline.awardCount, 6);
  assert.equal(baseline.personalAwardScore, 6);
  assert.equal(baseline.achievementScore, 0);

  const created = await prisma.$transaction(async (tx) => {
    assert.deepEqual(
      await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
      before,
      '读取后数据变化，停止以免覆盖人工维护'
    );
    assert.ok(
      before.honors.every((row) => achievements.some((seed) => seed.name === row.name)),
      '存在清单外成就，先核对避免重复录入'
    );
    let count = 0;
    for (const achievement of achievements) {
      const matches = before.honors.filter((row) => row.name === achievement.name);
      assert.ok(matches.length <= 1, '不得重复录入成就');
      if (matches[0]) {
        for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
          assert.equal(matches[0][key], achievement[key], '不覆盖人工维护成就');
      } else if (verifyOnly) assert.fail(`成就缺失：${achievement.name}`);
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
      '只新增成就，基础资料、经历、国籍、奖杯、奖项、缓存和全部PA字段必须保持不变'
    );
    if (!validateOnly) assert.equal(after.honors.length, 5);
    return count;
  });

  const summary = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  const listAfter = (await service.findHonorListSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.deepEqual(summary, baseline, '仅展示成就不得影响荣誉汇总及统计');
  assert.deepEqual(listAfter, listBefore, '仅展示成就不得影响计分荣誉清单');
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    assert.equal(detail.honors.length, 5);
    for (const achievement of achievements) {
      const row = detail.honors.find((item) => item.name === achievement.name);
      assert.ok(row);
      for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
        assert.equal(row[key], achievement[key]);
      assert.ok(!JSON.stringify(listAfter!.cells).includes(achievement.name));
    }
    assert.equal(detail.teamHonors.length, 20);
    assert.equal(detail.personalHonors.length, 6);
    assert.equal(detail.honorScore, 61.45);
    assert.equal(detail.pa, before.pa);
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
