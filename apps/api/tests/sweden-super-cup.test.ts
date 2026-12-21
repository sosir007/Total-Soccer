import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SWEDEN_SUPER_CUP_PATCHES as editions,
  SWEDEN_SUPER_CUP_EXPECTED_COUNTS as expected
} from '../src/scripts/data/competition-results/club/domestic/sweden-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => editions.find((row) => row.year === year)!;

test('瑞典超级杯仅2007至2015九届，按举办年归档，赛历调整不造额外届次', () => {
  assert.deepEqual(
    editions.map((row) => row.year),
    [2007, 2008, 2009, 2010, 2011, 2012, 2013, 2014, 2015]
  );
  for (const row of editions) {
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, row.name);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.quantity, 2);
    assert.equal(row.championGroupKey, null);
    assert.equal(row.championShare, null);
    assert.ok(row.host?.startsWith('瑞典，'));
    assert.equal(row.externalUrl, `https://en.wikipedia.org/wiki/${row.year}_Svenska_Supercupen`);
    assert.ok(row.standings.every((s) => ['CHAMPION', 'RUNNER_UP'].includes(s.placement)));
    assert.equal(new Set(row.standings.map((s) => s.placement)).size, row.standings.length);
  }
  assert.match(edition(2012).remark!, /春季举办.*2011年/);
  assert.match(edition(2013).remark!, /当年秋季举办/);
  assert.equal(edition(2013).standings[0].clubName, '马尔默');
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'sweden-super-cup').length, 1);
});

test('七队9冠9亚18条6.75分全部补齐，不重复生成冠亚军', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 18);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((row) => row.placement === p).length),
    [9, 9]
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
  assert.equal(
    rows.reduce((sum, row) => sum + (row.placement === 'CHAMPION' ? 0.5 : 0.25), 0),
    6.75
  );
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 7);
  for (const [year, placement, name] of [
    [2007, 'CHAMPION', '埃尔夫斯堡'],
    [2008, 'RUNNER_UP', '卡尔马'],
    [2009, 'CHAMPION', '卡尔马'],
    [2014, 'RUNNER_UP', '埃尔夫斯堡'],
    [2015, 'CHAMPION', '北雪平']
  ] as const) {
    assert.equal(edition(year).standings.length, 2);
    assert.equal(
      edition(year).standings.find((row) => row.placement === placement)?.clubName,
      name
    );
    assert.ok(!edition(year).remark!.includes('库外名次留空'));
  }
});

test('双冠递补和点球不改变荣誉归属，哥德堡四次亚军完整保留', () => {
  assert.deepEqual(
    edition(2010).standings.map((row) => row.clubName),
    ['AIK索尔纳', 'IFK哥德堡']
  );
  assert.match(edition(2010).remark!, /IFK哥德堡以联赛亚军递补/);
  assert.deepEqual(
    edition(2012).standings.map((row) => row.clubName),
    ['赫尔辛堡', 'AIK索尔纳']
  );
  assert.match(edition(2012).remark!, /AIK以联赛亚军递补/);
  assert.equal(edition(2014).standings[0].clubName, '马尔默');
  assert.match(edition(2014).remark!, /加时2-2，点球5-4/);
  assert.deepEqual(
    editions
      .filter((row) =>
        row.standings.some((s) => s.clubName === 'IFK哥德堡' && s.placement === 'RUNNER_UP')
      )
      .map((row) => row.year),
    [2009, 2010, 2013, 2015]
  );
});
