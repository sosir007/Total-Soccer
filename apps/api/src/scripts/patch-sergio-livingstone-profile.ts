import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hc000ayknm12mm49rk7';
const verifyOnly = process.argv.includes('--verify-only');
const profile = {
  nationality: '智利、苏格兰',
  staffRoles: null,
  remark:
    '按用户确认及其提供的德转国籍口径保留智利、苏格兰；本轮未独立读取德转原页，代表国家队仍为智利。退役后长期从事体育新闻、广播电视评论工作；未核实足球教练职务，担任过职位留空。生平来源：https://kids.kiddle.co/Sergio_Livingstone'
};
const evaluation = {
  coreEvaluation: '智利传奇门将，天主教大学旗帜人物，IFFHS二十世纪南美门将评选第9名。',
  playerPositioning: '智利历史代表性门将，长期担任国家队主力，天主教大学传奇及旗帜人物。',
  teamContribution:
    '帮助天主教大学夺得1949、1954年智利顶级联赛冠军；代表智利参加1950年世界杯，成年国家队采用52场0球口径。'
};
const previous = {
  coreEvaluation: '智利国民偶像，FIFA100传奇',
  playerPositioning: '世界级球星，国家队传奇，俱乐部旗帜',
  teamContribution: null
};
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  teamHonors: true,
  awardRecipients: true,
  honors: true,
  paEvaluation: true,
  paAdjustmentEntries: true
};
async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.equal(before.uid, '41006304');
    assert.equal(before.englishName, 'Sergio Livingstone');
    assert.ok(before.paEvaluation);
    assert.ok(['智利', profile.nationality].includes(before.nationality ?? ''));
    assert.equal(before.staffRoles, null);
    const oldRemark =
      '具有苏格兰家族血统，不据此认定苏格兰国籍。退役后长期从事体育新闻、广播电视评论工作；未核实足球教练职务，担任过职位留空。生平来源：https://kids.kiddle.co/Sergio_Livingstone';
    assert.ok(
      before.remark === null || before.remark === oldRemark || before.remark === profile.remark
    );
    for (const key of Object.keys(evaluation) as Array<keyof typeof evaluation>)
      assert.ok(
        before.paEvaluation[key] === previous[key] || before.paEvaluation[key] === evaluation[key]
      );
    const chile = await tx.country.findFirstOrThrow({ where: { uid: '1652', name: '智利' } });
    const scotland = await tx.country.findFirstOrThrow({ where: { uid: '793', name: '苏格兰' } });
    const nationalityIds = [chile.id, scotland.id].sort();
    assert.ok(before.nationalities.every((n) => nationalityIds.includes(n.countryId)));
    assert.equal(before.countryId, chile.id);
    if (!verifyOnly) {
      for (const countryId of nationalityIds)
        await tx.playerNationality.upsert({
          where: { playerId_countryId: { playerId, countryId } },
          create: { playerId, countryId },
          update: {}
        });
      await tx.player.update({ where: { id: playerId }, data: profile });
      await tx.playerPaEvaluation.update({ where: { playerId }, data: evaluation });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.ok(after.paEvaluation);
    assert.deepEqual(after.nationalities.map((n) => n.countryId).sort(), nationalityIds);
    for (const row of before.nationalities)
      assert.deepEqual(
        after.nationalities.find((n) => n.countryId === row.countryId),
        row
      );
    assert.deepEqual(
      {
        ...after,
        nationalities: before.nationalities,
        updatedAt: before.updatedAt,
        paEvaluation: before.paEvaluation
      },
      { ...before, ...profile }
    );
    assert.deepEqual(
      { ...after.paEvaluation, updatedAt: before.paEvaluation.updatedAt },
      { ...before.paEvaluation, ...evaluation }
    );
    console.log(
      JSON.stringify(
        { mode: verifyOnly ? '回读' : '修改', ...profile, ...evaluation, pa: after.pa },
        null,
        2
      )
    );
  });
}
void runSeed(prisma, main);
