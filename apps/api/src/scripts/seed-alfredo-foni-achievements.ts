import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjs800irknqc6pvm7002';
const uid = '9000000007';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly), '预检和回读模式不能同时使用');
const olympedia = 'https://www.olympedia.org/athletes/26050';
const archive =
  'https://web.archive.org/web/20130818125757/http://www.enciclopediadelcalcio.it/Foni.html';
const achievements = [
  {
    name: '同获奥运男足金牌与世界杯冠军的四名意大利球员之一',
    season: '1936、1938',
    externalUrl: olympedia,
    remark:
      'Olympedia明确记载福尼为同获奥运男足金牌与世界杯冠军的四名意大利球员之一，另三人为彼得罗·拉瓦、塞尔吉奥·贝尔托尼、乌戈·洛卡特利。本人1936年奥运金牌及1938年世界杯冠军均已作为团队荣誉录入，本条只展示双冠身份，不重复增加奖杯或成就分，不表述为全球仅有四人。补充：https://en.wikipedia.org/wiki/Alfredo_Foni'
  },
  {
    name: '入选欧洲联队',
    season: '1938',
    externalUrl: 'https://www.rsssf.org/tablesc/contreps3770.html#38',
    remark: `RSSSF完整比赛名单列Alfredo Foni（意大利／尤文图斯）为欧洲联队首发，1938-10-26伦敦海布里对英格兰0–3，为英足总成立75周年纪念赛；Olympedia亦记本人参加欧洲联队。本条为纪念赛联队入选与出场，不是欧洲年度最佳阵容或欧洲历史最佳阵容，不重复1938世界杯最佳阵容奖，不把这场联队比赛加进意大利国家队23场。补充：${olympedia}`
  },
  {
    name: '尤文图斯连续七个赛季意甲全勤',
    season: '1935-36—1941-42',
    externalUrl: archive,
    remark: `Olympedia记1935–1942连续七季联赛全勤，Enciclopedia del Calcio逐季档案确认1935-36、1936-37、1937-38、1938-39、1939-40、1940-41、1941-42七季各30场。1934-35为27场，不将起始赛季提前；本条仅限意甲联赛，不表述为各项赛事全勤、未经核实的精确连续出场纪录或历史最长纪录，不另加纪录分。补充：${olympedia}`
  }
].map((row, index) => ({
  ...row,
  score: 0,
  isScoring: false,
  sortOrder: (index + 1) * 10,
  remark: `用户确认本批三项成就均为0分展示。${row.remark}`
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
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, uid);
  assert.equal(before.chineseName, '阿尔弗雷多·福尼');
  assert.equal(before.englishName, 'Alfredo Foni');
  assert.equal(before.careers.length, 6);
  assert.equal(before.teamHonors.length, 9);
  assert.equal(before.awardRecipients.length, 1);
  assert.equal(before.awardCount, 1);
  assert.equal(before.topAwardCount, 0);
  assert.equal(before.honorScore, 68);
  assert.equal(new Set(achievements.map((row) => row.name)).size, 3);
  assert.ok(
    before.honors.every((row) => achievements.some((seed) => seed.name === row.name)),
    '存在清单外成就，先复核范围'
  );
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  const listBefore = (await service.findHonorListSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline && listBefore);
  assert.equal(baseline.personalAwardScore, 6);
  assert.equal(baseline.teamHonorScore, 62);
  assert.equal(baseline.totalScore, 68);
  assert.equal(baseline.achievementCount, 0);
  assert.equal(baseline.achievementScore, 0);

  const created = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '数据已变化，停止以保护人工维护'
      );
      const prepared = achievements.map((data) => {
        const matches = before.honors.filter((row) => row.name === data.name);
        assert.ok(matches.length <= 1, `${data.name}不得重复`);
        if (matches[0])
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(matches[0][key], data[key], `${data.name}不覆盖人工字段：${key}`);
        else if (verifyOnly) assert.fail(`${data.name}尚未录入`);
        return { data, existing: matches[0] };
      });
      let count = 0;
      if (!validateOnly && !verifyOnly)
        for (const row of prepared)
          if (!row.existing) {
            await tx.playerHonor.create({ data: { playerId, ...row.data } });
            count += 1;
          }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.honors.length, before.honors.length + count);
      if (!validateOnly) assert.equal(after.honors.length, 3);
      for (const row of before.honors)
        assert.deepEqual(
          after.honors.find((item) => item.id === row.id),
          row
        );
      assert.deepEqual(
        { ...after, honors: before.honors },
        before,
        '仅增加三条指定成就，不改基础资料、经历、奖杯、奖项、分数缓存或PA评定'
      );
      const txService = new PlayersService(tx as unknown as PrismaService);
      const summary = (await txService.findHonorSummary({ keyword: uid })).items.find(
        (row) => row.id === playerId
      );
      const list = (await txService.findHonorListSummary({ keyword: uid })).items.find(
        (row) => row.id === playerId
      );
      assert.deepEqual(summary, baseline, '0分展示成就不影响计分汇总');
      assert.deepEqual(list, listBefore, '0分展示成就不进入计分荣誉清单');
      return count;
    },
    { timeout: 30000 }
  );
  if (!validateOnly) {
    const detail = await service.findOne(playerId);
    assert.equal(detail.honors.length, 3);
    for (const data of achievements) {
      const rows = detail.honors.filter((row) => row.name === data.name);
      assert.equal(rows.length, 1);
      for (const key of Object.keys(data) as Array<keyof typeof data>)
        assert.equal(rows[0][key], data[key]);
    }
    assert.equal(detail.honorScore, 68);
    assert.equal(detail.pa, before.pa);
    assert.equal(detail.teamHonors.length, 9);
    assert.equal(detail.personalHonors.length, 1);
    assert.deepEqual(
      (await service.findHonorSummary({ keyword: uid })).items.find((row) => row.id === playerId),
      baseline
    );
    assert.deepEqual(
      (await service.findHonorListSummary({ keyword: uid })).items.find(
        (row) => row.id === playerId
      ),
      listBefore
    );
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
        totalScore: baseline.totalScore,
        achievementScore: baseline.achievementScore,
        pa: before.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
