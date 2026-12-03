import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MEXICO_CAMPEON_DE_CAMPEONES_CLUBS,
  MEXICO_CAMPEON_DE_CAMPEONES_PATCHES
} from '../src/scripts/data/competition-results/club/domestic/mexico-campeon-de-campeones.js';

function edition(year: number) {
  const item = MEXICO_CAMPEON_DE_CAMPEONES_PATCHES.find((row) => row.year === year);
  assert.ok(item, String(year));
  return item;
}

test('职业时代52届只关联14家库内球队44冠36亚', () => {
  assert.equal(MEXICO_CAMPEON_DE_CAMPEONES_PATCHES.length, 52);
  assert.equal(new Set(MEXICO_CAMPEON_DE_CAMPEONES_PATCHES.map((row) => row.name)).size, 52);
  const names = new Set(MEXICO_CAMPEON_DE_CAMPEONES_CLUBS.map((club) => club.name));
  assert.equal(names.size, 14);
  const standings = MEXICO_CAMPEON_DE_CAMPEONES_PATCHES.flatMap((row) => row.standings);
  assert.equal(standings.length, 80);
  assert.equal(standings.filter((s) => s.placement === 'CHAMPION').length, 44);
  assert.equal(standings.filter((s) => s.placement === 'RUNNER_UP').length, 36);
  assert.ok(standings.every((s) => names.has(s.clubName!)));
  assert.ok(standings.every((s) => ['CHAMPION', 'RUNNER_UP'].includes(s.placement)));
  assert.ok(MEXICO_CAMPEON_DE_CAMPEONES_PATCHES.every((row) => row.standingMode === 'FINAL_ONLY'));
});

test('逐队冠亚军次数按逐届结果核对，不采用有误的汇总次数', () => {
  const counts: Array<[string, number, number]> = [
    ['墨西哥美洲', 7, 8],
    ['瓜达拉哈拉', 7, 3],
    ['莱昂', 5, 4],
    ['托卢卡体育', 5, 4],
    ['阿特拉斯', 5, 1],
    ['新莱昂自治大学老虎', 4, 2],
    ['蓝十字', 4, 1],
    ['内卡萨', 2, 1],
    ['墨西哥美洲狮', 2, 1],
    ['普埃布拉', 1, 3],
    ['亚特兰特', 1, 2],
    ['桑托斯拉古纳', 1, 1],
    ['帕丘卡', 0, 4],
    ['蒙特雷', 0, 1]
  ];
  const standings = MEXICO_CAMPEON_DE_CAMPEONES_PATCHES.flatMap((row) => row.standings);
  for (const [name, champions, runners] of counts) {
    const rows = standings.filter((s) => s.clubName === name);
    assert.equal(rows.filter((s) => s.placement === 'CHAMPION').length, champions, name);
    assert.equal(rows.filter((s) => s.placement === 'RUNNER_UP').length, runners, name);
  }
});

test('七次直接授杯仅冠军，不制造亚军或短赛季折半', () => {
  for (const [year, champion] of [
    [1949, '莱昂'],
    [1969, '蓝十字'],
    [1970, '瓜达拉哈拉'],
    [1990, '普埃布拉'],
    [1995, '内卡萨'],
    [2022, '阿特拉斯'],
    [2024, '墨西哥美洲']
  ] as const) {
    assert.deepEqual(edition(year).standings, [{ placement: 'CHAMPION', clubName: champion }]);
    assert.ok(edition(year).remark?.includes('直接授杯，无比赛、无亚军'));
  }
  assert.equal(
    MEXICO_CAMPEON_DE_CAMPEONES_PATCHES.filter((row) => row.remark?.includes('直接授杯')).length,
    7
  );
  assert.ok(
    MEXICO_CAMPEON_DE_CAMPEONES_PATCHES.every(
      (row) => row.championShare === null && row.championGroupKey === null
    )
  );
});

test('名次按最终赛果，不把来源表的左列参赛资格当作冠军', () => {
  for (const [year, champion, runnerUp] of [
    [1962, '阿特拉斯', '瓜达拉哈拉'],
    [1966, '内卡萨', '墨西哥美洲'],
    [1971, '莱昂', '墨西哥美洲'],
    [1975, '墨西哥美洲狮', '托卢卡体育'],
    [2004, '墨西哥美洲狮', '帕丘卡'],
    [2015, '桑托斯拉古纳', '墨西哥美洲'],
    [2021, '蓝十字', '莱昂'],
    [2025, '托卢卡体育', '墨西哥美洲'],
    [2026, '蓝十字', '托卢卡体育']
  ] as const) {
    assert.deepEqual(edition(year).standings, [
      { placement: 'CHAMPION', clubName: champion },
      { placement: 'RUNNER_UP', clubName: runnerUp }
    ]);
  }
});

test('缺失俱乐部留空且保留史实，停办和非官方荣誉不混入', () => {
  assert.equal(edition(1943).standings.length, 0);
  assert.ok(edition(1943).remark?.includes('马尔特、莫克特苏马'));
  assert.equal(edition(1945).standings[0].clubName, '普埃布拉');
  assert.equal(edition(1945).standings[0].placement, 'RUNNER_UP');
  assert.equal(edition(1958).standings[0].clubName, '莱昂');
  assert.equal(edition(1958).standings[0].placement, 'RUNNER_UP');
  for (const year of [1942, 1973, 1977, 1987, 1991, 1992, 1996, 2002, 2007, 2012, 2014, 2020]) {
    assert.ok(!MEXICO_CAMPEON_DE_CAMPEONES_PATCHES.some((row) => row.year === year), String(year));
  }
  assert.ok(edition(2022).remark?.includes('Supercopa de la Liga MX不并入'));
  assert.ok(edition(2024).remark?.includes('Supercopa de la Liga MX不并入'));
});

test('每届保留自然年名称与外链，最新届次来源独立核对', () => {
  assert.ok(
    MEXICO_CAMPEON_DE_CAMPEONES_PATCHES.every(
      (row) => row.name === String(row.year) && row.season === row.name && row.externalUrl
    )
  );
  assert.ok(edition(2025).externalUrl?.endsWith('mex2025.html#campcamp'));
  assert.ok(edition(2026).externalUrl?.includes('2026_Campe%C3%B3n_de_Campeones'));
});
