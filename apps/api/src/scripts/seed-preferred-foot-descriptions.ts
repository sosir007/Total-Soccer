import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { BaseConfigService } from '../base-config/base-config.service.js';
import { PREFERRED_FOOT_DEFINITIONS } from '../common/player-preferred-foot.js';
import { PrismaService } from '../database/prisma.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const descriptions = PREFERRED_FOOT_DEFINITIONS;

async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.preferredFoot.findMany({ orderBy: { code: 'asc' } });
    const players = await tx.player.findMany({
      select: { id: true, preferredFootId: true, foot: true },
      orderBy: { id: 'asc' }
    });
    for (const item of descriptions) {
      const row = before.find((foot) => foot.code === item.code);
      assert.ok(row, `缺少惯用脚编码${item.code}`);
      assert.equal(row.name, item.name, `惯用脚编码${item.code}名称不符`);
    }
    if (validateOnly) {
      console.log(JSON.stringify({ mode: '预检', descriptions }, null, 2));
      return;
    }
    if (!verifyOnly) {
      const backup = join(tmpdir(), `preferred-foot-descriptions-before-${Date.now()}.json`);
      await writeFile(backup, JSON.stringify(before, null, 2), { flag: 'wx', mode: 0o600 });
      console.log(`修改前备份：${backup}`);
      for (const { code, description } of descriptions) {
        await tx.preferredFoot.update({ where: { code }, data: { description } });
      }
    }
    const after = await tx.preferredFoot.findMany({ orderBy: { code: 'asc' } });
    assert.deepEqual(
      after.map((row, index) => ({
        ...row,
        description: before[index].description,
        updatedAt: before[index].updatedAt
      })),
      before,
      '只更新描述，保留字典ID、编码、名称和排序'
    );
    assert.deepEqual(
      await tx.player.findMany({
        select: { id: true, preferredFootId: true, foot: true },
        orderBy: { id: 'asc' }
      }),
      players,
      '保留全部球员惯用脚关联及左右脚数值'
    );
  });
  if (validateOnly) return;
  const result = await new BaseConfigService(prisma).findAll('preferred-feet', {});
  for (const item of descriptions) {
    const row = result.items.find((row) => 'code' in row && row.code === item.code);
    assert.ok(row && 'description' in row);
    assert.equal(row.description, item.description);
  }
  console.log(JSON.stringify({ mode: verifyOnly ? '核验' : '录入', items: result.items }, null, 2));
}

void runSeed(prisma, main);
