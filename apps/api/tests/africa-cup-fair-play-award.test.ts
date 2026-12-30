import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AwardScopeType,
  AwardTargetType,
  CompetitionScopeType,
  CompetitionTargetType,
  HonorRuleConversionType,
  HonorRulePlacementScope
} from '@prisma/client';
import {
  EVENT_TEAM_BONUS_COMPETITION_CODES,
  resolveTeamBonusScore,
  type CompetitionForTeamBonusScoring,
  type HonorRuleForTeamBonusScoring
} from '../src/honor-rules/team-bonus-scoring.js';
import {
  AFRICA_CUP_FAIR_PLAY_CODE as code,
  AFRICA_CUP_FAIR_PLAY_RESULTS as results,
  AFRICA_CUP_FAIR_PLAY_COUNTRIES as countries,
  AFRICA_CUP_FAIR_PLAY_COVERAGE as coverage
} from '../src/scripts/data/africa-cup-fair-play-award.js';
import { AFRICA_CUP_RESULTS } from '../src/scripts/data/competition-results/national-team/confederation/africa-cup.js';

const competition: CompetitionForTeamBonusScoring = {
  code: 'AFRICA_CUP',
  targetType: CompetitionTargetType.COUNTRY,
  scopeType: CompetitionScopeType.CONFEDERATION,
  category: '洲际',
  level: '一级',
  format: '杯赛',
  confederationId: 'CAF',
  countryId: null,
  scopeConfederations: [],
  scopeCountries: [],
  editions: AFRICA_CUP_RESULTS.map(({ year, quantity }) => ({ year, quantity }))
};
const honorRule: HonorRuleForTeamBonusScoring = {
  targetType: CompetitionTargetType.COUNTRY,
  scopeType: CompetitionScopeType.CONFEDERATION,
  category: '洲际',
  level: '一级',
  format: '杯赛',
  placementScope: HonorRulePlacementScope.TOP_FOUR,
  conversionType: HonorRuleConversionType.FREQUENCY_SCALE,
  qualityCoefficient: 1,
  coefficients: [{ confederationId: 'CAF', countryId: null, coefficient: 0.65 }]
};

test('非洲杯公平竞赛团队奖按当届规模换算，早期16队与扩军24队均不回退为1分', () => {
  assert.ok(EVENT_TEAM_BONUS_COMPETITION_CODES.includes('AFRICA_CUP'));
  for (const year of [2012, 2017, 2019, 2025]) {
    const detail = resolveTeamBonusScore({
      rule: {
        targetType: AwardTargetType.COUNTRY,
        scopeType: null,
        category: '公平竞赛奖',
        placement: null,
        rank: null,
        baseScore: 1,
        coefficient: 1
      },
      recipient: {
        rank: 1,
        placement: '获奖',
        edition: {
          year,
          award: {
            code,
            targetType: AwardTargetType.COUNTRY,
            scopeType: AwardScopeType.CONFEDERATION,
            category: '公平竞赛奖'
          }
        }
      },
      honorRules: [honorRule],
      competitionMap: new Map([['AFRICA_CUP', competition]])
    });
    assert.ok(Math.abs(detail.rawScore - (year < 2019 ? 0.2925 : 0.325)) < 1e-10);
    assert.equal(detail.score, year < 2019 ? 0.29 : 0.33);
  }
});

test('获奖名单为7届6国，延迟举办仍归原届次，2013不凭个人奖生成国家记录', () => {
  assert.deepEqual(
    results.map((row) => row.year),
    [2012, 2015, 2017, 2019, 2021, 2023, 2025]
  );
  assert.equal(new Set(results.map((row) => row.country)).size, 6);
  assert.equal(results.filter((row) => row.country === '塞内加尔').length, 2);
  for (const row of results) {
    assert.equal(countries.filter((country) => country.name === row.country).length, 1);
    assert.ok(row.externalUrl.startsWith('https://'));
    assert.ok(row.remark.length > 30);
  }
  assert.match(results.find((row) => row.year === 2021)!.remark, /2022举行.*归档为2021/);
  assert.match(results.find((row) => row.year === 2023)!.remark, /2024举行.*归档为2023/);
  assert.match(coverage, /2013.*未颁发/);
  assert.match(coverage, /不标全历史完整/);
});
