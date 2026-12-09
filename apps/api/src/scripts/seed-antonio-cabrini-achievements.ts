import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const verifyOnly = process.argv.includes('--verify-only');
const uid = '2008509';
const achievements = [
  {
    name: '入选意大利足球名人堂',
    season: '2021',
    externalUrl: 'https://en.wikipedia.org/wiki/Antonio_Cabrini#Honours',
    remark:
      '2021届意大利足球名人堂，Veteran Italian Player类别；名单于2022年公布，不拆作两次入选。人物荣誉表及其2022-02-03意大利足协公告引文支持此届次。最近核对时足协旧链接只返回网站框架，未重新读取正文，不宣称完成官方原文复核。2026-12-09用户确认仅展示、不计分。足协公告：https://www.figc.it/en/figc/news/hall-of-fame-nesta-rummenigge-conte-rocchi-cabrini-and-bonansea-among-those-inducted/',
    sortOrder: 10
  },
  {
    name: '入选尤文图斯名人堂',
    season: '2025',
    externalUrl: 'https://www.juventus.com/en/news/articles/juventus-creates-its-hall-of-fame',
    remark:
      '尤文图斯官方2025-09-09公告首批50位名人堂成员，名单明确包含Antonio Cabrini。与2011年球场星光大道分开，不重复推定其他俱乐部表彰。2026-12-09用户确认仅展示、不计分。',
    sortOrder: 11
  },
  {
    name: '欧洲三大杯全满贯，并集齐当时五项主要国际俱乐部杯赛',
    season: '1985',
    externalUrl: 'https://en.wikipedia.org/wiki/Antonio_Cabrini#Honours',
    remark:
      '效力尤文期间赢得1976-77欧洲联盟杯、1983-84欧洲优胜者杯、1984-85欧洲冠军杯，1985年完成欧洲三大杯全满贯；另有1984欧洲超级杯和1985洲际杯，至1985年集齐这五项赛事。只限定上述时代及五项杯赛，不声称包含后来的欧协联、世俱杯等所有现代赛事，也不称唯一或最早一人。2026-12-09用户确认合并一条、仅展示0分，冠军已关联团队奖杯，不重复计分。',
    sortOrder: 12
  },
  {
    name: '意大利成年国家队后卫进球纪录：9球',
    season: '1978-1987',
    externalUrl: 'https://www.rsssf.org/miscellaneous/cabrini-intl.html',
    remark:
      '意大利成年国家队生涯73场9球，RSSSF逐场记录确认场次和进球；人物资料将9球记为意大利国家队后卫进球纪录。1978-1987为国家队生涯范围，不冒充纪录创立日。位置纪录不等于国家队总射手王；纪录状态按本次整理口径，后续如被追平或打破须更新说明。2026-12-09用户确认仅展示、不计分。纪录说明：https://en.wikipedia.org/wiki/Antonio_Cabrini#International_career',
    sortOrder: 13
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
  const baseline = (await service.findHonorSummary({ keyword: uid })).items;
  assert.equal(baseline.length, 1);
  const result = await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid }, include: snapshotInclude });
    assert.equal(players.length, 1, '球员UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '安东尼奥·卡布里尼');
    assert.equal(player.englishName, 'Antonio Cabrini');
    let created = 0;
    for (const achievement of achievements) {
      const matches = player.honors.filter((honor) => honor.name === achievement.name);
      assert.ok(matches.length <= 1, `重复成就：${achievement.name}`);
      const existing = matches[0];
      if (existing) {
        for (const key of Object.keys(achievement) as Array<keyof typeof achievement>) {
          assert.equal(
            existing[key],
            achievement[key],
            `成就字段冲突时停止：${achievement.name}/${key}`
          );
        }
      } else if (verifyOnly) {
        assert.fail(`成就尚未录入：${achievement.name}`);
      } else {
        await tx.playerHonor.create({ data: { playerId: player.id, ...achievement } });
        created += 1;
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
    return { player, created };
  });
  const summary = (await service.findHonorSummary({ keyword: uid })).items[0];
  assert.deepEqual(summary, baseline[0], '仅展示成就不得改变计分及奖杯奖项统计');
  const detail = await service.findOne(result.player.id);
  const records = detail.honors.filter((honor) =>
    achievements.some((seed) => seed.name === honor.name)
  );
  assert.equal(records.length, 4);
  assert.ok(records.every((honor) => !honor.isScoring && honor.score === 0));
  assert.equal(detail.pa, result.player.pa);
  const list = (await service.findHonorListSummary({ keyword: uid })).items[0];
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(list.achievementCount, summary.achievementCount);
  console.log(
    JSON.stringify(
      {
        created: result.created,
        achievements: records.map((r) => ({
          name: r.name,
          season: r.season,
          score: r.score,
          isScoring: r.isScoring
        })),
        awardCount: summary.awardCount,
        awardScore: summary.awardScore,
        achievementScore: summary.achievementScore,
        totalScore: summary.totalScore,
        pa: detail.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
