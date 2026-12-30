import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const verifyOnly = process.argv.includes('--verify-only');
// 用户确认的基础资料修正。惯用脚采用Left preferred，不采用Left only。
// https://www.transfermarkt.us/aldo-serena/profil/spieler/116741
// https://www.treccani.it/enciclopedia/aldo-serena_(Enciclopedia-dello-Sport)/
// https://en.wikipedia.org/wiki/Aldo_Serena
const evaluationPatch = {
  coreEvaluation:
    '随尤文图斯、国际米兰和AC米兰三家俱乐部共获四次意甲冠军；1988–89赛季以22球获得意甲最佳射手，1990年世界杯季军成员。',
  playerPositioning:
    '以头球、禁区抢点和背身支点能力见长的中锋，擅长身体对抗与争顶，是意大利足坛具有代表性的空中进攻型前锋。',
  teamContribution:
    '1988–89赛季以22粒联赛进球帮助国际米兰夺冠，并随队获得1990–91赛季欧洲联盟杯；1990年世界杯对乌拉圭的十六强赛替补登场，打入锁定胜局的一球。'
};

async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({
      where: { id: 'cmqf2gjsj00j5knqc8yzpbsv4' },
      include: { paEvaluation: true }
    });
    assert.equal(before.englishName, 'Aldo Serena');
    assert.ok(before.paEvaluation);
    const foot = await tx.preferredFoot.findUniqueOrThrow({ where: { code: '3' } });
    assert.equal(foot.name, 'Left preferred');
    const city = await tx.city.findUniqueOrThrow({ where: { id: before.birthCityId! } });
    assert.equal(city.uid, '7983030');
    assert.ok(['蒙泰贝卢纳', '蒙特贝卢纳'].includes(city.name));
    const duplicates = await tx.city.count({
      where: { name: '蒙特贝卢纳', countryId: city.countryId, id: { not: city.id } }
    });
    assert.equal(duplicates, 0);
    const affected = await tx.player.findMany({ where: { birthCityId: city.id } });
    const playerPatch = {
      preferredFootId: foot.id,
      staffRoles: '足球评论员、电视解说嘉宾',
      birthCity: '蒙特贝卢纳'
    };
    if (!verifyOnly) {
      await tx.city.update({ where: { id: city.id }, data: { name: '蒙特贝卢纳' } });
      await tx.player.updateMany({
        where: { birthCityId: city.id },
        data: { birthCity: '蒙特贝卢纳' }
      });
      await tx.player.update({ where: { id: before.id }, data: playerPatch });
      await tx.playerPaEvaluation.update({
        where: { playerId: before.id },
        data: evaluationPatch
      });
    }
    const after = await tx.player.findUniqueOrThrow({
      where: { id: before.id },
      include: { paEvaluation: true }
    });
    assert.deepEqual(
      { ...after, paEvaluation: before.paEvaluation, updatedAt: before.updatedAt },
      { ...before, ...playerPatch }
    );
    assert.deepEqual(
      { ...after.paEvaluation, updatedAt: before.paEvaluation.updatedAt },
      { ...before.paEvaluation, ...evaluationPatch }
    );
    const savedCity = await tx.city.findUniqueOrThrow({ where: { id: city.id } });
    assert.deepEqual({ ...savedCity, updatedAt: city.updatedAt }, { ...city, name: '蒙特贝卢纳' });
    for (const old of affected) {
      if (old.id === before.id) continue;
      const saved = await tx.player.findUniqueOrThrow({ where: { id: old.id } });
      assert.deepEqual({ ...saved, updatedAt: old.updatedAt }, { ...old, birthCity: '蒙特贝卢纳' });
    }
    console.log(
      JSON.stringify(
        {
          mode: verifyOnly ? '回读' : '修改',
          foot: foot.name,
          ...playerPatch,
          ...evaluationPatch,
          city: { uid: savedCity.uid, name: savedCity.name },
          pa: after.pa
        },
        null,
        2
      )
    );
  });
}
void runSeed(prisma, main);
