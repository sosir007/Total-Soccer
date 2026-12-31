import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03heg00daknm1lrv35qjg';
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://de.wikipedia.org/wiki/Ciriaco_Sforza';
const seeds = [
  {
    name: '凯泽斯劳滕升班马夺冠队长',
    season: '1997-98',
    remark:
      '作为队长及组织核心之一，帮助凯泽斯劳滕升入德甲首季即夺冠；不描述为单核，不重复冠军计分。用户确认0分展示。'
  },
  {
    name: '瑞士国家队队长及世界杯、欧洲杯参赛',
    season: '1991–2001',
    remark:
      '成年国家队按已确认RSSSF口径79场6球，参加1994世界杯与1996欧洲杯，并曾担任队长；NFT另分78场A级赛及1场非FIFA比赛，不称百场国脚。用户确认0分展示。'
  },
  {
    name: '曾保持瑞士球员德甲出场纪录',
    season: '2022',
    remark:
      '德甲累计265场，曾为瑞士球员最多，2022年被扬·索默超越；不是现纪录保持者。德文人物页生涯正文及其kicker、SRF来源线索支持，未声称本轮直读原文。用户确认0分展示。'
  }
].map((row, index) => ({
  ...row,
  externalUrl: source,
  score: 0,
  isScoring: false,
  sortOrder: (index + 1) * 10
}));
const include = {
  careers: true,
  teamHonors: true,
  awardRecipients: true,
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: true
};

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, '7929');
      assert.equal(before.pa, 160);
      assert.equal(before.honorScore, 77.5);
      assert.equal(before.teamHonors.length, 19);
      assert.equal(before.awardRecipients.length, 3);
      for (const data of seeds) {
        const matches = before.honors.filter(
          (h) => h.name === data.name && h.season === data.season
        );
        assert.ok(matches.length <= 1);
        if (matches[0]) {
          for (const [key, value] of Object.entries(data))
            assert.deepEqual(matches[0][key as keyof typeof data], value);
        } else {
          assert.ok(!verifyOnly);
          await tx.playerHonor.create({ data: { playerId, ...data } });
        }
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(after.honors.length, 4);
      for (const old of before.honors)
        assert.deepEqual(
          after.honors.find((h) => h.id === old.id),
          old
        );
      assert.deepEqual({ ...after, honors: before.honors, updatedAt: before.updatedAt }, before);
      const summary = (
        await new PlayersService(tx as unknown as PrismaService).findHonorSummary({
          keyword: '7929'
        })
      ).items.find((p) => p.id === playerId)!;
      assert.ok(summary);
      assert.equal(summary.achievementScore, 0);
      assert.equal(summary.totalScore, 77.5);
      assert.equal(summary.personalAwardScore, 5.5);
      assert.equal(summary.teamHonorScore, 72);
      console.log(
        JSON.stringify(
          {
            mode: verifyOnly ? '回读' : '录入',
            achievements: after.honors.map((h) => ({
              name: h.name,
              season: h.season,
              score: h.score,
              isScoring: h.isScoring
            })),
            totalScore: summary.totalScore,
            pa: after.pa
          },
          null,
          2
        )
      );
    },
    { timeout: 30000 }
  );
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.honors.length, 4);
  assert.equal(detail.personalHonors.length, 3);
  assert.equal(detail.honorScore, 77.5);
  assert.equal(detail.pa, 160);
}
void runSeed(prisma, main);
