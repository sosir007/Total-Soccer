import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbf00acknm136v27zd2';
const clubId = 'cmqf03h8l006eknm10zx7x9fi';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

// Sources: https://en.wikipedia.org/wiki/Rabah_Madjer
// https://en.wikipedia.org/wiki/NA_Hussein_Dey
const original = {
  englishName: 'Al-Hussein SC',
  achievement: '1987 非洲足球先生、20世纪阿尔及利亚最佳足球运动员',
  playerPositioning: '世界级球星，欧洲顶级豪门核心球员',
  teamContribution: '欧冠的波尔图队中是前场创造力源泉'
};
const desired = {
  englishName: 'NA Hussein Dey',
  achievement:
    '1987年非洲足球先生；2009年《El Heddaf》评选20世纪阿尔及利亚最佳足球运动员（与拉赫达尔·贝卢米共同获选）',
  playerPositioning: '阿尔及利亚传奇前锋，波尔图欧洲冠军时期的重要攻击手',
  teamContribution: '波尔图前场重要攻击手，1987年欧冠决赛打入扳平球并助攻制胜球'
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
    const clubBefore = await tx.club.findUniqueOrThrow({ where: { id: clubId } });
    assert.equal(before.uid, '41026063');
    assert.equal(before.chineseName, '拉巴赫·马杰尔');
    assert.ok(before.paEvaluation, 'PA评定文字记录不存在');
    assert.equal(clubBefore.uid, '5360150');
    assert.equal(clubBefore.name, '侯赛因德尔胜利竞技');
    assert.equal(clubBefore.country, '阿尔及利亚');
    assert.ok(before.careers.some((row) => row.clubId === clubId));
    const current = {
      englishName: clubBefore.englishName,
      achievement: before.achievement,
      playerPositioning: before.paEvaluation.playerPositioning,
      teamContribution: before.paEvaluation.teamContribution
    };
    for (const key of Object.keys(desired) as Array<keyof typeof desired>)
      assert.ok(
        [original[key], desired[key]].includes(current[key] ?? ''),
        `发现其他人工修改，停止覆盖：${key}`
      );
    if (validateOnly) {
      console.log('预检通过：仅修正球队英文名、成就描述、球员定位和球队贡献四项。');
      return;
    }
    if (!verifyOnly) {
      if (clubBefore.englishName !== desired.englishName)
        await tx.club.update({ where: { id: clubId }, data: { englishName: desired.englishName } });
      if (before.achievement !== desired.achievement)
        await tx.player.update({
          where: { id: playerId },
          data: { achievement: desired.achievement }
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
    const clubAfter = await tx.club.findUniqueOrThrow({ where: { id: clubId } });
    assert.equal(clubAfter.englishName, desired.englishName);
    assert.equal(after.achievement, desired.achievement);
    assert.equal(after.paEvaluation?.playerPositioning, desired.playerPositioning);
    assert.equal(after.paEvaluation?.teamContribution, desired.teamContribution);
    assert.deepEqual(
      { ...clubAfter, englishName: clubBefore.englishName, updatedAt: clubBefore.updatedAt },
      clubBefore,
      '不修改球队UID、名称、国家或其他字段'
    );
    assert.deepEqual(
      {
        ...after,
        achievement: before.achievement,
        updatedAt: before.updatedAt,
        paEvaluation: {
          ...after.paEvaluation!,
          playerPositioning: before.paEvaluation.playerPositioning,
          teamContribution: before.paEvaluation.teamContribution,
          updatedAt: before.paEvaluation.updatedAt
        }
      },
      before,
      '不修改基础资料其他字段、经历、荣誉、核心定评、PA或关联'
    );
    console.log(
      JSON.stringify({ mode: verifyOnly ? '回读' : '修改', ...desired, pa: after.pa }, null, 2)
    );
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.achievement, desired.achievement);
  assert.equal(detail.paEvaluation?.playerPositioning, desired.playerPositioning);
  assert.equal(detail.paEvaluation?.teamContribution, desired.teamContribution);
  assert.equal(detail.careers.find((row) => row.clubId === clubId)?.club?.uid, '5360150');
  console.log('球员详情服务回读通过。');
}

void runSeed(prisma, main);
