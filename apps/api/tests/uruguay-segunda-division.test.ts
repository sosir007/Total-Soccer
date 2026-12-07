import assert from 'node:assert/strict';
import test from 'node:test';
import { URUGUAY_SEGUNDA_DIVISION_PATCHES as editions } from '../src/scripts/data/competition-results/club/domestic/uruguay-segunda-division.js';

const bySeason = (season: string) => editions.find((edition) => edition.season === season)!;
const seasonsFor = (clubName: string, placement: string) =>
  editions
    .filter((edition) =>
      edition.standings.some((row) => row.clubName === clubName && row.placement === placement)
    )
    .map((edition) => edition.season);

test('现代职业乌乙与旧中级联赛、未完成赛季区分，只录库内两队18条', () => {
  assert.equal(editions.length, 85);
  assert.equal(new Set(editions.map((edition) => edition.name)).size, 85);
  assert.equal(
    editions.some((edition) => edition.year! < 1942 || edition.year === 1948),
    false
  );
  assert.deepEqual(seasonsFor('多瑙河', 'CHAMPION'), ['1947', '1960', '1970']);
  assert.deepEqual(seasonsFor('多瑙河', 'RUNNER_UP'), ['2021']);
  assert.deepEqual(seasonsFor('多瑙河', 'THIRD_PLACE'), ['1945']);
  assert.deepEqual(seasonsFor('贝拉维斯塔', 'CHAMPION'), ['1949', '1968', '1976', '1997', '2005']);
  assert.deepEqual(seasonsFor('贝拉维斯塔', 'RUNNER_UP'), ['1947', '1952', '2009-10']);
  assert.deepEqual(seasonsFor('贝拉维斯塔', 'THIRD_PLACE'), [
    '1942',
    '1944',
    '1951',
    '1961',
    '1962'
  ]);
  assert.equal(editions.flatMap((edition) => edition.standings).length, 18);
  assert.deepEqual(bySeason('1959').standings, []);
});

test('2009-10贝拉维斯塔按明确最终亚军记，不重复年度榜季军；升级赛胜者不自动为季军', () => {
  assert.deepEqual(
    bySeason('2009-10').standings.map((row) => [row.clubName, row.placement]),
    [['贝拉维斯塔', 'RUNNER_UP']]
  );
  assert.ok(bySeason('2009-10').standings[0].remark?.includes('第三（40分）'));
  assert.ok(bySeason('2009-10').standings[0].remark?.includes('Subcampeón'));
  assert.ok(bySeason('2009-10').externalUrl?.includes('2009-10'));
  assert.equal(
    bySeason('2021').standings.some((row) => row.placement === 'THIRD_PLACE'),
    false
  );
  assert.ok(bySeason('2021').remark?.includes('第三升级名额附加赛不直接记作季军'));
});

test('2005与2005-06不分摊；2016结束年两个完整冠军同组折半，不因阶段赛增加冠军', () => {
  assert.equal(bySeason('2005').year, 2005);
  assert.equal(bySeason('2005-06').year, 2006);
  assert.equal(bySeason('2005').championShare, null);
  assert.equal(bySeason('2005-06').championShare, null);
  assert.deepEqual(
    editions
      .filter((edition) => edition.championShare != null)
      .map((edition) => [
        edition.season,
        edition.year,
        edition.championShare,
        edition.championGroupKey
      ]),
    [
      ['2015-16', 2016, 2, 'URUGUAY_SEGUNDA_DIVISION:2016'],
      ['2016', 2016, 2, 'URUGUAY_SEGUNDA_DIVISION:2016']
    ]
  );
});
