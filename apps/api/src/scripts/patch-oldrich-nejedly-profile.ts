import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const assessment = {
  coreEvaluation: '1934年世界杯最佳射手，参加两届世界杯，布拉格斯巴达核心攻击手',
  teamContribution:
    '1934年世界杯亚军主力及最佳射手，帮助斯巴达获得四次联赛冠军和1935年米特罗帕杯冠军'
};
const previousAssessment = {
  coreEvaluation: '1934世界杯独享金靴，两届世界杯功勋，布拉格斯巴达复古球王，盘带与终结的终极先驱',
  teamContribution: '世界杯最佳射手，世界前三的前锋，捷克斯洛伐克足球的旗帜'
};
const include = {
  paEvaluation: true,
  careers: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  await prisma.$transaction(async (tx) => {
    const matches = await tx.player.findMany({
      where: { uid: '9000000003', englishName: 'Oldřich Nejedlý' },
      include
    });
    assert.equal(matches.length, 1, '球员必须唯一匹配');
    const before = matches[0];
    assert.ok(before.paEvaluation, '保留现有评定记录，不新建评定');
    const rightFoot = await tx.preferredFoot.findUniqueOrThrow({ where: { code: '2' } });
    const leftFoot = await tx.preferredFoot.findUniqueOrThrow({ where: { code: '3' } });
    const playerData = { staffRoles: '教练', preferredFootId: rightFoot.id, foot: null };
    assert.ok([null, '教练'].includes(before.staffRoles), '不覆盖其他职位');
    assert.ok([null, '20/13'].includes(before.foot), '脚力数据已变化');
    assert.ok([leftFoot.id, rightFoot.id].includes(before.preferredFootId ?? ''));
    for (const key of Object.keys(assessment) as Array<keyof typeof assessment>) {
      assert.ok(
        [previousAssessment[key], assessment[key]].includes(before.paEvaluation[key] ?? ''),
        `不覆盖其他人工修改：${key}`
      );
    }
    if (validateOnly) {
      console.log('预检通过：只修改职位、脚型及两项描述，清空旧脚力数值。');
      return;
    }
    if (!verifyOnly) {
      await tx.player.update({ where: { id: before.id }, data: playerData });
      await tx.playerPaEvaluation.update({
        where: { playerId: before.id },
        data: assessment
      });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: before.id }, include });
    assert.ok(after.paEvaluation);
    assert.deepEqual(
      after,
      {
        ...before,
        ...playerData,
        updatedAt: after.updatedAt,
        paEvaluation: {
          ...before.paEvaluation,
          ...assessment,
          updatedAt: after.paEvaluation.updatedAt
        }
      },
      '只改用户指定字段，其他资料、经历、荣誉和PA保持不变'
    );
    console.log(
      JSON.stringify(
        {
          chineseName: after.chineseName,
          staffRoles: after.staffRoles,
          preferredFoot: rightFoot.description,
          foot: after.foot,
          ...assessment,
          pa: after.pa,
          playerPositioning: after.paEvaluation.playerPositioning
        },
        null,
        2
      )
    );
    console.log(`${verifyOnly ? '回读' : '写入'}通过，其他字段和关联均未改变。`);
  });
}

void runSeed(prisma, main);
