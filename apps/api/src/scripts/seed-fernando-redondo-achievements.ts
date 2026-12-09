import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const uid = '41011442';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const achievements = [
  {
    name: 'EFE评选西甲十年最佳伊比利亚美洲球员',
    season: '1990-1999',
    score: 1,
    isScoring: true,
    externalUrl: 'https://www.clarin.com/deportes/libreta-apuntes_0_BJBby-txRFg.html',
    remark:
      'Clarín于2001-01-20的Premio para Redondo段报道，雷东多因皇马时期表现将获EFE过去十年西甲最佳Iberoamericano奖。1990-1999为评选时期，2001为授奖报道年份；已读报道是授奖预告，不冒充授奖典礼记录。评选限定伊比利亚美洲球员，不是西甲全体球员或全球十年最佳，也不是1999单年EFE奖。2026-12-09用户确认作为跨十年综合最佳成就计1分，仅此项目，不自动扩展其他区域评选。',
    sortOrder: 1
  },
  {
    name: '入选阿根廷足协历史最佳阵容',
    season: '2016',
    score: 0,
    isScoring: false,
    externalUrl: 'https://as.com/futbol/2016/01/04/internacional/1451911674_640112.html',
    remark:
      'AS于2016-01-04报道AFA邀请阿根廷足坛人士评选历史十一人，4-3-3中场为Brindisi、Redondo、Maradona，雷东多确实入选首发十一人。年份采用已读报道年份；人物条目另写2015，原AFA旧文存档未能读取，不断言原始评选一定始于2016。国家历史阵容不自动套世界或洲际历史阵容分值。2026-12-09用户确认仅展示0分。',
    sortOrder: 10
  },
  {
    name: '入选FIFA世界联队参加慈善赛',
    season: '1996',
    score: 0,
    isScoring: false,
    externalUrl: 'https://www.rsssf.org/miscellaneous/fifa-xi.html',
    remark:
      'RSSSF列1996-07-14在Giants Stadium举行的FIFA世界联队1比2巴西国奥慈善赛，世界联队阵容包含Fernando Redondo，赛事支持SOS儿童村。属于单场世界联队入选，不是FIFPRO年度最佳阵容、世界杯全明星或阿根廷成年国家队比赛，不增加国家队出场。2026-12-09用户确认仅展示0分。',
    sortOrder: 11
  },
  {
    name: '《马卡报》读者评选皇马历史最佳外援阵容',
    season: '2013',
    score: 0,
    isScoring: false,
    externalUrl: 'https://www.marca.com/2013/04/11/en/football/real_madrid/1365709938.html',
    remark:
      "MARCA于2013-04-11的The best foreign eleven in Real Madrid's history原文明确为读者投票，雷东多入选中场。不是皇马官方历史评选，也不是年度媒体最佳阵容。2026-12-09用户确认仅展示0分，不按媒体附加奖计分。",
    sortOrder: 12
  },
  {
    name: '《马卡报》读者评选皇马历史最佳阵容',
    season: '2017',
    score: 0,
    isScoring: false,
    externalUrl:
      'https://www.marca.com/en/football/real-madrid/2017/12/22/5a3cd3b2e2704e9a598b45a5.html',
    remark:
      'MARCA于2017-12-22的Readers pick their all-time Real Madrid XI原文明确为读者评选，3-4-3中场含Fernando Redondo。不是皇马官方或全球历史最佳阵容。2026-12-09用户确认仅展示0分，不按媒体附加奖计分。',
    sortOrder: 13
  }
];
const snapshotInclude = {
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
  assert.equal(baseline.length, 1);
  const result = await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid }, include: snapshotInclude });
    assert.equal(players.length, 1, '雷东多UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '费尔南多·雷东多');
    assert.equal(player.englishName, 'Fernando Redondo');
    let created = 0;
    let addedScore = 0;
    for (const achievement of achievements) {
      const matches = player.honors.filter((honor) => honor.name === achievement.name);
      assert.ok(matches.length <= 1, `重复成就：${achievement.name}`);
      const existing = matches[0];
      if (existing) {
        for (const key of Object.keys(achievement) as Array<keyof typeof achievement>) {
          assert.equal(existing[key], achievement[key], `成就字段冲突：${achievement.name}/${key}`);
        }
      } else if (verifyOnly) assert.fail(`尚未录入：${achievement.name}`);
      else if (!validateOnly) {
        await tx.playerHonor.create({ data: { playerId: player.id, ...achievement } });
        created += 1;
        addedScore += achievement.score;
      }
    }
    const after = await tx.player.findUniqueOrThrow({
      where: { id: player.id },
      include: snapshotInclude
    });
    assert.equal(after.honors.length, player.honors.length + created);
    for (const honor of player.honors) {
      assert.deepEqual(
        after.honors.find((saved) => saved.id === honor.id),
        honor
      );
    }
    assert.deepEqual({ ...after, honors: player.honors }, player);
    return { player, created, addedScore };
  });
  if (validateOnly) {
    console.log('预检通过：5项成就，1项计1分、4项仅展示；未写入。');
    return;
  }

  const row = (await service.findHonorSummary({ keyword: uid })).items[0];
  const detail = await service.findOne(result.player.id);
  const list = (await service.findHonorListSummary({ keyword: uid })).items[0];
  const records = detail.honors.filter((honor) =>
    achievements.some((seed) => seed.name === honor.name)
  );
  assert.equal(records.length, 5);
  assert.equal(records.filter((honor) => honor.isScoring).length, 1);
  assert.equal(row.achievementScore, baseline[0].achievementScore + result.addedScore);
  assert.equal(row.achievementCount, baseline[0].achievementCount + result.addedScore);
  assert.equal(row.personalAwardScore, baseline[0].personalAwardScore);
  assert.equal(row.awardCount, baseline[0].awardCount);
  assert.equal(row.teamHonorScore, baseline[0].teamHonorScore);
  assert.equal(row.teamHonorCount, baseline[0].teamHonorCount);
  assert.equal(
    Math.round((row.totalScore - baseline[0].totalScore) * 100),
    result.addedScore * 100
  );
  assert.equal(detail.honorScore, row.totalScore);
  assert.equal(list.totalScore, row.totalScore);
  assert.equal(list.achievementCount, row.achievementCount);
  assert.match(JSON.stringify(list.cells), /EFE评选西甲十年最佳/);
  for (const achievement of achievements.filter((honor) => !honor.isScoring)) {
    assert.ok(!JSON.stringify(list.cells).includes(achievement.name), '仅展示成就不能进入荣誉清单');
  }
  if (!verifyOnly && result.player.honorScore !== row.awardScore) {
    await prisma.player.update({
      where: { id: result.player.id },
      data: { honorScore: row.awardScore }
    });
  }
  const saved = await prisma.player.findUniqueOrThrow({
    where: { id: result.player.id },
    include: snapshotInclude
  });
  assert.equal(saved.honorScore, row.awardScore);
  assert.deepEqual(
    {
      ...saved,
      honorScore: result.player.honorScore,
      updatedAt: result.player.updatedAt,
      honors: result.player.honors
    },
    result.player
  );
  console.log(
    JSON.stringify(
      {
        created: result.created,
        achievements: records.map(({ name, season, score, isScoring }) => ({
          name,
          season,
          score,
          isScoring
        })),
        achievementScore: row.achievementScore,
        teamHonorScore: row.teamHonorScore,
        personalAwardScore: row.personalAwardScore,
        totalScore: row.totalScore,
        pa: saved.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
