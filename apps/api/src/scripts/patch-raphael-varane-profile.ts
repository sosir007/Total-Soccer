import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const uid = '85075627';
const verifyOnly = process.argv.includes('--verify-only');
const validateOnly = process.argv.includes('--validate-only');
const staffRoles = '科莫教育委员会成员';
const playerPositioning = '皇马与法国队主力中卫，巅峰具备世界级水平';
const include = {
  paEvaluation: true,
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const matches = await prisma.player.findMany({ where: { uid }, include });
  assert.equal(matches.length, 1, '瓦拉内UID必须唯一');
  const before = matches[0];
  assert.equal(before.chineseName, '拉斐尔·瓦拉内');
  assert.equal(before.englishName, 'Raphaël Varane');
  assert.ok(before.paEvaluation, '必须保留既有PA评定记录');
  const rightFoot = await prisma.preferredFoot.findUniqueOrThrow({ where: { code: '2' } });
  assert.equal(rightFoot.name, 'Right preferred');
  assert.ok([null, rightFoot.id].includes(before.preferredFootId));
  assert.ok([null, staffRoles].includes(before.staffRoles));
  assert.ok(
    ['世界顶级巨星，金球奖竞争者级别', playerPositioning].includes(
      before.paEvaluation.playerPositioning ?? ''
    )
  );
  if (validateOnly) {
    console.log('预检通过：关联偏右脚、补科莫教育委员会成员、更新球员定位；保留15/20与PA。');
    return;
  }
  await prisma.$transaction(async (tx) => {
    if (!verifyOnly) {
      if (before.preferredFootId !== rightFoot.id || before.staffRoles !== staffRoles)
        await tx.player.update({
          where: { id: before.id },
          data: { preferredFootId: rightFoot.id, staffRoles }
        });
      if (before.paEvaluation!.playerPositioning !== playerPositioning)
        await tx.playerPaEvaluation.update({
          where: { playerId: before.id },
          data: { playerPositioning }
        });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: before.id }, include });
    assert.ok(after.paEvaluation);
    assert.equal(after.preferredFootId, rightFoot.id);
    assert.equal(after.staffRoles, staffRoles);
    assert.equal(after.paEvaluation.playerPositioning, playerPositioning);
    assert.deepEqual(
      {
        ...after,
        preferredFootId: before.preferredFootId,
        staffRoles: before.staffRoles,
        paEvaluation: before.paEvaluation,
        updatedAt: before.updatedAt
      },
      before,
      '除惯用脚关联和职位外，不修改球员其他数据'
    );
    assert.deepEqual(
      {
        ...after.paEvaluation,
        playerPositioning: before.paEvaluation!.playerPositioning,
        updatedAt: before.paEvaluation!.updatedAt
      },
      before.paEvaluation,
      '只修改球员定位，不改核心定评、PA和来源评分'
    );
  });
  const detail = await new PlayersService(prisma).findOne(before.id);
  assert.equal(detail.preferredFootRef?.code, '2');
  assert.equal(detail.staffRoles, staffRoles);
  assert.equal(detail.paEvaluation?.playerPositioning, playerPositioning);
  assert.equal(detail.foot, before.foot);
  assert.equal(detail.pa, before.pa);
  console.log(
    JSON.stringify({
      name: detail.chineseName,
      preferredFoot: detail.preferredFootRef?.name,
      foot: detail.foot,
      staffRoles,
      playerPositioning,
      pa: detail.pa
    })
  );
}

void runSeed(prisma, main);
