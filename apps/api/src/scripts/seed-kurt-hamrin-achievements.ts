import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hdr00cmknm1eumjhnrt';
const keyword = 'Kurt Hamrin';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly), '预检和回读不能同时使用');
const achievements = [
  {
    name: '入选瑞典足球名人堂',
    season: '2006',
    externalUrl: 'https://svenskelitfotboll.se/svensk-fotbolls-hall-of-fame/',
    remark:
      '瑞典职业足球组织公开名单确认编号22为Kurt Hamrin；瑞典足协官方检索摘要明确2006年第4批入选。足协全文受访问验证限制，年份依据为官方索引摘要，不冒称已读全文。补充：https://www.svenskfotboll.se/nyheter/svff/2018/4/hof/selektion-nr-4/'
  },
  {
    name: '入选佛罗伦萨名人堂',
    season: '2012',
    externalUrl:
      'https://www.nove.firenze.it/b209282043-la-prima-edizione-della-hall-of-fame-viola.htm',
    remark:
      '2012-09-28首届名人堂活动预告明确列名，由Museo Fiorentina与ACF Fiorentina共同举办，活动安排2012-10-06。原定2011年活动延期，不把原定年份或后来的回顾文章日期当作入选年份。Marzocco Viola为同一表彰，不另拆一条。'
  },
  {
    name: '瑞典足球终身成就奖',
    season: '2011',
    externalUrl:
      'https://www.uefa.com/news-media/news/01f7-0f864c84189a-d6b42b4da21e-1000--uefa-president-attends-swedish-awards/',
    remark:
      'UEFA于2011-11-08报道，前一日在瑞典足协年度颁奖典礼，由受邀嘉宾普拉蒂尼颁发Swedish football lifetime achievement award。不是2014欧足联主席奖，不因颁奖人身份变更奖项，不拆分为两项；未单独认可重大贡献计分例外，按仅展示处理。'
  },
  {
    name: '代表FIFA世界联队参加萨莫拉纪念赛',
    season: '1967',
    externalUrl: 'https://www.rsssf.org/miscellaneous/fifa-xi.html',
    remark:
      '1967-09-27在马德里伯纳乌举行萨莫拉65岁生日纪念赛，FIFA世界联队3-0西班牙，RSSSF所列阵容含Hamrin。受邀参加纪念赛，不是FIFA年度最佳阵容或世界历史最佳阵容，不按年度奖项或历史阵容计分。'
  },
  {
    name: '入选《Venerdì》历史百大球员',
    season: '1997',
    externalUrl: 'https://www.rsssf.org/miscellaneous/100magn.html',
    remark:
      'RSSSF整理1997年意大利《Venerdì》100 Magnifici名单，瑞典部分明确列Hamrin。编号76是按国家编排的名单序号，不代表世界第76；不套用1999年《World Soccer》百大入选计1分的专项例外。'
  },
  {
    name: '意甲客场单场攻入5球',
    season: '1964',
    externalUrl: 'https://it.wikipedia.org/wiki/Kurt_Hamrin',
    remark:
      '1964-02-02亚特兰大1-7佛罗伦萨，哈姆林攻入5球。仅记录已核单场表现，不声称当前独享纪录，不重复增加已有奖项或团队荣誉分。'
  },
  {
    name: '首位赢得欧洲冠军杯的瑞典球员',
    season: '1969',
    externalUrl: 'https://inside.fifa.com/organisation/news/a-tribute-to-kurt-hamrin-1934-2024',
    remark:
      'FIFA官方回顾明确称其为首位赢得欧洲冠军杯的瑞典球员，1969年随AC米兰夺冠。历史首位身份仅展示，不在已经关联的冠军奖杯之外重复加分。'
  },
  {
    name: '曾创佛罗伦萨队史进球纪录（203球口径）',
    season: '1958-1967',
    externalUrl: 'https://inside.fifa.com/organisation/news/a-tribute-to-kurt-hamrin-1934-2024',
    remark:
      'FIFA官方回顾采用203球并称其队史纪录后来被巴蒂斯图塔追平。本库沿用用户确认的佛罗伦萨358场203球经历；其他资料采用包含更广比赛范围的208球，统计范围不同，不据此改写经历，不写成当前独占或各来源完全一致的纪录。俱乐部纪录仅展示。'
  }
].map((row, index) => ({
  ...row,
  score: 0,
  isScoring: false,
  sortOrder: 10 + index,
  remark: `2026-12-17用户确认本批八项成就录入，仅展示、不计分。${row.remark}`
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
  assert.equal(before.uid, '93026448');
  assert.equal(before.chineseName, '库尔特·哈姆林');
  assert.equal(before.englishName, keyword);
  const baseline = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline);
  assert.equal(baseline.totalScore, 99.9);
  assert.equal(baseline.teamHonorCount, 19);
  assert.equal(baseline.awardCount, 10);
  const listBefore = (await service.findHonorListSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(listBefore);
  const created = await prisma.$transaction(
    async (tx) => {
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
    },
    { timeout: 30000 }
  );
  const summary = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.deepEqual(summary, baseline, '仅展示成就不得改变分数或演算统计');
  const listAfter = (await service.findHonorListSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.deepEqual(listAfter, listBefore, '仅展示成就不得改变计分荣誉清单');
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    const records = detail.honors.filter((row) =>
      achievements.some((seed) => seed.name === row.name)
    );
    assert.equal(records.length, 8);
    for (const achievement of achievements) {
      const saved = records.find((row) => row.name === achievement.name)!;
      for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
        assert.equal(saved[key], achievement[key], '详情须完整返回成就字段');
      assert.ok(!JSON.stringify(listAfter!.cells).includes(achievement.name));
    }
    assert.equal(detail.teamHonors.length, 20);
    assert.equal(detail.personalHonors.length, 10);
    assert.equal(detail.honorScore, 99.9);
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
        pa: summary!.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
