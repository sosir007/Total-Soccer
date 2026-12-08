import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BELGIUM_SUPER_CUP_CLUBS as clubs,
  BELGIUM_SUPER_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/belgium-super-cup.js';

const byYear = (year: number) => editions.find((edition) => edition.year === year)!;

test('比利时超级杯46届九队76条，逐队统计为43冠33亚，均有外链', () => {
  assert.equal(editions.length, 46);
  assert.equal(new Set(editions.map((edition) => edition.name)).size, 46);
  assert.equal(clubs.length, 9);
  const rows = editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, 76);
  assert.equal(rows.filter((row) => row.placement === 'CHAMPION').length, 43);
  assert.equal(rows.filter((row) => row.placement === 'RUNNER_UP').length, 33);
  for (const [name, champions, runners] of [
    ['布鲁日', 18, 5],
    ['安德莱赫特', 13, 7],
    ['标准列日', 4, 5],
    ['亨克', 2, 7],
    ['贝弗伦', 2, 2],
    ['根特', 1, 3],
    ['安特卫普', 1, 1],
    ['梅赫伦', 0, 3],
    ['利尔斯', 2, 0]
  ] as const) {
    assert.equal(
      rows.filter((row) => row.clubName === name && row.placement === 'CHAMPION').length,
      champions,
      name
    );
    assert.equal(
      rows.filter((row) => row.clubName === name && row.placement === 'RUNNER_UP').length,
      runners,
      name
    );
  }
  for (const edition of editions) {
    assert.equal(edition.quantity, 2);
    assert.equal(edition.name, String(edition.year));
    assert.equal(edition.season, String(edition.year));
    assert.equal(edition.standingMode, 'FINAL_ONLY');
    assert.equal(edition.championShare, null);
    assert.equal(edition.championGroupKey, null);
    assert.ok(edition.externalUrl?.startsWith('https://'));
    assert.equal(
      new Set(edition.standings.map((row) => row.placement)).size,
      edition.standings.length
    );
    for (const row of edition.standings) {
      assert.ok(clubs.some((club) => club.name === row.clubName));
      assert.ok(['CHAMPION', 'RUNNER_UP'].includes(row.placement));
    }
  }
});

test('停办不生成荣誉，两回合及重赛不重复；递补不倒推杯赛冠军', () => {
  for (const year of [1989, 2020, 2027]) assert.equal(byYear(year), undefined);
  for (const year of [1980, 1982]) assert.ok(byYear(year).remark?.includes('业余球队'));
  for (const year of [1994, 1996, 2023]) assert.ok(byYear(year).remark?.includes('杯赛亚军递补'));
  assert.ok(byYear(1987).remark?.includes('合计3-1'));
  assert.ok(byYear(2006).remark?.includes('12月20日重赛'));
});

test('贝弗伦合并旧队两冠两亚，其他历史同名队不自动归现代实体', () => {
  const rows = editions.flatMap((edition) =>
    edition.standings
      .filter((row) => row.clubName === '贝弗伦')
      .map((row) => [edition.year, row.placement, row.remark])
  );
  assert.deepEqual(
    rows.map(([year, placement]) => [year, placement]),
    [
      [1979, 'CHAMPION'],
      [1980, 'RUNNER_UP'],
      [1983, 'RUNNER_UP'],
      [1984, 'CHAMPION']
    ]
  );
  for (const [, , remark] of rows) assert.ok(String(remark).includes('并非同一注册实体'));
  assert.deepEqual(
    byYear(1997).standings.map((r) => [r.clubName, r.placement]),
    [['利尔斯', 'CHAMPION']]
  );
  assert.ok(byYear(1997).remark?.includes('冠军利尔斯'));
  assert.ok(byYear(1997).remark?.includes('赫米纳尔埃克伦'));
  assert.ok(byYear(2005).remark?.includes('赫米纳尔比尔肖特'));
  assert.ok(!clubs.some((club) => club.uid === '298'));
});

test('2026已完赛，圣吉罗斯联合库外冠军留空，布鲁日记第五次亚军', () => {
  assert.deepEqual(
    byYear(2026).standings.map((row) => [row.placement, row.clubName]),
    [['RUNNER_UP', '布鲁日']]
  );
  assert.ok(byYear(2026).remark?.includes('冠军圣吉罗斯联合'));
  assert.ok(byYear(2026).remark?.includes('点球5-4'));
});
