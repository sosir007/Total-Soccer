import assert from 'node:assert/strict';
import test from 'node:test';
import { CompetitionsService } from '../src/competitions/competitions.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import {
  COPA_MASTER_DE_CONMEBOL_CLUBS as clubs,
  COPA_MASTER_DE_CONMEBOL_CODE as code,
  COPA_MASTER_DE_CONMEBOL_METADATA as metadata,
  COPA_MASTER_DE_CONMEBOL_PATCHES as patches,
  COPA_MASTER_DE_CONMEBOL_PROFILE as profile,
  COPA_MASTER_DE_CONMEBOL_URL as url
} from '../src/scripts/data/competition-results/club/confederation/copa-master-de-conmebol.js';

test('南美足联大师杯独立建档，仅1996一届四队，不混入其他南美赛事', () => {
  assert.equal(code, 'COPA_MASTER_DE_CONMEBOL');
  assert.equal(profile.name, '南美足联大师杯');
  assert.equal(profile.englishName, 'Copa Master de CONMEBOL');
  assert.equal(profile.targetType, 'CLUB');
  assert.equal(profile.scopeType, 'CONFEDERATION');
  assert.equal(profile.category, '洲际');
  assert.equal(profile.level, '四级');
  assert.equal(profile.lifecycleStatus, 'DISCONTINUED');
  assert.equal(profile.dataComplete, true);
  assert.equal(profile.includeInStats, true);
  assert.equal(patches.length, 1);
  const [edition] = patches;
  assert.equal(edition.competitionCode, code);
  assert.equal(edition.year, 1996);
  assert.equal(edition.name, '1996');
  assert.equal(edition.season, '1996');
  assert.equal(edition.quantity, 4);
  assert.equal(edition.externalUrl, url);
  assert.equal(edition.championShare, null);
  assert.equal(edition.championGroupKey, null);
  assert.ok(metadata.sources.some((source) => source.url?.includes('rsssf.org/')));
});

test('只关联库内圣保罗冠军与米内罗竞技亚军，无季军赛不推定季殿军', () => {
  assert.deepEqual(
    clubs.map((club) => [club.uid, club.name]),
    [
      ['337', '圣保罗'],
      ['314', '米内罗竞技']
    ]
  );
  assert.equal(patches[0].standingMode, 'FINAL_ONLY');
  assert.deepEqual(patches[0].standings, [
    { placement: 'CHAMPION', clubName: '圣保罗' },
    { placement: 'RUNNER_UP', clubName: '米内罗竞技' }
  ]);
  assert.match(patches[0].remark!, /决赛圣保罗3-0米内罗竞技/);
  assert.match(patches[0].remark!, /无季军赛/);
});

test('洲际四级沿用南美系数，NONE规则不因四队规模误折减', async () => {
  const competition = {
    id: code,
    code,
    ...profile,
    confederationId: 'south-america',
    countryId: null,
    scopeConfederations: [{ confederation: { id: 'south-america' } }],
    scopeCountries: [],
    editions: patches
  };
  const rule = {
    code: 'CLUB_CONTINENTAL_LEVEL_4_CUP',
    targetType: 'CLUB',
    scopeType: 'CONFEDERATION',
    category: '洲际',
    level: '四级',
    format: '杯赛',
    confederationId: null,
    countryId: null,
    coefficients: [{ confederationId: 'south-america', countryId: null, coefficient: 0.8 }],
    qualityCoefficient: 1,
    placementScope: 'TOP_TWO',
    conversionType: 'NONE',
    baseScore: 2,
    championScore: 2,
    runnerUpScore: 1
  };
  const prisma = {
    competition: { findUnique: async () => competition },
    honorRule: { findMany: async () => [rule] }
  } as unknown as PrismaService;
  const result = await new CompetitionsService(prisma).findOne(code);
  assert.deepEqual(
    result.scoreBreakdown.map((row) => [row.label, row.score]),
    [
      ['冠军', 1.6],
      ['亚军', 0.8]
    ]
  );
});
