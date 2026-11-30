import assert from 'node:assert/strict';
import test from 'node:test';
import { PlayersService } from '../src/players/players.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import type { PlayerPaEvaluationPayload } from '../src/players/players.types.js';
import { parsePaSourceContext } from '../src/players/pa-evaluation.js';

function fixture(failHistory = false) {
  const state = {
    pa: 197,
    evaluation: {
      id: 'evaluation',
      playerId: 'player',
      initialPa: 197,
      suggestedPa: null as number | null,
      evidenceStatus: 'UNREVIEWED',
      evaluationReason: null as string | null,
      createdAt: new Date(),
      updatedAt: new Date()
    },
    history: [] as Array<{ id: string; label: string; createdAt: Date }>,
    entries: [] as Array<{ batchId: string; playerId: string; pa: number; remark?: string }>
  };
  const row = () => ({
    id: 'player',
    uid: 'test',
    chineseName: '测试球员',
    pa: state.pa,
    paEvaluation: state.evaluation,
    paAdjustmentEntries: state.entries.map((entry) => ({
      ...entry,
      batch: state.history.find((batch) => batch.id === entry.batchId)
    }))
  });
  const models = {
    player: {
      findUnique: async () => row(),
      findUniqueOrThrow: async () => row(),
      findMany: async () => [row()],
      count: async () => 1,
      update: async ({ data }: { data: { pa: number } }) => {
        state.pa = data.pa;
      }
    },
    playerPaEvaluation: {
      findUnique: async () => state.evaluation,
      upsert: async ({ update }: { update: Record<string, unknown> }) => {
        Object.assign(state.evaluation, update);
      }
    },
    playerPaAdjustmentBatch: {
      findFirst: async ({ where }: { where: { label: string } }) =>
        state.history.find((batch) => batch.label === where.label) ?? null,
      findMany: async () => state.history,
      findUniqueOrThrow: async ({ where }: { where: { id: string } }) =>
        state.history.find((batch) => batch.id === where.id),
      create: async ({ data }: { data: { label: string } }) => {
        if (failHistory) throw new Error('history unavailable');
        const batch = { ...data, id: `batch-${state.history.length}`, createdAt: new Date() };
        state.history.push(batch);
        return batch;
      }
    },
    playerPaAdjustmentEntry: {
      upsert: async ({
        create,
        update
      }: {
        create: { batchId: string; playerId: string; pa: number; remark?: string };
        update: { pa: number; remark?: string };
      }) => {
        if (failHistory) throw new Error('history unavailable');
        const existing = state.entries.find(
          (entry) => entry.batchId === create.batchId && entry.playerId === create.playerId
        );
        if (existing) Object.assign(existing, update);
        else state.entries.push(create);
      }
    }
  };
  const prisma = {
    ...models,
    $transaction: async (run: ((tx: typeof models) => Promise<void>) | Promise<unknown>[]) => {
      if (Array.isArray(run)) return Promise.all(run);
      const before = structuredClone(state);
      try {
        await run(models);
      } catch (error) {
        Object.assign(state, before);
        throw error;
      }
    }
  };
  return { state, service: new PlayersService(prisma as unknown as PrismaService) };
}

const proposal: PlayerPaEvaluationPayload = {
  suggestedPa: 196,
  evidenceStatus: 'PARTIAL',
  careerAssessment: '完整生涯表现依据',
  honorAssessment: '已确认奖项和个人贡献',
  comparisonAssessment: '与同位置及标杆比较',
  evaluationReason: '综合证据建议196',
  sourceContext: {
    websitePa: { scope: 'PEAK', url: 'https://example.com/player', note: '版本与同源关系' }
  }
};

test('保存建议保留正式值、初始值及原始来源说明', async () => {
  const { state, service } = fixture();
  const result = await service.updatePaEvaluation('player', proposal);
  assert.equal(state.pa, 197);
  assert.equal(state.history.length, 0);
  assert.equal(result.evaluation?.suggestedPa, 196);
  assert.equal(result.evaluation?.initialPa, 197);
  assert.equal(result.evaluation?.sourceContext?.websitePa?.scope, 'PEAK');
});

test('采用已评定建议后自动确认并记录一次，重复采用不重复记账', async () => {
  const { state, service } = fixture();
  await service.updatePaEvaluation('player', { ...proposal, applySuggestedPa: true });
  assert.equal(state.pa, 196);
  assert.equal(state.history.length, 1);
  assert.equal(state.evaluation.evidenceStatus, 'VERIFIED');
  await service.updatePaEvaluation('player', { applySuggestedPa: true });
  assert.equal(state.history.length, 1);
  assert.equal(state.evaluation.initialPa, 197);
});

test('无建议、无理由或缺少比较依据不能采用或标记已确认', async () => {
  for (const invalid of [
    { ...proposal, suggestedPa: null },
    { ...proposal, evaluationReason: '' },
    { ...proposal, comparisonAssessment: '' }
  ]) {
    const { state, service } = fixture();
    await assert.rejects(
      service.updatePaEvaluation('player', { ...invalid, applySuggestedPa: true })
    );
    assert.equal(state.pa, 197);
    assert.equal(state.history.length, 0);
    await assert.rejects(
      service.updatePaEvaluation('player', { ...invalid, evidenceStatus: 'VERIFIED' })
    );
  }
});

test('从未评定保存完整建议自动成为已评定，确认相同 PA 不生成调整记录', async () => {
  const { state, service } = fixture();
  await service.updatePaEvaluation('player', {
    ...proposal,
    suggestedPa: 197,
    evidenceStatus: 'UNREVIEWED'
  });
  assert.equal(state.evaluation.evidenceStatus, 'PARTIAL');
  await service.updatePaEvaluation('player', { applySuggestedPa: true });
  assert.equal(state.evaluation.evidenceStatus, 'VERIFIED');
  assert.equal(state.pa, 197);
  assert.equal(state.history.length, 0);
});

test('缺少来源凭证不阻塞评定或确认', async () => {
  const { state, service } = fixture();
  await service.updatePaEvaluation('player', {
    ...proposal,
    sourceContext: {},
    applySuggestedPa: true
  });
  assert.equal(state.evaluation.evidenceStatus, 'VERIFIED');
  assert.equal(state.pa, 196);
});

test('录入列固定展示，未调整显示初始值，不显示建议值', async () => {
  const { service } = fixture();
  await service.updatePaEvaluation('player', proposal);
  const result = await service.findPaAdjustments({});
  assert.deepEqual(
    result.columns.map((column) => column.label),
    ['初始', '录入']
  );
  assert.equal(result.items[0].initialPa, 197);
  assert.equal(result.items[0].values.input, 197);
});

test('后续采用只更新同一录入列，初始值不变', async () => {
  const { state, service } = fixture();
  await service.updatePaEvaluation('player', { ...proposal, applySuggestedPa: true });
  await service.updatePaEvaluation('player', { suggestedPa: 198, applySuggestedPa: true });
  assert.equal(state.history.length, 1);
  assert.equal(state.history[0].label, '录入');
  assert.equal(state.entries.length, 1);
  assert.equal(state.entries[0].pa, 198);
  const result = await service.findPaAdjustments({});
  assert.equal(result.items[0].initialPa, 197);
  assert.equal(result.items[0].values.input, 198);
});

test('手动录入批次复用录入列，其他命名批次仍独立展示', async () => {
  const { state, service } = fixture();
  await service.createPaAdjustmentBatch({
    label: '录入',
    items: [{ playerId: 'player', pa: 196 }]
  });
  await service.createPaAdjustmentBatch({
    label: '录入',
    items: [{ playerId: 'player', pa: 195 }]
  });
  assert.equal(state.history.length, 1);
  assert.equal(state.entries.length, 1);
  await service.createPaAdjustmentBatch({
    label: '战术调整',
    items: [{ playerId: 'player', pa: 194 }]
  });
  const result = await service.findPaAdjustments({});
  assert.deepEqual(
    result.columns.map((column) => column.label),
    ['初始', '录入', '战术调整']
  );
  assert.equal(result.items[0].values.input, 195);
  assert.equal(result.items[0].initialPa, 197);
  assert.equal(result.items[0].currentPa, 194);
});

test('录入记录更新失败时，已有正式值和录入值一起回滚', async () => {
  const { state, service } = fixture(true);
  state.history.push({ id: 'existing-input', label: '录入', createdAt: new Date() });
  state.entries.push({ batchId: 'existing-input', playerId: 'player', pa: 197 });
  await assert.rejects(
    service.updatePaEvaluation('player', { ...proposal, applySuggestedPa: true })
  );
  assert.equal(state.pa, 197);
  assert.equal(state.entries[0].pa, 197);
  assert.equal(state.evaluation.suggestedPa, null);
});

test('越界、非整数和非法来源链接被拒绝', async () => {
  const { service } = fixture();
  for (const suggestedPa of [201, -1, 197.5]) {
    await assert.rejects(service.updatePaEvaluation('player', { ...proposal, suggestedPa }));
  }
  assert.throws(() =>
    parsePaSourceContext({ websitePa: { scope: 'CAREER', url: 'javascript:alert(1)', note: '' } })
  );
  assert.throws(() => parsePaSourceContext({ unrecognized: {} }));
});

test('调整记录写入失败时正式值与建议保存一同回滚', async () => {
  const { state, service } = fixture(true);
  await assert.rejects(
    service.updatePaEvaluation('player', { ...proposal, applySuggestedPa: true }),
    /history unavailable/
  );
  assert.equal(state.pa, 197);
  assert.equal(state.evaluation.suggestedPa, null);
  assert.equal(state.history.length, 0);
});
