import assert from 'node:assert/strict';
import test from 'node:test';
import {
  URUGUAY_CUP_CLUBS,
  URUGUAY_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/uruguay-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('五届全国杯赛仅关联库内两队2冠1亚，库外名次不替补', () => {
  assert.deepEqual(
    editions.map((item) => item.name),
    ['2022', '2023', '2024', '2025', '2026']
  );
  assert.deepEqual(
    URUGUAY_CUP_CLUBS.map((club) => [club.uid, club.name]),
    [
      ['1921', '乌拉圭国民'],
      ['1922', '佩纳罗尔']
    ]
  );
  assert.deepEqual(
    editions.flatMap((item) =>
      item.standings.map((row) => [item.name, row.placement, row.clubName])
    ),
    [
      ['2024', 'RUNNER_UP', '乌拉圭国民'],
      ['2025', 'CHAMPION', '佩纳罗尔'],
      ['2026', 'CHAMPION', '乌拉圭国民']
    ]
  );
  assert.ok(editions[0].remark?.includes('冠军防卫者竞技，亚军拉卢斯'));
  assert.ok(editions[1].remark?.includes('亚军蒙得维的亚城'));
  assert.ok(editions[3].remark?.includes('亚军科洛尼亚广场'));
  assert.ok(editions[4].remark?.includes('亚军尤文图德'));
});

test('延期仍归2023且不分摊冠军，四强不推定季殿军，所有届次保留外链', () => {
  assert.equal(editions[1].year, 2023);
  assert.ok(editions[1].remark?.includes('2024-05-22'));
  assert.deepEqual(
    editions.map((item) => item.quantity),
    [76, 80, 58, 32, 44]
  );
  for (const item of editions) {
    assert.equal(item.standingMode, 'FINAL_ONLY');
    assert.equal(item.championShare, null);
    assert.equal(item.championGroupKey, null);
    assert.equal(item.season, item.name);
    assert.equal(item.externalUrl, `https://en.wikipedia.org/wiki/${item.name}_Copa_Uruguay`);
    assert.ok(item.standings.every((row) => ['CHAMPION', 'RUNNER_UP'].includes(row.placement)));
  }
  assert.ok(editions[2].remark?.includes('全国阶段32队'));
  assert.ok(editions[4].remark?.includes('职业组小组赛'));
  assert.equal(
    editions.some((item) => item.name === '1969' || item.name === '2027'),
    false
  );
  const registry = COMPETITION_SEEDS.filter((item) => item.key === 'uruguay-cup');
  assert.equal(registry.length, 1);
  assert.equal(registry[0].dataKind, 'competition-patches');
});
