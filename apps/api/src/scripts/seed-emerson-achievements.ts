import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03he200cuknm1t0sfrd39';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const achievement = {
  name: '入选格雷米奥星光大道',
  season: '2011',
  score: 0,
  isScoring: false,
  externalUrl: 'https://gremio.net/conteudo/index/57',
  sortOrder: 10,
  remark:
    '2026-12-18用户确认仅展示、不计分。格雷米奥官方Calçada da Fama名录的2011组明确列Émerson，与Dr. Hélio Dourado及Roger同组。属于俱乐部纪念表彰，不是世界或洲际历史最佳阵容；不另录三国联赛冠军摘要或国家队首秀进球，不与奖杯及奖项重复计分。'
};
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
  assert.equal(before.uid, '41039859');
  assert.equal(before.englishName, 'Émerson Ferreira da Rosa');
  assert.equal(before.teamHonors.length, 22);
  assert.equal(before.awardRecipients.length, 1);
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  const listBefore = (await service.findHonorListSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline && listBefore);
  assert.equal(baseline.totalScore, 106.34);
  const created = await prisma.$transaction(async (tx) => {
    assert.deepEqual(
      await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
      before,
      '数据已变化，停止以保护人工修改'
    );
    const matches = before.honors.filter((row) => row.name === achievement.name);
    assert.ok(matches.length <= 1, '成就不得重复');
    let count = 0;
    if (matches[0]) {
      for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
        assert.equal(matches[0][key], achievement[key], `不覆盖人工成就字段：${key}`);
    } else if (verifyOnly) assert.fail('成就尚未录入');
    else if (!validateOnly) {
      await tx.playerHonor.create({ data: { playerId, ...achievement } });
      count = 1;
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
      '只增加指定成就，不改球员资料、经历、国籍、奖杯、奖项、统计或PA'
    );
    return count;
  });
  const summary = (await service.findHonorSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  const listAfter = (await service.findHonorListSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  assert.deepEqual(summary, baseline, '仅展示成就不改变计分汇总');
  assert.deepEqual(listAfter, listBefore, '仅展示成就不改变荣誉清单');
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    const records = detail.honors.filter((row) => row.name === achievement.name);
    assert.equal(records.length, 1);
    for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
      assert.equal(records[0][key], achievement[key]);
    assert.equal(detail.pa, before.pa);
    assert.equal(detail.honorScore, 106.34);
    assert.ok(!JSON.stringify(listAfter!.cells).includes(achievement.name));
  }
  console.log(
    JSON.stringify(
      {
        mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
        created,
        ...achievement,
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
