import 'reflect-metadata';
import assert from 'node:assert/strict';
import test from 'node:test';
import { AwardScopeType, AwardTargetType, type TeamHonorRule } from '@prisma/client';
import { AwardsService } from '../src/awards/awards.service.js';
import { CountriesService } from '../src/countries/countries.service.js';
import { ClubsService } from '../src/clubs/clubs.service.js';
import { CatalogStatsService } from '../src/common/catalog-stats.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import { HonorRulesService } from '../src/honor-rules/honor-rules.service.js';
import { resolveTeamBonusScore } from '../src/honor-rules/team-bonus-scoring.js';
import {
  CAF_TEAM_AWARD_RESULTS as results,
  CAF_TEAM_AWARD_COUNTRIES as countries,
  CAF_TEAM_AWARD_URL,
  CAF_TEAM_AWARD_RSSSF_URL,
  cafTeamAwardPlacement,
  cafTeamAwardSource,
  cafTeamAwardEditionRemark
} from '../src/scripts/data/caf-national-team-of-the-year.js';

test('非洲年度最佳国家队统一历史获奖，只有最终获奖者；青年队仅展示', () => {
  assert.deepEqual(
    results.map((row) => row.year),
    Array.from({ length: 47 }, (_, i) => 1980 + i).filter((year) => ![2020, 2021].includes(year))
  );
  assert.equal(results.filter((row) => row.team === '成年队').length, 44);
  assert.equal(countries.length, 14);
  assert.deepEqual(
    results.filter((row) => row.country === '阿尔及利亚').map((row) => row.year),
    [1980, 1981, 1982, 1991, 2009, 2014, 2019]
  );
  assert.equal(results.filter((row) => row.country === '喀麦隆').length, 7);
  assert.equal(results.filter((row) => row.country === '尼日利亚').length, 3);
  const youth = results.filter((row) => row.team !== '成年队');
  assert.equal(youth.length, 1);
  assert.equal(youth[0].country, '摩洛哥');
  assert.equal(youth[0].year, 2025);
  assert.equal(cafTeamAwardPlacement(youth[0]), '获奖（U20青年队，仅展示）');
  assert.equal(results.find((row) => row.year === 2013)!.country, '尼日利亚');
  for (const row of results) {
    assert.ok(cafTeamAwardSource(row).startsWith('https://'));
    assert.equal(countries.filter((country) => country.name === row.country).length, 1);
    assert.match(
      cafTeamAwardEditionRemark(row),
      row.year < 2004 ? /《法国足球》历史评选阶段/ : /CAF评选阶段/
    );
    if (row.year >= 2013)
      assert.ok(cafTeamAwardSource(row).startsWith('https://www.cafonline.com/'));
  }
  for (const year of [1990, 1991]) {
    const row = results.find((row) => row.year === year)!;
    assert.equal(cafTeamAwardSource(row), CAF_TEAM_AWARD_URL);
    assert.match(cafTeamAwardEditionRemark(row), /RSSSF本年留空，尚未交叉确认/);
  }
  const disputed = results.find((row) => row.year === 1992)!;
  assert.equal(disputed.country, '科特迪瓦');
  assert.match(cafTeamAwardEditionRemark(disputed), /RSSSF另列科特迪瓦与尼日利亚共同获奖/);
  assert.equal(cafTeamAwardSource(results[0]), CAF_TEAM_AWARD_RSSSF_URL);
  assert.match(cafTeamAwardEditionRemark(youth[0]), /仅展示0分/);
});

async function defaults() {
  const rules: TeamHonorRule[] = [];
  const prisma = {
    teamHonorRule: {
      upsert: async ({ create, update }: { create: unknown; update: unknown }) => {
        assert.deepEqual(create, update);
        rules.push(create as TeamHonorRule);
      }
    }
  } as unknown as PrismaService;
  const service = new HonorRulesService(prisma, new CatalogStatsService(prisma));
  await service['ensureDefaultTeamHonorRules']();
  return rules.sort((a, b) => a.sortOrder - b.sortOrder);
}

function recipient(scopeType = AwardScopeType.CONFEDERATION, placement = '获奖') {
  return {
    id: `${scopeType}-${placement}`,
    targetType: AwardTargetType.COUNTRY,
    countryId: 'morocco',
    rank: 1,
    placement,
    remark: null,
    externalUrl: null,
    edition: {
      name: '2025',
      year: 2025,
      season: '2025',
      externalUrl: null,
      award: {
        id: 'award',
        code: 'CAF_MENS_NATIONAL_TEAM_OF_THE_YEAR',
        name: '非洲年度最佳国家队',
        targetType: AwardTargetType.COUNTRY,
        scopeType,
        category: '年度最佳团队',
        externalUrl: null
      }
    }
  };
}

test('运行时默认、目录、详情与重算均为全球2分、洲际1分，青年队仅展示0分', async () => {
  const rules = await defaults();
  const prisma = {} as PrismaService;
  const honorService = new HonorRulesService(prisma, new CatalogStatsService(prisma));
  const awardService = new AwardsService(prisma);
  const countryService = new CountriesService(prisma, new CatalogStatsService(prisma));
  for (const [scope, placement, expected] of [
    [AwardScopeType.WORLD, '获奖', 2],
    [AwardScopeType.MEDIA, '获奖', 2],
    [AwardScopeType.CONFEDERATION, '获奖', 1],
    [AwardScopeType.CONFEDERATION, '获奖（U20青年队，仅展示）', 0],
    [AwardScopeType.CONFEDERATION, '获奖（U23国奥队，仅展示）', 0]
  ] as const) {
    const row = recipient(scope, placement);
    const match = {
      ...row,
      scopeType: scope,
      category: '年度最佳团队'
    };
    for (const rule of [
      honorService['findMatchingTeamRule'](rules, match),
      countryService['findMatchingTeamHonorRule'](rules as never, match)
    ]) {
      assert.ok(rule);
      assert.equal(
        resolveTeamBonusScore({ rule, recipient: row, honorRules: [], competitionMap: new Map() })
          .score,
        expected
      );
    }
    const award = { ...row.edition.award, editions: [], competition: null };
    assert.equal(
      awardService['resolveAwardListScore'](award as never, [], rules as never, [], new Map(), {
        rank: 1,
        placement
      }).score,
      expected
    );
  }
  assert.equal(
    honorService['findMatchingTeamRule'](rules, {
      targetType: AwardTargetType.COUNTRY,
      scopeType: AwardScopeType.CONFEDERATION,
      category: '年度最佳团队',
      placement: '提名',
      rank: 2
    }),
    undefined
  );
  assert.equal(
    rules.find((rule) => 'code' in rule && rule.code === 'COUNTRY_FAIR_PLAY')?.baseScore,
    1
  );
  assert.equal(
    rules.find((rule) => 'code' in rule && rule.code === 'COUNTRY_WORLD_ANNUAL_RANKING_1')
      ?.baseScore,
    1
  );
});

test('青年队仍在国家附加荣誉明细中展示，但不增加分数；俱乐部媒体奖为2分', async () => {
  const rules = await defaults();
  const rows = [recipient(), recipient(AwardScopeType.CONFEDERATION, '获奖（U20青年队，仅展示）')];
  const prisma = {
    countrySuccessor: { findMany: async () => [] },
    teamHonorRule: { findMany: async () => rules },
    awardRecipient: { findMany: async () => rows },
    honorRule: { findMany: async () => [] },
    competition: { findMany: async () => [] }
  } as unknown as PrismaService;
  const countryService = new CountriesService(prisma, new CatalogStatsService(prisma));
  const details = (await countryService['getCountryBonusHonorDetailMap'](['morocco'])).get(
    'morocco'
  )!;
  assert.equal(details.length, 2);
  assert.deepEqual(
    details.map((row) => row.score),
    [1, 0]
  );
  assert.match(details[1].placement!, /U20青年队/);
  const clubService = new ClubsService(prisma, new CatalogStatsService(prisma));
  const rule = clubService['findMatchingTeamHonorRule'](rules as never, {
    targetType: AwardTargetType.CLUB,
    scopeType: AwardScopeType.MEDIA,
    category: '年度最佳团队',
    placement: '获奖',
    rank: 1
  });
  assert.equal(rule?.baseScore, 2);
  assert.equal(
    rules.some((row) => row.targetType === AwardTargetType.PLAYER),
    false
  );
});
