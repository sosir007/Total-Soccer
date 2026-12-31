import assert from 'node:assert/strict';
import test from 'node:test';
import {
  WAFU_NATIONS_CUP_COUNTRIES as countries,
  WAFU_NATIONS_CUP_EXPECTED_COUNTS as counts,
  WAFU_NATIONS_CUP_METADATA as metadata,
  WAFU_NATIONS_CUP_RESULTS as results,
  buildWafuNationsCupStandings as buildStandings
} from '../src/scripts/data/competition-results/national-team/confederation/wafu-nations-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('现代西非国家杯仅含五届实际完赛，不把旧赛事、取消届次或青年赛并入', () => {
  assert.deepEqual(
    results.map((row) => row.year),
    [2010, 2011, 2013, 2017, 2019]
  );
  assert.deepEqual(
    results.map((row) => row.quantity),
    [8, 5, 8, 16, 16]
  );
  assert.match(results.find((row) => row.year === 2011)!.remark!, /原定8队.*5个实际参赛队/);
  assert.match(metadata.notes!.join(' '), /2001.*2002.*2021.*不生成届次或荣誉/);
  assert.match(metadata.notes!.join(' '), /2005.*2008.*不并入/);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'wafu-nations-cup').length, 1);
});

test('2019安慰赛与四强不能生成季殿军，另四届按实际三四名赛归属', () => {
  const last = results.find((row) => row.year === 2019)!;
  assert.equal(last.mode, 'FINAL_ONLY');
  assert.deepEqual(
    buildStandings(last).map((row) => [row.placement, row.countryName]),
    [
      ['CHAMPION', '塞内加尔'],
      ['RUNNER_UP', '加纳']
    ]
  );
  assert.match(last.remark!, /几内亚.*安慰赛.*不作主赛事季军/);
  assert.deepEqual(
    results
      .filter((row) => row.year !== 2019)
      .map((row) =>
        buildStandings(row)
          .filter((s) => s.placement === 'THIRD_PLACE' || s.placement === 'FOURTH_PLACE')
          .map((s) => s.countryName)
      ),
    [
      ['加纳', '布基纳法索'],
      ['利比里亚', '加纳'],
      ['多哥', '贝宁'],
      ['尼日尔', '贝宁']
    ]
  );
  assert.ok(results.flatMap(buildStandings).every((row) => /不自动关联球员奖杯/.test(row.remark!)));
});

test('8国18条最终名次按其他二级2/1/0.6计17.4分，殿军不给分', () => {
  const rows = results.flatMap(buildStandings);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'];
  const scores: Record<string, number> = {
    CHAMPION: 2,
    RUNNER_UP: 1,
    THIRD_PLACE: 0.6,
    FOURTH_PLACE: 0
  };
  assert.equal(rows.length, 18);
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [5, 5, 4, 4]
  );
  assert.equal(countries.length, 8);
  for (const country of countries)
    assert.deepEqual(
      placements.map(
        (p) => rows.filter((row) => row.countryName === country.name && row.placement === p).length
      ),
      counts[country.name],
      country.name
    );
  assert.equal(Number(rows.reduce((sum, row) => sum + scores[row.placement], 0).toFixed(2)), 17.4);
  assert.deepEqual(counts['加纳'], [2, 1, 1, 1]);
  assert.deepEqual(counts['尼日利亚'], [1, 2, 0, 0]);
  assert.deepEqual(counts['塞内加尔'], [1, 2, 0, 0]);
});
