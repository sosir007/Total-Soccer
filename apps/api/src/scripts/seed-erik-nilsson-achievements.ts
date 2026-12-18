import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjrw00ibknqcr5fyzoze';
const keyword = 'Erik Nilsson';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const achievements = [
  {
    name: '入选瑞典足球名人堂',
    season: '2003',
    externalUrl: 'https://svenskelitfotboll.se/svensk-fotbolls-hall-of-fame/',
    remark:
      '瑞典职业足球组织SEF名单确认SFS名人堂成员编号7为Erik Nilsson (MFF)。2003首批入选年份由瑞典语人物资料及瑞典足协首批名人堂页面官方检索摘要交叉支持；足协全文访问受限，不冒称全文已读。SFS为瑞典足球历史与统计组织，不是旧金山电影名人堂。补充：https://www.svenskfotboll.se/nyheter/svff/2018/4/hof/selektion-nr-1/；https://sv.wikipedia.org/wiki/Erik_Nilsson_(fotbollsspelare)'
  },
  {
    name: '跨越第二次世界大战参加两届世界杯',
    season: '1938、1950',
    externalUrl: 'https://www.fifamuseum.com/es/explorar/fifamuseumplus/blog/Playing-in-a-World-C',
    remark:
      'FIFA博物馆明确尼尔森与瑞士Alfred (Fredy) Bickel是仅有的两名在二战前后世界杯正赛均出场的球员。本人1938年对巴西季军赛首秀，1950年以队长身份参赛；不是唯一一人，不称1938至1950连续每届参赛，1942及1946世界杯停办。历史经历成就仅展示，不重复增加世界杯奖杯或阵容分。'
  },
  {
    name: '两届奥运会获得金牌与铜牌',
    season: '1948、1952',
    externalUrl: 'https://olympicteamsweden.se/idrottare/idrottare/e/erik-nilsson.html',
    remark:
      '瑞典奥委会及Olympedia确认1948伦敦男足金牌、1952赫尔辛基男足铜牌，合计一金一铜。保守记录本人两届奖牌，不宣称世界唯一，不把普通奖杯累计描述另作计分。1948瑞典队长为Birger Rosengren，不能写为尼尔森以队长身份夺冠。补充：https://www.olympedia.org/athletes/27271；https://olympicteamsweden.se/idrottare/idrottare/b/birger-rosengren.html'
  }
].map((row, index) => ({
  ...row,
  score: 0,
  isScoring: false,
  sortOrder: 10 + index,
  remark: `2026-12-17用户确认本批三项成就仅展示、不计分。${row.remark}`
}));
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(before.uid, '9000000005');
  assert.equal(before.chineseName, '埃里克·尼尔森');
  assert.equal(before.englishName, keyword);
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  const listBefore = (await service.findHonorListSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline && listBefore);
  assert.equal(baseline.totalScore, 68.7);
  assert.equal(baseline.teamHonorCount, 19);
  assert.equal(baseline.awardCount, 2);
  const created = await prisma.$transaction(async (tx) => {
    assert.deepEqual(
      await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: snapshotInclude }),
      before,
      '数据已变化，停止以免覆盖人工维护'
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
    const after = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    assert.equal(after.honors.length, before.honors.length + count);
    for (const row of before.honors)
      assert.deepEqual(
        after.honors.find((item) => item.id === row.id),
        row
      );
    assert.deepEqual(
      { ...after, honors: before.honors },
      before,
      '只新增成就，不改基础资料、经历、奖杯、奖项、统计或PA'
    );
    return count;
  });
  const summary = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  const listAfter = (await service.findHonorListSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.deepEqual(summary, baseline, '仅展示成就不得影响分数及统计');
  assert.deepEqual(listAfter, listBefore, '仅展示成就不得影响计分荣誉清单');
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    const saved = detail.honors.filter((row) =>
      achievements.some((seed) => seed.name === row.name)
    );
    assert.equal(saved.length, 3);
    for (const achievement of achievements) {
      const row = saved.find((item) => item.name === achievement.name)!;
      for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
        assert.equal(row[key], achievement[key]);
      assert.ok(!JSON.stringify(listAfter!.cells).includes(achievement.name));
    }
    assert.equal(detail.teamHonors.length, 19);
    assert.equal(detail.personalHonors.length, 2);
    assert.equal(detail.honorScore, 68.7);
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
