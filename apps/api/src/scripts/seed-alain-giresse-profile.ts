import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const staffRoles = '主教练、体育总监';
const coreEvaluation = '法国魔幻方阵成员，1984 欧洲杯冠军，金球奖亚军';
const awardName = '法国年度最佳球员';

// 用户确认的资料修正。体育总监及魔幻方阵依据波尔多官网：
// https://www.girondins.com/fr/news/32341/alain-giresse-notre-joueur-historique-fete-ses-69-ans
// https://www.girondins.com/fr/pages/27669/alain-giresse-en-marin-et-tricolore
async function main() {
  await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({
      where: { uid: '403445' },
      include: { paEvaluation: true }
    });
    assert.equal(players.length, 1, '吉雷瑟UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '阿兰·吉雷瑟');
    assert.ok(player.paEvaluation, '已有PA评定资料必须存在');
    const evaluation = player.paEvaluation;
    assert.ok(['主教练', staffRoles].includes(player.staffRoles ?? ''), '职位已变化，先核对');
    assert.ok(
      ['法国中场铁三角，1984 欧洲杯冠军，金球奖亚军', coreEvaluation].includes(
        evaluation.coreEvaluation ?? ''
      ),
      '核心定评已变化，先核对'
    );
    const awards = await tx.award.findMany({
      where: {
        OR: [
          { code: 'FRANCE_FOOTBALL_FRENCH_PLAYER_OF_THE_YEAR' },
          { name: { in: ['法国年度最佳球员（France Football）', awardName] } }
        ]
      },
      include: {
        editions: { orderBy: { id: 'asc' }, include: { recipients: { orderBy: { id: 'asc' } } } }
      }
    });
    assert.equal(awards.length, 1, '法国年度最佳球员奖项必须唯一');
    const award = awards[0];
    assert.equal(award.code, 'FRANCE_FOOTBALL_FRENCH_PLAYER_OF_THE_YEAR');
    assert.equal(award.externalUrl, 'https://www.rsssf.org/miscellaneous/franpoy.html');
    assert.ok(['法国年度最佳球员（France Football）', awardName].includes(award.name));
    if (validateOnly) return;
    if (!verifyOnly) {
      if (player.staffRoles !== staffRoles)
        await tx.player.update({ where: { id: player.id }, data: { staffRoles } });
      if (evaluation.coreEvaluation !== coreEvaluation)
        await tx.playerPaEvaluation.update({
          where: { id: evaluation.id },
          data: { coreEvaluation }
        });
      if (award.name !== awardName)
        await tx.award.update({ where: { id: award.id }, data: { name: awardName } });
    }
    const saved = await tx.player.findUniqueOrThrow({
      where: { id: player.id },
      include: { paEvaluation: true }
    });
    assert.ok(saved.paEvaluation);
    assert.equal(saved.staffRoles, staffRoles);
    assert.equal(saved.paEvaluation.coreEvaluation, coreEvaluation);
    assert.deepEqual(
      {
        ...saved,
        staffRoles: player.staffRoles,
        paEvaluation: evaluation,
        updatedAt: player.updatedAt
      },
      player,
      '球员其他字段不得变化，包括PA和体重'
    );
    assert.deepEqual(
      {
        ...saved.paEvaluation,
        coreEvaluation: evaluation.coreEvaluation,
        updatedAt: evaluation.updatedAt
      },
      evaluation,
      '其他评定字段不得变化'
    );
    const savedAward = await tx.award.findUniqueOrThrow({
      where: { id: award.id },
      include: {
        editions: { orderBy: { id: 'asc' }, include: { recipients: { orderBy: { id: 'asc' } } } }
      }
    });
    assert.equal(savedAward.name, awardName);
    assert.deepEqual(
      { ...savedAward, name: award.name, updatedAt: award.updatedAt },
      award,
      '仅改奖项名称，编码、分值分类、届次及获奖记录必须保留'
    );
  });
  console.log(
    `${validateOnly ? '预检' : verifyOnly ? '回读' : '修改'}通过：吉雷瑟职位、核心定评及法国年度最佳球员名称。`
  );
}

void runSeed(prisma, main);
