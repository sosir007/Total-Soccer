import assert from 'node:assert/strict';
import test from 'node:test';
import {
  JAPAN_J1_LEAGUE_CLUBS as clubs,
  JAPAN_J1_LEAGUE_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/japan-j1-league.js';

const season = (year: number) => editions.find((row) => row.year === year)!;
const podium = (year: number) => season(year).standings.map((r) => r.clubName);

test('J1职业时代33届，19家库内球队99条年度最终冠亚季军', () => {
  assert.equal(editions.length, 33);
  assert.equal(new Set(editions.map((r) => r.year)).size, 33);
  const rows = editions.flatMap((r) => r.standings);
  assert.equal(rows.length, 99);
  assert.equal(new Set(rows.map((r) => r.clubName)).size, 19);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (v) => rows.filter((r) => r.placement === v).length
    ),
    [33, 33, 33]
  );
  for (const edition of editions) {
    assert.equal(edition.name, String(edition.year));
    assert.equal(edition.season, String(edition.year));
    assert.equal(edition.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(edition.championShare, null);
    assert.equal(edition.championGroupKey, null);
    assert.ok(edition.externalUrl?.startsWith('https://www.rsssf.org/tablesj/'));
    assert.equal(new Set(edition.standings.map((r) => r.placement)).size, edition.standings.length);
    for (const row of edition.standings) assert.ok(clubs.some((c) => c.name === row.clubName));
  }
  assert.equal(season(1992), undefined);
  assert.equal(season(2026), undefined);
});

test('阶段冠军和全年积分第一不替代年度总冠军，不折半', () => {
  assert.deepEqual(podium(1999), ['磐田喜悦', '清水心跳', '柏太阳神']);
  assert.deepEqual(podium(2000), ['鹿岛鹿角', '横滨水手', '柏太阳神']);
  assert.deepEqual(podium(2015), ['广岛三箭', '大阪钢巴', '浦和红钻']);
  assert.deepEqual(podium(2016), ['鹿岛鹿角', '浦和红钻', '川崎前锋']);
  for (const year of [2002, 2003]) {
    assert.equal(season(year).standings.filter((r) => r.placement === 'CHAMPION').length, 1);
    assert.ok(season(year).remark?.includes('包揽两阶段'));
  }
});

test('新增五队补齐六个名次，横滨飞翼与横滨水手独立', () => {
  assert.deepEqual(podium(1993), ['东京绿茵', '鹿岛鹿角', '清水心跳']);
  assert.equal(clubs.find((c) => c.name === '东京绿茵')?.uid, '1196');
  assert.deepEqual(podium(1996), ['鹿岛鹿角', '名古屋鲸鱼', '横滨飞翼']);
  assert.ok(season(1996).remark?.includes('季军不归横滨水手'));
  assert.equal(
    season(2012).standings.find((r) => r.placement === 'RUNNER_UP')?.clubName,
    '仙台七夕'
  );
  for (const year of [1996, 2001, 2003, 2012, 2024, 2025])
    assert.equal(season(year).remark?.includes('库外名次留空'), false);
  assert.deepEqual(podium(2025), ['鹿岛鹿角', '柏太阳神', '京都不死鸟']);
});

test('全部冠军33次且横滨水手5冠5亚1季、清水1亚2季', () => {
  const counts = (name: string) =>
    ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (v) =>
        editions.flatMap((r) => r.standings).filter((r) => r.clubName === name && r.placement === v)
          .length
    );
  assert.deepEqual(counts('横滨水手'), [5, 5, 1]);
  assert.deepEqual(counts('清水心跳'), [0, 1, 2]);
  assert.equal(counts('鹿岛鹿角')[0], 9);
  assert.equal(counts('川崎前锋')[0], 4);
  assert.equal(season(1993).quantity, 10);
  assert.equal(season(1997).quantity, 17);
  assert.equal(season(1999).quantity, 16);
  assert.equal(season(2021).quantity, 20);
  assert.equal(season(2022).quantity, 18);
  assert.equal(season(2025).quantity, 20);
});
