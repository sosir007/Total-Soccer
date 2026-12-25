import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjs800irknqc6pvm7002';
const apply = process.argv.includes('--apply');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(apply && verifyOnly), '写入和回读模式不能同时使用');
assert.ok(!(apply && process.argv.includes('--validate-only')), '写入和预检模式不能同时使用');

const data = { weight: 71, staffRoles: '主教练、技术总监' };
const coreEvaluation =
  '尤文图斯主力右后卫，1938世界杯冠军、1936奥运会金牌成员；执教时期为链式防守先驱之一。';
const previousEvaluation = '尤文队长，1938世界杯冠军+1936奥运会金牌，链式防守先驱';
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

// 用户确认只改体重、担任过职位及核心定评，不修改经历、奖杯、PA值或其他资料。
// 体重71kg及奥运队长：https://www.olympedia.org/athletes/26050
// 博洛尼亚技术总监：https://www.giocatoridellaroma.it/alfredo-foni/
// 右后卫、世界杯/奥运冠军与执教战术：https://en.wikipedia.org/wiki/Alfredo_Foni
async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(before.uid, '9000000007');
      assert.equal(before.chineseName, '阿尔弗雷多·福尼');
      assert.equal(before.englishName, 'Alfredo Foni');
      assert.ok(before.paEvaluation, '保留现有PA评定，不新建');
      assert.ok([79, data.weight].includes(before.weight ?? 0), '体重已变化，停止覆盖');
      assert.ok(
        ['主教练', data.staffRoles].includes(before.staffRoles ?? ''),
        '担任过职位已变化，停止覆盖'
      );
      assert.ok(
        [previousEvaluation, coreEvaluation].includes(before.paEvaluation.coreEvaluation ?? ''),
        '核心定评已变化，停止覆盖'
      );

      if (!apply && !verifyOnly) {
        console.log(
          JSON.stringify(
            {
              mode: 'validate-only',
              name: before.chineseName,
              before: {
                weight: before.weight,
                staffRoles: before.staffRoles,
                coreEvaluation: before.paEvaluation.coreEvaluation
              },
              after: { ...data, coreEvaluation }
            },
            null,
            2
          )
        );
        return;
      }

      if (apply) {
        if (before.weight !== data.weight || before.staffRoles !== data.staffRoles)
          await tx.player.update({ where: { id: playerId }, data });
        if (before.paEvaluation.coreEvaluation !== coreEvaluation)
          await tx.playerPaEvaluation.update({
            where: { playerId },
            data: { coreEvaluation }
          });
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.ok(after.paEvaluation);
      assert.deepEqual(
        after,
        {
          ...before,
          ...data,
          updatedAt: after.updatedAt,
          paEvaluation: {
            ...before.paEvaluation,
            coreEvaluation,
            updatedAt: after.paEvaluation.updatedAt
          }
        },
        '仅修改三个指定字段；其余基础资料、关联、经历、荣誉及PA保持原状'
      );
    },
    { isolationLevel: 'Serializable', timeout: 30000 }
  );

  if (!apply && !verifyOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.weight, data.weight);
  assert.equal(detail.staffRoles, data.staffRoles);
  assert.equal(detail.paEvaluation?.coreEvaluation, coreEvaluation);
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? 'verify-only' : 'applied',
        chineseName: detail.chineseName,
        weight: detail.weight,
        staffRoles: detail.staffRoles,
        coreEvaluation: detail.paEvaluation?.coreEvaluation,
        scopeCheck: '仅修改体重、担任过职位和核心定评，详情服务回读通过'
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
