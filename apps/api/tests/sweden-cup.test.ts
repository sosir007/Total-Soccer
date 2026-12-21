import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SWEDEN_CUP_PATCHES as editions,
  SWEDEN_CUP_EXPECTED_COUNTS as expected
} from '../src/scripts/data/competition-results/club/domestic/sweden-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;

test('瑞典杯70个已授冠届次保留自然年与跨年赛季，停办及未完赛届次不造荣誉', () => {
  assert.equal(editions.length, 70);
  assert.equal(new Set(editions.map((row) => row.name)).size, 70);
  assert.equal(editions[0].name, '1941');
  assert.equal(editions.at(-1)?.name, '2025-26');
  for (const season of ['1952', '1954', '1966', '1968', '1991-92', '2012', '2026-27'])
    assert.equal(edition(season), undefined);
  for (const season of ['1990-91', '1991']) {
    assert.equal(edition(season).year, 1991);
    assert.equal(edition(season).championShare, null);
    assert.equal(edition(season).championGroupKey, null);
  }
  assert.equal(edition('1990-91').standings.length, 2);
  assert.deepEqual(
    edition('1991').standings.map((row) => row.clubName),
    ['IFK哥德堡', 'AIK索尔纳']
  );
  assert.equal(edition('1999-00').year, 2000);
  assert.equal(edition('2000-01').year, 2001);
  assert.equal(edition('2002').year, 2002);
});

test('关联库内21队68冠65亚，历史拼写归同一队，库外球队保留结果且不建空实体', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 133);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((row) => row.placement === p).length),
    [68, 65]
  );
  assert.deepEqual(
    Object.fromEntries(
      Object.keys(expected).map((name) => [
        name,
        ['CHAMPION', 'RUNNER_UP'].map(
          (p) => rows.filter((row) => row.clubName === name && row.placement === p).length
        )
      ])
    ),
    expected
  );
  assert.equal(edition('1941').standings[0].clubName, '赫尔辛堡');
  assert.equal(edition('1950').standings[1].clubName, '赫尔辛堡');
  assert.equal(edition('1948').standings.length, 0);
  assert.match(edition('1948').remark!, /Råå IF/);
  assert.deepEqual(
    edition('2025-26').standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '米亚尔比'],
      ['RUNNER_UP', '哈马比']
    ]
  );
  assert.ok(!edition('2025-26').remark!.includes('库外名次留空'));
  assert.equal(edition('1969-70').standings[1].clubName, '桑德维肯');
  assert.equal(edition('1976-77').standings[0].clubName, '奥斯达');
});

test('重赛两回合只计一届，来源分歧明确保留，无推定季军或失效红链', () => {
  assert.match(edition('1943').remark!, /重赛5-2/);
  assert.equal(edition('1943').standings[0].clubName, '北雪平');
  assert.equal(edition('1997-98').standings[0].clubName, '赫尔辛堡');
  assert.match(edition('1979-80').remark!, /5-5.*3-3/);
  assert.equal(edition('1979-80').standings[0].clubName, '马尔默');
  for (const row of editions) {
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.equal(new Set(row.standings.map((s) => s.placement)).size, row.standings.length);
    assert.ok(row.standings.every((s) => ['CHAMPION', 'RUNNER_UP'].includes(s.placement)));
    assert.ok(row.host && row.externalUrl && !row.externalUrl.includes('redlink'));
  }
  assert.equal(
    edition('1991').externalUrl,
    'https://en.wikipedia.org/wiki/List_of_Svenska_Cupen_finals'
  );
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'sweden-cup').length, 1);
});
