import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MEXICO_COPA_MX_CLUBS,
  MEXICO_COPA_MX_PATCHES
} from '../src/scripts/data/competition-results/club/domestic/mexico-copa-mx.js';

function edition(name: string) {
  const result = MEXICO_COPA_MX_PATCHES.find((item) => item.name === name);
  assert.ok(result, name);
  return result;
}

test('墨西哥杯职业时代56届仅关联库内17队46冠40亚', () => {
  assert.equal(MEXICO_COPA_MX_PATCHES.length, 56);
  assert.equal(new Set(MEXICO_COPA_MX_PATCHES.map((item) => item.name)).size, 56);
  const standings = MEXICO_COPA_MX_PATCHES.flatMap((item) => item.standings);
  assert.equal(standings.length, 86);
  assert.equal(standings.filter((s) => s.placement === 'CHAMPION').length, 46);
  assert.equal(standings.filter((s) => s.placement === 'RUNNER_UP').length, 40);
  const names = new Set(MEXICO_COPA_MX_CLUBS.map((club) => club.name));
  assert.equal(names.size, 17);
  assert.ok(standings.every((s) => names.has(s.clubName!)));
  assert.ok(standings.every((s) => ['CHAMPION', 'RUNNER_UP'].includes(s.placement)));
  assert.ok(MEXICO_COPA_MX_PATCHES.every((item) => item.standingMode === 'FINAL_ONLY'));
});

test('逐队职业期冠亚军次数与RSSSF汇总一致', () => {
  const expected: Array<[string, number, number]> = [
    ['墨西哥美洲', 6, 3],
    ['莱昂', 5, 5],
    ['普埃布拉', 5, 1],
    ['瓜达拉哈拉', 4, 8],
    ['阿特拉斯', 4, 2],
    ['蓝十字', 4, 2],
    ['内卡萨', 4, 1],
    ['蒙特雷', 3, 3],
    ['新莱昂自治大学老虎', 3, 1],
    ['亚特兰特', 2, 6],
    ['托卢卡体育', 2, 2],
    ['瓜达拉哈拉大学', 1, 2],
    ['莫雷利亚', 1, 2],
    ['墨西哥美洲狮', 1, 0],
    ['桑托斯拉古纳', 1, 0],
    ['帕丘卡', 0, 1],
    ['蒂华纳', 0, 1]
  ];
  const standings = MEXICO_COPA_MX_PATCHES.flatMap((item) => item.standings);
  for (const [clubName, champions, runners] of expected) {
    const rows = standings.filter((s) => s.clubName === clubName);
    assert.equal(rows.filter((s) => s.placement === 'CHAMPION').length, champions, clubName);
    assert.equal(rows.filter((s) => s.placement === 'RUNNER_UP').length, runners, clubName);
  }
});

test('缺失球队名次留空，不拿同城球队或其他名次替代', () => {
  assert.equal(edition('1946-47').standings.length, 0);
  assert.ok(edition('1946-47').remark?.includes('莫克特苏马、奥罗'));
  assert.equal(edition('2012 Apertura').standings.length, 0);
  assert.equal(edition('1942-43').standings[0].placement, 'RUNNER_UP');
  assert.equal(edition('1942-43').standings[0].clubName, '亚特兰特');
  assert.ok(edition('1991-92').remark?.includes('华雷斯眼镜蛇'));
  assert.ok(edition('2019 Clausura').remark?.includes('亚军华雷斯'));
  assert.equal(edition('1991-92').standings.length, 1);
  assert.equal(edition('2019 Clausura').standings.length, 1);
});

test('决赛小组按最终前二，最后一届蒙特雷冠军蒂华纳亚军', () => {
  for (const name of ['1951-52', '1971-72', '1974-75']) {
    assert.ok(edition(name).remark?.includes('决赛小组最终前二'));
  }
  assert.deepEqual(
    edition('1974-75').standings.map((s) => s.clubName),
    ['墨西哥美洲狮', '瓜达拉哈拉大学']
  );
  assert.deepEqual(
    edition('2019-20').standings.map((s) => s.clubName),
    ['蒙特雷', '蒂华纳']
  );
  assert.equal(edition('2019-20').year, 2020);
  assert.equal(edition('2019-20').championShare, null);
});

test('2012-19双杯按年度周期分摊，分母不受缺失冠军影响', () => {
  for (let year = 2012; year <= 2018; year++) {
    const first = edition(`${year} Apertura`);
    const second = edition(`${year + 1} Clausura`);
    assert.equal(first.championShare, 2);
    assert.equal(second.championShare, 2);
    assert.equal(first.championGroupKey, second.championGroupKey);
  }
  assert.notEqual(
    edition('2013 Clausura').championGroupKey,
    edition('2013 Apertura').championGroupKey
  );
  assert.equal(edition('2013 Clausura').championShare, 2);
  assert.equal(edition('1996-97').championShare, null);
});

test('业余时代、停办年度及其他杯赛不混入，每届保留赛季来源', () => {
  const names = new Set(MEXICO_COPA_MX_PATCHES.map((item) => item.name));
  for (const name of ['1932-33', '1941-42', '1972-73', '1986-87', '1992-93', '2011-12', '2020']) {
    assert.ok(!names.has(name), name);
  }
  assert.ok(MEXICO_COPA_MX_PATCHES.every((item) => item.season === item.name && item.externalUrl));
  assert.ok(edition('2012 Apertura').externalUrl?.endsWith('mex2013.html#copa'));
  assert.ok(edition('2013 Clausura').externalUrl?.endsWith('mex2013.html#copac'));
  assert.ok(edition('1969-70').externalUrl?.endsWith('mex6970.html'));
  assert.ok(edition('2019-20').externalUrl?.endsWith('mex2020.html#copa'));
});
