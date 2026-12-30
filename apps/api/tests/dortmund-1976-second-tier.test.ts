import assert from 'node:assert/strict';
import test from 'node:test';
import { ClubsService } from '../src/clubs/clubs.service.js';
import { GERMANY_2_BUNDESLIGA_PATCHES as patches } from '../src/scripts/data/competition-patches/club/domestic/germany-2-bundesliga.js';

test('北区冠军未入库时仍保留多特蒙德亚军，不把升级附加赛重复记荣誉', () => {
  const editions = patches.filter((row) => row.name === '1975-76 北区');
  assert.equal(editions.length, 1);
  const edition = editions[0];
  assert.equal(edition.season, '1975-76');
  assert.equal(edition.year, 1976);
  assert.equal(edition.championGroupKey, '1975-76');
  assert.equal(edition.championShare, 2);
  assert.deepEqual(
    edition.standings.map((row) => [row.placement, row.clubName]),
    [['RUNNER_UP', '多特蒙德']]
  );
  assert.match(edition.remark!, /北区第二/);
  assert.match(edition.remark!, /不另计一次亚军/);
  assert.equal(
    patches
      .filter((row) => row.season === '1975-76')
      .flatMap((row) => row.standings)
      .filter((row) => row.clubName === '多特蒙德').length,
    1
  );
});

test('沿用德国二级联赛系数，分区亚军计0.8分而不按冠军规则折半', () => {
  const competition = {
    code: 'GERMANY_2_BUNDESLIGA',
    targetType: 'CLUB',
    scopeType: 'COUNTRY',
    category: '国内',
    level: '二级',
    format: '联赛',
    countryId: 'germany',
    confederationId: null,
    scopeCountries: [],
    scopeConfederations: [],
    editions: []
  };
  const rule = {
    ...competition,
    name: '俱乐部国内二级联赛',
    sortOrder: 200,
    championScore: 2,
    runnerUpScore: 0.8,
    thirdPlaceScore: 0.5,
    baseScore: 2,
    placementScope: 'LEAGUE_TOP_THREE',
    conversionType: 'NONE',
    qualityCoefficient: 0.5,
    coefficients: [{ countryId: 'germany', coefficient: 1 }]
  };
  const service = new ClubsService({} as never, {} as never);
  const result = service['resolveHonorSummaryScore'](
    [rule] as never,
    competition as never,
    'RUNNER_UP',
    1976,
    null,
    2,
    'FINAL_ONLY'
  );
  assert.equal(result?.score, 0.8);
  assert.equal(result?.qualityCoefficient, 1);
  assert.equal(result?.conversionCoefficient, 1);
});
