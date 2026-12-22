import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjs300ijknqccr7urjwa';
const keyword = '9000000006';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const achievements = [
  {
    name: '入选苏格兰足协国际荣誉名册',
    season: '1981',
    externalUrl: 'https://en.wikipedia.org/wiki/Danny_McGrain',
    remark:
      '球员条目明确列1981年入选Scotland national football team roll of honour；达到成年国家队50次出场门槛，最终62场。足协人物传记确认62场，但现页未列入册年份，年份依据球员条目及其足协历史引文。不作为年度最佳球员或额外出场积分。补充：https://www.scottishfa.co.uk/en/teams/mens-team/danny-mcgrain'
  },
  {
    name: '获授大英帝国员佐勋章（MBE）',
    season: '1983',
    externalUrl: 'https://www.thegazette.co.uk/London/issue/49212/supplement/15',
    remark:
      '1983新年授勋，表彰对苏格兰足球的贡献。公报第49212号增刊第15页于1982-12-30刊登；页面及刊登日期已核，PDF正文未逐字复核，获授事实依据球员条目及其公报、1983-03-01《Evening Times》引文。不把刊登年份当获授年份，不是竞技奖项。补充：https://en.wikipedia.org/wiki/Danny_McGrain'
  },
  {
    name: '入选凯尔特人历史最佳阵容',
    season: '2002',
    externalUrl: 'http://news.bbc.co.uk/sport1/hi/football/teams/c/celtic/2245965.stm',
    remark:
      '凯尔特人球迷票选俱乐部历史最佳十一人，入选右后卫。球员条目列出完整名单并引用BBC于2002-09-09发布的《Jinky best-ever Celtic player》；BBC旧原文访问受限，保留二手记载及原始链接，不宣称已直读报道。属于历史阵容，不是2002年度最佳阵容或媒体年度附加奖。补充：https://en.wikipedia.org/wiki/Danny_McGrain'
  },
  {
    name: '入选苏格兰足球名人堂（首届）',
    season: '2004',
    externalUrl: 'https://en.wikipedia.org/wiki/Scottish_Football_Hall_of_Fame',
    remark:
      '球员条目和名人堂条目确认2004年首届入选，名人堂条目列2004年11月首届活动并引用苏格兰足球博物馆2004名单存档。旧官方人物链接已跳转且含不相关内容，不将其作为本轮直读的一手证据；不混同英格兰足球名人堂。补充：https://en.wikipedia.org/wiki/Danny_McGrain；https://web.archive.org/web/20110928040649/http://www.scottishfootballmuseum.org.uk/hall-of-fame/2004.html'
  },
  {
    name: '凯尔特人长期队长',
    season: '1977-1987',
    externalUrl: 'https://www.celticfc.com/players/legends/danny-mcgrain/',
    remark:
      '1977-78赛季接替离队的达格利什担任队长，直至1987年离队，约十年。足协传记确认1977年成为队长，凯尔特人官方传记称其担任队长十年；不重复拆分传奇队长或各次以队长身份夺冠。不采用俱乐部旧传记中与已核数据有出入的奖杯总数、出场总数及末场日期。补充：https://www.scottishfa.co.uk/en/teams/mens-team/danny-mcgrain；https://en.wikipedia.org/wiki/Danny_McGrain'
  }
].map((row, index) => ({
  ...row,
  score: 0,
  isScoring: false,
  sortOrder: 10 + index,
  remark: `2026-12-18用户确认本批五项成就仅展示、不计分。${row.remark}`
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
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(before.uid, keyword);
  assert.equal(before.chineseName, '丹尼·麦格雷恩');
  assert.equal(before.englishName, 'Danny McGrain');
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  const listBefore = (await service.findHonorListSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline && listBefore);
  assert.equal(baseline.totalScore, 55.6);
  assert.equal(baseline.teamHonorCount, 31);
  assert.equal(baseline.teamHonorScore, 54.1);
  assert.equal(baseline.awardCount, 1);
  assert.equal(baseline.personalAwardScore, 1.5);
  assert.equal(baseline.achievementScore, 0);
  const created = await prisma.$transaction(async (tx) => {
    assert.deepEqual(
      await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: snapshotInclude }),
      before,
      '数据已变化，停止以免覆盖人工维护'
    );
    let count = 0;
    for (const achievement of achievements) {
      const matches = before.honors.filter((row) => row.name === achievement.name);
      assert.ok(matches.length <= 1, '不得重复录入成就');
      if (matches[0]) {
        for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
          assert.equal(matches[0][key], achievement[key], '不覆盖人工维护成就');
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
      '只新增成就，不改基础资料、经历、奖杯、奖项、缓存统计或PA'
    );
    return count;
  });
  const summary = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  const listAfter = (await service.findHonorListSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.deepEqual(summary, baseline, '仅展示成就不得影响分数及统计');
  assert.deepEqual(listAfter, listBefore, '仅展示成就不得影响计分荣誉清单');
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    const saved = detail.honors.filter((row) =>
      achievements.some((seed) => seed.name === row.name)
    );
    assert.equal(saved.length, 5);
    for (const achievement of achievements) {
      const row = saved.find((item) => item.name === achievement.name)!;
      for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
        assert.equal(row[key], achievement[key]);
      assert.ok(!JSON.stringify(listAfter!.cells).includes(achievement.name));
    }
    assert.equal(detail.teamHonors.length, 31);
    assert.equal(detail.personalHonors.length, 1);
    assert.equal(detail.honorScore, 55.6);
    assert.equal(detail.pa, before.pa);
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
