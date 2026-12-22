import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALGERIA_CUP_CLUBS as clubs,
  ALGERIA_CUP_EXPECTED_COUNTS as counts,
  ALGERIA_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/algeria-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const podium = (season: string) =>
  edition(season).standings.map((row) => [row.placement, row.clubName]);
const years = (clubName: string, placement: string) =>
  editions
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === clubName && standing.placement === placement
      )
    )
    .map((row) => row.year);

test('59届正式决赛，不为未举办、中止和未完赛赛季制造荣誉', () => {
  const missing = [1990, 1993, 2020, 2021, 2022];
  assert.equal(editions.length, 59);
  assert.equal(new Set(editions.map((row) => row.name)).size, 59);
  assert.deepEqual(
    editions.map((row) => row.year),
    Array.from({ length: 64 }, (_, index) => 1963 + index).filter((year) => !missing.includes(year))
  );
  assert.equal(edition('2026-27'), undefined);
  assert.equal(edition('1961-62'), undefined);
  assert.match(edition('1999-00').externalUrl!, /1999%E2%80%932000_Algerian_Cup$/);
  for (const row of editions) {
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.year, Number(row.season!.slice(0, 4)) + 1);
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.ok(
      row.standings.every((standing) => ['CHAMPION', 'RUNNER_UP'].includes(standing.placement))
    );
    assert.equal(
      new Set(row.standings.map((standing) => standing.placement)).size,
      row.standings.length
    );
  }
});

test('1988-89决赛延期至1990年只归原届次，三次重赛不重复授冠', () => {
  const delayed = edition('1988-89');
  assert.deepEqual(podium('1988-89'), [['CHAMPION', '塞蒂夫']]);
  assert.equal(delayed.year, 1989);
  assert.match(delayed.remark!, /1990-07-05/);
  assert.equal(edition('1989-90'), undefined);
  for (const season of ['1962-63', '1968-69', '1969-70']) {
    assert.equal(edition(season).standings.filter((row) => row.placement === 'CHAMPION').length, 1);
    assert.match(edition(season).remark!, /重赛.*只计一届冠军/);
  }
});

test('历史队名正确关联，USM塞蒂夫及ASM奥兰不误归同城球队', () => {
  assert.deepEqual(podium('1976-77'), [
    ['CHAMPION', '卡比利亚'],
    ['RUNNER_UP', '侯赛因德尔胜利竞技']
  ]);
  assert.deepEqual(podium('1977-78'), [
    ['CHAMPION', '贝鲁扎达'],
    ['RUNNER_UP', 'USM阿尔及尔']
  ]);
  assert.deepEqual(podium('1978-79'), [
    ['CHAMPION', '侯赛因德尔胜利竞技'],
    ['RUNNER_UP', '卡比利亚']
  ]);
  assert.deepEqual(podium('1982-83'), [['CHAMPION', '阿尔及尔穆卢迪亚']]);
  assert.deepEqual(podium('1983-84'), [['CHAMPION', '奥兰穆卢迪亚']]);
  assert.equal(edition('2004-05').standings.length, 0);
  assert.match(edition('2004-05').remark!, /USM Sétif为独立俱乐部/);
});

test('七队冠军亚军年份与独立累计统计逐项对应，共45冠30亚75条90分', () => {
  const expectedYears: Record<string, [number[], number[]]> = {
    卡比利亚: [
      [1977, 1986, 1992, 1994, 2011],
      [1979, 1991, 1999, 2004, 2014, 2018]
    ],
    阿尔及尔穆卢迪亚: [
      [1971, 1973, 1976, 1983, 2006, 2007, 2014, 2016],
      [2013, 2024]
    ],
    贝鲁扎达: [
      [1966, 1969, 1970, 1978, 1995, 2009, 2017, 2019, 2024],
      [1988, 2003, 2012, 2023, 2025, 2026]
    ],
    塞蒂夫: [[1963, 1964, 1967, 1968, 1980, 1989, 2010, 2012], [2017]],
    USM阿尔及尔: [
      [1981, 1988, 1997, 1999, 2001, 2003, 2004, 2013, 2025, 2026],
      [1969, 1970, 1971, 1972, 1973, 1978, 1980, 2006, 2007]
    ],
    奥兰穆卢迪亚: [
      [1975, 1984, 1985, 1996],
      [1998, 2002]
    ],
    侯赛因德尔胜利竞技: [[1979], [1968, 1977, 1982, 2016]]
  };
  const placements = ['CHAMPION', 'RUNNER_UP'];
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(clubs.length, 7);
  assert.equal(rows.length, 75);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [45, 30]
  );
  for (const club of clubs) {
    const actual = placements.map((placement) => years(club.name, placement));
    assert.deepEqual(actual, expectedYears[club.name], club.name);
    assert.deepEqual(
      actual.map((row) => row.length),
      counts[club.name]
    );
  }
  assert.equal(
    rows.reduce((sum, row) => sum + (row.placement === 'CHAMPION' ? 1.5 : 0.75), 0),
    90
  );
});

test('最新两届冠军均为USM阿尔及尔，2026决赛2-1，不混入联赛杯或超级杯', () => {
  for (const season of ['2024-25', '2025-26'])
    assert.deepEqual(podium(season), [
      ['CHAMPION', 'USM阿尔及尔'],
      ['RUNNER_UP', '贝鲁扎达']
    ]);
  assert.match(edition('2024-25').remark!, /2025-07-05，2-0/);
  assert.match(edition('2025-26').remark!, /2026-04-30，2-1/);
  const registry = COMPETITION_SEEDS.filter((row) => row.key === 'algeria-cup');
  assert.equal(registry.length, 1);
  assert.equal(registry[0].target, 'club');
  assert.equal(registry[0].scope, 'domestic');
});
