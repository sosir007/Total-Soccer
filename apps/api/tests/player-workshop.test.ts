import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import { PlayersService } from '../src/players/players.service.js';
import { parseWorkshopPa } from '../src/players/player-workshop.js';
import type { PlayerWorkshopPayload } from '../src/players/players.types.js';
import type { PrismaService } from '../src/database/prisma.service.js';

function fixture() {
  type Row = Record<string, unknown> & { id: string; importKey: string };
  const state = { players: [] as Row[], evaluations: [] as Record<string, unknown>[] };
  let failEvaluation = false;
  const tx = {
    player: {
      findUnique: async ({ where }: { where: { importKey: string } }) =>
        state.players.find((row) => row.importKey === where.importKey) ?? null,
      findFirst: async ({
        where
      }: {
        where: { uid?: string; englishName?: { equals: string }; birthDate?: unknown };
      }) =>
        state.players.find((row) =>
          where.uid
            ? row.uid === where.uid
            : row.englishName === where.englishName?.equals && row.birthDate === where.birthDate
        ) ?? null,
      create: async ({ data }: { data: Row }) => {
        const row = { ...data, id: randomUUID() };
        state.players.push(row);
        return row;
      }
    },
    playerNationality: { deleteMany: async () => ({}), createMany: async () => ({}) },
    playerPaEvaluation: {
      create: async ({ data }: { data: Record<string, unknown> }) => {
        if (failEvaluation) throw new Error('evaluation failed');
        state.evaluations.push(data);
        return data;
      }
    }
  };
  const prisma = {
    ...tx,
    $transaction: async (callback: (client: typeof tx) => Promise<unknown>) => {
      const before = structuredClone(state);
      try {
        return await callback(tx);
      } catch (error) {
        Object.assign(state, before);
        throw error;
      }
    }
  } as unknown as PrismaService;
  const service = new PlayersService(prisma);
  service.findOne = async (id) =>
    state.players.find((row) => row.id === id) as unknown as Awaited<
      ReturnType<PlayersService['findOne']>
    >;
  const payload: PlayerWorkshopPayload = {
    requestId: randomUUID(),
    player: {
      uid: '-',
      chineseName: '工坊测试',
      englishName: 'Workshop Test',
      birthDate: '2027-11-26',
      ca: 102,
      pa: 164,
      foot: '20/20',
      skinTone: '16'
    },
    references: { reincarnationPa: '164', superDiamondPa: '170–175', websitePa: '172' },
    sourceUids: { city: '7940864', club: '999999' }
  };
  return {
    service,
    state,
    payload,
    fail: () => {
      failEvaluation = true;
    }
  };
}

test('球员和三项来源一起入库，CA与正式PA不写入，不生成脚力值及经历', async () => {
  const { service, state, payload } = fixture();
  const result = await service.createFromWorkshop(payload);
  assert.equal(result.alreadyCreated, false);
  const player = state.players[0];
  assert.equal(player.uid, '-');
  assert.equal(player.ca, null);
  assert.equal(player.pa, undefined);
  assert.equal(player.foot, null);
  assert.match(String(player.remark), /出生城市UID 7940864/);
  assert.match(String(player.remark), /初始俱乐部UID 999999/);
  assert.equal(state.evaluations[0].reincarnationPa, '164');
  assert.equal(state.evaluations[0].superDiamondPa, '170–175');
  assert.equal(state.evaluations[0].websitePa, '172');
  assert.equal(state.evaluations[0].evidenceStatus, 'UNREVIEWED');
  assert.equal((await service.createFromWorkshop(payload)).alreadyCreated, true);
  assert.equal(state.players.length, 1);
  assert.equal(state.evaluations.length, 1);
});

test('PA来源写入失败会回滚球员；修正后可重试', async () => {
  const { service, state, payload, fail } = fixture();
  fail();
  await assert.rejects(service.createFromWorkshop(payload), /evaluation failed/);
  assert.equal(state.players.length, 0);
  assert.equal(state.evaluations.length, 0);
});

test('工坊入库沿用退役日期联动：有日期强制退役，空日期保留手动状态', async () => {
  for (const retirementDate of ['2024-09-25', null]) {
    for (const retired of [false, true]) {
      const { service, state, payload } = fixture();
      await service.createFromWorkshop({
        ...payload,
        player: { ...payload.player, retirementDate, retired }
      });
      assert.equal(state.players[0].retirementDate, retirementDate ? Date.UTC(2024, 8, 25) : null);
      assert.equal(state.players[0].retired, retirementDate ? true : retired);
    }
  }
  const { service, state, payload } = fixture();
  await assert.rejects(
    service.createFromWorkshop({
      ...payload,
      player: { ...payload.player, retirementDate: '2024-02-30' }
    }),
    /退役日期/
  );
  assert.equal(state.players.length, 0);
  assert.equal(state.evaluations.length, 0);
});

test('工坊支持仅录入退役年份，不保存虚构日期或退役备注', async () => {
  const { service, state, payload } = fixture();
  await service.createFromWorkshop({
    ...payload,
    sourceUids: {},
    player: { ...payload.player, retirementYear: 1977, retired: false, remark: '原有备注' }
  });
  assert.equal(state.players[0].retirementYear, 1977);
  assert.equal(state.players[0].retirementDate, null);
  assert.equal(state.players[0].retired, true);
  assert.equal(state.players[0].remark, '原有备注');
});

test('不同草稿不能重复创建相同英文名生日；非法数据在写入前拒绝', async () => {
  const { service, state, payload } = fixture();
  await service.createFromWorkshop(payload);
  await assert.rejects(
    service.createFromWorkshop({ ...payload, requestId: randomUUID() }),
    /相同英文名/
  );
  await assert.rejects(
    service.createFromWorkshop({
      ...payload,
      requestId: randomUUID(),
      references: { websitePa: '201' }
    }),
    /网站PA/
  );
  await assert.rejects(
    service.createFromWorkshop({
      ...payload,
      requestId: randomUUID(),
      player: { ...payload.player, skinTone: '21' }
    }),
    /肤色/
  );
  assert.equal(state.players.length, 1);
  assert.equal(parseWorkshopPa('', 'PA'), null);
  assert.equal(parseWorkshopPa('0', 'PA'), '0');
  for (const value of ['200-170', '-1', '201', 'abc'])
    assert.throws(() => parseWorkshopPa(value, 'PA'));
});
