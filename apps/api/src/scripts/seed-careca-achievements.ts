import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const achievements = [
  {
    name: '《Placar》世纪百大球员第62名',
    season: '1999',
    externalUrl: 'https://www.rsssf.org/miscellaneous/best-x-players-of-y.html',
    remark:
      'RSSSF汇总说明巴西《Placar》于1999年11月发表全球历史百大球员榜，明确列62.Antônio de Oliveira Filho - CARECA (Brazil)。不是仅巴西球员榜，也不是World Soccer世纪百大；不套用其他历史媒体榜单的计分例外。',
    sortOrder: 10
  },
  {
    name: '世界杯生涯9场7球',
    season: '1986、1990',
    externalUrl: 'https://www.rsssf.org/miscellaneous/careca-intlg.html',
    remark:
      'RSSSF本人逐场记录及汇总确认两届世界杯合计9场7球，1986年5场5球、1990年4场2球。属于世界杯决赛圈生涯统计，不是另一项竞技奖，不重复计算已录1986银靴，也不据此改动用户指定国家队经历总数。',
    sortOrder: 11
  },
  {
    name: '那不勒斯“Ma-Gi-Ca”锋线组合成员',
    season: '1987-88',
    externalUrl: 'https://en.wikipedia.org/wiki/Careca#Move_to_Napoli',
    remark:
      '英文人物条目Move to Napoli段落明确其加盟首季与迭戈·马拉多纳、布鲁诺·乔尔达诺组成Ma-Gi-Ca锋线。仅作为生涯贡献说明，不表述为正式授奖或历史最佳阵容，不将该三人组合时期延伸为整个1987-1993效力期间，不重复计奖杯、奖项或积分。',
    sortOrder: 12
  }
].map((row) => ({
  ...row,
  remark: `2026-12-16用户确认三项成就均录入，仅展示、不计分。${row.remark}`,
  isScoring: false,
  score: 0
}));
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const players = await prisma.player.findMany({
    where: { chineseName: '卡雷卡（Careca）', englishName: 'Antônio de Oliveira Filho' },
    include: snapshotInclude
  });
  assert.equal(players.length, 1, '按球员双姓名唯一匹配，不使用占位UID');
  const before = players[0];
  const service = new PlayersService(prisma);
  const getSummary = async () => {
    const row = (await service.findHonorSummary({ keyword: '卡雷卡' })).items.find(
      (item) => item.id === before.id
    );
    assert.ok(row);
    return row;
  };
  const baseline = await getSummary();
  assert.equal(baseline.teamHonorCount, 15);
  assert.equal(baseline.awardCount, 9);
  assert.equal(baseline.totalScore, 63.91);
  const created = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: before.id }, include: snapshotInclude }),
        before,
        '球员数据已变化，停止以保护人工修改'
      );
      let count = 0;
      for (const achievement of achievements) {
        const matches = before.honors.filter((row) => row.name === achievement.name);
        assert.ok(matches.length <= 1, `成就重复：${achievement.name}`);
        if (matches[0]) {
          for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
            assert.equal(
              matches[0][key],
              achievement[key],
              `不覆盖已有不同成就：${achievement.name}/${key}`
            );
        } else if (verifyOnly) assert.fail(`成就尚未录入：${achievement.name}`);
        else if (!validateOnly) {
          await tx.playerHonor.create({ data: { playerId: before.id, ...achievement } });
          count += 1;
        }
      }
      const after = await tx.player.findUniqueOrThrow({
        where: { id: before.id },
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
        '不改基本资料、经历、奖杯、奖项、汇总缓存或PA'
      );
      return count;
    },
    { timeout: 20000 }
  );
  const summary = await getSummary();
  assert.deepEqual(summary, baseline, '仅展示成就不改变积分与演算统计');
  if (!validateOnly) {
    const detail = await service.findOne(before.id);
    const rows = detail.honors.filter((row) => achievements.some((seed) => seed.name === row.name));
    assert.equal(rows.length, 3);
    assert.ok(rows.every((row) => row.isScoring === false && row.score === 0));
    assert.equal(detail.teamHonors.length, before.teamHonors.length);
    assert.equal(detail.personalHonors.length, before.awardRecipients.length);
    assert.equal(detail.pa, before.pa);
    assert.equal(detail.honorScore, summary.totalScore);
    const list = (await service.findHonorListSummary({ keyword: '卡雷卡' })).items.find(
      (row) => row.id === before.id
    );
    assert.ok(list);
    assert.equal(list.totalScore, summary.totalScore);
    assert.equal(list.achievementCount, summary.achievementCount);
    for (const row of achievements)
      assert.ok(!JSON.stringify(list.cells).includes(row.name), '仅展示成就不进入计分荣誉清单');
  }
  console.log(
    JSON.stringify({
      mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
      created,
      achievements: achievements.map(({ name, season, score, isScoring }) => ({
        name,
        season,
        score,
        isScoring
      })),
      achievementScore: summary.achievementScore,
      totalScore: summary.totalScore,
      awardCount: summary.awardCount,
      teamHonorCount: summary.teamHonorCount,
      pa: summary.pa
    })
  );
}

void runSeed(prisma, main);
