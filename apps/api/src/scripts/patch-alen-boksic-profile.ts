import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbm00aiknm1pnf729y4';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

// 用户确认只修改职位、球员定位和球队贡献。
// https://en.wikipedia.org/wiki/Alen_Bok%C5%A1i%C4%87
// https://hns.team/en/players/109085/alen-boksic/
const original = {
  staffRoles: '助理',
  playerPositioning:
    '顶尖身体模型和精湛射术的现代型中锋，在巅峰赛季证明了自己是欧冠冠军队的核心射手和金靴得主',
  teamContribution: null
};
const desired = {
  staffRoles: '克罗地亚国家队助理教练（2012-2013）',
  playerPositioning:
    '技术与身体能力突出的全能前锋，兼具速度、冲击力和前场配合能力。1992-93赛季法甲最佳射手、马赛欧冠冠军阵容的重要攻击手。',
  teamContribution:
    '马赛1992-93赛季法甲23球、欧冠6球，帮助球队夺得欧冠。此后随尤文图斯和拉齐奥分别获得1996-97、1999-2000赛季意甲冠军，并代表克罗地亚出战1996年欧洲杯和2002年世界杯。'
};
const snapshotInclude = {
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
    const before = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    assert.equal(before.uid, '8075');
    assert.equal(before.chineseName, '阿伦·博克希奇');
    assert.equal(before.englishName, 'Alen Bokšić');
    assert.ok(before.paEvaluation);
    const current = {
      staffRoles: before.staffRoles,
      playerPositioning: before.paEvaluation.playerPositioning,
      teamContribution: before.paEvaluation.teamContribution
    };
    for (const key of Object.keys(desired) as Array<keyof typeof desired>)
      assert.ok(
        current[key] === original[key] || current[key] === desired[key],
        `发现其他人工修改：${key}`
      );
    if (validateOnly) {
      console.log(JSON.stringify({ mode: '预检', before: current, after: desired }, null, 2));
      return;
    }
    if (!verifyOnly) {
      if (before.staffRoles !== desired.staffRoles)
        await tx.player.update({
          where: { id: playerId },
          data: { staffRoles: desired.staffRoles }
        });
      if (
        before.paEvaluation.playerPositioning !== desired.playerPositioning ||
        before.paEvaluation.teamContribution !== desired.teamContribution
      )
        await tx.playerPaEvaluation.update({
          where: { playerId },
          data: {
            playerPositioning: desired.playerPositioning,
            teamContribution: desired.teamContribution
          }
        });
    }
    const after = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    assert.equal(after.staffRoles, desired.staffRoles);
    assert.equal(after.paEvaluation?.playerPositioning, desired.playerPositioning);
    assert.equal(after.paEvaluation?.teamContribution, desired.teamContribution);
    assert.deepEqual(
      {
        ...after,
        staffRoles: before.staffRoles,
        updatedAt: before.updatedAt,
        paEvaluation: {
          ...after.paEvaluation!,
          playerPositioning: before.paEvaluation.playerPositioning,
          teamContribution: before.paEvaluation.teamContribution,
          updatedAt: before.paEvaluation.updatedAt
        }
      },
      before,
      '只修改三项文字，其他基础资料、核心定评、球队关联、经历、荣誉及PA均不变'
    );
    console.log(
      JSON.stringify({ mode: verifyOnly ? '回读' : '修改', ...desired, pa: after.pa }, null, 2)
    );
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.staffRoles, desired.staffRoles);
  assert.equal(detail.paEvaluation?.playerPositioning, desired.playerPositioning);
  assert.equal(detail.paEvaluation?.teamContribution, desired.teamContribution);
  console.log('球员详情服务回读通过。');
}

void runSeed(prisma, main);
