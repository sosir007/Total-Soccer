import assert from 'node:assert/strict';
import test from 'node:test';
import { BaseConfigService } from '../src/base-config/base-config.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';

test('城市先按球员数降序、再按UID数值升序后分页，忽略旧排序值', async () => {
  const cities = [
    { id: 'leicester', uid: '100058', name: '莱斯特', sortOrder: 0, _count: { players: 3 } },
    { id: 'unknown', uid: '-', name: '未知城市', sortOrder: 0, _count: { players: 0 } },
    { id: 'adrogué', uid: '3100011', name: '阿德罗格', sortOrder: 0, _count: { players: 1 } },
    { id: 'brussels', uid: '14', name: '布鲁塞尔', sortOrder: 99, _count: { players: 4 } },
    { id: 'small', uid: '2', name: '小UID城市', sortOrder: 100, _count: { players: 4 } },
    { id: 'ili', uid: '301005', name: '伊利乌斯', sortOrder: 0, _count: { players: 0 } }
  ];
  let where: unknown;
  const service = new BaseConfigService({
    player: { count: async () => 2 },
    city: {
      findMany: async (args: { where: unknown }) => {
        where = args.where;
        return [...cities];
      }
    }
  } as unknown as PrismaService);
  const pages = await Promise.all(
    [1, 2, 3].map((page) => service.findAll('cities', { page: String(page), pageSize: '2' }))
  );
  assert.deepEqual(
    pages.flatMap((page) => page.items.map((row) => 'uid' in row && row.uid)),
    ['2', '14', '100058', '3100011', '301005', '-']
  );
  assert.deepEqual(
    pages.flatMap((page) => page.items.map((row) => 'playerCount' in row && row.playerCount)),
    [4, 4, 3, 1, 0, 0]
  );
  assert.deepEqual(
    pages.map((page) => [page.page, page.pageSize, page.total]),
    [
      [1, 2, 6],
      [2, 2, 6],
      [3, 2, 6]
    ]
  );
  assert.deepEqual(where, {});
  assert.ok(pages.every((page) => page.missingPlayerCount === 2));
  await service.findAll('cities', { keyword: ' 英格兰 ' });
  assert.deepEqual(where, {
    OR: [
      { uid: { contains: '英格兰', mode: 'insensitive' } },
      { name: { contains: '英格兰', mode: 'insensitive' } },
      { description: { contains: '英格兰', mode: 'insensitive' } },
      { country: { name: { contains: '英格兰', mode: 'insensitive' } } }
    ]
  });
});

test('城市新增和编辑不再写入手动排序值', async () => {
  let created: Record<string, unknown> = {};
  let updated: Record<string, unknown> = {};
  const service = new BaseConfigService({
    city: {
      create: async ({ data }: { data: Record<string, unknown> }) => {
        created = data;
        return data;
      },
      update: async ({ data }: { data: Record<string, unknown> }) => {
        updated = data;
        return data;
      }
    }
  } as unknown as PrismaService);
  const city = { uid: '100058', name: '莱斯特', sortOrder: 999 };
  await service.create('cities', city);
  await service.update('cities', 'leicester', city);
  assert.equal(created.uid, '100058');
  assert.equal(updated.name, '莱斯特');
  assert.equal('sortOrder' in created, false);
  assert.equal('sortOrder' in updated, false);
});
