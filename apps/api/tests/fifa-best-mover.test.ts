import 'reflect-metadata';
import assert from 'node:assert/strict';
import test from 'node:test';
import { AwardScopeType, AwardTargetType, type TeamHonorRule } from '@prisma/client';
import { AwardsService } from '../src/awards/awards.service.js';
import { CatalogStatsService } from '../src/common/catalog-stats.service.js';
import { CountriesService } from '../src/countries/countries.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import {
  FIFA_BEST_MOVER_CATEGORY as category,
  FIFA_BEST_MOVER_HONOR_RULES
} from '../src/honor-rules/annual-team-honor-rules.js';
import { HonorRulesService } from '../src/honor-rules/honor-rules.service.js';
import { resolveTeamBonusScore } from '../src/honor-rules/team-bonus-scoring.js';
import {
  FIFA_BEST_MOVER_CODE as code,
  FIFA_BEST_MOVER_COUNTRIES as countries,
  FIFA_BEST_MOVER_RESULTS as results,
  fifaBestMoverSource,
  fifaBestMoverRecipientRemark,
  fifaBestMoverEditionRemark
} from '../src/scripts/data/fifa-best-mover-of-the-year.js';

test('年度最终榜连续到2025，2009并列第一不补第二名，1997关联正确历史国家', () => {
  assert.deepEqual(
    results.map((row) => row.year),
    Array.from({ length: 33 }, (_, i) => i + 1993)
  );
  const recipients = results.flatMap((row) => row.recipients);
  assert.equal(recipients.length, 99);
  assert.deepEqual(
    [1, 2, 3].map((rank) => recipients.filter((row) => row.rank === rank).length),
    [34, 32, 33]
  );
  assert.equal(countries.length, 71);
  for (const row of recipients)
    assert.equal(
      countries.filter((country) => country.sourceCountryName === row.sourceCountryName).length,
      1
    );
  const tie = results.find((row) => row.year === 2009)!;
  assert.deepEqual(
    tie.recipients.map((row) => [row.sourceCountryName, row.rank]),
    [
      ['Brazil', 1],
      ['Algeria', 1],
      ['Slovenia', 3]
    ]
  );
  assert.match(fifaBestMoverEditionRemark(2009), /第二名空缺/);
  const historical = results.find((row) => row.year === 1997)!.recipients[0];
  const entity = countries.find((row) => row.sourceCountryName === historical.sourceCountryName)!;
  assert.equal(entity.name, '塞尔维亚和黑山');
  assert.equal(entity.isHistorical, true);
  assert.match(fifaBestMoverRecipientRemark(historical), /南斯拉夫联盟共和国/);
  assert.equal(results.find((row) => row.year === 2021)!.recipients[0].pointsGained, 130.32);
  assert.equal(results.find((row) => row.year === 2016)!.recipients[0].sourceCountryName, 'France');
  for (const row of results) assert.ok(fifaBestMoverSource(row.year).startsWith('https://'));
  assert.throws(() => fifaBestMoverSource(2026));
});

async function defaults() {
  const rules: TeamHonorRule[] = [];
  const prisma = {
    teamHonorRule: {
      upsert: async ({ create }: { create: unknown }) => {
        rules.push(create as TeamHonorRule);
      }
    }
  } as unknown as PrismaService;
  const service = new HonorRulesService(prisma, new CatalogStatsService(prisma));
  await service['ensureDefaultTeamHonorRules']();
  return rules.sort((a, b) => a.sortOrder - b.sortOrder);
}

function recipient(rank: number, countryId = 'country') {
  return {
    id: `recipient-${countryId}-${rank}`,
    countryId,
    targetType: AwardTargetType.COUNTRY,
    placement: ['第一名', '第二名', '第三名'][rank - 1],
    rank,
    remark: null,
    externalUrl: null,
    edition: {
      name: '2009',
      year: 2009,
      season: '2009',
      externalUrl: null,
      award: {
        id: 'award',
        code,
        name: '国际足联年度最佳进步奖',
        targetType: AwardTargetType.COUNTRY,
        scopeType: AwardScopeType.WORLD,
        category,
        externalUrl: null
      }
    }
  };
}

test('默认规则、奖项目录、国家详情及重算按同一分支计分，与其他年度奖隔离', async () => {
  const rules = await defaults();
  const prisma = {} as PrismaService;
  const honorService = new HonorRulesService(prisma, new CatalogStatsService(prisma));
  const awardService = new AwardsService(prisma);
  const countryService = new CountriesService(prisma, new CatalogStatsService(prisma));
  for (const [rank, score] of [
    [1, 1],
    [2, 0.5],
    [3, 0.3]
  ]) {
    const row = recipient(rank);
    const match = { ...row, category, scopeType: AwardScopeType.WORLD };
    for (const rule of [
      honorService['findMatchingTeamRule'](rules, match),
      countryService['findMatchingTeamHonorRule'](rules as never, match)
    ]) {
      assert.ok(rule);
      assert.equal(
        resolveTeamBonusScore({ rule, recipient: row, honorRules: [], competitionMap: new Map() })
          .score,
        score
      );
    }
    assert.equal(
      awardService['resolveAwardListScore'](
        { ...row.edition.award, competition: null, editions: [] } as never,
        [],
        rules as never,
        [],
        new Map(),
        { rank, placement: row.placement }
      ).score,
      score
    );
  }
  for (const targetType of [AwardTargetType.PLAYER, AwardTargetType.CLUB])
    assert.equal(
      honorService['findMatchingTeamRule'](rules, {
        ...recipient(1),
        category,
        scopeType: AwardScopeType.WORLD,
        targetType
      }),
      undefined
    );
  assert.equal(rules.find((row) => row.code === 'COUNTRY_WORLD_ANNUAL_RANKING_1')!.baseScore, 1);
  assert.equal(rules.find((row) => row.code === 'COUNTRY_MEDIA_TEAM_OF_THE_YEAR')!.baseScore, 2);
  assert.equal(
    rules.find((row) => row.code === 'COUNTRY_CONFEDERATION_TEAM_OF_THE_YEAR')!.baseScore,
    1
  );
  const summary = honorService['buildTeamHonorRuleSummaries'](rules).find(
    (row) => row.id === 'world-annual-best-mover-country'
  )!;
  assert.equal(summary.enabled, true);
  assert.match(summary.scoring, /1\.00.*0\.50.*0\.30/);
});

test('国家明细保留2009两条第一名，分别1分；FIFA积分增长不作为项目分数', async () => {
  const rules = FIFA_BEST_MOVER_HONOR_RULES;
  const rows = [recipient(1, 'brazil'), recipient(1, 'algeria'), recipient(3, 'slovenia')];
  const prisma = {
    countrySuccessor: { findMany: async () => [] },
    teamHonorRule: { findMany: async () => rules },
    awardRecipient: { findMany: async () => rows },
    honorRule: { findMany: async () => [] },
    competition: { findMany: async () => [] }
  } as unknown as PrismaService;
  const service = new CountriesService(prisma, new CatalogStatsService(prisma));
  const details = await service['getCountryBonusHonorDetailMap'](['brazil', 'algeria', 'slovenia']);
  assert.equal(details.get('brazil')![0].score, 1);
  assert.equal(details.get('algeria')![0].score, 1);
  assert.equal(details.get('slovenia')![0].score, 0.3);
  assert.equal(details.get('slovenia')![0].rank, 3);
  const allScores = results
    .flatMap((row) => row.recipients)
    .map(
      (row) =>
        resolveTeamBonusScore({
          rule: rules.find((rule) => rule.rank === row.rank)!,
          recipient: recipient(row.rank),
          honorRules: [],
          competitionMap: new Map()
        }).score
    );
  assert.equal(Math.round(allScores.reduce((sum, score) => sum + score, 0) * 100) / 100, 59.9);
});
