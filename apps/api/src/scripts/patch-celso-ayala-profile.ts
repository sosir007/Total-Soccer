import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const verifyOnly = process.argv.includes('--verify-only');
// User confirmed year only: Transfermarkt registers retirement on 2007-01-01;
// this does not establish the actual announcement date.
// https://www.transfermarkt.us/celso-ayala/profil/spieler/22938
// https://en.wikipedia.org/wiki/Celso_Ayala
const profile = {
  preferredFootId: 'cmqf2gjla002dknqceaam1yz8',
  foot: null,
  retirementYear: 2007,
  retirementDate: null
};
const evaluation = {
  coreEvaluation:
    '巴拉圭两届世界杯主力中卫，与加马拉共同构成国家队后防骨干；职业生涯随奥林匹亚和河床获得解放者杯冠军。',
  playerPositioning:
    '以站位、抢断、头球和场上领导力见长的中后卫，主要成名于南美赛场，并有西甲效力经历。',
  teamContribution: '河床及巴拉圭国家队的重要后防成员，帮助巴拉圭在1998、2002年世界杯进入十六强。'
};
const include = {
  paEvaluation: true,
  careers: true,
  nationalities: true,
  teamHonors: true,
  awardRecipients: true,
  honors: true
};
async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findFirstOrThrow({ where: { uid: '4200612' }, include });
    assert.equal(before.englishName, 'Celso Ayala');
    assert.ok(before.paEvaluation);
    const foot = await tx.preferredFoot.findUniqueOrThrow({
      where: { id: profile.preferredFootId }
    });
    assert.equal(foot.code, '2'); // Existing UI renders this as 惯用右脚.
    if (!verifyOnly) {
      await tx.player.update({ where: { id: before.id }, data: profile });
      await tx.playerPaEvaluation.update({ where: { playerId: before.id }, data: evaluation });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: before.id }, include });
    assert.deepEqual(
      { ...after, paEvaluation: before.paEvaluation, updatedAt: before.updatedAt },
      { ...before, ...profile }
    );
    assert.deepEqual(
      { ...after.paEvaluation, updatedAt: before.paEvaluation.updatedAt },
      { ...before.paEvaluation, ...evaluation }
    );
    console.log(
      JSON.stringify(
        { mode: verifyOnly ? 'verify' : 'write', ...profile, ...evaluation, pa: after.pa },
        null,
        2
      )
    );
  });
}
void runSeed(prisma, main);
