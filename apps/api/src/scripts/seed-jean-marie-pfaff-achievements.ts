import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const uid = '40002101';
const achievements = [
  {
    name: 'IFFHS二十世纪比利时最佳门将（欧洲第10、世界第16）',
    season: '1999-2000',
    score: 1,
    isScoring: true,
    externalUrl: 'https://www.rsssf.org/miscellaneous/iffhs-century.html#belgkoy',
    remark:
      'IFFHS世纪评选：比利时第1、欧洲第10（100票）、世界第16（95票）。国家榜为欧洲榜的国家子榜，不是独立投票；三个范围合并一条。2026-12-08用户确认参照萨莫拉国家世纪最佳门将口径合并计1分，不拆分重复加分。资料存在1999、2000两种年份标注，保留1999-2000作为评选时期说明，不表示两个年度或两个奖项，未确认具体授奖日期。',
    sortOrder: 1
  },
  {
    name: '入选FIFA 100',
    season: '2004',
    score: 0,
    isScoring: false,
    externalUrl: 'https://en.wikipedia.org/wiki/FIFA_100#Players',
    remark:
      '贝利为国际足联百年庆典选择的在世伟大球员名单，实际125人，包含普法夫；不是全球第100名或FIFA世纪最佳球员。按用户确认仅展示、不计分。',
    sortOrder: 10
  },
  {
    name: '金足奖传奇人物',
    season: '2014',
    score: 0,
    isScoring: false,
    externalUrl: 'https://en.wikipedia.org/wiki/Jean-Marie_Pfaff#Honours_and_awards',
    remark:
      '本人荣誉资料列2014 Golden Foot Legends Award，属于退役传奇人物表彰，不是现役金足奖年度获奖者。2026-12-08用户知悉来源限制后确认仅展示、不计分：本轮未完成原官方传奇名单复核，Getty授奖现场说明可检索，但详情页安全验证拦截，未把原图或具体日期视为核验通过。',
    sortOrder: 11
  },
  {
    name: '入选比利时职业联赛名人堂',
    season: '2024',
    score: 0,
    isScoring: false,
    externalUrl:
      'https://www.proleague.be/nieuws/in-de-hall-of-fame-jean-marie-pfaff-de-keeper-met-charisma-en-een-vleugje-showbizz',
    remark:
      '比利时职业联赛官网2024-12-04个人名人堂文章确认其身份；文章日期不冒充具体入选仪式日期。名人堂属于生涯认可，按用户确认仅展示、不计分，不另按联赛年度最佳球员给分。',
    sortOrder: 12
  }
];

async function main() {
  const playerId = await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid } });
    assert.equal(players.length, 1, '球员UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '让-马里·普法夫');
    assert.equal(player.englishName, 'Jean-Marie Pfaff');
    const before = {
      careers: await tx.playerCareer.findMany({
        where: { playerId: player.id },
        orderBy: { id: 'asc' }
      }),
      trophies: await tx.playerTeamHonor.findMany({
        where: { playerId: player.id },
        orderBy: { id: 'asc' }
      }),
      awards: await tx.awardRecipient.findMany({
        where: { playerId: player.id },
        orderBy: { id: 'asc' }
      }),
      achievements: await tx.playerHonor.findMany({ where: { playerId: player.id } })
    };
    assert.equal(before.awards.length, 5);
    assert.equal(before.trophies.length, 19);
    assert.ok(
      before.achievements.every((honor) => achievements.some((seed) => seed.name === honor.name)),
      '出现本批以外的成就时停止，不覆盖人工记录'
    );
    let created = 0;
    for (const achievement of achievements) {
      const matches = before.achievements.filter((honor) => honor.name === achievement.name);
      assert.ok(matches.length <= 1, `重复成就：${achievement.name}`);
      const existing = matches[0];
      if (existing) {
        for (const key of [
          'season',
          'score',
          'isScoring',
          'externalUrl',
          'remark',
          'sortOrder'
        ] as const)
          assert.equal(existing[key], achievement[key], `成就${key}冲突时保留人工记录并停止`);
      } else if (verifyOnly) assert.fail(`成就尚未录入：${achievement.name}`);
      else if (!validateOnly) {
        await tx.playerHonor.create({ data: { playerId: player.id, ...achievement } });
        created++;
      }
    }
    if (!validateOnly)
      assert.equal(await tx.playerHonor.count({ where: { playerId: player.id } }), 4);
    assert.deepEqual(await tx.player.findUniqueOrThrow({ where: { id: player.id } }), player);
    assert.deepEqual(
      await tx.playerCareer.findMany({ where: { playerId: player.id }, orderBy: { id: 'asc' } }),
      before.careers
    );
    assert.deepEqual(
      await tx.playerTeamHonor.findMany({ where: { playerId: player.id }, orderBy: { id: 'asc' } }),
      before.trophies
    );
    assert.deepEqual(
      await tx.awardRecipient.findMany({ where: { playerId: player.id }, orderBy: { id: 'asc' } }),
      before.awards
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：4条成就，新增${created}条。`
    );
    return player.id;
  });
  if (validateOnly) return;

  const service = new PlayersService(prisma);
  const summary = await service.findHonorSummary({ keyword: uid });
  assert.equal(summary.items.length, 1);
  const row = summary.items[0];
  assert.equal(row.achievementCount, 1);
  assert.equal(row.achievementScore, 1);
  assert.equal(row.personalAwardScore, 16.25);
  assert.equal(row.awardCount, 5);
  assert.equal(row.teamHonorCount, 19);
  assert.equal(row.teamHonorScore, 67.85);
  assert.equal(row.totalScore, 85.1);
  assert.equal(row.scoreDetails.achievement.length, 1);
  const detail = await service.findOne(playerId);
  assert.equal(detail.honors.length, 4);
  assert.equal(detail.honors.filter((honor) => !honor.isScoring).length, 3);
  assert.equal(detail.personalHonors.length, 5);
  assert.equal(detail.personalHonors.filter((honor) => honor.isScoring).length, 5);
  assert.equal(detail.honorScore, 85.1);
  assert.equal(detail.pa, 179);
  const list = await service.findHonorListSummary({ keyword: uid });
  assert.equal(list.items.length, 1);
  assert.equal(list.items[0].achievementCount, 1);
  assert.equal(list.items[0].totalScore, 85.1);
  const player = await prisma.player.findUniqueOrThrow({ where: { id: playerId } });
  if (!verifyOnly && player.honorScore !== row.awardScore)
    await prisma.player.update({ where: { id: playerId }, data: { honorScore: row.awardScore } });
  const cached = await prisma.player.findUniqueOrThrow({ where: { id: playerId } });
  assert.equal(cached.honorScore, 17.25);
  assert.equal(cached.awardCount, 5);
  assert.equal(cached.topAwardCount, 0);
  console.log('详情及荣誉统计回读通过：成就4条，1条计分共1分、3条仅展示；总分85.10，PA179不变。');
}

void runSeed(prisma, main);
