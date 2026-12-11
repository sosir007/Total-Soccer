import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjuq00llknqcohr038tz';
const keyword = 'Adolfo Baloncieri';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const achievements = [
  {
    name: '创造都灵队史单场7球纪录',
    season: '1928',
    externalUrl: 'https://www.museogrigio.it/wp/adolfo-baloncieri-una-leggenda/',
    remark:
      '1928-02-05，都灵14-0雷吉亚纳，巴隆切里独进7球。Museo Grigio于2021-09-27发表的历史文章及意语人物资料均记载这一单场纪录；不扩大为意大利联赛或世界纪录，不未经更新核验称至今无人打破。精确日期保留在备注，年份字段记1928。2026-12-10用户确认仅展示0分。补充来源：https://it.wikipedia.org/wiki/Adolfo_Baloncieri',
    sortOrder: 10
  },
  {
    name: '连续三届奥运会取得进球，累计11场8球',
    season: '1920、1924、1928',
    externalUrl: 'https://en.wikipedia.org/wiki/Adolfo_Baloncieri',
    remark:
      '英文人物资料记奥运累计11场8球，三届分别进1、1、6球；Olympedia确认1920、1924、1928三届实际参赛。沿用此前已核对人物资料，本轮Italia1910原始统计站访问受限，未重新逐场复算，保留来源限制。不外推为世界奥运进球王，不把累计进球或三届进球写成金靴/银靴，不拆分重复记分。2026-12-10用户知悉说明后确认合并一条、仅展示0分。参赛来源：https://www.olympedia.org/athletes/25989 ；原始统计补查入口：http://www.italia1910.com/statistiche-tabelle-giocatori.asp?cmp=Olimpiadi&ogg=Gol%20fatti',
    sortOrder: 11
  }
].map((achievement) => ({ ...achievement, score: 0, isScoring: false }));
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
  const baseline = (await service.findHonorSummary({ keyword })).items;
  assert.equal(baseline.length, 1);
  assert.equal(baseline[0].teamHonorScore, 19.2);
  assert.equal(baseline[0].totalScore, 19.2);
  assert.equal(baseline[0].pa, 175);
  const created = await prisma.$transaction(async (tx) => {
    const player = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    assert.equal(player.chineseName, '阿道夫·巴隆切里');
    assert.equal(player.englishName, keyword);
    assert.equal(player.careers.length, 6);
    assert.equal(player.teamHonors.length, 5);
    assert.equal(player.awardRecipients.length, 0);
    assert.ok(
      player.honors.every((honor) => achievements.some((seed) => seed.name === honor.name)),
      '发现清单外成就，停止'
    );
    let count = 0;
    for (const achievement of achievements) {
      const matches = player.honors.filter((honor) => honor.name === achievement.name);
      assert.ok(matches.length <= 1, `重复成就：${achievement.name}`);
      const existing = matches[0];
      if (existing) {
        for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
          assert.equal(
            existing[key],
            achievement[key],
            `不覆盖人工成就：${achievement.name}/${key}`
          );
      } else if (verifyOnly) assert.fail(`成就尚未录入：${achievement.name}`);
      else if (!validateOnly) {
        await tx.playerHonor.create({ data: { playerId, ...achievement } });
        count += 1;
      }
    }
    const after = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    assert.equal(after.honors.length, player.honors.length + count);
    for (const honor of player.honors)
      assert.deepEqual(
        after.honors.find((saved) => saved.id === honor.id),
        honor
      );
    assert.deepEqual(
      { ...after, honors: player.honors },
      player,
      '不得修改基本资料、经历、奖杯、奖项、PA及参考评分'
    );
    return count;
  });
  const summary = (await service.findHonorSummary({ keyword })).items[0];
  assert.deepEqual(summary, baseline[0], '仅展示成就不得改变计分及统计');
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    assert.equal(detail.honors.length, 2);
    assert.ok(detail.honors.every((honor) => !honor.isScoring && honor.score === 0));
    assert.equal(detail.teamHonors.length, 5);
    assert.equal(detail.pa, 175);
    assert.equal(detail.honorScore, 19.2);
    const list = (await service.findHonorListSummary({ keyword })).items;
    assert.equal(list.length, 1);
    assert.equal(list[0].totalScore, 19.2);
    assert.equal(list[0].achievementCount, summary.achievementCount);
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
        totalScore: summary.totalScore,
        achievementScore: summary.achievementScore,
        pa: summary.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
