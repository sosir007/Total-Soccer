import assert from 'node:assert/strict';
import test from 'node:test';
import { URUGUAY_PRIMERA_DIVISION_PATCHES as editions } from '../src/scripts/data/competition-results/club/domestic/uruguay-primera-division.js';

function edition(season: string) {
  const found = editions.find((item) => item.name === season);
  assert.ok(found, season);
  return found;
}

test('只记录AUF赛季总荣誉，四队历史累计与逐届来源一致', () => {
  assert.equal(editions.length, 123);
  assert.equal(new Set(editions.map((item) => item.name)).size, 123);
  const standings = editions.flatMap((item) => item.standings);
  assert.equal(standings.length, 237);
  for (const [clubName, champion, runnerUp, third] of [
    ['佩纳罗尔', 53, 43, 9],
    ['乌拉圭国民', 50, 46, 16],
    ['多瑙河', 4, 3, 7],
    ['贝拉维斯塔', 1, 1, 4]
  ] as const) {
    const rows = standings.filter((row) => row.clubName === clubName);
    assert.equal(rows.filter((row) => row.placement === 'CHAMPION').length, champion, clubName);
    assert.equal(rows.filter((row) => row.placement === 'RUNNER_UP').length, runnerUp, clubName);
    assert.equal(rows.filter((row) => row.placement === 'THIRD_PLACE').length, third, clubName);
  }
  assert.ok(editions.every((item) => item.standingMode === 'LEAGUE_TOP_THREE'));
  assert.ok(editions.every((item) => item.quantity && item.externalUrl && item.remark));
  for (const season of ['1904', '1925', '1926', '1930', '1948', '2027']) {
    assert.ok(!editions.some((item) => item.name === season), season);
  }
  assert.ok(editions.every((item) => !/Apertura|Clausura|Intermedio|FUF/.test(item.name!)));
});

test('CURCC映射保留时名，1911国民第五及1947未授亚军不照抄汇总', () => {
  for (const year of ['1900', '1901', '1905', '1907', '1911']) {
    const row = edition(year).standings.find((item) => item.placement === 'CHAMPION');
    assert.equal(row?.clubName, '佩纳罗尔');
    assert.ok(row?.remark?.includes('CURCC'));
  }
  assert.ok(!edition('1911').standings.some((row) => row.clubName === '乌拉圭国民'));
  assert.deepEqual(
    edition('1947').standings.map((row) => [row.placement, row.clubName]),
    [['CHAMPION', '乌拉圭国民']]
  );
  assert.ok(edition('1947').remark?.includes('Second Place not awarded'));
  assert.ok(edition('1923').externalUrl?.endsWith('_of_AUF'));
  assert.ok(edition('1924').externalUrl?.endsWith('_of_AUF'));
});

test('附加赛结果及特殊亚军认定优先，2016冠军分摊不改变次数和亚季军', () => {
  assert.equal(
    edition('1986').standings.find((row) => row.placement === 'CHAMPION')?.clubName,
    '佩纳罗尔'
  );
  assert.equal(
    edition('1994').standings.find((row) => row.placement === 'THIRD_PLACE')?.clubName,
    '乌拉圭国民'
  );
  assert.equal(
    edition('2011-12').standings.find((row) => row.placement === 'RUNNER_UP')?.clubName,
    '佩纳罗尔'
  );
  assert.ok(edition('2011-12').remark?.includes('总决赛未举行'));
  const shared = editions.filter((item) => item.championShare === 2);
  assert.deepEqual(
    shared.map((item) => item.name),
    ['2015-16', '2016']
  );
  assert.ok(
    shared.every(
      (item) => item.year === 2016 && item.championGroupKey === 'URUGUAY_PRIMERA_DIVISION:2016'
    )
  );
  assert.equal(
    shared.reduce((sum, item) => sum + 4 / item.championShare!, 0),
    4
  );
  assert.equal(edition('2005').year, 2005);
  assert.equal(edition('2005-06').year, 2006);
  assert.equal(edition('2005').championShare, null);
  assert.equal(edition('2005-06').championShare, null);
  assert.equal(edition('2020').year, 2020);
  assert.equal(edition('2020').championShare, null);
  assert.equal(edition('2005-06').quantity, 20);
  assert.equal(edition('2018').quantity, 15);
});
