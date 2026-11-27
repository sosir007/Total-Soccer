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
    history: [] as unknown[]
  };
  const row = () => ({
    id: 'player',
    uid: 'test',
    chineseName: '测试球员',
    pa: state.pa,
    paEvaluation: state.evaluation
  });
  const models = {
    player: {
      findUnique: async () => row(),
      findUniqueOrThrow: async () => row(),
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
      create: async ({ data }: { data: unknown }) => {
        if (failHistory) throw new Error('history unavailable');
        state.history.push(data);
      }
    }
  };
  const prisma = {
    ...models,
    $transaction: async (run: (tx: typeof models) => Promise<void>) => {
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
