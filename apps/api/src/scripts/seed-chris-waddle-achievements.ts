import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbo00akknm1gyccxi3u';
const keyword = '41048766';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const achievements = [
  {
    name: '入选托特纳姆热刺名人堂',
    season: '2009',
    externalUrl:
      'https://www.tottenhamhotspur.com/news/1032068/hall-of-fame-special-on-spurs-tv-online',
    remark:
      '热刺官方2009-02-13报道明确本人和保罗·阿伦于本周入选俱乐部名人堂。仅记录2009年，不把报道日当仪式日期，不混为英格兰国家足球博物馆名人堂。'
  },
  {
    name: '入选FIFA世界联队参加UNICEF慈善赛',
    season: '1991',
    externalUrl: 'https://www.rsssf.org/miscellaneous/fifa-xi.html',
    remark:
      '1991-10-08慕尼黑，FIFA世界联队1-3德国，RSSSF完整比赛名单列有本人。属于历史选拔队及慈善赛经历，不是FIFA、FIFPRO、IFFHS或World Soccer年度最佳阵容奖，不重复建立计分奖项。'
  },
  {
    name: '劳斯杯并列历史出场最多球员',
    season: '1985-1989',
    externalUrl: 'https://en.wikipedia.org/wiki/Rous_Cup',
    remark:
      '共出场8次，与Roy Aitken及Alex McLeish并列。1985、1986各1场，1987、1988、1989各2场，逐场记录可复核；仅限劳斯杯，不是国家队整体出场纪录。不新建劳斯杯赛事或追加冠军名次。复核来源：https://www.rsssf.org/miscellaneous/waddle-intl.html'
  },
  {
    name: '1986世界杯八强成员',
    season: '1986',
    externalUrl: 'https://www.rsssf.org/miscellaneous/waddle-intl.html',
    remark:
      '英格兰进入1986世界杯八强，本人正赛出场4次，分别对葡萄牙、摩洛哥、波兰、阿根廷；未参加对巴拉圭的八分之一决赛。不写成踢满球队全部5场，不作为季军、殿军或其他团队奖杯名次。'
  }
].map((row, index) => ({
  ...row,
  score: 0,
  isScoring: false,
  sortOrder: 11 + index,
  remark: `用户确认本批四项成就仅展示、不计分。${row.remark}`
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
  assert.equal(achievements.length, 4);
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, keyword);
  assert.equal(before.chineseName, '克里斯·瓦德尔');
  assert.equal(before.englishName, 'Chris Waddle');
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  const listBefore = (await service.findHonorListSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline && listBefore);
  assert.equal(baseline.totalScore, 53.57);
  assert.equal(baseline.teamHonorCount, 11);
  assert.equal(baseline.awardCount, 7);
  assert.equal(baseline.achievementScore, 0);
  const regional = before.honors.filter((row) => row.name === '英格兰东北地区FWA年度最佳球员');
  assert.equal(regional.length, 1);
  assert.equal(regional[0].score, 0);
  assert.equal(regional[0].isScoring, false);

  const created = await prisma.$transaction(async (tx) => {
    assert.deepEqual(
      await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
      before,
      '读取后资料变化，停止以免覆盖人工维护'
    );
    assert.ok(
      before.honors.every(
        (row) =>
          row.name === regional[0].name || achievements.some((seed) => seed.name === row.name)
      ),
      '发现清单外成就，先核对避免重复'
    );
    let count = 0;
    for (const achievement of achievements) {
      const matches = before.honors.filter((row) => row.name === achievement.name);
      assert.ok(matches.length <= 1, '不得重复录入成就');
      if (matches[0]) {
        for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
          assert.equal(
            matches[0][key],
            achievement[key],
            `不覆盖人工维护：${achievement.name}/${key}`
          );
      } else if (verifyOnly) assert.fail(`缺少成就：${achievement.name}`);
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
      '仅新增四条不计分成就，已有成就、经历、奖杯、奖项、基础资料、缓存及PA不变'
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
  assert.deepEqual(summary, baseline, '仅展示成就不得影响荣誉汇总');
  assert.deepEqual(listAfter, listBefore, '仅展示成就不得影响计分清单');
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    assert.equal(detail.honors.length, 5);
    for (const achievement of achievements) {
      const matches = detail.honors.filter((row) => row.name === achievement.name);
      assert.equal(matches.length, 1);
      for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
        assert.equal(matches[0][key], achievement[key]);
      assert.ok(!JSON.stringify(listAfter!.cells).includes(achievement.name));
    }
    assert.equal(detail.personalHonors.length, 7);
    assert.equal(detail.teamHonors.length, 11);
    assert.equal(detail.honorScore, 53.57);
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
