import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const uid = '403445';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const bordeaux =
  'https://www.girondins.com/fr/news/32341/alain-giresse-notre-joueur-historique-fete-ses-69-ans';
const achievements = [
  {
    name: '波尔多队史出场纪录：592场',
    season: '1970-1986',
    externalUrl: bordeaux,
    remark:
      '波尔多2021年官方回顾列出592场；官网历史文章明确说明计入杯赛共592场。1970-1986为波尔多效力区间，不是纪录确立日期，不与法甲联赛出场混用。补充来源：https://backend.girondins.com/en/node/27667 。2026-12-10用户确认仅展示、不计分，不改已有经历统计。',
    sortOrder: 10
  },
  {
    name: '波尔多队史进球纪录：182球',
    season: '1970-1986',
    externalUrl: bordeaux,
    remark:
      '波尔多2021年官方回顾明确列182球及队史最佳射手称号，沿用用户此前确认的经历口径。其他历史文章出现179、180球等统计差异，不据此创建多条纪录或覆盖经历。1970-1986为效力区间，不是纪录确立日期。2026-12-10用户确认仅展示、不计分。',
    sortOrder: 11
  },
  {
    name: '法甲历史非门将出场纪录：587场',
    season: '1970-1988',
    externalUrl: 'https://backend.girondins.com/en/node/27667',
    remark:
      '波尔多官网历史文章明确列587 matches in Ligue 1及all-time record for outfield appearances，其中波尔多520场。限定非门将，不是法甲所有位置出场总纪录。1970-1988为波尔多及马赛生涯区间，不冒充纪录确立日期；不将两队全部赛事出场相加作为联赛出场数。2026-12-10用户确认仅展示0分，不自动套用希勒英超260球纪录的个别计分例外。',
    sortOrder: 12
  },
  {
    name: '《法国足球》法国世纪球员评选第7名',
    season: null,
    externalUrl: 'https://www.rsssf.org/miscellaneous/franpoy.html',
    remark:
      'RSSSF Century Election完整排名列Alain Giresse第7名、15票分。France Football邀请往届法国年度最佳球员、金星奖得主等投票，共34名评委，各选5人。不是法国世纪最佳球员获奖或世界百大球员入选。原始公布年份未确认，年份留空，不猜填1999或2000。2026-12-10用户确认仅展示、不计分。',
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
  const baselineList = (await service.findHonorListSummary({ keyword: uid })).items;
  assert.equal(baseline.length, 1);
  assert.equal(baselineList.length, 1);
  const result = await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid }, include: snapshotInclude });
    assert.equal(players.length, 1, '吉雷瑟UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '阿兰·吉雷瑟');
    assert.equal(player.englishName, 'Alain Giresse');
    let created = 0;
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
      }
    }
    const after = await tx.player.findUniqueOrThrow({
      where: { id: player.id },
      include: snapshotInclude
    });
    assert.equal(after.honors.length, player.honors.length + created);
    for (const honor of player.honors)
      assert.deepEqual(
        after.honors.find((saved) => saved.id === honor.id),
        honor
      );
    assert.deepEqual({ ...after, honors: player.honors }, player, '不得改动既有经历、荣誉或PA');
    return { player, created };
  });
  if (validateOnly) {
    console.log('预检通过：4项成就均仅展示0分，世纪评选年份留空；未写入。');
    return;
  }
  const row = (await service.findHonorSummary({ keyword: uid })).items[0];
  const list = (await service.findHonorListSummary({ keyword: uid })).items[0];
  const detail = await service.findOne(result.player.id);
  assert.deepEqual(row, baseline[0], '仅展示成就不得改变荣誉矩阵及统计');
  assert.deepEqual(list, baselineList[0], '仅展示成就不得改变荣誉清单');
  const records = detail.honors.filter((honor) =>
    achievements.some((seed) => seed.name === honor.name)
  );
  assert.equal(records.length, 4);
  for (const achievement of achievements) {
    const saved = records.find((honor) => honor.name === achievement.name);
    assert.ok(saved);
    for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
      assert.equal(saved[key], achievement[key]);
    assert.ok(!JSON.stringify(list.cells).includes(achievement.name));
  }
  assert.equal(detail.honorScore, row.totalScore);
  assert.equal(detail.pa, result.player.pa);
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
        achievementCount: row.achievementCount,
        personalAwardScore: row.personalAwardScore,
        teamHonorScore: row.teamHonorScore,
        totalScore: row.totalScore,
        pa: detail.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
