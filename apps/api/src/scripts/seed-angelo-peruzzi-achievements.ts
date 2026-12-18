import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbd00aaknm1egfx9eik';
const keyword = 'Angelo Peruzzi';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const achievements = [
  {
    name: '欧冠决赛点球大战扑出两记点球',
    season: '1996',
    externalUrl:
      'https://www.uefa.com/uefachampionsleague/news/013d-0ea96a4b53b8-032c0735e213-1000--juventus-hold-their-nerve-to-seal-the-real-deal/',
    remark:
      '欧足联官方战报确认1996-05-22罗马决赛，佩鲁济扑出Edgar Davids、Sonny Silooy的点球。尤文与阿贾克斯加时后1-1，点球大战4-2获胜。记录个人单场表现，不宣称历史纪录，不与同届欧冠冠军重复加分。'
  },
  {
    name: 'IFFHS二十世纪欧洲最佳门将评选并列第30名',
    season: '二十世纪评选',
    externalUrl: 'https://www.rsssf.org/miscellaneous/iffhs-century.html',
    remark:
      'RSSSF转录IFFHS世纪评选完整欧洲门将榜，Angelo Peruzzi获13票，与Neville Southall并列第30名。意大利门将分榜第4；该分榜直接从欧洲榜拆分，不是另一项独立评选，不另录成就。不称欧洲或意大利世纪最佳门将得主，也不混同1987-2011榜单。'
  },
  {
    name: '意大利共和国功绩勋章军官级',
    season: '2006',
    externalUrl: 'https://www.quirinale.it/elementi/DettaglioOnorificenze.aspx?decorato=198737',
    remark:
      '意大利总统府本人记录确认Peruzzi Sig. Angelo，出生地Blera (VT)，获授Ufficiale Ordine al Merito della Repubblica Italiana，日期2006-12-12，由共和国总统倡议授予。非竞技勋章，仅展示；不混同尚未完成官方原件核实的CONI金项圈。'
  }
].map((row, index) => ({
  ...row,
  score: 0,
  isScoring: false,
  sortOrder: 10 + index,
  remark: `2026-12-18用户确认录入，仅展示不计分；世界杯冠军队成员身份改由2006世界杯计分冠军体现，不再重复创建成就。${row.remark}`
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
  assert.equal(before.uid, '41043784');
  assert.equal(before.chineseName, '安吉洛·佩鲁济');
  assert.equal(before.englishName, keyword);
  assert.equal(before.awardRecipients.length, 7);
  assert.equal(before.teamHonors.length, 26, '先运行团队荣誉脚本补录2006世界杯冠军');
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  const listBefore = (await service.findHonorListSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline && listBefore);
  assert.equal(baseline.teamHonorScore, 135.6);
  assert.equal(baseline.personalAwardScore, 14);
  assert.equal(baseline.achievementScore, 0);
  assert.equal(baseline.totalScore, 149.6);
  const created = await prisma.$transaction(async (tx) => {
    assert.deepEqual(
      await tx.player.findUniqueOrThrow({
        where: { id: playerId },
        include: snapshotInclude
      }),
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
      '只新增成就，不改基础资料、经历、奖杯、奖项、统计或PA'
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
    for (const achievement of achievements) {
      const saved = detail.honors.filter((row) => row.name === achievement.name);
      assert.equal(saved.length, 1);
      for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
        assert.equal(saved[0][key], achievement[key]);
      assert.ok(!JSON.stringify(listAfter!.cells).includes(achievement.name));
    }
    const worldCup = detail.teamHonors.filter(
      (row) =>
        row.standing.edition.competition.code === 'FIFA_WORLD_CUP' &&
        row.standing.edition.year === 2006
    );
    assert.equal(worldCup.length, 1);
    assert.equal(worldCup[0].standing.placement, 'CHAMPION');
    assert.ok(worldCup[0].careerId && worldCup[0].isScoring);
    assert.equal(detail.personalHonors.length, 7);
    assert.equal(detail.honorScore, 149.6);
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
        teamHonorCount: summary!.teamHonorCount,
        teamHonorScore: summary!.teamHonorScore,
        personalAwardScore: summary!.personalAwardScore,
        achievementScore: summary!.achievementScore,
        totalScore: summary!.totalScore,
        pa: before.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
