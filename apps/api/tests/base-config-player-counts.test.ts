import assert from 'node:assert/strict';
import test from 'node:test';
import { BaseConfigService } from '../src/base-config/base-config.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import type { BaseConfigType } from '../src/base-config/base-config.types.js';

test('位置人数只计代表位置，不把多重位置或含相同字符的位置重复计入', async () => {
  const players = [
    { primaryRole: 'MC', positions: 'MC 20、DMC 15' },
    { primaryRole: 'MC', positions: 'MC 20、AMC 12' },
    { primaryRole: 'DMC', positions: 'DMC 20、MC 18' },
    { primaryRole: 'AMC', positions: 'AMC 20、MC 16' },
    { primaryRole: null, positions: 'MC 20' },
    { primaryRole: 'INVALID', positions: 'MC 20' }
  ];
  const service = new BaseConfigService({
    $transaction: (operations: Promise<unknown>[]) => Promise.all(operations),
    position: {
      findMany: async ({ select }: { select?: { code: boolean } }) =>
        select
          ? ['MC', 'MR', 'DMC', 'AMC'].map((code) => ({ code }))
          : [
              { id: 'mc', code: 'MC', name: '中场' },
              { id: 'mr', code: 'MR', name: '右前卫' }
            ],
      count: async () => 14
    },
    player: {
      count: async ({
        where
      }: {
        where: { OR: [unknown, { primaryRole: { notIn: string[] } }] };
      }) =>
        players.filter(
          (player) =>
            !player.primaryRole || !where.OR[1].primaryRole.notIn.includes(player.primaryRole)
        ).length,
      groupBy: async ({ where }: { where: { primaryRole: { in: string[] } } }) => {
        const counts = new Map<string, number>();
        for (const player of players) {
          if (player.primaryRole && where.primaryRole.in.includes(player.primaryRole)) {
            counts.set(player.primaryRole, (counts.get(player.primaryRole) ?? 0) + 1);
          }
        }
        return [...counts].map(([primaryRole, count]) => ({
          primaryRole,
          _count: { _all: count }
        }));
      }
    }
  } as unknown as PrismaService);

  const result = await service.findAll('positions', { page: '2', pageSize: '2' });
  assert.deepEqual(result.items, [
    { id: 'mc', code: 'MC', name: '中场', playerCount: 2 },
    { id: 'mr', code: 'MR', name: '右前卫', playerCount: 0 }
  ]);
  assert.deepEqual([result.page, result.pageSize, result.total], [2, 2, 14]);
  assert.equal(result.missingPlayerCount, 2, '未设置或无有效位置编码的球员都应计为缺失');
});

const linkedTypes = [
  ['confederations', 'confederation', 'confederationId'],
  ['ethnicities', 'ethnicity', 'ethnicityId'],
  ['hair-colors', 'hairColor', 'hairColorId'],
  ['preferred-feet', 'preferredFoot', 'preferredFootId']
] as const;

test('缺失人数按全库真实关联统计，不从搜索结果或当前分页的球员数相减', async () => {
  for (const [type, delegate, field] of linkedTypes) {
    const countQueries: unknown[] = [];
    const service = new BaseConfigService({
      $transaction: (operations: Promise<unknown>[]) => Promise.all(operations),
      player: {
        count: async ({ where }: { where: unknown }) => {
          countQueries.push(where);
          return 3;
        }
      },
      [delegate]: {
        findMany: async () => [
          { id: 'shown-config', _count: { countries: 4, clubs: 7, players: 2 } }
        ],
        count: async () => 11
      }
    } as unknown as PrismaService);
    const result = await service.findAll(type, { page: '2', pageSize: '1', keyword: '筛选' });
    assert.equal(result.missingPlayerCount, 3);
    assert.deepEqual(result.items, [
      {
        id: 'shown-config',
        playerCount: 2,
        ...(type === 'confederations' ? { countryCount: 4, clubCount: 7 } : {})
      }
    ]);
    assert.deepEqual(countQueries, [{ [field]: null }]);
  }
});

test('六种配置有球员关联时拒绝删除，发色文本和关联都不会被清空', async () => {
  const cases = [
    ...linkedTypes,
    ['cities', 'city', 'birthCityId'],
    ['positions', 'position', 'primaryRole']
  ] as const;
  for (const [type, delegate, field] of cases) {
    let writes = 0;
    let countWhere: unknown;
    const tx = {
      player: {
        count: async ({ where }: { where: unknown }) => {
          countWhere = where;
          return 1;
        },
        updateMany: async () => {
          writes += 1;
        }
      },
      [delegate]: {
        findUnique: async () => ({ code: 'MC' }),
        delete: async () => {
          writes += 1;
        }
      }
    };
    const service = new BaseConfigService({
      $transaction: (callback: (client: typeof tx) => Promise<unknown>) => callback(tx)
    } as unknown as PrismaService);
    await assert.rejects(service.remove(type as BaseConfigType, 'linked-id'), /先在球员资料中解绑/);
    assert.deepEqual(countWhere, { [field]: type === 'positions' ? 'MC' : 'linked-id' });
    assert.equal(writes, 0);
  }
});

test('解除全部球员关联后才允许删除，代表位置按编码检查', async () => {
  let linkedPlayers = 1;
  let deleted = false;
  const tx = {
    player: { count: async () => linkedPlayers },
    position: {
      findUnique: async () => ({ code: 'MC' }),
      delete: async () => {
        deleted = true;
      }
    }
  };
  const service = new BaseConfigService({
    $transaction: (callback: (client: typeof tx) => Promise<unknown>) => callback(tx)
  } as unknown as PrismaService);
  await assert.rejects(service.remove('positions', 'mc'), /先在球员资料中解绑/);
  assert.equal(deleted, false);
  linkedPlayers = 0;
  assert.deepEqual(await service.remove('positions', 'mc'), { id: 'mc' });
  assert.equal(deleted, true);
});
