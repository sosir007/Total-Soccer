import assert from 'node:assert/strict';
import test from 'node:test';
import { CompetitionsService } from '../src/competitions/competitions.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import type { SaveCompetitionStandingsBody } from '../src/competitions/competitions.types.js';

function fixture() {
  const state = {
    editions: [
      {
        id: 'edition',
        competitionId: 'competition',
        name: '2000',
        standingMode: 'FINAL_ONLY',
        remark: 'original'
      }
    ],
    standings: [
      {
        id: 'winner',
        editionId: 'edition',
        clubId: 'club-a',
        countryId: null,
        placement: 'CHAMPION',
        standingOrder: 0,
        remark: 'old note',
        playerTeamHonors: [{ player: { chineseName: '测试球员' } }]
      },
      {
        id: 'runner',
        editionId: 'edition',
        clubId: 'club-b',
        countryId: null,
        placement: 'RUNNER_UP',
        standingOrder: 0,
        remark: null,
        playerTeamHonors: []
      }
    ]
  };
  const tx = {
    competition: {
      findUnique: async () => ({ id: 'competition', targetType: 'CLUB' }),
      findUniqueOrThrow: async () => state
    },
    competitionEdition: {
      findMany: async () => state.editions,
      findUnique: async ({ where }: { where: { id: string } }) => {
        const edition = state.editions.find((row) => row.id === where.id);
        return edition ? { ...edition, competition: { targetType: 'CLUB' } } : null;
      },
      update: async ({ where, data }: { where: { id: string }; data: object }) => {
        const row = state.editions.find((row) => row.id === where.id)!;
        Object.assign(row, data);
        return row;
      },
      delete: async ({ where }: { where: { id: string } }) => {
        state.editions = state.editions.filter((row) => row.id !== where.id);
      }
    },
    competitionStanding: {
      findMany: async () => state.standings,
      update: async ({ where, data }: { where: { id: string }; data: object }) => {
        const row = state.standings.find((row) => row.id === where.id)!;
        for (const [key, value] of Object.entries(data))
          if (value !== undefined) Object.assign(row, { [key]: value });
      },
      deleteMany: async ({ where }: { where: { id: { in: string[] } } }) => {
        state.standings = state.standings.filter((row) => !where.id.in.includes(row.id));
      }
    },
    playerTeamHonor: {
      findMany: async () => state.standings.flatMap((row) => row.playerTeamHonors)
    },
    awardEdition: { count: async () => 0 }
  };
  const service = new CompetitionsService({
    ...tx,
    $transaction: async (run: (client: typeof tx) => Promise<unknown>) => {
      const snapshot = structuredClone(state);
      try {
        return await run(tx);
      } catch (error) {
        Object.assign(state, snapshot);
        throw error;
      }
    }
  } as unknown as PrismaService);
  const standings: NonNullable<SaveCompetitionStandingsBody['standings']> = [
    { id: 'winner', placement: 'CHAMPION', clubId: 'club-a' },
    { id: 'runner', placement: 'RUNNER_UP', clubId: 'club-b' }
  ];
  return { state, service, standings };
}

test('保存名次保留编号、荣誉关联与未提供的球队备注；备注支持清空', async () => {
  const { state, service, standings } = fixture();
  await service.saveStandings('edition', { standings });
  assert.deepEqual(
    state.standings.map((row) => row.id),
    ['winner', 'runner']
  );
  assert.equal(state.standings[0].playerTeamHonors.length, 1);
  assert.equal(state.standings[0].remark, 'old note');
  await service.saveStandings('edition', {
    standings: standings.map((row) => ({ ...row, remark: '' }))
  });
  assert.equal(state.standings[0].remark, '');
});

test('旧客户端无编号仍匹配原球队，名次变化也保留关联', async () => {
  const { state, service } = fixture();
  await service.saveStandings('edition', {
    standings: [
      { placement: 'RUNNER_UP', clubId: 'club-a' },
      { placement: 'CHAMPION', clubId: 'club-b' }
    ]
  });
  assert.equal(state.standings[0].id, 'winner');
  assert.equal(state.standings[0].placement, 'RUNNER_UP');
  assert.equal(state.standings[0].playerTeamHonors.length, 1);
});

test('删除或替换已绑定球队被拒绝，列出受影响球员，事务回滚届次备注', async () => {
  const { state, service, standings } = fixture();
  const before = structuredClone(state);
  await assert.rejects(
    service.saveResults('competition', {
      editions: [
        {
          id: 'edition',
          remark: 'changed',
          standingMode: 'FINAL_ONLY',
          standings: [{ ...standings[0], clubId: 'other' }, standings[1]]
        }
      ]
    }),
    /测试球员/
  );
  assert.deepEqual(state, before);
  await assert.rejects(service.saveStandings('edition', { standings: [standings[1]] }), /测试球员/);
  assert.deepEqual(state, before);
  await assert.rejects(service.removeEdition('edition'), /测试球员/);
});

test('无绑定名次可删除，外来编号、重复编号和跨赛事届次被拒绝', async () => {
  const { state, service, standings } = fixture();
  await service.saveStandings('edition', { standings: [standings[0]] });
  assert.deepEqual(
    state.standings.map((row) => row.id),
    ['winner']
  );
  await assert.rejects(
    service.saveStandings('edition', { standings: [{ ...standings[0], id: 'foreign' }] }),
    /编号/
  );
  await assert.rejects(
    service.saveStandings('edition', {
      standings: [standings[0], { ...standings[0], placement: 'RUNNER_UP' }]
    }),
    /编号/
  );
  await assert.rejects(
    service.saveResults('competition', { editions: [{ id: 'foreign' }] }),
    /不属于/
  );
  await assert.rejects(
    service.saveResults('competition', {
      editions: [{ id: 'edition' }],
      deletedEditionIds: ['edition']
    }),
    /重复/
  );
});

test('冠军折算只保存配置，不改既有计分算法；非法分母被拒绝', async () => {
  const { service } = fixture();
  assert.equal(service['buildEditionUpdateData']({ remark: 'note' }).championShare, undefined);
  assert.equal(service['buildEditionUpdateData']({ championShare: 1 }).championShare, null);
  assert.equal(service['buildEditionUpdateData']({ championShare: 2 }).championShare, 2);
  assert.equal(service['buildEditionUpdateData']({ championShare: null }).championShare, null);
  assert.equal(
    service['buildEditionUpdateData']({ championGroupKey: '  group  ' }).championGroupKey,
    'group'
  );
  for (const championShare of [0, -1, 1.5, 101, NaN])
    assert.throws(() => service['buildEditionUpdateData']({ championShare }), /分母/);
});

test('年份和数量区分未修改与显式清空', () => {
  const { service } = fixture();
  assert.deepEqual(service['buildEditionUpdateData']({ year: null, quantity: null }), {
    year: null,
    quantity: null
  });
  assert.deepEqual(service['buildEditionUpdateData']({}), {});
  assert.deepEqual(service['buildEditionUpdateData']({ year: 2000, quantity: 32 }), {
    year: 2000,
    quantity: 32
  });
});
