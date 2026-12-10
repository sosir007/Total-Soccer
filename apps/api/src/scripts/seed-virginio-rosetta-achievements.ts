import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjrj00htknqc9pg5iias';
const keyword = 'Virginio Rosetta';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const achievements = [
  {
    name: '入选尤文图斯名人堂',
    season: '2025',
    externalUrl: 'https://www.juventus.com/en/news/articles/juventus-creates-its-hall-of-fame',
    remark:
      '尤文图斯2025-09-09官方公告首批50位名人堂成员，名单明确包含Virginio Rosetta，另有官方个人名人堂档案。与2011球场50星或星光大道分开，不推定或重复录入其他表彰。2026-12-10用户确认仅展示、不计分。个人档案：https://halloffame.juventus.com/en/hall-of-fame/virginio-rosetta',
    sortOrder: 10
  },
  {
    name: '生涯8次意大利顶级联赛冠军，参与尤文五连冠',
    season: '1920-21至1934-35',
    externalUrl: 'https://it.wikipedia.org/wiki/Virginio_Rosetta',
    remark:
      '普罗韦尔切利1920-21、1921-22 CCI两冠，尤文图斯1925-26及1930-31至1934-35六冠，包含尤文五连冠。累计成绩合并一条，不重复增加已录团队奖杯分；1921-22冠军荣誉分折半不改变实际夺冠一次的事实。不称目前意甲夺冠次数最多或至今无人超越。2026-12-10用户确认仅展示、不计分。尤文官方确认6次冠军：https://halloffame.juventus.com/en/hall-of-fame/virginio-rosetta',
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
  const created = await prisma.$transaction(async (tx) => {
    // UID is a placeholder; guard the inspected entity ID with both names.
    const player = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    assert.equal(player.chineseName, '维尔吉尼奥·罗塞塔');
    assert.equal(player.englishName, keyword);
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
            `已有人工成就冲突：${achievement.name}/${key}`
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
      '不得修改其他资料、奖杯、奖项或PA'
    );
    return count;
  });
  const summary = (await service.findHonorSummary({ keyword })).items[0];
  assert.deepEqual(summary, baseline[0], '仅展示成就不得改变原计分及统计');
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    const records = detail.honors.filter((honor) =>
      achievements.some((seed) => seed.name === honor.name)
    );
    assert.equal(records.length, 2);
    assert.ok(records.every((honor) => !honor.isScoring && honor.score === 0));
    assert.equal(detail.teamHonors.length, 17);
    assert.equal(detail.pa, baseline[0].pa);
    assert.equal(detail.honorScore, 108);
    const list = (await service.findHonorListSummary({ keyword })).items;
    assert.equal(list.length, 1);
    assert.equal(list[0].totalScore, summary.totalScore);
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
