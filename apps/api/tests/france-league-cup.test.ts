import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FRANCE_LEAGUE_CUP_EARLY_EDITIONS as early,
  FRANCE_LEAGUE_CUP_MODERN_EDITIONS as modern,
  FRANCE_LEAGUE_CUP_PATCHES as editions,
  FRANCE_LEAGUE_CUP_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/france-league-cup.js';

test('历史8届与现代26届统一累计34届，不纳入德拉戈杯及未举办年', () => {
  assert.deepEqual(
    early.map((row) => row.year),
    [1964, 1965, 1982, 1984, 1986, 1991, 1992, 1994]
  );
  assert.equal(editions.length, 34);
  assert.equal(new Set(editions.map((row) => row.name)).size, 34);
  assert.equal(modern.length, 26);
  assert.ok(!editions.some((row) => row.year === 1983 || row.year === 1985 || row.year === 1993));
  assert.ok(
    editions.every((row) => row.standingMode === 'FINAL_ONLY' && row.championShare === null)
  );
});

test('单届详情更正索引年份，1986决赛不误记为1985-86或夏季', () => {
  assert.equal(early[0].season, '1963-64');
  assert.equal(early[0].year, 1964);
  assert.match(early[0].remark!, /1964-01-01/);
  const metz = early.find((row) => row.year === 1986)!;
  assert.equal(metz.season, '1986');
  assert.match(metz.remark!, /1986-12-09/);
  assert.deepEqual(
    metz.standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '梅斯'],
      ['RUNNER_UP', '戛纳']
    ]
  );
});

test('兰斯与朗斯分开，库外六个早期名次留空，新增6冠4亚10条13.6分', () => {
  assert.equal(early.find((row) => row.year === 1991)?.standings[0].clubName, '兰斯');
  assert.equal(early.find((row) => row.year === 1994)?.standings[0].clubName, '朗斯');
  assert.equal(early.find((row) => row.year === 1982)?.standings.length, 0);
  const rows = early.flatMap((row) => row.standings);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((row) => row.placement === p).length),
    [6, 4]
  );
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 9);
  assert.equal(
    Number(
      rows.reduce((sum, row) => sum + (row.placement === 'CHAMPION' ? 1.7 : 0.85), 0).toFixed(2)
    ),
    13.6
  );
  assert.equal(
    early.reduce((sum, row) => sum + 2 - row.standings.length, 0),
    6
  );
});

test('20队30冠27亚57条73.95分，梅斯2冠1亚等累计与源数据一致', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 57);
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 20);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((row) => row.placement === p).length),
    [30, 27]
  );
  for (const [name, expected] of Object.entries(counts))
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP'].map(
        (p) => rows.filter((row) => row.clubName === name && row.placement === p).length
      ),
      expected,
      name
    );
  assert.deepEqual(counts.梅斯, [2, 1]);
  assert.deepEqual(counts.斯特拉斯堡, [4, 0]);
  assert.deepEqual(counts.蒙彼利埃, [1, 2]);
  assert.equal(
    Number(
      rows.reduce((sum, row) => sum + (row.placement === 'CHAMPION' ? 1.7 : 0.85), 0).toFixed(2)
    ),
    73.95
  );
});
