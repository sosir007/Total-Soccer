import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbb00a8knm1sblarzr6';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const uefa =
  'https://www.uefa.com/news-media/news/01ee-0f862c12c49a-25efd41f45e7-1000--macedonian-pride-in-pancev/';
const intl = 'https://www.rsssf.org/miscellaneous/dc-pancev-intl.html';
const achievements = [
  {
    name: '欧足联五十周年金球员',
    season: '2003',
    externalUrl: uefa,
    remark:
      '由本国足协选为过去50年最杰出的马其顿球员，属于欧足联五十周年纪念评选，不是2003年度欧洲最佳球员。为2004周年庆典提前开展的评选，获选年份保留2003。'
  },
  {
    name: '南斯拉夫联赛最年轻最佳射手',
    season: '1983-84',
    externalUrl: 'https://www.rsssf.org/tablesj/joegtops.html',
    remark:
      'RSSSF射手榜注记确认，瓦尔达尔时期以19球成为最佳射手，赛季结束时18岁8个月。纪录限定历史南斯拉夫联赛，不泛化至所有后继联赛；对应射手奖已单独计分。'
  },
  {
    name: '1992欧洲杯预选赛最佳射手',
    season: '1990-91',
    externalUrl: 'https://en.wikipedia.org/wiki/UEFA_Euro_1992_qualifying',
    remark: `1992届预选赛实际于1990至1991年进行，代表南斯拉夫打入10球，领跑预选赛射手榜。不是欧洲杯正赛金靴，不关联正赛射手奖。逐场进球可按1+3+3+1+2复核：${intl}`
  },
  {
    name: '首位征战意甲的马其顿球员',
    season: '1992',
    externalUrl: uefa,
    remark:
      'UEFA人物专题明确记载，1992年从贝尔格莱德红星加盟国际米兰，成为首位征战意甲的马其顿球员；不表述为首位南斯拉夫球员。'
  },
  {
    name: '马其顿国家队首任队长',
    season: '1993',
    externalUrl: 'https://en.wikipedia.org/wiki/Darko_Pan%C4%8Dev',
    remark: `独立后马其顿国家队首任队长。1993-10-13参加国家队首场国际赛，4-1战胜斯洛文尼亚，本人进1球；不是国家队历史首粒进球。比赛记录：${intl}`
  },
  {
    name: '欧洲冠军杯决赛制胜点球',
    season: '1991',
    externalUrl: uefa,
    remark:
      '1991年对马赛的欧洲冠军杯决赛，在点球大战罚入制胜点球，帮助贝尔格莱德红星首次夺冠。是点球大战进球，不计入常规比赛进球统计；冠军奖杯已单独计分。'
  },
  {
    name: '1990世界杯八强成员',
    season: '1990',
    externalUrl: intl,
    remark:
      '南斯拉夫进入1990世界杯八强；本人正赛出场3次、打入2球，两球均在对阿联酋的比赛取得。不写成出场全部5次，不按前四名团队荣誉计分。'
  }
].map((row, index) => ({
  ...row,
  score: 0,
  isScoring: false,
  sortOrder: (index + 1) * 10,
  remark: `用户确认仅展示、不计分。${row.remark}`
}));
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
  assert.equal(achievements.length, 7);
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, '2010289');
  assert.equal(before.chineseName, '达尔科·潘采夫');
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  const listBefore = (await service.findHonorListSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline && listBefore);
  assert.equal(baseline.totalScore, 50.2);
  assert.equal(baseline.achievementScore, 0);
  assert.equal(baseline.awardCount, 6);
  assert.equal(baseline.teamHonorCount, 10);
  const created = await prisma.$transaction(async (tx) => {
    assert.deepEqual(
      await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
      before,
      '数据变化，停止以保护人工修改'
    );
    let count = 0;
    for (const achievement of achievements) {
      const matches = before.honors.filter((row) => row.name === achievement.name);
      assert.ok(matches.length <= 1, '成就不得重复');
      if (matches[0]) {
        for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
          assert.equal(matches[0][key], achievement[key], `不覆盖人工成就字段：${key}`);
      } else if (verifyOnly) assert.fail(`${achievement.name}尚未录入`);
      else if (!validateOnly) {
        await tx.playerHonor.create({ data: { playerId, ...achievement } });
        count += 1;
      }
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
      '仅增加指定成就，其他资料及关联不变'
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
    for (const achievement of achievements) {
      const records = detail.honors.filter((row) => row.name === achievement.name);
      assert.equal(records.length, 1);
      for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
        assert.equal(records[0][key], achievement[key]);
      assert.ok(!JSON.stringify(listAfter!.cells).includes(achievement.name));
    }
    assert.equal(detail.pa, before.pa);
    assert.equal(detail.honorScore, 50.2);
    const saved = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual({ ...saved, honors: before.honors }, before);
  }
  console.log(
    JSON.stringify(
      {
        mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
        created,
        records: achievements.map(({ name, season, score, isScoring }) => ({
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
