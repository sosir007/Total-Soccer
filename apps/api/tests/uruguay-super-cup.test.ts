import assert from 'node:assert/strict';
import test from 'node:test';
import { URUGUAY_SUPER_CUP_PATCHES as editions } from '../src/scripts/data/competition-results/club/domestic/uruguay-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('九届超级杯仅关联国民3冠4亚及佩纳罗尔3冠2亚，不补位库外球队', () => {
  assert.deepEqual(
    editions.map((item) => item.year),
    [2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026]
  );
  assert.equal(new Set(editions.map((item) => item.name)).size, 9);
  const rows = editions.flatMap((item) => item.standings);
  assert.equal(rows.length, 12);
  for (const [name, champions, runners] of [
    ['乌拉圭国民', 3, 4],
    ['佩纳罗尔', 3, 2]
  ] as const) {
    assert.equal(
      rows.filter((row) => row.clubName === name && row.placement === 'CHAMPION').length,
      champions
    );
    assert.equal(
      rows.filter((row) => row.clubName === name && row.placement === 'RUNNER_UP').length,
      runners
    );
  }
  assert.deepEqual(
    editions[2].standings.map((row) => [row.placement, row.clubName]),
    [['RUNNER_UP', '乌拉圭国民']]
  );
  assert.equal(editions[6].standings.length, 0);
  assert.ok(editions[6].remark?.includes('冠军蒙得维的亚利物浦，亚军防卫者竞技'));
  assert.deepEqual(
    editions[8].standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '佩纳罗尔'],
      ['RUNNER_UP', '乌拉圭国民']
    ]
  );
});

test('自身年份归档、特殊参赛资格及赛季外链完整，无分摊和季殿军', () => {
  for (const item of editions) {
    assert.equal(item.standingMode, 'FINAL_ONLY');
    assert.equal(item.quantity, 2);
    assert.equal(item.championShare, null);
    assert.equal(item.championGroupKey, null);
    assert.equal(item.name, String(item.year));
    assert.equal(item.season, item.name);
    assert.equal(item.externalUrl, `https://en.wikipedia.org/wiki/${item.year}_Supercopa_Uruguaya`);
    assert.ok(item.standings.every((row) => ['CHAMPION', 'RUNNER_UP'].includes(row.placement)));
  }
  assert.ok(editions[4].remark?.includes('2021中间赛未举办'));
  assert.ok(editions[4].remark?.includes('以开幕赛冠军身份参赛'));
  assert.ok(editions[8].remark?.includes('2026-02-01'));
  assert.ok(editions[8].remark?.includes('归2026届'));
  assert.ok(editions[8].remark?.includes('点球4-2'));
  assert.ok(editions[4].host?.includes('马尔多纳多'));
  assert.ok(editions[6].host?.includes('比埃拉'));
  const registry = COMPETITION_SEEDS.filter((item) => item.key === 'uruguay-super-cup');
  assert.equal(registry.length, 1);
  assert.equal(registry[0].dataKind, 'competition-patches');
});
