import assert from 'node:assert/strict';
import test from 'node:test';
import {
  NORDIC_FOOTBALL_CHAMPIONSHIP_RESULTS as results,
  NORDIC_FOOTBALL_CHAMPIONSHIP_EXPECTED_COUNTS as counts,
  NORDIC_FOOTBALL_CHAMPIONSHIP_COUNTRIES as countries,
  buildNordicFootballChampionshipStandings as buildStandings
} from '../src/scripts/data/competition-results/national-team/global/nordic-football-championship.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('只录14个跨年整体届次，不拆年度冠军，战时长届仍只计一次', () => {
  assert.deepEqual(
    results.map((row) => row.season),
    [
      '1924-28',
      '1929-32',
      '1933-36',
      '1937-47',
      '1948-51',
      '1952-55',
      '1956-59',
      '1960-63',
      '1964-67',
      '1968-71',
      '1972-77',
      '1978-80',
      '1981-85',
      '2000-01'
    ]
  );
  assert.deepEqual(
    results.map((row) => row.quantity),
    [3, ...Array(12).fill(4), 6]
  );
  assert.equal(new Set(results.map((row) => row.year)).size, 14);
  assert.ok(
    results.every(
      (row) => row.name === row.season && row.externalUrl && row.remark?.includes('仅展示')
    )
  );
  assert.match(
    results.find((row) => row.season === '1937-47')!.remark!,
    /1945及1946比赛不计入.*11年仍只录一届/
  );
  assert.equal(
    COMPETITION_SEEDS.filter((row) => row.key === 'nordic-football-championship').length,
    1
  );
});

test('14冠14亚13季12殿与各国次数对应，法罗群岛不因参赛而获得名次', () => {
  const rows = results.flatMap(buildStandings);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'];
  assert.equal(rows.length, 53);
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [14, 14, 13, 12]
  );
  assert.deepEqual(
    Object.fromEntries(
      countries.map((country) => [
        country.name,
        placements.map(
          (p) =>
            rows.filter((row) => row.countryName === country.name && row.placement === p).length
        )
      ])
    ),
    counts
  );
  assert.deepEqual(counts.瑞典, [9, 4, 0, 0]);
  assert.deepEqual(counts.丹麦, [3, 7, 3, 0]);
  assert.deepEqual(counts.挪威, [1, 2, 9, 1]);
  assert.deepEqual(counts.芬兰, [1, 0, 1, 11]);
  assert.ok(rows.every((row) => !row.clubName && row.remark?.includes('不计分')));
  assert.ok(!rows.some((row) => row.countryName === '法罗群岛'));
});

test('首届无殿军，1981-85年份分歧保留但不重复建届，末届只取明确冠亚军', () => {
  const first = results[0];
  assert.equal(first.mode, 'LEAGUE_TOP_THREE');
  assert.equal(buildStandings(first).length, 3);
  const penultimate = results.find((row) => row.season === '1981-85')!;
  assert.equal(penultimate.year, 1985);
  assert.match(penultimate.remark!, /1985-05-22瑞典1-0挪威.*RSSSF以1981-83归档.*只建一届/);
  assert.equal(results.filter((row) => row.season === '1981-83').length, 0);
  const last = results.at(-1)!;
  assert.equal(last.mode, 'FINAL_ONLY');
  assert.equal(last.quantity, 6);
  assert.deepEqual(
    buildStandings(last).map((row) => [row.placement, row.countryName]),
    [
      ['CHAMPION', '芬兰'],
      ['RUNNER_UP', '冰岛']
    ]
  );
  assert.match(last.remark!, /挪威对法罗群岛取消.*季军未确定.*不建立季殿军/);
  assert.match(last.remark!, /League XI.*瑞典2001两场.*芬兰除对挪威外/);
});
