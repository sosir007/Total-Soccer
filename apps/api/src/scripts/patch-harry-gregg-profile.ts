import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hb900a6knm1aez0c0gv';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const data = {
  deathDate: Date.parse('2020-02-16T00:00:00.000Z'),
  deceased: true,
  staffRoles: '主教练、守门员教练'
};
const positioning = '曼联重要主力门将，北爱尔兰代表性门将';
const originalPositioning = '世界级门将，豪门绝对主力，时代翘楚';
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

// 用户2026-12-10确认只修改三项基础字段及定位文字。
// 过世日期：https://www.mufcinfo.com/manupag/a-z_player_archive/a-z_player_archive_pages/gregg_harry.html
// 执教职位：https://www.irishfa.com/news/2020/may/ni-hall-of-fame-harry-gregg
async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.equal(before.uid, '41000550');
    assert.equal(before.englishName, 'Harry Gregg');
    assert.equal(before.chineseName, '哈里·格雷格');
    assert.ok(before.paEvaluation);
    assert.ok(before.deathDate === null || before.deathDate === data.deathDate);
    assert.ok(before.deceased === false || before.deceased === true);
    assert.ok(before.staffRoles === null || before.staffRoles === data.staffRoles);
    assert.ok(
      [originalPositioning, positioning].includes(before.paEvaluation.playerPositioning ?? ''),
      '不覆盖其他人工定位'
    );
    if (validateOnly) {
      console.log('预检通过：仅补过世日期、状态、职位和定位文字。');
      return;
    }
    if (!verifyOnly) {
      if (Object.entries(data).some(([key, value]) => before[key as keyof typeof data] !== value))
        await tx.player.update({ where: { id: playerId }, data });
      if (before.paEvaluation.playerPositioning !== positioning)
        await tx.playerPaEvaluation.update({
          where: { playerId },
          data: { playerPositioning: positioning }
        });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.ok(after.paEvaluation);
    assert.deepEqual(after.paEvaluation, {
      ...before.paEvaluation,
      playerPositioning: positioning,
      updatedAt: after.paEvaluation.updatedAt
    });
    assert.deepEqual(
      { ...after, updatedAt: before.updatedAt, paEvaluation: before.paEvaluation },
      { ...before, ...data },
      '不得更改其他资料、球队关联、经历、荣誉及PA'
    );
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.deathDate, data.deathDate);
  assert.equal(detail.deceased, true);
  assert.equal(detail.staffRoles, data.staffRoles);
  assert.equal(detail.paEvaluation?.playerPositioning, positioning);
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '修改',
        deathDate: '2020-02-16',
        deceased: detail.deceased,
        staffRoles: detail.staffRoles,
        playerPositioning: detail.paEvaluation?.playerPositioning,
        pa: detail.pa,
        honorScore: detail.honorScore
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
