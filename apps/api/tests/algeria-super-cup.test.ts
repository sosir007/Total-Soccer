import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ALGERIA_SUPER_CUP_CLUBS as clubs,
  ALGERIA_SUPER_CUP_EXPECTED_COUNTS as counts,
  ALGERIA_SUPER_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/algeria-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => editions.find((row) => row.year === year)!;
const podium = (year: number) =>
  edition(year).standings.map((row) => [row.placement, row.clubName]);
const years = (clubName: string, placement: string) =>
  editions
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === clubName && standing.placement === placement
      )
    )
    .map((row) => row.year);

test('只录15届正式完赛超级杯，非正式、取消和未举行届次不建荣誉', () => {
  assert.deepEqual(
    editions.map((row) => row.year),
    [1981, 1992, 1994, 1995, 2006, 2007, 2013, 2014, 2015, 2016, 2017, 2018, 2019, 2024, 2025]
  );
  assert.equal(new Set(editions.map((row) => row.name)).size, 15);
  for (const year of [1971, 1972, 1973, 2008, 2009, 2010, 2020, 2026])
    assert.equal(edition(year), undefined);
  for (const row of editions) {
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, String(row.year));
    assert.equal(row.quantity, 2);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.match(row.externalUrl!, new RegExp(`/${row.year}_Algerian_Super_Cup$`));
    assert.equal(
      new Set(row.standings.map((standing) => standing.placement)).size,
      row.standings.length
    );
  }
});

test('延期保留所属届次，2013与2014分别计入，2025不误录为2026', () => {
  for (const [year, date] of [
    [2013, '2014-01-11'],
    [2019, '2020-11-21'],
    [2024, '2025-02-08'],
    [2025, '2026-01-17']
  ] as const) {
    assert.equal(edition(year).season, String(year));
    assert.match(edition(year).remark!, new RegExp(date));
  }
  assert.deepEqual(podium(2013), [
    ['CHAMPION', 'USM阿尔及尔'],
    ['RUNNER_UP', '塞蒂夫']
  ]);
  assert.deepEqual(podium(2014), [
    ['CHAMPION', '阿尔及尔穆卢迪亚'],
    ['RUNNER_UP', 'USM阿尔及尔']
  ]);
});

test('2024漏届正确补齐，点球资料分歧不改变冠亚军归属', () => {
  assert.deepEqual(podium(2024), [
    ['CHAMPION', '阿尔及尔穆卢迪亚'],
    ['RUNNER_UP', '贝鲁扎达']
  ]);
  assert.match(edition(2024).remark!, /2-2.*点球4-3/);
  assert.match(edition(2024).remark!, /RSSSF未列此届/);
  assert.deepEqual(podium(1992), [
    ['CHAMPION', '卡比利亚'],
    ['RUNNER_UP', '奥兰穆卢迪亚']
  ]);
  assert.deepEqual(podium(2017), [
    ['CHAMPION', '塞蒂夫'],
    ['RUNNER_UP', '贝鲁扎达']
  ]);
  for (const year of [1992, 2017]) assert.match(edition(year).remark!, /比分分歧/);
});

test('五个库外名次留空并保留结果，不关联相似队名或擅自建队', () => {
  assert.equal(15 * 2 - editions.flatMap((row) => row.standings).length, 5);
  assert.deepEqual(podium(1981), [['RUNNER_UP', 'USM阿尔及尔']]);
  assert.match(edition(1981).remark!, /冠军RC Kouba/);
  assert.deepEqual(podium(1994), [['RUNNER_UP', '卡比利亚']]);
  assert.match(edition(1994).remark!, /冠军US Chaouia/);
  assert.deepEqual(podium(2015), [['CHAMPION', '塞蒂夫']]);
  assert.match(edition(2015).remark!, /亚军MO Béjaïa/);
  assert.deepEqual(podium(2018), []);
  assert.match(edition(2018).remark!, /冠军USM Bel Abbès，亚军CS Constantine/);
  assert.match(edition(2018).remark!, /1-0/);
  for (const row of editions)
    assert.ok(
      row.standings.every((standing) => clubs.some((club) => club.name === standing.clubName))
    );
});

test('七队逐年荣誉核对，共12冠13亚25条9.25分，MC Alger五冠', () => {
  const expectedYears: Record<string, [number[], number[]]> = {
    卡比利亚: [[1992], [1994, 1995, 2006]],
    阿尔及尔穆卢迪亚: [[2006, 2007, 2014, 2024, 2025], [2016]],
    贝鲁扎达: [
      [1995, 2019],
      [2017, 2024]
    ],
    塞蒂夫: [
      [2015, 2017],
      [2007, 2013]
    ],
    USM阿尔及尔: [
      [2013, 2016],
      [1981, 2014, 2019, 2025]
    ],
    奥兰穆卢迪亚: [[], [1992]],
    侯赛因德尔胜利竞技: [[], []]
  };
  const placements = ['CHAMPION', 'RUNNER_UP'];
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(clubs.length, 7);
  assert.equal(rows.length, 25);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [12, 13]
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
    rows.reduce((sum, row) => sum + (row.placement === 'CHAMPION' ? 0.5 : 0.25), 0),
    9.25
  );
  const registry = COMPETITION_SEEDS.filter((row) => row.key === 'algeria-super-cup');
  assert.equal(registry.length, 1);
  assert.equal(registry[0].dataKind, 'competition-patches');
  assert.equal(registry[0].target, 'club');
  assert.equal(registry[0].scope, 'domestic');
});
