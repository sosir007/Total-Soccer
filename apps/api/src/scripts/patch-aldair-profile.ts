import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const staffRoles = '基耶蒂转会事务协作人员（2015年）；托蒂球探团队巴西区负责人（2020年）';
// 任职来源：
// https://www.chietitoday.it/sport/chieti-calcio-presentazione-aldair-nascimento-do-santos.html
// https://www.corrieredellosport.it/news/calcio/serie-a/roma/2020/07/24-72107147/totti_c_e_una_roma_che_lavora_per_lui_anche_aldair_nel_team_scouting
// 2026-12-14用户统一口径：左/右8/20的弱脚小于10，归为Right only，保留原数值。
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const playerId = await prisma.$transaction(async (tx) => {
    const matches = await tx.player.findMany({ where: { uid: '23038737' }, include });
    assert.equal(matches.length, 1, '阿尔代尔UID必须唯一');
    const before = matches[0];
    assert.equal(before.chineseName, '阿尔代尔（Aldair）');
    assert.equal(before.englishName, 'Aldair Nascimento dos Santos');
    const rightFoot = await tx.preferredFoot.findUniqueOrThrow({ where: { code: '0' } });
    assert.equal(rightFoot.name, 'Right only');
    assert.ok([null, rightFoot.id].includes(before.preferredFootId), '不覆盖其他惯用脚关联');
    assert.ok([null, staffRoles].includes(before.staffRoles), '不覆盖其他人工职位资料');
    if (validateOnly) {
      console.log('预检通过：只补担任过职位及右脚关联，出生城市和左右脚数值保持不变。');
      return before.id;
    }
    if (
      !verifyOnly &&
      (before.preferredFootId !== rightFoot.id || before.staffRoles !== staffRoles)
    ) {
      await tx.player.update({
        where: { id: before.id },
        data: { staffRoles, preferredFootId: rightFoot.id }
      });
    }
    const after = await tx.player.findUniqueOrThrow({ where: { id: before.id }, include });
    assert.equal(after.staffRoles, staffRoles);
    assert.equal(after.preferredFootId, rightFoot.id);
    assert.deepEqual(
      {
        ...after,
        staffRoles: before.staffRoles,
        preferredFootId: before.preferredFootId,
        updatedAt: before.updatedAt
      },
      before,
      '仅修改职位与惯用脚关联，保留出生城市、左右脚数值、PA、经历及荣誉'
    );
    return before.id;
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.staffRoles, staffRoles);
  assert.equal(detail.preferredFootRef?.code, '0');
  assert.equal(detail.preferredFootRef?.name, 'Right only');
  console.log(
    JSON.stringify({
      name: detail.chineseName,
      staffRoles: detail.staffRoles,
      preferredFoot: detail.preferredFootRef.name,
      foot: detail.foot,
      birthCity: detail.birthCity,
      birthCityId: detail.birthCityId,
      pa: detail.pa
    })
  );
}

void runSeed(prisma, main);
