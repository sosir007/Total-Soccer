import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const verifyOnly = process.argv.includes('--verify-only');
const playerId = 'cmqf2gjsp00jbknqc9ys8u6lj';
const source = 'https://en.wikipedia.org/wiki/Christoph_Metzelder#Honours';
const awardData = {
  code: 'BRAVO_AWARD',
  name: '布拉沃奖',
  englishName: 'Bravo Award',
  shortName: '布拉沃奖',
  targetType: 'PLAYER' as const,
  scopeType: 'MEDIA' as const,
  category: '附加分',
  level: '补充奖项',
  lifecycleStatus: 'DISCONTINUED' as const,
  enabled: true,
  dataComplete: false,
  externalUrl: 'https://en.wikipedia.org/wiki/Bravo_Award',
  description:
    '意大利《Guerin Sportivo》评选的青年球员奖，1978至2015年；不是金童奖或欧足联官方奖。用户确认加入媒体附加奖白名单，每次1分，不计顶级奖项数。',
  dataRemark: '本次仅补2002年梅策尔德，不表示历届获奖名单完整。'
};
async function main() {
  await prisma.$transaction(async (tx) => {
    const include = { careers: true, teamHonors: true, honors: true, paEvaluation: true };
    const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.equal(before.englishName, 'Christoph Metzelder');
    const rule = await tx.awardRule.findUniqueOrThrow({
      where: { code: 'MEDIA_EXTRA_WHITELIST_SELECTED' }
    });
    assert.equal(rule.baseScore * rule.coefficient, 1);
    assert.equal(rule.topAward, false);
    assert.ok(rule.enabled);
    const aliases = await tx.award.findMany({
      where: {
        OR: [
          { code: 'BRAVO_AWARD' },
          { name: { contains: '布拉沃' } },
          { englishName: { contains: 'Bravo', mode: 'insensitive' } }
        ]
      }
    });
    assert.ok(aliases.length <= 1);
    let award = aliases[0];
    if (!award) {
      assert.ok(!verifyOnly);
      award = await tx.award.create({ data: awardData });
    }
    for (const [key, value] of Object.entries(awardData))
      assert.deepEqual(award[key as keyof typeof award], value);
    const editions = await tx.awardEdition.findMany({ where: { awardId: award.id, year: 2002 } });
    assert.ok(editions.length <= 1);
    let edition = editions[0];
    if (!edition) {
      assert.ok(!verifyOnly);
      edition = await tx.awardEdition.create({
        data: { awardId: award.id, name: '2002年', year: 2002, externalUrl: source }
      });
    }
    const data = {
      editionId: edition.id,
      playerId,
      targetType: 'PLAYER' as const,
      rank: 1,
      placement: '获奖',
      externalUrl: source,
      remark:
        '2002年布拉沃奖，效力多特蒙德期间获奖；媒体青年球员评选，用户确认每次1分，不计顶级奖项。'
    };
    const existing = await tx.awardRecipient.findUnique({
      where: {
        editionId_targetType_playerId: { editionId: edition.id, targetType: 'PLAYER', playerId }
      }
    });
    if (existing) {
      for (const [key, value] of Object.entries(data))
        assert.deepEqual(existing[key as keyof typeof existing], value);
    } else {
      assert.ok(!verifyOnly);
      await tx.awardRecipient.create({ data });
    }
    const summary = (
      await new PlayersService(tx as unknown as PrismaService).findHonorSummary({
        keyword: '9000000010'
      })
    ).items.find((p) => p.id === playerId);
    assert.ok(summary);
    assert.equal(summary.awardCount, 1);
    assert.equal(summary.awardScore, 1);
    const patch = { awardCount: 1, honorScore: summary.totalScore };
    if (!verifyOnly) await tx.player.update({ where: { id: playerId }, data: patch });
    const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual({ ...after, updatedAt: before.updatedAt }, { ...before, ...patch });
    console.log(
      JSON.stringify({
        mode: verifyOnly ? '回读' : '录入',
        award: award.name,
        year: edition.year,
        awardScore: summary.awardScore,
        totalScore: summary.totalScore,
        pa: after.pa,
        topAwardCount: after.topAwardCount
      })
    );
  });
}
void runSeed(prisma, main);
