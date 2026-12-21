import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AUSTRIA_SUPER_CUP_CLUBS as clubs,
  AUSTRIA_SUPER_CUP_EXPECTED_COUNTS as expected,
  AUSTRIA_SUPER_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/austria-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => editions.find((row) => row.year === year)!;

test('奥地利超级杯只有1986至2004正式19届，不录2008非官方比赛', () => {
  assert.deepEqual(
    editions.map((row) => row.year),
    Array.from({ length: 19 }, (_, i) => 1986 + i)
  );
  assert.ok(!editions.some((row) => row.year === 2008));
  for (const row of editions) {
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, row.name);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.quantity, 2);
    assert.equal(row.championGroupKey, null);
    assert.equal(row.championShare, null);
    assert.ok(row.externalUrl?.startsWith('https://www.rsssf.org/'));
    assert.ok(row.standings.every((s) => ['CHAMPION', 'RUNNER_UP'].includes(s.placement)));
    assert.equal(new Set(row.standings.map((s) => s.placement)).size, row.standings.length);
  }
  assert.equal(COMPETITION_SEEDS.filter((seed) => seed.key === 'austria-super-cup').length, 1);
});

test('库内七队17冠9亚26条10.75分，萨尔茨堡与LASK映射正确', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 26);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((r) => r.placement === p).length),
    [17, 9]
  );
  assert.deepEqual(
    Object.fromEntries(
      clubs.map((club) => [
        club.name,
        ['CHAMPION', 'RUNNER_UP'].map(
          (p) => rows.filter((r) => r.clubName === club.name && r.placement === p).length
        )
      ])
    ),
    expected
  );
  assert.equal(
    rows.reduce((sum, row) => sum + (row.placement === 'CHAMPION' ? 0.5 : 0.25), 0),
    10.75
  );
  for (const [uid, name, placement, years] of [
    ['152', '奥地利维也纳', 'CHAMPION', [1990, 1991, 1992, 1993, 2003, 2004]],
    ['152', '奥地利维也纳', 'RUNNER_UP', [1986, 1994]],
    ['155', '维也纳快速', 'CHAMPION', [1986, 1987, 1988]],
    ['155', '维也纳快速', 'RUNNER_UP', [1995, 1996]],
    ['16046867', '奥地利萨尔茨堡', 'CHAMPION', [1994, 1995, 1997]],
    ['156', '格拉茨风暴', 'CHAMPION', [1996, 1998, 1999]],
    ['156', '格拉茨风暴', 'RUNNER_UP', [1997, 2002]],
    ['154', '林茨竞技', 'RUNNER_UP', [1999]],
    ['16309710', '格拉茨AK', 'CHAMPION', [2000, 2002]],
    ['16309710', '格拉茨AK', 'RUNNER_UP', [2004]],
    ['159', '里德', 'RUNNER_UP', [1998]]
  ] as const) {
    assert.equal(clubs.find((club) => club.name === name)?.uid, uid);
    assert.deepEqual(
      editions
        .filter((row) =>
          row.standings.some((s) => s.clubName === name && s.placement === placement)
        )
        .map((row) => row.year),
      years
    );
  }
  assert.ok(!rows.some((row) => ['萨尔茨堡红牛', '蓝白林茨'].includes(row.clubName!)));
});

test('库外冠军留空不由已入库对手补位，六次FC Tirol亚军不乱归属', () => {
  for (const year of [1989, 2001]) assert.deepEqual(edition(year).standings, []);
  assert.deepEqual(
    edition(2002).standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '格拉茨AK'],
      ['RUNNER_UP', '格拉茨风暴']
    ]
  );
  assert.match(edition(2002).remark!, /联赛冠军FC Tirol Innsbruck未获.*联赛亚军身份替补/);
  for (const year of [1987, 1989, 1990, 1993, 2000, 2001]) {
    assert.match(edition(year).remark!, /亚军FC Tirol/);
    assert.ok(!edition(year).standings.some((row) => row.placement === 'RUNNER_UP'));
  }
});

test('双冠递补和点球取实际胜者，来源左列不是自动冠军', () => {
  assert.deepEqual(
    edition(1986).standings.map((row) => row.clubName),
    ['维也纳快速', '奥地利维也纳']
  );
  assert.match(edition(1986).remark!, /杯赛亚军递补/);
  assert.match(edition(1989).remark!, /冠军Admira\/Wacker.*点球3-0/);
  assert.equal(edition(1996).standings[0].clubName, '格拉茨风暴');
  assert.match(edition(1999).remark!, /点球5-4/);
  assert.deepEqual(
    edition(1999).standings.map((row) => row.clubName),
    ['格拉茨风暴', '林茨竞技']
  );
  assert.match(edition(2001).remark!, /冠军FC Kärnten.*点球10-9/);
  assert.equal(edition(2004).standings[0].clubName, '奥地利维也纳');
  assert.match(edition(2004).remark!, /点球4-2/);
});
