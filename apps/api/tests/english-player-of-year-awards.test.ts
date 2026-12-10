import assert from 'node:assert/strict';
import test from 'node:test';
import { AwardsService } from '../src/awards/awards.service.js';
import { resolveAwardCompetition } from '../src/awards/award-competition-history.js';
import { AwardRulesService } from '../src/award-rules/award-rules.service.js';
import { DEFAULT_AWARD_RULES } from '../src/award-rules/default-award-rules.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import { PlayersService } from '../src/players/players.service.js';

const pfa = 'PFA_PLAYERS_PLAYER_OF_THE_YEAR';
const fwa = 'FWA_FOOTBALLER_OF_THE_YEAR';
const lineup = 'PFA_ENGLISH_TOP_FLIGHT_TEAM_OF_THE_YEAR';
const legacyLineup = 'PFA_ENGLAND_FIRST_DIVISION_TEAM_OF_THE_YEAR';

test('PFA、FWA及顶级联赛阵容允许两个历史联赛届次，低级别阵容和其他赛事不放宽', async () => {
  for (const code of [pfa, fwa, lineup, 'PFA_CHAMPIONSHIP_TEAM_OF_THE_YEAR']) {
    for (const competitionCode of [
      'ENGLAND_FIRST_DIVISION',
      'ENGLAND_PREMIER_LEAGUE',
      'ENGLAND_SECOND_DIVISION',
      'SPAIN_LA_LIGA'
    ]) {
      const modern = competitionCode === 'ENGLAND_PREMIER_LEAGUE';
      const service = new AwardsService({
        award: {
          findUnique: async () => ({ code, competitionId: 'premier', category: '国联一级综合奖' })
        },
        competitionEdition: {
          findUnique: async () => ({
            competitionId: modern ? 'premier' : 'other',
            competition: { code: competitionCode }
          })
        }
      } as unknown as PrismaService);
      const result = service['assertCompetitionEditionMatchesAward']('award', 'edition');
      if (
        modern ||
        (code !== 'PFA_CHAMPIONSHIP_TEAM_OF_THE_YEAR' &&
          competitionCode === 'ENGLAND_FIRST_DIVISION')
      ) {
        await assert.doesNotReject(result);
      } else {
        await assert.rejects(result, /奖项届次绑定的赛事届次与奖项所属赛事不一致/);
      }
    }
  }
});

const modernCompetition = {
  id: 'premier',
  code: 'ENGLAND_PREMIER_LEAGUE',
  name: '英超',
  targetType: 'CLUB',
  scopeType: 'COUNTRY',
  category: '国内',
  level: '一级',
  format: '联赛',
  countryId: 'modern-country',
  confederationId: null,
  scopeConfederations: [],
  scopeCountries: [],
  editions: []
};
const oldCompetition = {
  ...modernCompetition,
  id: 'first-division',
  code: 'ENGLAND_FIRST_DIVISION',
  countryId: 'old-country'
};

function recipient(code: string, season: string, historical: boolean, bindEdition = true) {
  const competition = historical ? oldCompetition : modernCompetition;
  const competitionEditionId = bindEdition ? `${competition.id}-${season}` : null;
  const isLineup = code === lineup || code === legacyLineup;
  return {
    id: `${code}-${season}`,
    playerId: 'player',
    rank: isLineup ? null : 1,
    placement: isLineup ? '入选' : '第一名',
    externalUrl: null,
    edition: {
      name: season,
      season,
      year: Number(season.slice(0, 4)) + 1,
      month: null,
      externalUrl: null,
      competitionEditionId,
      competitionEdition: bindEdition
        ? {
            id: competitionEditionId,
            year: Number(season.slice(0, 4)) + 1,
            quantity: null,
            championShare: null,
            competition
          }
        : null,
      award: {
        id: code,
        code,
        name: code,
        shortName: null,
        scopeType: 'LEAGUE',
        category: isLineup ? '国联二级阵容奖' : '国联一级综合奖',
        countryId: null,
        confederationId: null,
        competitionId: code === legacyLineup ? oldCompetition.id : modernCompetition.id,
        competition: code === legacyLineup ? oldCompetition : modernCompetition,
        sortOrder: code === pfa ? 7120 : 7130
      }
    }
  };
}

test('历史届次使用实际赛事系数；同季PFA、FWA只取最高，跨赛季累计且条数不丢失', async () => {
  const recipients = [
    recipient(pfa, '1985-86', true),
    recipient(fwa, '1985-86', true),
    recipient(pfa, '1994-95', false),
    recipient(fwa, '2004-05', false, false)
  ];
  const rules = DEFAULT_AWARD_RULES.map((rule) => ({
    ...rule,
    rank: rule.rank ?? null,
    placement: rule.placement ?? null
  }));
  // 不同系数用来捕捉误用本体默认赛事的问题，真实两级英格兰顶级联赛均沿用现有系数。
  const honorRules = [
    {
      targetType: 'CLUB',
      scopeType: 'COUNTRY',
      category: '国内',
      level: '一级',
      format: '联赛',
      qualityCoefficient: 1,
      conversionType: 'NONE',
      sortOrder: 0,
      coefficients: [{ countryId: 'old-country', confederationId: null, coefficient: 0.5 }]
    }
  ];
  let saved: { honorScore: number; awardCount: number; topAwardCount: number } | undefined;
  const prisma = {
    player: {
      findMany: async () => [{ id: 'player' }],
      update: async ({ data }: { data: NonNullable<typeof saved> }) => {
        saved = data;
      }
    },
    awardRule: { findMany: async () => rules, upsert: async () => undefined },
    honorRule: { findMany: async () => honorRules },
    awardRecipient: { findMany: async () => recipients },
    playerHonor: { findMany: async () => [] },
    $transaction: async (values: Promise<unknown>[]) => Promise.all(values)
  } as unknown as PrismaService;
  await new AwardRulesService(prisma).recalculate();
  assert.deepEqual(saved, { honorScore: 7.5, awardCount: 4, topAwardCount: 0 });
  const player = {
    id: 'player',
    uid: 'player',
    careers: [],
    teamHonors: [],
    honors: [],
    awardRecipients: recipients
  };
  const service = new PlayersService(prisma);
  const row = service['buildPlayerHonorSummaryRow'](
    player as never,
    rules as never,
    honorRules as never
  );
  assert.equal(row.personalAwardScore, 7.5);
  assert.equal(row.awardCount, 4);
  assert.deepEqual(row.scoreDetails.domesticLeagueAward.map((d) => d.score).sort(), [0, 1.5, 3, 3]);
  const list = service['buildPlayerHonorListRow'](
    player as never,
    rules as never,
    honorRules as never
  );
  assert.match(list.cells.domesticLeagueAward.text, /1985-86/);
  assert.match(list.cells.domesticLeagueAward.text, /1994-95/);
});

test('无关联届次回退到默认赛事，普通奖项的赛事逻辑保持不变', () => {
  assert.equal(
    resolveAwardCompetition(
      { code: lineup, competition: modernCompetition },
      { competition: oldCompetition }
    ),
    oldCompetition
  );
  assert.equal(
    resolveAwardCompetition({ code: pfa, competition: modernCompetition }, null),
    modernCompetition
  );
  assert.equal(
    resolveAwardCompetition(
      { code: pfa, competition: modernCompetition },
      { competition: oldCompetition }
    ),
    oldCompetition
  );
  assert.equal(
    resolveAwardCompetition(
      { code: 'OTHER_AWARD', competition: modernCompetition },
      { competition: oldCompetition }
    ),
    modernCompetition
  );
});

test('阵容合并前后每次入选2分，同届射手奖折半，后台重算与矩阵分值一致', async () => {
  const rules = DEFAULT_AWARD_RULES.map((rule) => ({
    ...rule,
    rank: rule.rank ?? null,
    placement: rule.placement ?? null
  }));
  const topScorer = recipient('ENGLAND_FIRST_DIVISION_TOP_SCORER', '1985-86', true);
  topScorer.placement = '最佳射手';
  topScorer.edition.award.category = '国联二级专项奖';
  topScorer.edition.award.competition = oldCompetition;
  topScorer.edition.award.competitionId = oldCompetition.id;
  for (const historicalCode of [legacyLineup, lineup]) {
    const recipients = [
      recipient(historicalCode, '1985-86', true),
      topScorer,
      recipient(lineup, '1994-95', false)
    ];
    let saved: { honorScore: number; awardCount: number; topAwardCount: number } | undefined;
    const prisma = {
      player: {
        findMany: async () => [{ id: 'player' }],
        update: async ({ data }: { data: NonNullable<typeof saved> }) => {
          saved = data;
        }
      },
      awardRule: { findMany: async () => rules, upsert: async () => undefined },
      honorRule: { findMany: async () => [] },
      awardRecipient: { findMany: async () => recipients },
      playerHonor: { findMany: async () => [] },
      $transaction: async (values: Promise<unknown>[]) => Promise.all(values)
    } as unknown as PrismaService;
    await new AwardRulesService(prisma).recalculate();
    assert.deepEqual(saved, { honorScore: 5, awardCount: 3, topAwardCount: 0 });
    const row = new PlayersService(prisma)['buildPlayerHonorSummaryRow'](
      {
        id: 'player',
        uid: 'player',
        careers: [],
        teamHonors: [],
        honors: [],
        awardRecipients: recipients
      } as never,
      rules as never,
      []
    );
    assert.equal(row.personalAwardScore, 5);
    assert.deepEqual(row.scoreDetails.domesticLeagueAward.map((d) => d.score).sort(), [1, 2, 2]);
  }
});
