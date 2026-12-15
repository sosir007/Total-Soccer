import assert from 'node:assert/strict';
import test from 'node:test';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../src/database/prisma.service.js';
import { ImportPreviewService } from '../src/import-preview/import-preview.service.js';
import { PlayersService } from '../src/players/players.service.js';
import { PREFERRED_FOOT_DEFINITIONS } from '../src/common/player-preferred-foot.js';
import { resolvePreferredFootValue } from '../src/common/player-preferred-foot.js';

test('数值顺序是左/右；0、9、10、15、16、20边界按弱脚新规则分类', () => {
  for (const [value, code] of [
    ['20/7', '1'],
    ['7/20', '0'],
    ['9/20', '0'],
    ['20/9', '1'],
    ['10/20', '2'],
    ['20/10', '3'],
    ['0/20', '0'],
    ['20/0', '1'],
    ['15/20', '2'],
    ['20/15', '3'],
    ['19/20', '4'],
    ['20/19', '4'],
    ['20/18', '4'],
    ['16/20', '4'],
    ['17/20', '4'],
    ['16/16', '4'],
    ['20/20', '4']
  ]) {
    assert.deepEqual(resolvePreferredFootValue(value), { code, ratings: value });
  }
});

test('中文左右脚按仅用处理，英文偏好类保留含义，不生成数值', () => {
  for (const value of ['右', '右脚', 'Right only']) {
    assert.deepEqual(resolvePreferredFootValue(value), { code: '0', ratings: null });
  }
  assert.deepEqual(resolvePreferredFootValue('左脚'), { code: '1', ratings: null });
  assert.deepEqual(resolvePreferredFootValue('Right preferred'), { code: '2', ratings: null });
  assert.deepEqual(resolvePreferredFootValue('Left preferred'), { code: '3', ratings: null });
  assert.deepEqual(resolvePreferredFootValue('4'), { code: '4', ratings: null });
  assert.deepEqual(resolvePreferredFootValue(' 20 ／ 7 '), { code: '1', ratings: '20/7' });
});

test('空值和异常数值不推断为某种脚型，不把日期数字或斜杠前的数值当编码', () => {
  assert.equal(resolvePreferredFootValue(null), null);
  assert.equal(resolvePreferredFootValue('-'), null);
  for (const value of ['4001616000', '21/20', '-1/20', '0/0', '15/15', '20/', 'abc']) {
    assert.equal(resolvePreferredFootValue(value), undefined);
  }
  assert.deepEqual(resolvePreferredFootValue('2/20'), { code: '0', ratings: '2/20' });
});

test('表格导入保存真实数值和正确关联，文字脚型只保存关联，异常值阻止导入', async () => {
  const saved: Array<{ foot: string | null; preferredFootId: string | null }> = [];
  const tx = {
    hairColor: { findMany: async () => [] },
    player: {
      upsert: async ({ create }: { create: (typeof saved)[number] }) => saved.push(create),
      deleteMany: async () => ({ count: 0 })
    }
  } as unknown as Prisma.TransactionClient;
  const service = new ImportPreviewService({} as PrismaService);
  const refs = { idByUid: new Map<string, string>(), idByName: new Map<string, string>() };
  const codes = new Map(PREFERRED_FOOT_DEFINITIONS.map(({ code }) => [code, `foot-${code}`]));
  const run = (values: string[]) =>
    service['importPlayers'](
      tx,
      {
        name: '球员总表',
        rows: [
          ['UID', '姓名', '左/右脚'],
          ...values.map((value, i) => [String(i + 1), '球员', value])
        ]
      },
      refs,
      refs,
      new Map(),
      new Map(),
      codes,
      new Map()
    );
  await run(['2/20', '20/7', '20/18', '20/20', '右脚', '左', '-', '0/20', '16/16']);
  assert.deepEqual(
    saved.map(({ foot, preferredFootId }) => [foot, preferredFootId]),
    [
      ['2/20', 'foot-0'],
      ['20/7', 'foot-1'],
      ['20/18', 'foot-4'],
      ['20/20', 'foot-4'],
      [null, 'foot-0'],
      [null, 'foot-1'],
      [null, null],
      ['0/20', 'foot-0'],
      ['16/16', 'foot-4']
    ]
  );
  await assert.rejects(run(['4001616000']), /第2行惯用脚.*无效/);
});

test('手工保存以数值匹配分类，纯标签不造数值，非法数值明确报错', async () => {
  const feet = PREFERRED_FOOT_DEFINITIONS.map((row) => ({ ...row, id: `foot-${row.code}` }));
  const prisma = {
    preferredFoot: {
      findUnique: async ({ where }: { where: { code?: string; id?: string } }) =>
        feet.find((row) => (where.code ? row.code === where.code : row.id === where.id)) ?? null
    }
  } as unknown as PrismaService;
  const service = new PlayersService(prisma);
  const numeric = await service['buildPlayerData']({
    uid: '1',
    chineseName: '球员',
    foot: '8/20',
    preferredFootId: 'foot-2'
  });
  assert.equal(numeric.data.foot, '8/20');
  assert.equal(numeric.data.preferredFootId, 'foot-0');
  for (const value of ['16/20', '20/18', '16/16']) {
    const result = await service['buildPlayerData']({ uid: '1', chineseName: '球员', foot: value });
    assert.equal(result.data.preferredFootId, 'foot-4');
    assert.equal(result.data.foot, value);
  }
  const zero = await service['buildPlayerData']({ uid: '1', chineseName: '球员', foot: '20/0' });
  assert.equal(zero.data.preferredFootId, 'foot-1');
  const labelOnly = await service['buildPlayerData']({
    uid: '1',
    chineseName: '球员',
    preferredFootId: 'foot-1'
  });
  assert.equal(labelOnly.data.foot, null);
  assert.equal(labelOnly.data.preferredFootId, 'foot-1');
  await assert.rejects(
    service['buildPlayerData']({ uid: '1', chineseName: '球员', foot: '99/20' }),
    /惯用脚数值/
  );
});
