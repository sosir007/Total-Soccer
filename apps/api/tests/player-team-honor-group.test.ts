import assert from 'node:assert/strict';
import test from 'node:test';
import { PlayersService } from '../src/players/players.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import type { SavePlayerTeamHonorGroupBody } from '../src/players/players.types.js';

function fixture() {
  const standings = ['a', 'b', 'c'].map((id) => ({
    id,
    clubId: 'club',
    countryId: null,
    edition: { competitionId: 'competition' }
  }));
  const state = {
    honors: [
      {
        id: 'ha',
        playerId: 'player',
        standingId: 'a',
        careerId: 'career',
        sourceType: 'IMPORT',
        status: 'PENDING',
        isScoring: false,
        remark: 'A来源'
      },
      {
        id: 'hb',
        playerId: 'player',
        standingId: 'b',
        careerId: 'career',
        sourceType: 'MANUAL',
        status: 'CONFIRMED',
        isScoring: true,
        remark: 'B来源'
      }
    ]
  };
  let fail = false;
  const tx = {
    playerCareer: {
      findFirst: async ({ where }: { where: { id: string } }) =>
        where.id === 'career' ? { id: 'career', clubId: 'club', countryId: null } : null
    },
    competitionStanding: {
      findMany: async ({ where }: { where: { id: { in: string[] } } }) =>
        standings.filter((row) => where.id.in.includes(row.id))
    },
    playerTeamHonor: {
      findMany: async ({
        where,
        include
      }: {
        where: { id?: { in: string[] }; standingId?: { in: string[] } };
        include?: { standing?: unknown };
      }) =>
        state.honors
          .filter(
            (row) =>
              (!where.id || where.id.in.includes(row.id)) &&
              (!where.standingId || where.standingId.in.includes(row.standingId))
          )
          .map((row) =>
            include?.standing
              ? { ...row, standing: standings.find((standing) => standing.id === row.standingId) }
              : row
          ),
      deleteMany: async ({ where }: { where: { id: { in: string[] } } }) => {
        state.honors = state.honors.filter((row) => !where.id.in.includes(row.id));
      },
      update: async ({ where, data }: { where: { id: string }; data: object }) => {
        Object.assign(state.honors.find((row) => row.id === where.id)!, data);
        if (fail) throw new Error('save failure');
      },
      create: async ({ data }: { data: (typeof state.honors)[number] }) => {
        state.honors.push({ ...data, id: 'hc' });
      }
    }
  };
  const service = new PlayersService({
    player: { findUnique: async () => ({ id: 'player' }) },
    $transaction: async (run: (client: typeof tx) => Promise<unknown>) => {
      const before = structuredClone(state);
      try {
        return await run(tx);
      } catch (error) {
        Object.assign(state, before);
        throw error;
      }
    }
  } as unknown as PrismaService);
  const payload = (): SavePlayerTeamHonorGroupBody => ({
    originalHonorIds: ['ha', 'hb'],
    careerId: 'career',
    competitionId: 'competition',
    honors: state.honors.map((row) => ({
      standingId: row.standingId,
      sourceType: row.sourceType as 'IMPORT' | 'MANUAL',
      status: row.status as 'PENDING' | 'CONFIRMED',
      isScoring: row.isScoring,
      remark: row.remark
    }))
  });
  return {
    service,
    state,
    payload,
    standings,
    failNext: () => {
      fail = true;
    }
  };
}

test('逐届保存保留不同状态、来源、备注和原编号，支持清空备注及新增删除', async () => {
  const { service, state, payload } = fixture();
  const before = structuredClone(state);
  await service.saveTeamHonorGroup('player', payload());
  assert.deepEqual(state, before);
  const next = payload();
  next.honors[0].remark = '';
  next.honors = [
    next.honors[0],
    { standingId: 'c', sourceType: 'MANUAL', status: 'CONFIRMED', isScoring: true, remark: 'C' }
  ];
  await service.saveTeamHonorGroup('player', next);
  assert.deepEqual(
    state.honors.map((row) => row.id),
    ['ha', 'hc']
  );
  assert.equal(state.honors[0].remark, null);
  assert.equal(state.honors[0].status, 'PENDING');
});

test('逐届保存出错会回滚删除和更新，整组删除也使用同一事务', async () => {
  const { service, state, payload, failNext } = fixture();
  const before = structuredClone(state);
  const next = payload();
  next.honors = [next.honors[0]];
  failNext();
  await assert.rejects(service.saveTeamHonorGroup('player', next), /save failure/);
  assert.deepEqual(state, before);
  await service.saveTeamHonorGroup('player', { ...payload(), honors: [] });
  assert.equal(state.honors.length, 0);
});

test('拒绝跨球员记录、重复届次、错误球队赛事及覆盖其他分组', async () => {
  const { service, state, payload, standings } = fixture();
  const before = structuredClone(state);
  await assert.rejects(
    service.saveTeamHonorGroup('player', { ...payload(), originalHonorIds: ['foreign'] }),
    /不属于/
  );
  await assert.rejects(
    service.saveTeamHonorGroup('player', {
      ...payload(),
      honors: [payload().honors[0], payload().honors[0]]
    }),
    /重复/
  );
  await assert.rejects(
    service.saveTeamHonorGroup('player', { ...payload(), competitionId: 'other' }),
    /同一/
  );
  await assert.rejects(
    service.saveTeamHonorGroup('player', { ...payload(), originalHonorIds: ['ha'] }),
    /其他分组/
  );
  standings[0].clubId = 'other';
  await assert.rejects(service.saveTeamHonorGroup('player', payload()), /同一|不一致/);
  assert.deepEqual(state, before);
});

test('未绑定荣誉允许逐届编辑，但不能无经历新增荣誉', async () => {
  const { service, state, payload } = fixture();
  state.honors.forEach((row) => {
    row.careerId = null as unknown as string;
  });
  const next = { ...payload(), careerId: null };
  await service.saveTeamHonorGroup('player', next);
  assert.equal(state.honors[0].careerId, null);
  next.honors.push({ standingId: 'c' });
  await assert.rejects(service.saveTeamHonorGroup('player', next), /不能新增/);
});
