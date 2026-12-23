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

const achievement = {
  name: '英格兰东北地区FWA年度最佳球员',
  season: '1985',
  score: 0,
  isScoring: false,
  sortOrder: 10,
  externalUrl:
    'https://footballwriters.co.uk/editorial/saint-maximin-voted-north-east-fwa-player-of-the-year/',
  remark:
    '用户确认作为个人成就仅展示、不计分，不新建Award本体、不增加个人奖项数。FWA官网东北地区奖历届名单明确1985 Chris Waddle（Newcastle）。这是英格兰东北地区足球记者评选，不是全国FWA年度足球先生，也不是纽卡斯尔队内最佳球员。热刺1988年队内年度最佳按用户确认暂不录入，不以成就形式另补。'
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
  assert.equal(baseline.teamHonorCount, 11);
  assert.equal(baseline.awardCount, 7);
  assert.equal(baseline.totalScore, 53.57);

  const created = await prisma.$transaction(async (tx) => {
    assert.deepEqual(
      await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
      before,
      '读取后资料变化，停止以免覆盖人工维护'
    );
    const similar = before.honors.filter((row) => /东北|north.?east/i.test(row.name));
    assert.ok(similar.length <= 1, '已有疑似同义成就，先核对');
    let count = 0;
    if (similar[0]) {
      for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
        assert.equal(similar[0][key], achievement[key], `不覆盖人工维护成就：${key}`);
    } else if (verifyOnly) assert.fail('东北地区FWA成就尚未录入');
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
      '仅新增地区奖不计分成就，奖杯、奖项、经历、PA及缓存不变'
    );
    return count;
  });
  const summary = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  const listAfter = (await service.findHonorListSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.deepEqual(summary, baseline, '仅展示成就不影响荣誉汇总');
  assert.deepEqual(listAfter, listBefore, '仅展示成就不影响计分荣誉清单');
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    const matches = detail.honors.filter((row) => row.name === achievement.name);
    assert.equal(matches.length, 1);
    for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
      assert.equal(matches[0][key], achievement[key]);
    assert.equal(detail.pa, before.pa);
    assert.equal(detail.personalHonors.length, 7);
    assert.equal(detail.teamHonors.length, 11);
    assert.equal(detail.honorScore, 53.57);
    assert.ok(!JSON.stringify(listAfter!.cells).includes(achievement.name));
  }
  console.log(
    JSON.stringify(
      {
        mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
        created,
        achievement,
        awardCount: summary!.awardCount,
        totalScore: summary!.totalScore,
        pa: before.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
