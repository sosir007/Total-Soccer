import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const uid = '41043757';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://en.wikipedia.org/wiki/Gary_Lineker#Honours';
const international = 'https://www.rsssf.org/miscellaneous/lineker-intlg.html';
const achievements = [
  {
    name: '英格兰足球名人堂',
    season: '2003',
    externalUrl: wiki,
    remark:
      '英格兰国家足球博物馆足球名人堂，2003年入选，不是英超名人堂。补充来源：https://en.wikipedia.org/wiki/English_Football_Hall_of_Fame',
    sortOrder: 11
  },
  {
    name: 'FIFA 100入选',
    season: '2004',
    externalUrl: 'https://en.wikipedia.org/wiki/FIFA_100',
    remark:
      '2004年FIFA百年庆典由贝利选出的在世球员名单，无名次，不是全球历史第100名或年度百佳排名。',
    sortOrder: 12
  },
  {
    name: '英格兰足球联赛百位传奇',
    season: '1998',
    externalUrl: 'https://en.wikipedia.org/wiki/Football_League_100_Legends',
    remark:
      '1998年Football League 100 Legends最终名单入选，无排名；与1999年World Soccer二十世纪百大球员为不同评选。',
    sortOrder: 13
  },
  {
    name: 'PFA世纪最佳阵容：1977-1996组',
    season: '2007',
    externalUrl:
      'https://web.archive.org/web/20081022111004/http://www.givemefootball.com/pfa-legends/teams-of-the-century/team-of-the-century-1977-1996',
    remark:
      '2007年公布的PFA分时期世纪纪念阵容；1977-1996是入选组别，获选年份为2007。国内纪念阵容，仅展示，不套世界或洲际历史最佳阵容计分。补充来源：https://en.wikipedia.org/wiki/Gary_Lineker#Honours',
    sortOrder: 14
  },
  {
    name: 'FWA致敬奖',
    season: '1997',
    externalUrl: 'https://footballwriters.co.uk/previous-tribute/',
    remark:
      'FWA Tribute Award，1997年生涯致敬荣誉；不同于1986、1992年FWA年度足球先生，不作年度奖项再次计分。',
    sortOrder: 15
  },
  {
    name: '首位获得世界杯金靴的英格兰球员',
    season: '1986',
    externalUrl: wiki,
    remark:
      '1986年世界杯6球获金靴，是首位获得该荣誉的英格兰球员。金靴已在AwardRecipient中录入，此处仅展示历史意义，不重复加分。',
    sortOrder: 16
  },
  {
    name: '世界杯决赛圈累计10球',
    season: '1986、1990',
    externalUrl: international,
    remark:
      '1986年6球、1990年4球，共10球；退役时为英格兰世界杯决赛圈进球纪录，不宣称当前仍为纪录。仅统计决赛圈，不含预选赛，不将同届4球自动算作1990铜靴。',
    sortOrder: 17
  },
  {
    name: '分别代表3家俱乐部获得英格兰顶级联赛最佳射手',
    season: '1984-85、1985-86、1989-90',
    externalUrl: wiki,
    remark:
      '莱斯特城1984-85（24球，与凯里·迪克森并列）、埃弗顿1985-86（30球）、热刺1989-90（24球），均为旧英甲，不是英超。三次最佳射手已单独录为个人奖项，此处仅展示累计成就，不重复加分。',
    sortOrder: 18
  }
].map((item) => ({
  ...item,
  score: 0,
  isScoring: false,
  remark: `${item.remark}2026-12-10用户确认仅展示0分。`
}));
const fairPlayNote =
  '2026-12-10补充：1978-1994年职业生涯未领黄牌或红牌；1990为个人公平竞赛奖获奖年份，不是退役年份。无红黄牌纪录并入本条备注，不另建成就、不另加分。来源：https://en.wikipedia.org/wiki/Gary_Lineker';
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
  const baseline = (await service.findHonorSummary({ keyword: uid })).items;
  const baselineList = (await service.findHonorListSummary({ keyword: uid })).items;
  assert.equal(baseline.length, 1);
  assert.equal(baselineList.length, 1);
  const result = await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid }, include: snapshotInclude });
    assert.equal(players.length, 1);
    const player = players[0];
    assert.equal(player.chineseName, '加里·莱因克尔');
    assert.equal(player.englishName, 'Gary Lineker');
    let created = 0;
    for (const achievement of achievements) {
      const matches = player.honors.filter((h) => h.name === achievement.name);
      assert.ok(matches.length <= 1, `重复成就：${achievement.name}`);
      const existing = matches[0];
      if (existing) {
        for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
          assert.equal(
            existing[key],
            achievement[key],
            `已有成就冲突，保留人工记录：${achievement.name}/${key}`
          );
      } else if (verifyOnly) assert.fail(`成就尚未录入：${achievement.name}`);
      else if (!validateOnly) {
        await tx.playerHonor.create({ data: { playerId: player.id, ...achievement } });
        created += 1;
      }
    }
    const matches = player.honors.filter((h) => h.name === '国际足联公平竞赛奖');
    assert.equal(matches.length, 1);
    const fair = matches[0];
    assert.equal(fair.season, '1990');
    assert.equal(fair.isScoring, false);
    assert.equal(fair.score, 0);
    const remark = fair.remark?.includes(fairPlayNote)
      ? fair.remark
      : `${fair.remark ?? ''}${fairPlayNote}`;
    if (verifyOnly) assert.equal(fair.remark, remark, '公平竞赛备注尚未补充');
    else if (!validateOnly && fair.remark !== remark)
      await tx.playerHonor.update({ where: { id: fair.id }, data: { remark } });
    const after = await tx.player.findUniqueOrThrow({
      where: { id: player.id },
      include: snapshotInclude
    });
    assert.equal(after.honors.length, player.honors.length + created);
    for (const honor of player.honors) {
      const saved = after.honors.find((h) => h.id === honor.id)!;
      assert.deepEqual(
        saved,
        honor.id === fair.id && !validateOnly
          ? { ...honor, remark, updatedAt: saved.updatedAt }
          : honor
      );
    }
    assert.deepEqual(
      { ...after, honors: player.honors },
      player,
      '不改经历、奖杯、奖项、PA及其他资料'
    );
    return { player, created };
  });
  if (validateOnly) {
    console.log('预检通过：8条新成就均仅展示0分，仅追加公平竞赛备注；未写入。');
    return;
  }
  const row = (await service.findHonorSummary({ keyword: uid })).items[0];
  const list = (await service.findHonorListSummary({ keyword: uid })).items[0];
  const detail = await service.findOne(result.player.id);
  assert.deepEqual(row, baseline[0], '仅展示成就不得改变计分矩阵');
  assert.deepEqual(list, baselineList[0], '仅展示成就不得改变荣誉清单');
  assert.equal(detail.honors.length, 10);
  assert.equal(detail.honors.filter((h) => h.isScoring).length, 1);
  for (const achievement of achievements) {
    const saved = detail.honors.find((h) => h.name === achievement.name);
    assert.ok(saved);
    for (const key of Object.keys(achievement) as Array<keyof typeof achievement>)
      assert.equal(saved[key], achievement[key]);
    assert.ok(!JSON.stringify(list.cells).includes(achievement.name));
  }
  assert.equal(detail.honorScore, row.totalScore);
  assert.equal(detail.pa, result.player.pa);
  console.log(
    JSON.stringify(
      {
        created: result.created,
        totalAchievements: detail.honors.length,
        scoringAchievements: row.achievementCount,
        achievementScore: row.achievementScore,
        awardCount: row.awardCount,
        personalAwardScore: row.personalAwardScore,
        teamHonorScore: row.teamHonorScore,
        totalScore: row.totalScore,
        pa: detail.pa,
        achievements: detail.honors.map(({ name, season, isScoring, score }) => ({
          name,
          season,
          isScoring,
          score
        }))
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
