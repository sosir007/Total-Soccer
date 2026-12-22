import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const intl = 'https://www.rsssf.org/miscellaneous/simeone-intl.html';
const wiki = 'https://en.wikipedia.org/wiki/Diego_Simeone';
const achievements = [
  {
    name: '阿根廷国家队首位百场球员',
    season: '2001',
    externalUrl: intl,
    remark:
      '2001-03-28对委内瑞拉完成第100次成年国家队出场，阿根廷5-0获胜。RSSSF第100场明确为该日，采用已确认的106场11球口径；英文维基正文的2002年3月不采用，不计入奥运队出场。首位百场身份及当日报道：https://www.nacion.com/puro-deporte/100-para-el-cholo/ITHY4EBCRRC7VPFLQJZMLBPIGU/story/'
  },
  {
    name: '三届世界杯参赛',
    season: '1994、1998、2002',
    externalUrl: intl,
    remark:
      '三届世界杯正赛共出场11次：1994年4场、1998年5场、2002年2场。最好成绩为1998年随阿根廷进入八强，不写成三届均入八强，也不按前四名团队荣誉计分。'
  },
  {
    name: '西班牙及意大利双冠王成员',
    season: '1995-96、1999-00',
    externalUrl: wiki,
    remark:
      '球员时期分别随马德里竞技于1995-96赛季赢得西甲及西班牙国王杯，随拉齐奥于1999-00赛季赢得意甲及意大利杯。仅展示跨联赛双冠王履历，相关四项冠军已作为团队荣誉计分，不重复加分，不混入执教时期成绩。'
  },
  {
    name: '联合会杯决赛进球',
    season: '1992',
    externalUrl: intl,
    remark:
      '1992-10-20阿根廷3-1沙特阿拉伯的决赛中打入1球，RSSSF列为本人第17场国家队比赛及进球。当届名称为法赫德国王杯，纳入联合会杯历史；不表述为最佳球员或金球奖，冠军奖杯已单独计分。'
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
  assert.equal(achievements.length, 4);
  const players = await prisma.player.findMany({ where: { uid: '707720' }, include });
  assert.equal(players.length, 1, '西蒙尼UID必须唯一');
  const before = players[0];
  const playerId = before.id;
  assert.equal(before.chineseName, '迭戈·西蒙尼');
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  const listBefore = (await service.findHonorListSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline && listBefore);
  assert.equal(baseline.totalScore, 65.22);
  assert.equal(baseline.teamHonorCount, 16);
  assert.equal(baseline.personalAwardScore, 1);
  assert.equal(baseline.awardCount, 1);
  assert.equal(baseline.achievementScore, 0);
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
    assert.equal(detail.honorScore, 65.22);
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
