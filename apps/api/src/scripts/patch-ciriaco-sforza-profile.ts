import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const verifyOnly = process.argv.includes('--verify-only');
// 用户确认国籍、退役日期、职位、惯用右脚且清空数值，以及三段评价。
// https://www.transfermarkt.com/ciriaco-sforza/profil/trainer/3630
// https://www.transfermarkt.com/ciriaco-sforza/profil/spieler/219
const playerPatch = {
  nationality: '瑞士、意大利',
  retirementDate: Date.UTC(2006, 6, 1),
  retirementYear: null,
  staffRoles: '主教练、足球总监',
  preferredFootId: 'cmqf2gjla002dknqceaam1yz8',
  foot: null
};
const evaluationPatch = {
  coreEvaluation:
    '瑞士代表性组织型中场，凯泽斯劳滕1997–98赛季升班马夺冠的重要核心与队长；曾随拜仁赢得欧洲联盟杯和欧洲冠军联赛。',
  playerPositioning:
    '以传球组织、节奏控制和比赛阅读见长的中场，可胜任中前卫、后腰及自由人；巅峰期具备德甲强队主力与组织核心水平。',
  teamContribution:
    '三度效力凯泽斯劳滕，一线队231场23球，帮助球队夺得1997–98赛季德甲冠军；瑞士成年国家队79场6球，参加1994世界杯与1996欧洲杯，并曾担任队长。'
};
const include = {
  nationalities: { orderBy: { countryId: 'asc' as const } },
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
      where: { id: 'cmqf03heg00daknm1lrv35qjg' },
      include
    });
    assert.equal(before.englishName, 'Ciriaco Sforza');
    assert.equal(before.uid, '7929');
    assert.ok(before.paEvaluation);
    const countries = await tx.country.findMany({ where: { name: { in: ['瑞士', '意大利'] } } });
    const ids = ['瑞士', '意大利'].map((name) => {
      const matches = countries.filter((c) => c.name === name);
      assert.equal(matches.length, 1);
      return matches[0].id;
    });
    assert.equal(before.countryId, ids[0]);
    assert.ok(before.nationalities.every((n) => ids.includes(n.countryId)));
    const right = await tx.preferredFoot.findUniqueOrThrow({
      where: { id: playerPatch.preferredFootId }
    });
    assert.equal(right.name, 'Right preferred');
    if (!verifyOnly) {
      for (const countryId of ids)
        await tx.playerNationality.upsert({
          where: { playerId_countryId: { playerId: before.id, countryId } },
          create: { playerId: before.id, countryId },
          update: {}
        });
      await tx.player.update({ where: { id: before.id }, data: playerPatch });
      await tx.playerPaEvaluation.update({ where: { playerId: before.id }, data: evaluationPatch });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: before.id }, include });
    assert.deepEqual(after.nationalities.map((n) => n.countryId).sort(), [...ids].sort());
    assert.deepEqual(
      {
        ...after,
        nationalities: before.nationalities,
        paEvaluation: before.paEvaluation,
        updatedAt: before.updatedAt
      },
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
