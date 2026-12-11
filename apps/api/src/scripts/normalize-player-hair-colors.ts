import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Prisma } from '@prisma/client';
import { syncPlayerHairColorNames } from '../common/player-hair-color.js';
import { PrismaService } from '../database/prisma.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');

async function main() {
  const result = await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findMany({ orderBy: { id: 'asc' } });
      const colors = await tx.hairColor.findMany({ select: { id: true, name: true } });
      const names = new Map(colors.map((color) => [color.id, color.name]));
      const expectedName = (row: (typeof before)[number]) => {
        if (!row.hairColorId) return null;
        assert.ok(names.has(row.hairColorId), '发色关联不存在，停止处理');
        return names.get(row.hairColorId)!;
      };
      const changed = before.filter((row) => row.hairColor !== expectedName(row));

      if (verifyOnly) assert.equal(changed.length, 0, '仍有发色文字与关联不一致');
      if (!validateOnly && !verifyOnly && changed.length) {
        const backup = join(tmpdir(), `player-hair-colors-${Date.now()}.json`);
        await writeFile(backup, JSON.stringify({ colors, players: changed }, null, 2), {
          flag: 'wx',
          mode: 0o600
        });
        console.log(`修改前备份：${backup}`);
        assert.equal(await syncPlayerHairColorNames(tx), changed.length);
        const after = await tx.player.findMany({ orderBy: { id: 'asc' } });
        assert.equal(after.length, before.length);
        after.forEach((row, index) => {
          assert.deepEqual(
            { ...row, updatedAt: before[index].updatedAt },
            { ...before[index], hairColor: expectedName(before[index]) },
            '只能同步发色文字，不得修改绑定或其他资料'
          );
        });
      }

      return {
        mode: validateOnly ? '预检' : verifyOnly ? '核验' : '同步',
        total: before.length,
        changed: changed.length,
        clearedUnbound: changed.filter((row) => !row.hairColorId).length
      };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );

  if (!validateOnly) {
    const players = await prisma.player.findMany({ include: { hairColorRef: true } });
    assert.ok(players.every((row) => row.hairColor === (row.hairColorRef?.name ?? null)));
  }
  console.log(JSON.stringify(result, null, 2));
}

void runSeed(prisma, main);
