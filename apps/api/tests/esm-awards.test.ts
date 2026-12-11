import assert from 'node:assert/strict';
import test from 'node:test';
import { AwardScopeType } from '@prisma/client';
import { DEFAULT_AWARD_RULES } from '../src/award-rules/default-award-rules.js';
import { AwardRulesService } from '../src/award-rules/award-rules.service.js';
import { withEsmScoringNote } from '../src/award-rules/esm-award-policy.js';
import { PlayersService } from '../src/players/players.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';

function recipient(playerId: string, year: number, code = 'ESM_TEAM_OF_THE_SEASON') {
  const ordinary = code === 'ONZE_DOR';
  return {
    id: `${playerId}-${code}-${year}`,
    playerId,
    rank: ordinary ? 1 : null,
    placement: ordinary ? '金奖' : '入选',
    externalUrl: null,
    edition: {
      name: `${year - 1}-${String(year).slice(-2)}`,
      year,
      season: `${year - 1}-${String(year).slice(-2)}`,
      month: null,
      externalUrl: null,
      competitionEdition: null,
      competitionEditionId: null,
      award: {
        code,
        name: code,
        shortName: null,
        externalUrl: null,
        scopeType: ordinary ? AwardScopeType.CONFEDERATION : AwardScopeType.MEDIA,
        category: ordinary ? '洲际一级综合奖' : '附加分',
        confederationId: 'UEFA',
        countryId: null,
        competitionId: null,
        competition: null,
        sortOrder: 4210
      }
    }
  };
}
const rules = DEFAULT_AWARD_RULES.map((r) => ({
  ...r,
  rank: r.rank ?? null,
  placement: r.placement ?? null
}));

test('ESM年度阵容每次1分，跨赛季累计，与其他独立奖项并存且不增加顶奖数', async () => {
  const recipients = [
    recipient('p', 2005),
    recipient('p', 2006),
    recipient('p', 2005, 'ONZE_TEAM_OF_THE_YEAR'),
    recipient('p', 2005, 'ONZE_DOR'),
    recipient('q', 1996)
  ];
  const saved = new Map<
    string,
    { honorScore: number; awardCount: number; topAwardCount: number }
  >();
  const prisma = {
    player: {
      findMany: async () => [{ id: 'p' }, { id: 'q' }],
      update: async ({
        where,
        data
      }: {
        where: { id: string };
        data: { honorScore: number; awardCount: number; topAwardCount: number };
      }) => saved.set(where.id, data)
    },
    awardRule: { findMany: async () => rules, upsert: async () => undefined },
    honorRule: { findMany: async () => [] },
    awardRecipient: { findMany: async () => recipients },
    playerHonor: { findMany: async () => [] },
    $transaction: async (values: Promise<unknown>[]) => Promise.all(values)
  } as unknown as PrismaService;
  await new AwardRulesService(prisma).recalculate();
  const service = new PlayersService(prisma);
  for (const [id, expected] of [
    ['p', 6],
    ['q', 1]
  ] as const) {
    assert.equal(saved.get(id)?.honorScore, expected);
    assert.equal(saved.get(id)?.topAwardCount, 0);
    const player = {
      id,
      uid: id,
      careers: [],
      teamHonors: [],
      honors: [],
      awardRecipients: recipients.filter((r) => r.playerId === id)
    };
    const summary = service['buildPlayerHonorSummaryRow'](player as never, rules as never, []);
    assert.equal(summary.personalAwardScore, expected);
    assert.equal(summary.scores.mediaAward, id === 'p' ? 2 : 1);
    assert.equal(summary.awardCount, saved.get(id)?.awardCount);
    const esm = summary.scoreDetails.mediaAward.filter(
      (d) => d.competitionName === 'ESM_TEAM_OF_THE_SEASON'
    );
    assert.equal(esm.length, id === 'p' ? 2 : 1);
    assert.ok(esm.every((d) => d.score === 1));
    const list = service['buildPlayerHonorListRow'](player as never, rules as never, []);
    if (id === 'p') assert.doesNotMatch(list.cells.continentalAward.text, /ESM/);
    else assert.match(list.cells.continentalAward.text, /ESM/);
    assert.equal(list.cells.mediaAward.items.length, 0);
  }
});

test('ESM展示归洲际，计分归媒体，政策备注追加保留来源且可重复执行', () => {
  const service = new PlayersService({} as PrismaService);
  const award = recipient('p', 1996).edition.award;
  assert.equal(service['resolveHonorListAwardDisplayColumn'](award as never), 'continentalAward');
  assert.equal(service['resolveHonorListAwardColumn'](award as never), 'mediaAward');
  const remark = withEsmScoringNote('历史核对来源，原先仅展示。');
  assert.ok(remark?.startsWith('历史核对来源，原先仅展示。'));
  assert.equal(withEsmScoringNote(remark), remark);
  assert.match(withEsmScoringNote(null)!, /每次入选1分/);
});
