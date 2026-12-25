import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ROMANIAN_CUP_CLUBS as clubs,
  ROMANIAN_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/romanian-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const seasons = (club: string, placement: string) =>
  editions
    .filter((row) => row.standings.some((s) => s.clubName === club && s.placement === placement))
    .map((row) => row.name);

test('正式88届，战时中止、停办和未完赛届次不产生名次，自然年不加一年', () => {
  const crossYear = (start: number) => `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
  assert.deepEqual(
    editions.map((row) => row.name),
    [
      ...Array.from({ length: 10 }, (_, i) => crossYear(1933 + i)),
      '1947-48',
      '1948-49',
      ...Array.from({ length: 7 }, (_, i) => String(1950 + i)),
      ...Array.from({ length: 69 }, (_, i) => crossYear(1957 + i))
    ]
  );
  for (const row of editions) {
    assert.equal(row.year, Number(row.name!.slice(0, 4)) + (row.name!.includes('-') ? 1 : 0));
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.championShare, null);
    assert.equal(row.quantity, null);
    assert.equal(new Set(row.standings.map((s) => s.placement)).size, row.standings.length);
    assert.ok(row.standings.every((s) => ['CHAMPION', 'RUNNER_UP'].includes(s.placement)));
    assert.ok(row.remark?.includes('冠军') && row.remark.includes('亚军'));
  }
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 125);
  assert.equal(rows.filter((row) => row.placement === 'CHAMPION').length, 75);
  assert.equal(rows.filter((row) => row.placement === 'RUNNER_UP').length, 50);
  assert.equal(176 - rows.length, 51);
});

test('1988退赛仍按足协统计授冠，迪纳摩亚军不随汇总表遗漏而丢失', () => {
  assert.deepEqual(
    edition('1987-88').standings.map((row) => row.clubName),
    ['CSA布加勒斯特星', '布加勒斯特迪纳摩']
  );
  assert.match(edition('1987-88').remark!, /1990年退还奖杯/);
  assert.match(edition('1987-88').remark!, /足协仍计星队冠军/);
  assert.equal(seasons('布加勒斯特迪纳摩', 'RUNNER_UP').length, 10);
  assert.equal(editions.filter((row) => row.name === '1939-40').length, 1);
  assert.match(edition('1939-40').remark!, /三次重赛/);
});

test('星队AFC阶段归CSA，2003年后杯赛成绩归FCSB且不重复', () => {
  assert.equal(edition('1998-99').standings[0].clubName, 'CSA布加勒斯特星');
  assert.match(edition('1998-99').remark!, /不代表法院/);
  assert.deepEqual(seasons('布加勒斯特星', 'CHAMPION'), ['2010-11', '2014-15', '2019-20']);
  assert.deepEqual(seasons('布加勒斯特星', 'RUNNER_UP'), ['2013-14']);
  assert.equal(seasons('CSA布加勒斯特星', 'CHAMPION').length, 21);
});

test('克拉约瓦按项目确认拆为旧1948和2013新CS，灯塔合并未来队', () => {
  assert.deepEqual(seasons('克拉约瓦大学1948', 'CHAMPION'), [
    '1976-77',
    '1977-78',
    '1980-81',
    '1982-83',
    '1990-91',
    '1992-93'
  ]);
  assert.deepEqual(seasons('克拉约瓦大学', 'CHAMPION'), ['2017-18', '2020-21', '2025-26']);
  assert.equal(seasons('克拉约瓦大学1948', 'RUNNER_UP').length, 5);
  assert.deepEqual(seasons('康斯坦察灯塔', 'CHAMPION'), ['2018-19']);
  assert.deepEqual(seasons('康斯坦察灯塔', 'RUNNER_UP'), ['2004-05']);
  assert.match(edition('2018-19').standings[0].remark!, /Viitorul Constanța/);
});

test('历史队名可追溯，其他蒂米什瓦拉、迪纳摩和加拉茨球队不得误关联', () => {
  assert.equal(edition('1954').standings[0].clubName, '雷希察');
  assert.equal(edition('1964-65').standings[1].clubName, '阿尔杰什');
  assert.equal(edition('1934-35').standings[0].clubName, '布加勒斯特快速');
  assert.equal(edition('1959-60').standings.length, 0);
  assert.match(edition('1959-60').remark!, /Dinamo Obor/);
  assert.equal(edition('1972-73').standings.length, 0);
  assert.match(edition('1972-73').remark!, /Constructorul Galați/);
  assert.equal(edition('1957-58').standings.length, 0);
  assert.match(edition('1957-58').remark!, /Știința Timișoara/);
  assert.equal(edition('2006-07').standings.length, 1);
  assert.equal(edition('2008-09').standings.length, 1);
  assert.ok(!editions.some((row) => row.standings.some((s) => s.clubName === '蒂米什瓦拉')));
  assert.equal(clubs.length, 18);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'romanian-cup').length, 1);
});
