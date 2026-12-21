import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AUSTRIA_2_LIGA_CLUBS,
  AUSTRIA_2_LIGA_PATCHES
} from '../src/scripts/data/competition-results/club/domestic/austria-2-liga.js';

function edition(season: string) {
  const row = AUSTRIA_2_LIGA_PATCHES.find((item) => item.name === season);
  assert.ok(row, season);
  return row;
}

test('现代奥乙52届连续建档，关联十一队49条已确认荣誉', () => {
  assert.equal(AUSTRIA_2_LIGA_PATCHES.length, 52);
  assert.equal(new Set(AUSTRIA_2_LIGA_PATCHES.map((item) => item.name)).size, 52);
  assert.deepEqual(
    AUSTRIA_2_LIGA_CLUBS.map((club) => [club.uid, club.name]),
    [
      ['137962', '蓝白林茨'],
      ['16046867', '奥地利萨尔茨堡'],
      ['154', '林茨竞技'],
      ['16034828', '沃尔夫斯贝格'],
      ['137947', '弗洛里茨多夫'],
      ['137973', '阿尔特阿赫'],
      ['159', '里德'],
      ['16309710', '格拉茨AK'],
      ['101154', '第一维也纳'],
      ['5603779', '瓦克尔因斯布鲁克'],
      ['16324690', 'WSG蒂罗尔']
    ]
  );
  assert.deepEqual(
    AUSTRIA_2_LIGA_PATCHES.flatMap((item) =>
      item.standings
        .filter((row) => ['蓝白林茨', '奥地利萨尔茨堡'].includes(row.clubName!))
        .map((row) => [item.name, row.clubName, row.placement])
    ),
    [
      ['1977-78', '奥地利萨尔茨堡', 'CHAMPION'],
      ['1993-94', '蓝白林茨', 'RUNNER_UP'],
      ['1995-96', '蓝白林茨', 'CHAMPION'],
      ['2020-21', '蓝白林茨', 'CHAMPION'],
      ['2021-22', '蓝白林茨', 'THIRD_PLACE'],
      ['2022-23', '蓝白林茨', 'CHAMPION']
    ]
  );
  assert.equal(AUSTRIA_2_LIGA_PATCHES.flatMap((item) => item.standings).length, 49);
  for (let start = 1974; start <= 2025; start++) {
    const row = edition(`${start}-${String(start + 1).slice(-2)}`);
    assert.equal(row.year, start + 1);
    assert.equal(row.season, row.name);
    assert.equal(row.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.ok(row.externalUrl?.startsWith('https://www.rsssf.org/tableso/'));
  }
  assert.ok(!AUSTRIA_2_LIGA_PATCHES.some((item) => item.name === '1968-69'));
  assert.ok(!AUSTRIA_2_LIGA_PATCHES.some((item) => item.name === '2026-27'));
});

test('一二级混合附加赛不推导前三，1991升级不认作已确认冠军', () => {
  for (let start = 1985; start <= 1992; start++) {
    const row = edition(`${start}-${String(start + 1).slice(-2)}`);
    assert.ok(row.remark?.includes('混合附加赛'));
    assert.equal(row.standings.length, 0);
  }
  assert.ok(edition('1986-87').remark?.includes('存在分歧'));
  assert.ok(edition('1988-89').remark?.includes('不把升级认作冠军'));
  assert.ok(edition('1990-91').remark?.includes('不将秋季第二误记亚军'));
  assert.ok(edition('1990-91').remark?.includes('正式冠军认定待核'));
  assert.ok(edition('1990-91').remark?.includes('不计荣誉数量和分数'));
  for (const season of ['1993-94', '1995-96']) {
    assert.ok(
      edition(season)
        .standings.find((row) => row.clubName === '蓝白林茨')
        ?.remark?.includes('非同一法律实体')
    );
  }
  assert.ok(!edition('2020-21').standings[0].remark?.includes('老FC林茨'));
});

test('库外球队及二队名次留空，未升级冠军保留，季军不被前排缺队补位', () => {
  for (const season of ['2013-14', '2019-20']) {
    assert.equal(edition(season).standings.length, 1);
    assert.ok(!edition(season).standings.some((row) => row.placement === 'RUNNER_UP'));
    assert.ok(edition(season).remark?.includes('FC Liefering'));
  }
  assert.deepEqual(
    edition('2020-21').standings.map((row) => row.clubName),
    ['蓝白林茨']
  );
  assert.ok(edition('2020-21').remark?.includes('未申请升级许可不影响冠军'));
  assert.ok(edition('2021-22').remark?.includes('未入库球队对应名次留空：冠军SC Austria Lustenau'));
  assert.deepEqual(
    edition('2021-22').standings.map((row) => [row.placement, row.clubName]),
    [
      ['RUNNER_UP', '弗洛里茨多夫'],
      ['THIRD_PLACE', '蓝白林茨']
    ]
  );
  assert.equal(edition('2025-26').standings.length, 0);
});

test('新增LASK、沃尔夫斯贝格、弗洛里茨多夫的10条奥乙名次不补位', () => {
  const names = new Set(['林茨竞技', '沃尔夫斯贝格', '弗洛里茨多夫']);
  assert.deepEqual(
    AUSTRIA_2_LIGA_PATCHES.flatMap((item) =>
      item.standings
        .filter((row) => names.has(row.clubName!))
        .map((row) => [item.name, row.clubName, row.placement])
    ),
    [
      ['1978-79', '林茨竞技', 'CHAMPION'],
      ['1993-94', '林茨竞技', 'CHAMPION'],
      ['2005-06', '林茨竞技', 'RUNNER_UP'],
      ['2006-07', '林茨竞技', 'CHAMPION'],
      ['2011-12', '沃尔夫斯贝格', 'CHAMPION'],
      ['2011-12', '林茨竞技', 'THIRD_PLACE'],
      ['2014-15', '林茨竞技', 'THIRD_PLACE'],
      ['2015-16', '林茨竞技', 'RUNNER_UP'],
      ['2016-17', '林茨竞技', 'CHAMPION'],
      ['2021-22', '弗洛里茨多夫', 'RUNNER_UP']
    ]
  );
});

test('瓦克尔2002新队仅有自身五条，WSG只录自身2019冠军', () => {
  assert.deepEqual(
    AUSTRIA_2_LIGA_PATCHES.flatMap((item) =>
      item.standings
        .filter((row) => row.clubName === '瓦克尔因斯布鲁克')
        .map((row) => [item.name, row.placement])
    ),
    [
      ['2003-04', 'CHAMPION'],
      ['2008-09', 'RUNNER_UP'],
      ['2009-10', 'CHAMPION'],
      ['2015-16', 'THIRD_PLACE'],
      ['2017-18', 'CHAMPION']
    ]
  );
  assert.deepEqual(
    AUSTRIA_2_LIGA_PATCHES.filter((item) =>
      item.standings.some((row) => row.clubName === 'WSG蒂罗尔')
    ).map((item) => item.name),
    ['2018-19']
  );
  assert.ok(!edition('1980-81').standings.some((row) => row.placement === 'CHAMPION'));
  for (const [name, expected] of [
    ['阿尔特阿赫', [2, 3, 1]],
    ['里德', [3, 3, 0]],
    ['格拉茨AK', [3, 1, 1]],
    ['第一维也纳', [1, 1, 8]]
  ] as const) {
    const rows = AUSTRIA_2_LIGA_PATCHES.flatMap((item) => item.standings).filter(
      (row) => row.clubName === name
    );
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
        (p) => rows.filter((row) => row.placement === p).length
      ),
      expected,
      name
    );
  }
});
