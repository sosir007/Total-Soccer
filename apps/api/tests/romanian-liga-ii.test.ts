import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ROMANIAN_LIGA_II_PATCHES as editions,
  ROMANIAN_LIGA_II_EXPECTED_COUNTS as counts,
  ROMANIAN_LIGA_II_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/romanian-liga-ii.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const edition = (name: string) => editions.find((row) => row.name === name)!;
const seasons = (club: string, placement: string) =>
  editions
    .filter((row) => row.standings.some((s) => s.clubName === club && s.placement === placement))
    .map((row) => row.season);

test('正式86季，历史平行组全部归档，停办、战时非正式及春季杯不补造届次', () => {
  const crossYear = (start: number) => `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
  assert.deepEqual(
    [...new Set(editions.map((row) => row.season))],
    [
      ...Array.from({ length: 7 }, (_, i) => crossYear(1934 + i)),
      '1946-47',
      '1947-48',
      '1948-49',
      ...Array.from({ length: 7 }, (_, i) => String(1950 + i)),
      ...Array.from({ length: 69 }, (_, i) => crossYear(1957 + i))
    ]
  );
  assert.equal(editions.length, 204);
  assert.equal(new Set(editions.map((row) => row.name)).size, 204);
  for (const row of editions) {
    const groups = editions.filter((e) => e.season === row.season).length;
    assert.equal(row.championShare, groups > 1 ? groups : null);
    assert.equal(row.championGroupKey, groups > 1 ? `ROMANIAN_LIGA_II:${row.season}` : null);
    assert.equal(row.year, Number(row.season!.slice(0, 4)) + (row.season!.includes('-') ? 1 : 0));
    assert.equal(row.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(row.quantity, null);
    assert.equal(new Set(row.standings.map((s) => s.placement)).size, row.standings.length);
  }
  assert.equal(editions.filter((row) => row.season === '1934-35').length, 5);
  assert.equal(editions.filter((row) => row.season === '1938-39').length, 4);
  assert.equal(editions.filter((row) => row.season === '1992-93').length, 2);
  assert.ok(editions.filter((row) => row.year! >= 2017).every((row) => row.championShare === null));
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'romanian-liga-ii').length, 1);
});

test('认可的历史归属与纠错：佩特罗鲁1953、旧新克拉约瓦、灯塔与未来', () => {
  assert.deepEqual(seasons('佩特罗鲁', 'CHAMPION'), [
    '1940-41',
    '1953',
    '1976-77',
    '1981-82',
    '1984-85',
    '1988-89',
    '2002-03',
    '2010-11',
    '2021-22'
  ]);
  assert.match(edition('1953 第一组').remark!, /汇总误写1954/);
  assert.deepEqual(seasons('克拉约瓦大学1948', 'CHAMPION'), ['1963-64', '2005-06', '2020-21']);
  assert.deepEqual(seasons('克拉约瓦大学1948', 'RUNNER_UP'), ['1960-61']);
  assert.deepEqual(seasons('克拉约瓦大学', 'CHAMPION'), ['2013-14']);
  assert.equal(edition('2011-12 第一组').standings[0].clubName, '康斯坦察灯塔');
  assert.match(edition('2011-12 第一组').standings[0].remark!, /Viitorul/);
  assert.equal(edition('2008-09 第一组').standings[0].clubName, '阿斯特拉');
});

test('采用最终竞技名次：不能把升级、保级组第一或常规赛名次当成奖牌', () => {
  assert.equal(edition('2015-16 第二组').standings[0].placement, 'RUNNER_UP');
  assert.equal(edition('2015-16 第二组').standings[0].clubName, '阿拉德纺织厂');
  assert.deepEqual(
    edition('2022-23').standings.map((row) => [row.placement, row.clubName]),
    [
      ['RUNNER_UP', 'CSA布加勒斯特星'],
      ['THIRD_PLACE', '加拉茨钢铁']
    ]
  );
  assert.deepEqual(seasons('CSA布加勒斯特星', 'RUNNER_UP'), ['2022-23', '2024-25']);
  assert.deepEqual(
    edition('2020-21').standings.map((row) => row.clubName),
    ['克拉约瓦大学1948', '布加勒斯特快速']
  );
  assert.equal(edition('2023-24').standings.length, 0);
  assert.match(edition('2023-24').remark!, /Selimbar|Șelimbăr/);
});

test('精确区分同名与独立实体，不归母队或同城队', () => {
  assert.ok(!edition('1939-40 第三组').standings.some((row) => row.clubName === '雷希察'));
  assert.ok(!edition('1940-41 第一组').standings.some((row) => row.clubName === '雷希察'));
  assert.equal(edition('1948-49 第二组').standings[0].clubName, '雷希察');
  assert.equal(edition('1948-49 第二组').standings[0].placement, 'RUNNER_UP');
  assert.equal(edition('1950 第一组').standings.length, 0);
  assert.equal(edition('1957-58 第二组').standings.length, 1);
  assert.equal(edition('2014-15 第二组').standings.length, 0);
  assert.equal(edition('2016-17').standings.length, 1);
  assert.equal(edition('2016-17').standings[0].clubName, '阿拉德纺织厂');
  const names = new Set(editions.flatMap((row) => row.standings.map((s) => s.clubName)));
  for (const name of ['布加勒斯特迪纳摩', '蒂米什瓦拉', '蒂米什瓦拉里彭西亚', '布加勒斯特星'])
    assert.ok(!names.has(name), name);
});

test('库内108条与审核一致，分组只摊冠军分，每条两位汇总为41.27分', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 108);
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [48, 29, 31]
  );
  const totals: Record<string, number> = {};
  for (const [name, expected] of Object.entries(counts)) {
    assert.deepEqual(
      placements.map((p) => rows.filter((s) => s.clubName === name && s.placement === p).length),
      expected
    );
    totals[name] = 0;
  }
  for (const row of editions)
    for (const standing of row.standings) {
      const value =
        standing.placement === 'CHAMPION'
          ? 1 / (row.championShare || 1)
          : standing.placement === 'RUNNER_UP'
            ? 0.4
            : 0.25;
      totals[standing.clubName!] += Math.round(value * 100) / 100;
    }
  for (const name of Object.keys(totals)) totals[name] = Math.round(totals[name] * 100) / 100;
  assert.deepEqual(totals, scores);
  assert.equal(
    Math.round(Object.values(totals).reduce((sum, value) => sum + value, 0) * 100) / 100,
    41.27
  );
});
