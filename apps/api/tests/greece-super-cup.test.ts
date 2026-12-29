import assert from 'node:assert/strict';
import test from 'node:test';
import {
  GREECE_SUPER_CUP_PATCHES as editions,
  GREECE_SUPER_CUP_EXPECTED_COUNTS as counts,
  GREECE_SUPER_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/greece-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => editions.find((row) => row.year === year)!;
const years = (club: string, placement: string) =>
  editions
    .filter((row) => row.standings.some((r) => r.clubName === club && r.placement === placement))
    .map((row) => row.year);

test('11届含足协认可的1980首届，不混入非正式前身、联赛杯或双冠未赛年', () => {
  assert.deepEqual(
    editions.map((row) => row.year),
    [1980, 1987, 1988, 1989, 1992, 1993, 1994, 1996, 2007, 2025, 2026]
  );
  assert.match(edition(1980).remark!, /PSAT.*希腊足协.*计入累计/);
  for (const year of [1948, 1963, 1970, 1971, 1976, 1986, 1990, 1991, 1995, 2011, 2024, 2027])
    assert.equal(edition(year), undefined);
  for (const row of editions) {
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, String(row.year));
    assert.equal(row.quantity, 2);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.equal(new Set(row.standings.map((r) => r.placement)).size, row.standings.length);
    assert.ok(row.externalUrl?.startsWith('https://'));
  }
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'greece-super-cup').length, 1);
});

test('2025延期至2026年1月仍归2025，2026年8月是另一届且冠军OFI', () => {
  assert.equal(edition(2025).year, 2025);
  assert.match(edition(2025).remark!, /2026-01-03/);
  assert.match(edition(2025).remark!, /常规时间0-0，加时3-0/);
  assert.match(edition(2025).remark!, /希腊杯亚军OFI递补/);
  assert.deepEqual(
    edition(2025).standings.map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '奥林匹亚科斯'],
      ['RUNNER_UP', 'OFI克里特']
    ]
  );
  assert.equal(edition(2026).year, 2026);
  assert.equal(edition(2026).standings.length, 2);
  assert.equal(edition(2026).standings[0].clubName, 'OFI克里特');
  assert.equal(edition(2026).standings[0].placement, 'CHAMPION');
  assert.match(edition(2026).remark!, /冠军OFI克里特.*亚军雅典AEK/);
  assert.match(edition(2026).remark!, /2026-08-12.*常规时间2-2，OFI点球5-4胜/);
  assert.match(edition(2026).remark!, /无加时/);
});

test('两队冠军亚军年份准确，来源列中的联赛冠军不自动等于超级杯冠军', () => {
  assert.deepEqual(years('奥林匹亚科斯', 'CHAMPION'), [1980, 1987, 1992, 2007, 2025]);
  assert.deepEqual(years('帕纳辛奈科斯', 'CHAMPION'), [1988, 1993, 1994]);
  assert.deepEqual(years('帕纳辛奈科斯', 'RUNNER_UP'), [1989, 1996]);
  assert.match(edition(1989).remark!, /冠军雅典AEK.*点球6-5/);
  assert.match(edition(1996).remark!, /冠军雅典AEK.*点球9-8/);
  assert.match(edition(1992).remark!, /冠军奥林匹亚科斯.*亚军雅典AEK/);
});

test('六队11冠11亚22条计8.25分，明确决赛名次全部关联', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 22);
  assert.equal(11 * 2 - rows.length, 0);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((r) => r.placement === p).length),
    [11, 11]
  );
  for (const [club, expected] of Object.entries(counts)) {
    const actual = ['CHAMPION', 'RUNNER_UP'].map(
      (p) => rows.filter((r) => r.clubName === club && r.placement === p).length
    );
    assert.deepEqual(actual, expected);
    assert.equal(actual[0] * 0.5 + actual[1] * 0.25, scores[club]);
  }
  assert.equal(
    Object.values(scores).reduce((a, b) => a + b, 0),
    8.25
  );
  assert.deepEqual([...new Set(rows.map((r) => r.clubName))].sort(), Object.keys(counts).sort());
  assert.match(edition(1980).remark!, /亚军卡斯托里亚/);
  assert.match(edition(1988).remark!, /亚军拉里萨/);
});
