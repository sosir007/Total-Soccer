import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const verifyOnly = process.argv.includes('--verify-only');
// 用户确认的四项文字修正。
// https://www.transfermarkt.com/noureddine-naybet/profil/trainer/134222
// https://en.wikipedia.org/wiki/Noureddine_Naybet
const playerPatch = {
  staffRoles: '摩洛哥国家队助理教练（2007–2008）；摩洛哥U18国家队主教练（2024年9月起）'
};
const evaluationPatch = {
  coreEvaluation:
    '摩洛哥代表性中卫，拉科鲁尼亚1999–2000赛季西甲冠军主力，2003–04赛季欧冠四强主力。',
  playerPositioning:
    '巅峰期具备西甲争冠球队主力中卫水平，以盯人、预判、身体对抗和防线组织见长，非洲同时代优秀中卫之一。',
  teamContribution:
    '为拉科鲁尼亚出战284场正式比赛，参与夺得西甲、国王杯及两次西班牙超级杯冠军；代表摩洛哥出场115次，并以队长身份参加1998年世界杯，帮助球队获得2004年非洲杯亚军。'
};
const include = {
  paEvaluation: true,
  careers: true,
  teamHonors: true,
  awardRecipients: true,
  honors: true,
  paAdjustmentEntries: true
};
async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({
      where: { id: 'cmqf03hc200b0knm1hvgkyulv' },
      include
    });
    assert.equal(before.englishName, 'Noureddine Naybet');
    assert.equal(before.uid, '18057398');
    assert.ok(before.paEvaluation);
    if (!verifyOnly) {
      await tx.player.update({ where: { id: before.id }, data: playerPatch });
      await tx.playerPaEvaluation.update({ where: { playerId: before.id }, data: evaluationPatch });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: before.id }, include });
    assert.deepEqual(
      { ...after, paEvaluation: before.paEvaluation, updatedAt: before.updatedAt },
      { ...before, ...playerPatch }
    );
    assert.deepEqual(
      { ...after.paEvaluation, updatedAt: before.paEvaluation.updatedAt },
      { ...before.paEvaluation, ...evaluationPatch }
    );
    console.log(
      JSON.stringify(
        { mode: verifyOnly ? '回读' : '修改', ...playerPatch, ...evaluationPatch, pa: after.pa },
        null,
        2
      )
    );
  });
}
void runSeed(prisma, main);
