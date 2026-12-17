import assert from 'node:assert/strict';
import test from 'node:test';
import { CZECH_SUPER_CUP_PATCHES as editions } from '../src/scripts/data/competition-results/club/domestic/czech-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => editions.find((row) => row.year === year)!;

test('2012和2013不能把来源左列的联赛冠军误记为超级杯冠军，新增球队后全部关联', () => {
  assert.deepEqual(
    edition(2012).standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '奥洛莫茨'],
      ['RUNNER_UP', '利贝雷茨']
    ]
  );
  assert.deepEqual(
    edition(2013).standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '亚布洛内茨'],
      ['RUNNER_UP', '比尔森胜利']
    ]
  );
  assert.deepEqual(
    edition(2011).standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '比尔森胜利'],
      ['RUNNER_UP', '博莱斯拉夫']
    ]
  );
  assert.match(edition(2011).remark!, /点球4-2/);
});

test('仅六届自然年、每届两队，双冠递补只保留一组冠亚军且不混入跨国后继赛事', () => {
  assert.deepEqual(
    editions.map((row) => row.year),
    [2010, 2011, 2012, 2013, 2014, 2015]
  );
  assert.equal(editions.flatMap((row) => row.standings).length, 12);
  assert.match(edition(2014).remark!, /双冠.*递补/);
  assert.deepEqual(
    edition(2014).standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '布拉格斯巴达'],
      ['RUNNER_UP', '比尔森胜利']
    ]
  );
  for (const row of editions) {
    assert.equal(row.competitionCode, 'CZECH_SUPER_CUP');
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, String(row.year));
    assert.equal(row.quantity, 2);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.championGroupKey, null);
    assert.equal(row.championShare, null);
    assert.ok(row.externalUrl);
    assert.equal(
      new Set(row.standings.map((standing) => standing.placement)).size,
      row.standings.length
    );
    assert.ok(
      row.standings.every((standing) => ['CHAMPION', 'RUNNER_UP'].includes(standing.placement))
    );
  }
  assert.equal(COMPETITION_SEEDS.filter((seed) => seed.key === 'czech-super-cup').length, 1);
});
