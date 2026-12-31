import assert from 'node:assert/strict';
import test from 'node:test';
import {
  PARAGUAY_MILLINGTON_DRAKE_CUP_EDITIONS as editions,
  PARAGUAY_MILLINGTON_DRAKE_CUP_PATCHES as patches,
  PARAGUAY_MILLINGTON_DRAKE_CUP_PROFILE as profile,
  PARAGUAY_MILLINGTON_DRAKE_CUP_EXPECTED_COUNTS as counts,
  PARAGUAY_MILLINGTON_DRAKE_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/paraguay-millington-drake-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('只建1942至1952十一届，1953连续性待核不并入，作为独立历史二级杯赛', () => {
  assert.deepEqual(
    editions.map((row) => row.year),
    Array.from({ length: 11 }, (_, i) => 1942 + i)
  );
  assert.equal(patches.length, 11);
  assert.equal(new Set(patches.map((row) => row.name)).size, 11);
  assert.deepEqual(
    [
      profile.targetType,
      profile.scopeType,
      profile.category,
      profile.level,
      profile.format,
      profile.lifecycleStatus,
      profile.includeInStats
    ],
    ['CLUB', 'COUNTRY', '国内', '二级', '杯赛', 'DISCONTINUED', true]
  );
  assert.equal(
    COMPETITION_SEEDS.filter((row) => row.key === 'paraguay-millington-drake-cup').length,
    1
  );
});

test('1945争议留空，1951保留冠军和缺载说明，1952库外冠军不新增球队', () => {
  assert.equal(editions.find((row) => row.year === 1945)!.champion, null);
  assert.equal(patches.find((row) => row.year === 1945)!.standings.length, 0);
  assert.match(patches.find((row) => row.year === 1945)!.remark!, /1965.*Cerro Porteño/);
  assert.equal(patches.find((row) => row.year === 1951)!.standings[0].clubName, '亚松森奥林匹亚');
  assert.match(patches.find((row) => row.year === 1951)!.remark!, /未列1951、1952/);
  assert.equal(editions.find((row) => row.year === 1952)!.champion, 'Libertad');
  assert.equal(patches.find((row) => row.year === 1952)!.standings.length, 0);
});

test('冠军分别关联真实三队，不使用同年联赛名次补造亚军，数量3/4/2', () => {
  assert.deepEqual(
    patches.flatMap((row) =>
      row.standings.map((standing) => [row.year, standing.clubName, standing.placement])
    ),
    [
      [1942, '巴拉圭国民', 'CHAMPION'],
      [1943, '亚松森奥林匹亚', 'CHAMPION'],
      [1944, '巴拉圭国民', 'CHAMPION'],
      [1946, '巴拉圭国民', 'CHAMPION'],
      [1947, '亚松森奥林匹亚', 'CHAMPION'],
      [1948, '亚松森奥林匹亚', 'CHAMPION'],
      [1949, '波特诺山丘', 'CHAMPION'],
      [1950, '波特诺山丘', 'CHAMPION'],
      [1951, '亚松森奥林匹亚', 'CHAMPION']
    ]
  );
  assert.ok(
    patches.every(
      (row) =>
        row.quantity === null &&
        row.standingMode === 'FINAL_ONLY' &&
        row.includeInStats &&
        row.championShare === null &&
        row.championGroupKey === null
    )
  );
});

test('国内二级杯赛冠军每次1分，九条总分9，冠军不分摊', () => {
  const rows = patches.flatMap((row) => row.standings);
  assert.equal(rows.length, 9);
  for (const club of Object.keys(counts)) {
    const actual = ['CHAMPION', 'RUNNER_UP'].map(
      (placement) =>
        rows.filter((row) => row.clubName === club && row.placement === placement).length
    );
    assert.deepEqual(actual, counts[club]);
    assert.equal(actual[0] + actual[1] * 0.5, scores[club]);
  }
  assert.equal(
    Object.values(scores).reduce((sum, score) => sum + score, 0),
    9
  );
});
