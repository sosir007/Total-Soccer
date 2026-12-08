import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BELGIUM_CUP_CLUBS,
  BELGIUM_CUP_PATCHES
} from '../src/scripts/data/competition-results/club/domestic/belgium-cup.js';

function edition(name: string) {
  const result = BELGIUM_CUP_PATCHES.find((item) => item.name === name);
  assert.ok(result, name);
  return result;
}

test('比利时杯71届、库内九队48冠39亚，与逐队历史统计一致', () => {
  assert.equal(BELGIUM_CUP_PATCHES.length, 71);
  assert.equal(new Set(BELGIUM_CUP_PATCHES.map((item) => item.name)).size, 71);
  assert.equal(BELGIUM_CUP_CLUBS.length, 9);
  const standings = BELGIUM_CUP_PATCHES.flatMap((item) => item.standings);
  assert.equal(standings.length, 87);
  assert.equal(standings.filter((row) => row.placement === 'CHAMPION').length, 48);
  assert.equal(standings.filter((row) => row.placement === 'RUNNER_UP').length, 39);
  for (const [name, champions, runners] of [
    ['布鲁日', 12, 8],
    ['安德莱赫特', 9, 7],
    ['标准列日', 8, 10],
    ['亨克', 5, 1],
    ['根特', 4, 2],
    ['安特卫普', 4, 2],
    ['梅赫伦', 2, 5],
    ['贝弗伦', 2, 3],
    ['利尔斯', 2, 1]
  ] as const) {
    const rows = standings.filter((row) => row.clubName === name);
    assert.equal(rows.filter((row) => row.placement === 'CHAMPION').length, champions, name);
    assert.equal(rows.filter((row) => row.placement === 'RUNNER_UP').length, runners, name);
  }
});

test('省队杯、停办届次和未完赛届次不录，所有正式届次仅冠亚军且不分摊', () => {
  for (const name of [
    '1907-08',
    '1908-09',
    '1914-15',
    '1925-26',
    '1935-36',
    '1943-44',
    '1956-57',
    '1962-63',
    '2026-27'
  ]) {
    assert.ok(!BELGIUM_CUP_PATCHES.some((row) => row.name === name), name);
  }
  for (const row of BELGIUM_CUP_PATCHES) {
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.equal(row.year, Number(row.season!.slice(0, 4)) + 1);
    assert.ok(row.externalUrl?.startsWith('https://www.rsssf.org/tablesb/'));
    assert.ok(
      row.standings.every((standing) => ['CHAMPION', 'RUNNER_UP'].includes(standing.placement))
    );
  }
});

test('历史同名实体不挂现代队，布鲁日旧名与梅赫伦同城队分清', () => {
  for (const name of ['比尔肖特']) {
    assert.ok(
      !BELGIUM_CUP_PATCHES.some((row) =>
        row.standings.some((standing) => standing.clubName === name)
      )
    );
  }
  for (const name of ['1911-12', '1912-13', '1926-27', '1970-71', '1981-82']) {
    assert.equal(edition(name).standings.length, 0, name);
    assert.ok(edition(name).remark?.includes('名次留空'));
  }
  assert.deepEqual(
    edition('1913-14').standings.map((row) => [row.placement, row.clubName]),
    [['RUNNER_UP', '布鲁日']]
  );
  assert.deepEqual(
    edition('1953-54').standings.map((row) => [row.placement, row.clubName]),
    [['CHAMPION', '标准列日']]
  );
  assert.deepEqual(
    edition('1966-67').standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '标准列日'],
      ['RUNNER_UP', '梅赫伦']
    ]
  );
});

test('贝弗伦合并旧队两冠三亚，逐条保留来源时名和不同注册实体说明', () => {
  assert.equal(BELGIUM_CUP_CLUBS.find((club) => club.name === '贝弗伦')?.uid, '539089');
  const rows = BELGIUM_CUP_PATCHES.flatMap((edition) =>
    edition.standings
      .filter((row) => row.clubName === '贝弗伦')
      .map((row) => [edition.season, row.placement, row.remark])
  );
  assert.deepEqual(
    rows.map(([season, placement]) => [season, placement]),
    [
      ['1977-78', 'CHAMPION'],
      ['1979-80', 'RUNNER_UP'],
      ['1982-83', 'CHAMPION'],
      ['1984-85', 'RUNNER_UP'],
      ['2003-04', 'RUNNER_UP']
    ]
  );
  for (const [season, , remark] of rows) {
    assert.ok(remark?.includes('来源时名：KSK Beveren'));
    assert.ok(remark?.includes('非同一注册实体'));
    assert.ok(edition(season!).remark?.includes('合并旧KSK Beveren队史'));
  }
});

test('疫情延期保留原赛季，欧战禁赛不撤杯赛冠军，最新完赛亚军保留', () => {
  assert.equal(edition('2019-20').year, 2020);
  assert.ok(edition('2019-20').remark?.includes('2020年8月1日'));
  assert.deepEqual(
    edition('2019-20').standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '安特卫普'],
      ['RUNNER_UP', '布鲁日']
    ]
  );
  assert.deepEqual(
    edition('2018-19').standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '梅赫伦'],
      ['RUNNER_UP', '根特']
    ]
  );
  assert.deepEqual(
    edition('2025-26').standings.map((row) => [row.placement, row.clubName]),
    [['RUNNER_UP', '安德莱赫特']]
  );
});
