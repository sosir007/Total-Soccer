import assert from 'node:assert/strict';
import test from 'node:test';
import { AwardScopeType } from '@prisma/client';
import { DEFAULT_AWARD_RULES } from '../src/award-rules/default-award-rules.js';
import { AwardRulesService } from '../src/award-rules/award-rules.service.js';
import { PlayersService } from '../src/players/players.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import {
  ONZE_TEAM_OF_THE_YEAR_CODE,
  selectNonScoringOnzeRecipientIds
} from '../src/award-rules/award-score-combination.js';

function recipient(playerId: string, code: string, year: number, rank: number | null = null) {
  const lineup = code === ONZE_TEAM_OF_THE_YEAR_CODE;
  return {
    id: `${playerId}-${code}-${year}`,
    playerId,
    rank,
    placement: lineup ? '入选' : rank === 1 ? '金奖' : rank === 2 ? '银奖' : '铜奖',
    externalUrl: null,
    edition: {
      name: `${year}年`,
      year,
      season: null,
      month: null,
      externalUrl: null,
      competitionEdition: null,
      competitionEditionId: null,
      award: {
        code,
        name: code,
        shortName: null,
        externalUrl: null,
        scopeType: lineup ? AwardScopeType.MEDIA : AwardScopeType.CONFEDERATION,
        category: lineup ? '附加分' : '洲际一级综合奖',
        confederationId: lineup ? null : 'UEFA',
        countryId: null,
        competitionId: null,
        competition: null,
        sortOrder: lineup ? 11110 : 4110
      }
    }
  };
}

test('Onze仅按同球员同届取高分，覆盖金银铜且不影响其他奖项、其他年份', async () => {
  const recipients = [
    recipient('maradona', 'ONZE_DOR', 1986, 1),
    recipient('maradona', ONZE_TEAM_OF_THE_YEAR_CODE, 1986),
    recipient('maradona', ONZE_TEAM_OF_THE_YEAR_CODE, 1989),
    recipient('gerrard', 'ONZE_DOR', 2005, 2),
    recipient('gerrard', ONZE_TEAM_OF_THE_YEAR_CODE, 2005),
    recipient('lineker', 'ONZE_DOR', 1986, 3),
    recipient('lineker', ONZE_TEAM_OF_THE_YEAR_CODE, 1986),
    recipient('lineker', ONZE_TEAM_OF_THE_YEAR_CODE, 1987),
    recipient('cabrini', ONZE_TEAM_OF_THE_YEAR_CODE, 1978),
    recipient('cabrini', 'OTHER_AWARD', 1978, 1)
  ];
  const ids = [...new Set(recipients.map((row) => row.playerId))];
  const rules = DEFAULT_AWARD_RULES.filter(
    (rule) => rule.category === '洲际一级综合奖' || rule.code === 'MEDIA_EXTRA_WHITELIST_SELECTED'
  ).map((rule) => ({ ...rule, rank: rule.rank ?? null, placement: rule.placement ?? null }));
  const saved = new Map<
    string,
    { honorScore: number; awardCount: number; topAwardCount: number }
  >();
  const prisma = {
    player: {
      findMany: async () => ids.map((id) => ({ id })),
      update: async ({
        where,
        data
      }: {
        where: { id: string };
        data: { honorScore: number; awardCount: number; topAwardCount: number };
      }) => {
        saved.set(where.id, data);
      }
    },
    awardRule: { findMany: async () => rules, upsert: async () => undefined },
    honorRule: { findMany: async () => [] },
    awardRecipient: { findMany: async () => recipients },
    playerHonor: { findMany: async () => [] },
    $transaction: async (values: Promise<unknown>[]) => Promise.all(values)
  } as unknown as PrismaService;
  await new AwardRulesService(prisma).recalculate();
  const detailService = new PlayersService(prisma);
  for (const [id, expected] of Object.entries({
    maradona: 5,
    gerrard: 2,
    lineker: 2.2,
    cabrini: 5
  })) {
    assert.equal(saved.get(id)?.honorScore, expected, `${id}后台重算`);
    assert.equal(saved.get(id)?.awardCount, recipients.filter((r) => r.playerId === id).length);
    assert.equal(saved.get(id)?.topAwardCount, 0);
    const player = {
      id,
      uid: id,
      awardRecipients: recipients.filter((r) => r.playerId === id),
      teamHonors: [],
      honors: []
    };
    const row = detailService['buildPlayerHonorSummaryRow'](player as never, rules as never, []);
    assert.equal(row.personalAwardScore, expected, `${id}详情和矩阵`);
    assert.equal(row.awardCount, saved.get(id)?.awardCount);
    const excluded = Object.values(row.scoreDetails)
      .flat()
      .filter((d) => d.combinationCoefficient === 0);
    if (id !== 'cabrini') {
      assert.equal(excluded.length, 1);
      assert.match(excluded[0].ruleName, /同年Onze/);
    }
  }
});

test('媒体阵容仅在荣誉清单回归正常栏目，计分和矩阵仍保留媒体附加分', () => {
  const service = new PlayersService({} as PrismaService);
  const recipients = [
    recipient('cabrini', ONZE_TEAM_OF_THE_YEAR_CODE, 1978),
    recipient('cabrini', 'GUERIN_SPORTIVO_SERIE_A_TEAM_OF_THE_YEAR', 1982),
    recipient('cabrini', 'GUERIN_SPORTIVO_WORLD_TEAM_OF_THE_YEAR', 1983),
    recipient('cabrini', 'CORRIERE_DELLO_SPORT_SERIE_A_TEAM_OF_THE_YEAR', 1962)
  ].map((r) => ({
    ...r,
    rank: null,
    placement: '入选',
    edition: {
      ...r.edition,
      award: { ...r.edition.award, scopeType: AwardScopeType.MEDIA, category: '附加分' }
    }
  }));
  const expected = ['continentalAward', 'domesticLeagueAward', 'worldAward', 'domesticLeagueAward'];
  for (const [index, record] of recipients.entries()) {
    assert.equal(
      service['resolveHonorListAwardDisplayColumn'](record.edition.award as never),
      expected[index]
    );
    assert.equal(
      service['resolveHonorListAwardColumn'](record.edition.award as never),
      'mediaAward'
    );
  }
  const player = {
    id: 'cabrini',
    uid: 'cabrini',
    careers: [],
    honors: [],
    teamHonors: [],
    awardRecipients: recipients
  };
  const rules = DEFAULT_AWARD_RULES.filter((r) => r.code === 'MEDIA_EXTRA_WHITELIST_SELECTED').map(
    (r) => ({ ...r, rank: r.rank ?? null, placement: r.placement ?? null })
  );
  const list = service['buildPlayerHonorListRow'](player as never, rules as never, []);
  assert.match(list.cells.continentalAward.text, /ONZE_TEAM_OF_THE_YEAR/);
  assert.match(list.cells.domesticLeagueAward.text, /GUERIN_SPORTIVO_SERIE_A/);
  assert.match(list.cells.domesticLeagueAward.text, /CORRIERE_DELLO_SPORT_SERIE_A/);
  assert.match(list.cells.worldAward.text, /GUERIN_SPORTIVO_WORLD/);
  assert.equal(list.cells.mediaAward.items.length, 0);
  const score = service['buildPlayerHonorSummaryRow'](player as never, rules as never, []);
  assert.equal(score.awardScore, 4);
  assert.equal(score.scores.mediaAward, 4);
  assert.equal(score.scores.worldAward, 0);
  assert.equal(score.scores.continentalAward, 0);
  assert.equal(score.scores.domesticLeagueAward, 0);
  const normal = recipient('p', 'ONZE_DOR', 1986, 1).edition.award;
  assert.equal(service['resolveHonorListAwardDisplayColumn'](normal as never), 'continentalAward');
});

test('荣誉清单排除仅展示奖项，同栏普通计分奖优先，其他栏目不受影响', () => {
  const service = new PlayersService({} as PrismaService);
  const rules = DEFAULT_AWARD_RULES.map((r) => ({
    ...r,
    rank: r.rank ?? null,
    placement: r.placement ?? null
  }));
  const media = recipient('p', ONZE_TEAM_OF_THE_YEAR_CODE, 1989);
  const ordinary = recipient('p', 'ONZE_DOR', 1986, 1);
  const displayOnly = recipient('p', 'DISPLAY_ONLY_AWARD', 1988);
  displayOnly.edition.award.category = null as never;
  const worldMedia = recipient('p', 'GUERIN_SPORTIVO_WORLD_TEAM_OF_THE_YEAR', 1983);
  worldMedia.rank = null;
  worldMedia.placement = '入选';
  worldMedia.edition.award.scopeType = AwardScopeType.MEDIA;
  worldMedia.edition.award.category = '附加分';
  const player = {
    id: 'p',
    uid: 'p',
    careers: [],
    honors: [],
    teamHonors: [],
    awardRecipients: [media, ordinary, displayOnly, worldMedia]
  };
  const list = service['buildPlayerHonorListRow'](player as never, rules as never, []);
  assert.match(list.cells.continentalAward.text, /ONZE_DOR/);
  assert.doesNotMatch(list.cells.continentalAward.text, /ONZE_TEAM_OF_THE_YEAR|DISPLAY_ONLY/);
  assert.match(list.cells.worldAward.text, /GUERIN_SPORTIVO_WORLD/);
  const mediaOnly = service['buildPlayerHonorListRow'](
    { ...player, awardRecipients: [media, displayOnly] } as never,
    rules as never,
    []
  );
  assert.match(mediaOnly.cells.continentalAward.text, /ONZE_TEAM_OF_THE_YEAR/);
  assert.doesNotMatch(mediaOnly.cells.continentalAward.text, /DISPLAY_ONLY/);
  const noScoring = service['buildPlayerHonorListRow'](
    { ...player, awardRecipients: [displayOnly] } as never,
    rules as never,
    []
  );
  assert.equal(noScoring.cells.continentalAward.text, '');
  const score = service['buildPlayerHonorSummaryRow'](player as never, rules as never, []);
  assert.equal(score.personalAwardScore, 6);
  assert.equal(score.awardCount, 4);
  const zeroRules = rules.map((rule) => ({ ...rule, baseScore: 0 }));
  const zero = service['buildPlayerHonorListRow'](player as never, zeroRules as never, []);
  assert.equal(zero.cells.continentalAward.text, '');
  assert.equal(zero.cells.worldAward.text, '');
});

test('缺失届次不合并，输入顺序不影响同年取高分', () => {
  const candidates = [
    {
      recipientId: 'xi',
      playerId: 'p',
      period: '1986年',
      score: 1,
      awardSortOrder: 1,
      awardCode: ONZE_TEAM_OF_THE_YEAR_CODE
    },
    {
      recipientId: 'bronze',
      playerId: 'p',
      period: '1986',
      score: 1.2,
      awardSortOrder: 2,
      awardCode: 'ONZE_DOR'
    },
    {
      recipientId: 'unknown',
      playerId: 'p',
      period: '-',
      score: 1,
      awardSortOrder: 1,
      awardCode: ONZE_TEAM_OF_THE_YEAR_CODE
    }
  ];
  assert.deepEqual([...selectNonScoringOnzeRecipientIds(candidates)], ['xi']);
  assert.deepEqual([...selectNonScoringOnzeRecipientIds([...candidates].reverse())], ['xi']);
});
