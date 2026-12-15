import assert from 'node:assert/strict';
import { resolvePreferredFootValue } from '../common/player-preferred-foot.js';
import { PrismaService } from '../database/prisma.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');

async function main() {
  const players = await prisma.player.findMany({ orderBy: { id: 'asc' } });
  const feet = await prisma.preferredFoot.findMany();
  const plans = players.flatMap((player) => {
    if (!/[/／]/.test(player.foot ?? '')) return [];
    const parsed = resolvePreferredFootValue(player.foot);
    assert.ok(
      parsed?.ratings,
      `${player.chineseName}脚力格式或强侧不明确，请先核对：${player.foot}`
    );
    const target = feet.find((foot) => foot.code === parsed.code);
    assert.ok(target, `缺少惯用脚分类编码${parsed.code}`);
    return [{ player, preferredFootId: target.id, code: target.code }];
  });
  const patches = plans.filter(
    ({ player, preferredFootId }) => player.preferredFootId !== preferredFootId
  );
  console.log(
    JSON.stringify({
      validateOnly,
      verifyOnly,
      totalPlayers: players.length,
      numericPlayers: plans.length,
      patches: patches.map(({ player, code }) => ({
        player: player.chineseName,
        ratings: player.foot,
        code
      }))
    })
  );
  if (verifyOnly) {
    assert.equal(patches.length, 0, '仍有分类与数值不一致');
    return;
  }
  if (validateOnly || !patches.length) return;
  const honorsBefore = await prisma.playerTeamHonor.findMany({ orderBy: { id: 'asc' } });
  await prisma.$transaction(async (tx) => {
    for (const { player, preferredFootId } of patches) {
      const current = await tx.player.findUniqueOrThrow({ where: { id: player.id } });
      assert.deepEqual(current, player, '球员资料已变化，停止同步');
      await tx.player.update({ where: { id: player.id }, data: { preferredFootId } });
    }
    const after = await tx.player.findMany({ orderBy: { id: 'asc' } });
    assert.deepEqual(
      after.map((player) => {
        const before = players.find((row) => row.id === player.id)!;
        return { ...player, preferredFootId: before.preferredFootId, updatedAt: before.updatedAt };
      }),
      players,
      '只允许更改分类关联，脚力数值及其他资料须保持不变'
    );
    for (const plan of plans)
      assert.equal(
        after.find((row) => row.id === plan.player.id)?.preferredFootId,
        plan.preferredFootId
      );
    assert.deepEqual(await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }), honorsBefore);
  });
  console.log(JSON.stringify({ updated: patches.length, ratingsAndOtherDataUnchanged: true }));
}

runSeed(prisma, main);
