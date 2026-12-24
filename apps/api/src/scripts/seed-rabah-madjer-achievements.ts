import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbf00acknm136v27zd2';
const uid = '41026063';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const achievements = [
  {
    name: '阿尔及利亚世纪最佳球员（与贝卢米共同获评）',
    season: '2009',
    score: 1,
    isScoring: true,
    sortOrder: 1,
    externalUrl:
      'https://www.foot01.com/foot-mondial/madjer-et-belloumi-joueurs-du-siecle-en-algerie-43482',
    remark:
      '用户确认按历史最佳球员成就合并计1分。2009-12-22同期报道确认马杰尔与Lakhdar Belloumi共同获评joueurs du siècle en Algérie；不是年度最佳球员，也不是IFFHS世纪榜国家第一。报道未说明主办方及投票程序，不把El Heddaf主办写成已独立核实，不把两种中文名称拆成两条计分。'
  },
  {
    name: 'IFFHS二十世纪非洲最佳球员第5名',
    season: null,
    score: 0,
    isScoring: false,
    sortOrder: 10,
    externalUrl: 'https://www.rsssf.org/miscellaneous/iffhs-century.html',
    remark:
      '用户确认仅展示、不计分。RSSSF所载IFFHS世纪评选非洲榜列第5、51分，贝卢米第4、56分；具体公布年份待核，年份字段留空。不是非洲世纪最佳第一或阿尔及利亚世纪第一，不据此推算世界第62名，不与2009年共同称号混同。'
  },
  {
    name: '金足奖传奇人物',
    season: '2011',
    score: 0,
    isScoring: false,
    sortOrder: 11,
    externalUrl: 'https://goldenfoot.com/awards/',
    remark:
      '用户确认仅展示、不计分。金足奖官网Edition 2011的Legends明确列Rabah Madjer；当届主奖Winner为Ryan Giggs，不写成本人获得2011年度金足奖主奖。'
  },
  {
    name: '入选IFFHS传奇人物名单（第一批）',
    season: '2016',
    score: 0,
    isScoring: false,
    sortOrder: 12,
    externalUrl: 'https://portal.iffhs.com/showLegends/men',
    remark:
      '用户确认仅展示、不计分。IFFHS现存男子第一批名单列本人，KingFut于2016-02-05的同期报道亦明确列Mustapha Rabah Madjer；官方现存名单未注明原公布年份，由同期报道交叉支持2016年。48人是该批名单人数，不是全球历史排名前48。同期报道：https://www.kingfut.com/2016/02/05/two-egyptians-included-in-iffhs-list-of-48-football-legends/'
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
  assert.equal(before.uid, uid);
  assert.equal(before.englishName, 'Rabah Madjer');
  assert.equal(before.chineseName, '拉巴赫·马杰尔');
  assert.equal(before.pa, 170);
  assert.equal(before.teamHonors.length, 21);
  assert.equal(before.awardRecipients.length, 9);
  assert.ok(
    before.honors.every((row) => achievements.some((seed) => seed.name === row.name)),
    '发现清单外成就，停止以免重复或覆盖人工维护'
  );
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline);
  assert.equal(baseline.personalAwardScore, 19.37);
  assert.equal(baseline.teamHonorScore, 60.55);
  const existingScore = before.honors.reduce(
    (sum, row) => sum + (row.isScoring ? row.score : 0),
    0
  );
  assert.equal(baseline.achievementScore, existingScore);
  assert.equal(baseline.totalScore, 79.92 + existingScore);

  const created = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '资料出现并发变化，停止'
      );
      let count = 0;
      for (const achievement of achievements) {
        const matches = before.honors.filter((row) => row.name === achievement.name);
        assert.ok(matches.length <= 1, `不得重复录入：${achievement.name}`);
        if (matches[0]) {
          for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
            assert.equal(matches[0][key], achievement[key], `保留人工修改并停止：${key}`);
        } else if (verifyOnly) assert.fail(`尚未录入：${achievement.name}`);
        else if (!validateOnly) {
          await tx.playerHonor.create({ data: { playerId, ...achievement } });
          count += 1;
        }
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      for (const row of before.honors)
        assert.deepEqual(
          after.honors.find((item) => item.id === row.id),
          row
        );
      assert.equal(after.honors.length, before.honors.length + count);
      assert.deepEqual({ ...after, honors: before.honors }, before);
      if (validateOnly) return count;

      assert.equal(after.honors.length, 4);
      const txService = new PlayersService(tx as unknown as PrismaService);
      const summary = (await txService.findHonorSummary({ keyword: uid })).items.find(
        (row) => row.id === playerId
      );
      assert.ok(summary);
      assert.equal(summary.achievementCount, 1);
      assert.equal(summary.achievementScore, 1);
      assert.equal(summary.awardCount, 9);
      assert.equal(summary.personalAwardScore, baseline.personalAwardScore);
      assert.equal(summary.teamHonorScore, baseline.teamHonorScore);
      assert.equal(summary.teamHonorCount, baseline.teamHonorCount);
      assert.equal(summary.totalScore, 80.92);
      if (!verifyOnly && after.honorScore !== summary.totalScore)
        await tx.player.update({
          where: { id: playerId },
          data: { honorScore: summary.totalScore }
        });
      const saved = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(saved.honorScore, 80.92);
      assert.deepEqual(
        { ...saved, honors: before.honors, updatedAt: before.updatedAt },
        { ...before, honorScore: 80.92 },
        '仅新增四条成就并更新荣誉分缓存，PA、经历、奖项、奖杯不变'
      );
      return count;
    },
    { timeout: 60000 }
  );
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    const list = (await service.findHonorListSummary({ keyword: uid })).items.find(
      (row) => row.id === playerId
    );
    assert.ok(list);
    assert.equal(detail.honors.length, 4);
    assert.equal(detail.honors.filter((row) => row.isScoring).length, 1);
    assert.equal(detail.honors.filter((row) => !row.isScoring).length, 3);
    assert.equal(detail.personalHonors.length, 9);
    assert.equal(detail.teamHonors.length, 21);
    assert.equal(detail.honorScore, 80.92);
    assert.equal(detail.pa, 170);
    assert.equal(list.totalScore, 80.92);
    assert.equal(list.achievementCount, 1);
    for (const achievement of achievements) {
      const row = detail.honors.find((item) => item.name === achievement.name);
      assert.ok(row);
      for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
        assert.equal(row[key], achievement[key]);
      if (!achievement.isScoring) assert.ok(!JSON.stringify(list.cells).includes(achievement.name));
    }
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
        ...(validateOnly ? {} : { totalScore: 80.92, achievementScore: 1, pa: 170 })
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
