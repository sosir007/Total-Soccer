import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AUSTRIA_CUP_CLUBS,
  AUSTRIA_CUP_PATCHES
} from '../src/scripts/data/competition-results/club/domestic/austria-cup.js';

function edition(name: string) {
  const result = AUSTRIA_CUP_PATCHES.find((item) => item.name === name);
  assert.ok(result, name);
  return result;
}

test('正式杯赛91届关联库内十二队69冠55亚，与逐队历史汇总一致', () => {
  assert.equal(AUSTRIA_CUP_PATCHES.length, 91);
  assert.equal(new Set(AUSTRIA_CUP_PATCHES.map((item) => item.name)).size, 91);
  const standings = AUSTRIA_CUP_PATCHES.flatMap((item) => item.standings);
  assert.equal(standings.length, 124);
  assert.equal(standings.filter((item) => item.placement === 'CHAMPION').length, 69);
  assert.equal(standings.filter((item) => item.placement === 'RUNNER_UP').length, 55);
  assert.equal(AUSTRIA_CUP_CLUBS.length, 12);
  const names = new Set(AUSTRIA_CUP_CLUBS.map((club) => club.name));
  assert.ok(standings.every((item) => names.has(item.clubName!)));
  for (const [name, champions, runners] of [
    ['奥地利维也纳', 27, 12],
    ['维也纳快速', 14, 16],
    ['萨尔茨堡红牛', 9, 1],
    ['奥地利萨尔茨堡', 0, 4],
    ['蓝白林茨', 0, 2],
    ['格拉茨风暴', 7, 4],
    ['林茨竞技', 2, 5],
    ['沃尔夫斯贝格', 1, 0],
    ['第一维也纳', 3, 6],
    ['格拉茨AK', 4, 2],
    ['里德', 2, 2],
    ['阿尔特阿赫', 0, 1]
  ] as const) {
    const rows = standings.filter((item) => item.clubName === name);
    assert.equal(rows.filter((item) => item.placement === 'CHAMPION').length, champions, name);
    assert.equal(rows.filter((item) => item.placement === 'RUNNER_UP').length, runners, name);
  }
});

test('历史前身、停办、德国杯和业余杯不混入；循环制取前二且库外名次不替补', () => {
  for (const season of [
    '1906-07',
    '1914-15',
    '1917-18',
    '1938-39',
    '1943-44',
    '1944-45',
    '1949-50',
    '1957-58',
    '2007-08',
    '2026-27'
  ]) {
    assert.ok(!AUSTRIA_CUP_PATCHES.some((item) => item.name === season), season);
  }
  assert.deepEqual(
    edition('1930-31').standings.map((item) => [item.placement, item.clubName]),
    [['RUNNER_UP', '奥地利维也纳']]
  );
  assert.ok(edition('1930-31').remark?.includes('16分冠军'));
  assert.ok(edition('1930-31').remark?.includes('15分亚军'));
  assert.deepEqual(
    edition('1964-65').standings.map((row) => [row.placement, row.clubName]),
    [['CHAMPION', '林茨竞技']]
  );
  assert.deepEqual(
    edition('2025-26').standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '林茨竞技'],
      ['RUNNER_UP', '阿尔特阿赫']
    ]
  );
  assert.ok(edition('2025-26').remark?.includes('LASK Linz'));
  for (const item of AUSTRIA_CUP_PATCHES) {
    assert.equal(item.standingMode, 'FINAL_ONLY');
    assert.equal(item.championShare, null);
    assert.equal(item.championGroupKey, null);
    assert.equal(item.season, item.name);
    assert.equal(item.year, Number(item.name!.slice(0, 4)) + 1);
    assert.ok(item.externalUrl?.startsWith('https://www.rsssf.org/tableso/'));
    assert.ok(item.standings.every((row) => ['CHAMPION', 'RUNNER_UP'].includes(row.placement)));
  }
});

test('林茨仅合并老FC林茨两次亚军，萨尔茨堡四次旧队亚军保持既有分段', () => {
  for (const [name, expected] of [
    ['蓝白林茨', ['1977-78', '1993-94']],
    ['奥地利萨尔茨堡', ['1973-74', '1979-80', '1980-81', '1999-00']]
  ] as const) {
    const rows = AUSTRIA_CUP_PATCHES.filter((item) =>
      item.standings.some((row) => row.clubName === name)
    );
    assert.deepEqual(
      rows.map((item) => item.name),
      expected
    );
    assert.ok(
      rows.every((item) =>
        item.standings
          .filter((row) => row.clubName === name)
          .every((row) => row.placement === 'RUNNER_UP')
      )
    );
  }
  for (const season of ['1977-78', '1993-94']) {
    const row = edition(season).standings.find((item) => item.clubName === '蓝白林茨');
    assert.ok(row?.remark?.includes('非同一法律实体'));
    assert.ok(edition(season).remark?.includes('项目历史合并口径'));
  }
  assert.deepEqual(
    edition('2017-18').standings.map((item) => [item.placement, item.clubName]),
    [
      ['CHAMPION', '格拉茨风暴'],
      ['RUNNER_UP', '萨尔茨堡红牛']
    ]
  );
});
