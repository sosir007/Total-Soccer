import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gju800l1knqcd8dhtec1';
const keyword = 'Oldřich Nejedlý';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const achievements = [
  {
    name: '入选布拉格斯巴达名人堂',
    season: null,
    externalUrl: 'https://sparta.cz/en/klub/history/hall-of-fame',
    remark:
      '斯巴达官方名人堂球员类别明确列Oldřich Nejedlý。页面只说明名人堂创立于2005-06赛季，未注明本人具体入选时间，年份留空，不把创立年份当入选年份。',
    sortOrder: 10
  },
  {
    name: '世界杯半决赛上演帽子戏法',
    season: '1934',
    externalUrl: 'https://en.wikipedia.org/wiki/1934_FIFA_World_Cup#Semi-finals',
    remark:
      '1934-06-03世界杯半决赛对德国包办三球，捷克斯洛伐克3-1获胜。单场表现仅展示，不另增加已录世界杯金靴、最佳阵容或亚军分。不称世界杯历史首个帽子戏法；斯巴达官方回顾误写3-0，以逐场赛果3-1为准。补充：https://sparta.cz/cs/novinky/43849-pojmenoval-bych-ho-nejedlini；https://www.national-football-teams.com/player/20157/Oldrich_Nejedly.html',
    sortOrder: 11
  },
  {
    name: '两届世界杯合计攻入7球',
    season: '1934、1938',
    externalUrl: 'https://en.wikipedia.org/wiki/Old%C5%99ich_Nejedl%C3%BD#International_career',
    remark:
      '1934世界杯5球、1938世界杯2球，正赛合计7球，不混入预选赛或国家队生涯29球。作为生涯表现汇总，仅展示，不另拆国家队世界杯最佳射手或重复计金靴分；不修改既有国家队44场29球经历。',
    sortOrder: 12
  }
].map((row) => ({
  ...row,
  score: 0,
  isScoring: false,
  remark: `2026-12-17用户确认三项成就均录入，仅展示、不计分。${row.remark}`
}));
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const service = new PlayersService(prisma);
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(before.uid, '9000000003');
  assert.equal(before.chineseName, '奥尔德里希·内耶德里');
  assert.equal(before.englishName, keyword);
  const summaries = (await service.findHonorSummary({ keyword })).items;
  assert.equal(summaries.length, 1);
  const baseline = summaries[0];
  assert.equal(baseline.totalScore, 50.5);
  assert.equal(baseline.teamHonorCount, 12);
  assert.equal(baseline.awardCount, 2);
  const created = await prisma.$transaction(async (tx) => {
    assert.deepEqual(
      await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: snapshotInclude }),
      before,
      '数据变化时停止，不覆盖人工维护'
    );
    let count = 0;
    for (const achievement of achievements) {
      const matches = before.honors.filter((row) => row.name === achievement.name);
      assert.ok(matches.length <= 1, '不得重复录入成就');
      if (matches[0]) {
        for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
          assert.equal(matches[0][key], achievement[key], '不覆盖已有成就');
      } else if (verifyOnly) assert.fail(`成就缺失：${achievement.name}`);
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
    for (const row of before.honors)
      assert.deepEqual(
        after.honors.find((item) => item.id === row.id),
        row
      );
    assert.deepEqual(
      { ...after, honors: before.honors },
      before,
      '仅增加成就，不改基础资料、经历、奖杯、奖项、派生统计或PA'
    );
    return count;
  });
  const summary = (await service.findHonorSummary({ keyword })).items[0];
  assert.deepEqual(summary, baseline, '仅展示成就不得改变分数或演算统计');
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    const records = detail.honors.filter((row) =>
      achievements.some((seed) => seed.name === row.name)
    );
    assert.equal(records.length, 3);
    assert.ok(records.every((row) => !row.isScoring && row.score === 0));
    assert.equal(records.find((row) => row.name === achievements[0].name)!.season, null);
    assert.equal(detail.teamHonors.length, 12);
    assert.equal(detail.personalHonors.length, 2);
    assert.equal(detail.honorScore, 50.5);
    assert.equal(detail.pa, before.pa);
    const lists = (await service.findHonorListSummary({ keyword })).items;
    assert.equal(lists.length, 1);
    assert.equal(lists[0].totalScore, 50.5);
    assert.equal(lists[0].achievementCount, baseline.achievementCount);
    for (const row of achievements)
      assert.ok(!JSON.stringify(lists[0].cells).includes(row.name), '仅展示成就不进入计分荣誉清单');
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
