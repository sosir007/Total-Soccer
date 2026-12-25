import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ROMANIAN_SUPER_CUP_CLUBS as clubs,
  ROMANIAN_SUPER_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/romanian-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => editions.find((row) => row.year === year)!;
const years = (clubName: string, placement: string) =>
  editions
    .filter((row) =>
      row.standings.some((s) => s.clubName === clubName && s.placement === placement)
    )
    .map((row) => row.year);

test('实际28届，未赛双冠年份不授杯，只有两队及最终冠亚军', () => {
  assert.deepEqual(
    editions.map((row) => row.year),
    Array.from({ length: 33 }, (_, i) => 1994 + i).filter(
      (year) => ![1996, 1997, 2000, 2004, 2008].includes(year)
    )
  );
  for (const row of editions) {
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, row.name);
    assert.equal(row.quantity, 2);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.ok(row.externalUrl?.startsWith('https://'));
    assert.ok(row.standings.every((s) => ['CHAMPION', 'RUNNER_UP'].includes(s.placement)));
    assert.equal(new Set(row.standings.map((s) => s.placement)).size, row.standings.length);
  }
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'romanian-super-cup').length, 1);
});

test('星队AFC过渡期仍按项目归CSA，2003年后FCSB不重复继承', () => {
  assert.deepEqual(years('CSA布加勒斯特星', 'CHAMPION'), [1994, 1995, 1998, 2001]);
  assert.deepEqual(years('CSA布加勒斯特星', 'RUNNER_UP'), [1999]);
  assert.deepEqual(years('布加勒斯特星', 'CHAMPION'), [2006, 2013, 2024, 2025]);
  assert.deepEqual(years('布加勒斯特星', 'RUNNER_UP'), [2005, 2011, 2014, 2015, 2020]);
  assert.match(edition(1998).remark!, /不代表法院/);
});

test('延期保留原届次，2026已完赛且新CS克拉约瓦与克卢日大学分别关联', () => {
  assert.match(edition(2001).remark!, /2002-03-02/);
  assert.match(edition(2020).remark!, /2021-04-15/);
  assert.deepEqual(years('克拉约瓦大学', 'CHAMPION'), [2021, 2026]);
  assert.deepEqual(years('克拉约瓦大学', 'RUNNER_UP'), [2018]);
  assert.deepEqual(years('克卢日大学', 'RUNNER_UP'), [2026]);
  assert.ok(!editions.some((row) => row.standings.some((s) => s.clubName === '克拉约瓦大学1948')));
  assert.match(edition(2026).remark!, /2026-07-12/);
  assert.match(edition(2026).remark!, /点球5-3/);
});

test('灯塔合并未来队，库外名次保留来源且不会误归相似球队', () => {
  assert.deepEqual(years('康斯坦察灯塔', 'CHAMPION'), [2019]);
  assert.deepEqual(years('康斯坦察灯塔', 'RUNNER_UP'), [2017, 2023]);
  assert.match(edition(2019).standings[0].remark!, /Viitorul Constanța/);
  assert.deepEqual(
    editions.filter((row) => row.standings.length !== 2).map((row) => row.year),
    [1994, 2015, 2017, 2022, 2023, 2024]
  );
  assert.match(edition(2015).remark!, /ASA 2013 Târgu Mureș/);
  assert.equal(edition(2015).standings[0].placement, 'RUNNER_UP');
  assert.equal(edition(2017).standings[0].placement, 'RUNNER_UP');
  assert.match(edition(2024).remark!, /Corvinul Hunedoara/);
  assert.ok(!editions.some((row) => row.standings.some((s) => s.clubName === '蒂米什瓦拉')));
});

test('冠亚军按比赛胜负排列，库内12队24冠26亚共50条计18.5分', () => {
  assert.deepEqual(
    edition(2005).standings.map((s) => s.clubName),
    ['布加勒斯特迪纳摩', '布加勒斯特星']
  );
  assert.deepEqual(
    edition(2012).standings.map((s) => s.clubName),
    ['布加勒斯特迪纳摩', 'CFR克卢日']
  );
  assert.deepEqual(years('CFR克卢日', 'CHAMPION'), [2009, 2010, 2018, 2020]);
  assert.deepEqual(years('布加勒斯特快速', 'CHAMPION'), [1999, 2002, 2003, 2007]);
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(clubs.length, 12);
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 12);
  assert.equal(rows.length, 50);
  assert.equal(rows.filter((row) => row.placement === 'CHAMPION').length, 24);
  assert.equal(rows.filter((row) => row.placement === 'RUNNER_UP').length, 26);
  assert.equal(
    rows.reduce((sum, row) => sum + (row.placement === 'CHAMPION' ? 0.5 : 0.25), 0),
    18.5
  );
});
