import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hb500a2knm1nz989evk';
const uid = '354';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const achievements = [
  {
    name: '荷兰男足首位百场国脚、前出场纪录保持者',
    season: '2000-2006',
    externalUrl: 'https://www.rsssf.org/miscellaneous/fdeboer-intl.html',
    remark:
      '2000-10-11追平阿隆·温特84场的荷兰男足出场纪录，随后超过；2003-03-29对捷克完成第100场，成为首位百场荷兰男足国脚。成年国家队生涯112场13球，纪录于2006-06-25被范德萨超越。百场、最终场次和历史纪录合并一条，不表述为当前纪录保持者。2026-12-11用户确认仅展示0分，不重复计入荣誉分。',
    sortOrder: 10
  },
  {
    name: '金足奖传奇人物',
    season: '2016',
    externalUrl: 'https://en.wikipedia.org/wiki/Golden_Foot#Award_legends',
    remark:
      '2016 Golden Foot Legends，属于回顾性职业生涯表彰，不是2016年金足奖主奖。球员条目与金足历届传奇名单均列Frank de Boer；本轮未直读主办方历史存档，不将二手名单写作已核官方原件。球员来源：https://en.wikipedia.org/wiki/Frank_de_Boer#Honours。2026-12-11用户确认沿用同类传奇表彰口径，仅展示0分。',
    sortOrder: 11
  },
  {
    name: '1998世界杯长传助攻博格坎普绝杀阿根廷',
    season: '1998',
    externalUrl: 'https://en.wikipedia.org/wiki/Frank_de_Boer#International_career',
    remark:
      '1998世界杯四分之一决赛荷兰2-1阿根廷，弗兰克·德波尔长传找到博格坎普，后者完成制胜进球。作为经典比赛表现展示，不包装为FIFA官方最佳助攻奖，不增加奖项数量，不与世界杯团队名次重复计分。2026-12-11用户确认仅展示0分。',
    sortOrder: 12
  }
].map((row) => ({ ...row, score: 0, isScoring: false }));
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
  const getSummary = async () => {
    const row = (await service.findHonorSummary({ keyword: uid })).items.find(
      (item) => item.id === playerId
    );
    assert.ok(row);
    return row;
  };
  const baseline = await getSummary();
  const created = await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({
        where: { id: playerId },
        include: snapshotInclude
      });
      assert.equal(before.uid, uid);
      assert.equal(before.chineseName, '弗兰克·德波尔');
      assert.equal(before.englishName, 'Frank de Boer');
      let count = 0;
      for (const achievement of achievements) {
        const matches = before.honors.filter((row) => row.name === achievement.name);
        assert.ok(matches.length <= 1, `成就重复：${achievement.name}`);
        if (matches[0]) {
          for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
            assert.equal(
              matches[0][key],
              achievement[key],
              `不覆盖人工成就：${achievement.name}/${key}`
            );
        } else if (verifyOnly) assert.fail(`缺少成就：${achievement.name}`);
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
      for (const honor of before.honors)
        assert.deepEqual(
          after.honors.find((row) => row.id === honor.id),
          honor
        );
      assert.deepEqual(
        { ...after, honors: before.honors },
        before,
        '不得修改基本资料、经历、团队荣誉、奖项和PA'
      );
      return count;
    },
    { timeout: 20000 }
  );
  const summary = await getSummary();
  assert.deepEqual(summary, baseline, '仅展示成就不得改变计分与演算统计');
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    const rows = detail.honors.filter((row) => achievements.some((seed) => seed.name === row.name));
    assert.equal(rows.length, 3);
    assert.ok(rows.every((row) => row.score === 0 && row.isScoring === false));
    assert.equal(detail.teamHonors.length, 29);
    assert.equal(detail.personalHonors.length, 3);
    assert.equal(detail.pa, baseline.pa);
    assert.equal(detail.honorScore, summary.totalScore);
    const list = (await service.findHonorListSummary({ keyword: uid })).items.find(
      (row) => row.id === playerId
    );
    assert.ok(list);
    assert.equal(list.totalScore, summary.totalScore);
    assert.equal(list.achievementCount, summary.achievementCount);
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
      totalScore: summary.totalScore,
      achievementScore: summary.achievementScore,
      pa: summary.pa
    })
  );
}

void runSeed(prisma, main);
