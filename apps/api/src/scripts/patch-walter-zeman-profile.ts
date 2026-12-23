import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbp00amknm1l3lgxvhy';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const profileData = {
  staffRoles: '青训教练、助理教练',
  achievement: '1950年奥地利年度体育人物、1953年入选FIFA世界选拔队（对阵英格兰）',
  coreEvaluation: '奥地利1950年代代表性门将，1953年FIFA世界选拔队成员、1954年世界杯季军成员。',
  playerPositioning: '弹跳出色、扑救能力突出的奥地利历史代表性门将。'
};

async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: {
        paEvaluation: true,
        careers: { orderBy: { sortOrder: 'asc' } },
        nationalities: { orderBy: { countryId: 'asc' } },
        teamHonors: { orderBy: { id: 'asc' } },
        awardRecipients: { orderBy: { id: 'asc' } },
        honors: { orderBy: { id: 'asc' } }
      }
    });

    assert.equal(before.uid, '41010515');
    assert.equal(before.chineseName, '沃尔特·泽曼');
    assert.equal(before.englishName, 'Walter Zeman');
    assert.ok(before.paEvaluation, '泽曼的PA评定记录不存在');
    const original = {
      staffRoles: null,
      achievement: '1950 年奥地利年度体育人物、1953 年入选 FIFA 世界最佳阵容',
      coreEvaluation: '奥地利黄金一代，世界杯季军主力门将',
      playerPositioning: '世界级门神，国家队旗帜，可立足任何豪门'
    };

    const beforeProfile = {
      staffRoles: before.staffRoles,
      achievement: before.achievement,
      coreEvaluation: before.paEvaluation.coreEvaluation,
      playerPositioning: before.paEvaluation.playerPositioning
    };
    for (const key of Object.keys(profileData) as Array<keyof typeof profileData>)
      assert.ok(
        [original[key], profileData[key]].includes(beforeProfile[key]),
        `不覆盖人工修改的字段：${key}`
      );

    if (validateOnly) {
      console.log('预检通过：可安全修改泽曼的职位、成就描述、核心定评和球员定位。');
      return;
    }

    if (!verifyOnly) {
      await tx.player.update({
        where: { id: playerId },
        data: {
          staffRoles: profileData.staffRoles,
          achievement: profileData.achievement
        }
      });
      await tx.playerPaEvaluation.update({
        where: { playerId },
        data: {
          coreEvaluation: profileData.coreEvaluation,
          playerPositioning: profileData.playerPositioning
        }
      });
    }

    const after = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: {
        paEvaluation: true,
        careers: { orderBy: { sortOrder: 'asc' } },
        nationalities: { orderBy: { countryId: 'asc' } },
        teamHonors: { orderBy: { id: 'asc' } },
        awardRecipients: { orderBy: { id: 'asc' } },
        honors: { orderBy: { id: 'asc' } }
      }
    });

    assert.deepEqual(
      {
        ...after,
        updatedAt: before.updatedAt,
        staffRoles: before.staffRoles,
        achievement: before.achievement,
        paEvaluation: {
          ...after.paEvaluation!,
          updatedAt: before.paEvaluation.updatedAt,
          coreEvaluation: before.paEvaluation.coreEvaluation,
          playerPositioning: before.paEvaluation.playerPositioning
        }
      },
      { ...before, paEvaluation: before.paEvaluation },
      '除四个指定字段外，不得改变其他资料'
    );
    assert.equal(after.staffRoles, profileData.staffRoles);
    assert.equal(after.achievement, profileData.achievement);
    assert.equal(after.paEvaluation?.coreEvaluation, profileData.coreEvaluation);
    assert.equal(after.paEvaluation?.playerPositioning, profileData.playerPositioning);
    assert.equal(after.paEvaluation?.initialPa, before.paEvaluation.initialPa);
    assert.equal(after.paEvaluation?.codexPa, before.paEvaluation.codexPa);

    console.log(
      JSON.stringify(
        {
          mode: verifyOnly ? '回读' : '修改',
          name: after.chineseName,
          before: beforeProfile,
          after: {
            staffRoles: after.staffRoles,
            achievement: after.achievement,
            coreEvaluation: after.paEvaluation?.coreEvaluation,
            playerPositioning: after.paEvaluation?.playerPositioning
          },
          pa: after.pa,
          careers: after.careers.length,
          nationalities: after.nationalities.length,
          honors: after.teamHonors.length + after.awardRecipients.length + after.honors.length
        },
        null,
        2
      )
    );
  });
}

void runSeed(prisma, main);
