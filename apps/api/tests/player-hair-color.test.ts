import assert from 'node:assert/strict';
import test from 'node:test';
import type { Prisma } from '@prisma/client';
import { BaseConfigService } from '../src/base-config/base-config.service.js';
import {
  resolveImportedHairColor,
  syncPlayerHairColorNames
} from '../src/common/player-hair-color.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import { ImportPreviewService } from '../src/import-preview/import-preview.service.js';

type Player = { id: string; hairColorId: string | null; hairColor: string | null; pa: number };
type HairWhere = {
  hairColorId?: string | null;
  hairColor?: string | null | { not: string | null };
  OR?: HairWhere[];
};

function matches(row: Player, where: HairWhere): boolean {
  if (where.hairColorId !== undefined && row.hairColorId !== where.hairColorId) return false;
  if (where.hairColor !== undefined) {
    if (where.hairColor !== null && typeof where.hairColor === 'object') {
      if (row.hairColor === where.hairColor.not || row.hairColor === null) return false;
    } else if (row.hairColor !== where.hairColor) return false;
  }
  return !where.OR || where.OR.some((clause) => matches(row, clause));
}

function fixture() {
  const colors = [
    { id: 'brown', code: '2', name: '浅棕色' },
    { id: 'black', code: '5', name: '黑色' }
  ];
  const players: Player[] = [
    { id: 'legacy', hairColorId: 'brown', hairColor: '黑色2', pa: 170 },
    { id: 'current', hairColorId: 'black', hairColor: '黑色', pa: 180 },
    { id: 'unbound', hairColorId: null, hairColor: '黑色', pa: 160 },
    { id: 'empty', hairColorId: null, hairColor: null, pa: 150 },
    { id: 'missing-text', hairColorId: 'brown', hairColor: null, pa: 140 }
  ];
  const tx = {
    hairColor: {
      findMany: async () => colors,
      update: async ({ where, data }: { where: { id: string }; data: { name: string } }) => {
        const color = colors.find((row) => row.id === where.id)!;
        Object.assign(color, data);
        return color;
      },
      delete: async ({ where }: { where: { id: string } }) => {
        colors.splice(
          colors.findIndex((row) => row.id === where.id),
          1
        );
        players
          .filter((row) => row.hairColorId === where.id)
          .forEach((row) => {
            row.hairColorId = null;
          });
      }
    },
    player: {
      updateMany: async ({
        where,
        data
      }: {
        where: HairWhere;
        data: { hairColor: string | null };
      }) => {
        const selected = players.filter((row) => matches(row, where));
        selected.forEach((row) => Object.assign(row, data));
        return { count: selected.length };
      }
    }
  };
  const prisma = {
    $transaction: async (run: (transaction: typeof tx) => Promise<unknown>) => run(tx)
  } as unknown as PrismaService;
  return { colors, players, tx, prisma };
}

test('同步只服从现有发色绑定，清空未绑定文字，重复执行不再写入', async () => {
  const { players, tx } = fixture();
  const before = structuredClone(players);
  assert.equal(await syncPlayerHairColorNames(tx as unknown as Prisma.TransactionClient), 3);
  assert.deepEqual(
    players,
    before.map((row) => ({
      ...row,
      hairColor:
        row.hairColorId === 'brown' ? '浅棕色' : row.hairColorId === 'black' ? '黑色' : null
    }))
  );
  assert.equal(await syncPlayerHairColorNames(tx as unknown as Prisma.TransactionClient), 0);
});

test('导入发色以名称优先于冲突尾号，同时支持纯编码、纯名称和空值', async () => {
  const { colors } = fixture();
  const saved: Array<{ hairColorId: string | null; hairColor: string | null }> = [];
  const tx = {
    hairColor: { findMany: async () => colors },
    player: {
      upsert: async ({ create }: { create: (typeof saved)[number] }) => saved.push(create),
      deleteMany: async () => ({ count: 0 })
    }
  } as unknown as Prisma.TransactionClient;
  const service = new ImportPreviewService({} as PrismaService);
  await service['importPlayers'](
    tx,
    {
      name: '球员总表',
      rows: [
        ['UID', '姓名', '发色'],
        ['1', '旧文字', '黑色2'],
        ['2', '黑色球员', '黑色5'],
        ['3', '纯名称', '黑色'],
        ['4', '纯编码', '2'],
        ['5', '无发色', '-']
      ]
    },
    { idByUid: new Map(), idByName: new Map() },
    { idByUid: new Map(), idByName: new Map() },
    new Map(),
    new Map(),
    new Map(),
    new Map()
  );
  assert.deepEqual(
    saved.map(({ hairColorId, hairColor }) => ({ hairColorId, hairColor })),
    [
      { hairColorId: 'black', hairColor: '黑色' },
      { hairColorId: 'black', hairColor: '黑色' },
      { hairColorId: 'black', hairColor: '黑色' },
      { hairColorId: 'brown', hairColor: '浅棕色' },
      { hairColorId: null, hairColor: null }
    ]
  );
  await assert.rejects(
    service['importPlayers'](
      tx,
      {
        name: '球员总表',
        rows: [
          ['UID', '姓名', '发色'],
          ['6', '错误颜色', '未知颜色2']
        ]
      },
      { idByUid: new Map(), idByName: new Map() },
      { idByUid: new Map(), idByName: new Map() },
      new Map(),
      new Map(),
      new Map(),
      new Map()
    ),
    /第2行发色.*无法匹配唯一字典项/
  );
  assert.equal(saved.length, 5, '未知颜色不可按数字2写成浅棕色');
});

test('咖啡色别名不受尾号影响，无法识别的名称不能凭尾号猜测', () => {
  const colors = [
    { code: '1', name: '金色' },
    { code: '2', name: '浅棕色' },
    { code: '3', name: '咖啡色' }
  ];
  assert.equal(resolveImportedHairColor('咖啡色1', colors)?.code, '3');
  assert.equal(resolveImportedHairColor('深棕色/咖啡色2', colors)?.code, '3');
  assert.equal(resolveImportedHairColor('深棕色', colors)?.code, '3');
  assert.equal(resolveImportedHairColor('金色3', colors)?.code, '1');
  assert.equal(resolveImportedHairColor('未知颜色2', colors), undefined);
  assert.equal(resolveImportedHairColor('999', colors), undefined);
  assert.equal(resolveImportedHairColor('', colors), null);
});

test('发色字典改名同步关联球员，删除后清空文字和绑定', async () => {
  const { players, prisma } = fixture();
  const before = structuredClone(players);
  const service = new BaseConfigService(prisma);
  await service.update('hair-colors', 'brown', { code: '2', name: '浅棕' });
  assert.deepEqual(
    players,
    before.map((row) => (row.hairColorId === 'brown' ? { ...row, hairColor: '浅棕' } : row))
  );
  await service.remove('hair-colors', 'brown');
  assert.deepEqual(
    players,
    before.map((row) =>
      row.hairColorId === 'brown' ? { ...row, hairColorId: null, hairColor: null } : row
    )
  );
});
