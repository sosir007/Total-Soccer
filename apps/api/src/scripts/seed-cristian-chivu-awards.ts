import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbr00aoknm10vle8q6z';
const uid = '7200103';
const verifyOnly = process.argv.includes('--verify-only');
const romanianSource = 'https://www.rsssf.org/miscellaneous/roempoy.html';
const wiki = 'https://en.wikipedia.org/wiki/Cristian_Chivu';
const seeds = [
  ...[
    [2000, 2],
    [2001, 3],
    [2002, 1],
    [2003, 2],
    [2006, 3],
    [2007, 3],
    [2008, 2],
    [2009, 1],
    [2010, 1]
  ].map(([year, rank]) => ({
    code: 'ROMANIAN_FOOTBALLER_OF_THE_YEAR',
    year,
    rank: rank as number | null,
    placement: year === 2008 ? '并列第二名' : ['第一名', '第二名', '第三名'][rank - 1],
    source: romanianSource,
    remark: `Gazeta Sporturilor罗马尼亚足球先生，RSSSF历届表确认名次。${year === 2008 ? '与多林·戈扬并列第二，按第二名完整1分，不擅自平分；不新增戈扬记录。' : ''}用户确认录入国家综合奖，不乘联赛系数。`
  })),
  {
    code: 'NETHERLANDS_GOLDEN_SHOE',
    year: 2002,
    rank: 1,
    placement: '获奖',
    source: 'https://en.wikipedia.org/wiki/Dutch_Footballer_of_the_Year',
    remark:
      '荷兰媒体金鞋综合最佳球员奖，不是射手金靴，也不是当季范霍伊东克获得的VVCS年度最佳球员；沿用库内自然年届次结构，不强行绑定未独立核实的赛季。'
  },
  {
    code: 'UEFA_TEAM_OF_THE_YEAR',
    year: 2002,
    rank: null,
    placement: '入选',
    source: 'https://en.wikipedia.org/wiki/UEFA_Team_of_the_Year',
    remark:
      'UEFA官网用户票选2002年度最佳阵容，不是技术研究组赛事阵容，不另建同名成就。原名单归档：https://web.archive.org/web/20101120144711/http://www.uefa.com/community/teamoftheyear/history/season=2002/index.html'
  }
];
const achievements = [
  { name: '阿贾克斯年度最佳新秀（马可·范巴斯滕奖）', season: '1999-00' },
  { name: '阿贾克斯年度最佳球员（里努斯·米歇尔斯奖）', season: '2000-01' },
  { name: '阿贾克斯年度最佳球员（里努斯·米歇尔斯奖）', season: '2002-03' }
].map((row, index) => ({
  ...row,
  score: 0,
  isScoring: false,
  sortOrder: (index + 1) * 10,
  externalUrl: wiki,
  remark:
    '用户确认俱乐部内部奖仅作0分成就展示；不是荷甲最佳新秀、联赛最佳球员或教练同名奖，不重复荷兰金鞋奖积分。'
}));
const include = {
  careers: true,
  teamHonors: true,
  awardRecipients: true,
  honors: true,
  paEvaluation: true,
  paAdjustmentEntries: true
};
async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, uid);
      assert.equal(before.teamHonors.length, 28);
      const rules = await tx.awardRule.findMany({ orderBy: { id: 'asc' } });
      const oldAwards = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const oldEditions = await tx.awardEdition.findMany({ orderBy: { id: 'asc' } });
      const oldRecipients = await tx.awardRecipient.findMany({ orderBy: { id: 'asc' } });
      let romanian = await tx.award.findUnique({
        where: { code: 'ROMANIAN_FOOTBALLER_OF_THE_YEAR' }
      });
      if (!romanian) {
        assert.ok(!verifyOnly);
        romanian = await tx.award.create({
          data: {
            code: 'ROMANIAN_FOOTBALLER_OF_THE_YEAR',
            name: '罗马尼亚足球先生',
            englishName: 'Romanian Footballer of the Year (Gazeta Sporturilor)',
            scopeType: 'COUNTRY',
            category: '国家一级综合奖',
            level: '综合奖项',
            countryId: before.countryId,
            externalUrl: romanianSource,
            dataComplete: false,
            dataRemark: '仅补齐沃9次前三名，未补历届完整名单。',
            description: 'Gazeta Sporturilor年度罗马尼亚最佳球员评选；不与其他媒体或教练奖混淆。',
            sortOrder: 8100
          }
        });
      }
      assert.equal(romanian.countryId, before.countryId);
      assert.equal(romanian.category, '国家一级综合奖');
      for (const seed of seeds) {
        const award = await tx.award.findUniqueOrThrow({ where: { code: seed.code } });
        assert.ok(award.enabled);
        let editions = await tx.awardEdition.findMany({
          where: { awardId: award.id, OR: [{ year: seed.year }, { name: `${seed.year}年` }] }
        });
        assert.ok(editions.length <= 1);
        if (!editions.length) {
          assert.ok(!verifyOnly);
          editions = [
            await tx.awardEdition.create({
              data: {
                awardId: award.id,
                name: `${seed.year}年`,
                year: seed.year,
                externalUrl: seed.source,
                remark: '本轮仅补齐沃确认记录，不表示本届完整。'
              }
            })
          ];
        }
        const edition = editions[0];
        assert.equal(edition.year, seed.year);
        const data = {
          playerId,
          editionId: edition.id,
          targetType: 'PLAYER' as const,
          rank: seed.rank,
          placement: seed.placement,
          externalUrl: seed.source,
          remark: seed.remark
        };
        const existing = await tx.awardRecipient.findFirst({
          where: { playerId, editionId: edition.id }
        });
        if (existing)
          for (const [key, value] of Object.entries(data))
            assert.equal(existing[key as keyof typeof existing], value, key);
        else {
          assert.ok(!verifyOnly);
          await tx.awardRecipient.create({ data });
        }
      }
      for (const data of achievements) {
        const existing = await tx.playerHonor.findMany({
          where: { playerId, name: data.name, season: data.season }
        });
        assert.ok(existing.length <= 1);
        if (existing[0])
          for (const [key, value] of Object.entries(data))
            assert.equal(existing[0][key as keyof typeof data], value);
        else {
          assert.ok(!verifyOnly);
          await tx.playerHonor.create({ data: { playerId, ...data } });
        }
      }
      const service = new PlayersService(tx as unknown as PrismaService);
      const summary = (await service.findHonorSummary({ keyword: uid })).items.find(
        (row) => row.id === playerId
      )!;
      assert.ok(summary);
      assert.equal(summary.awardCount, 11);
      assert.equal(summary.teamHonorCount, 28);
      assert.equal(summary.teamHonorScore, 90.98);
      assert.equal(summary.achievementScore, 0);
      assert.ok(summary.personalAwardScore > 14.8);
      const cache = { awardCount: 11, topAwardCount: 0, honorScore: summary.totalScore };
      if (!verifyOnly) await tx.player.update({ where: { id: playerId }, data: cache });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.awardRecipients.length, 11);
      assert.equal(after.honors.length, 3);
      assert.deepEqual(
        {
          ...after,
          awardRecipients: before.awardRecipients,
          honors: before.honors,
          updatedAt: before.updatedAt
        },
        { ...before, ...cache }
      );
      assert.deepEqual(await tx.awardRule.findMany({ orderBy: { id: 'asc' } }), rules);
      assert.deepEqual(
        await tx.award.findMany({
          where: { id: { in: oldAwards.map((r) => r.id) } },
          orderBy: { id: 'asc' }
        }),
        oldAwards
      );
      assert.deepEqual(
        await tx.awardEdition.findMany({
          where: { id: { in: oldEditions.map((r) => r.id) } },
          orderBy: { id: 'asc' }
        }),
        oldEditions
      );
      assert.deepEqual(
        await tx.awardRecipient.findMany({
          where: { id: { in: oldRecipients.map((r) => r.id) } },
          orderBy: { id: 'asc' }
        }),
        oldRecipients
      );
      console.log(
        JSON.stringify(
          {
            mode: verifyOnly ? '回读' : '录入',
            awards: summary.awardCount,
            personalAwardScore: summary.personalAwardScore,
            totalScore: summary.totalScore,
            pa: after.pa,
            achievements: after.honors.length,
            details: summary.scoreDetails
          },
          null,
          2
        )
      );
    },
    { timeout: 30000 }
  );
  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const list = (await service.findHonorListSummary({ keyword: uid })).items.find(
    (r) => r.id === playerId
  )!;
  assert.equal(detail.personalHonors.length, 11);
  assert.equal(detail.honors.length, 3);
  assert.equal(detail.honorScore, list.totalScore);
  assert.equal(detail.pa, 168);
}
void runSeed(prisma, main);
