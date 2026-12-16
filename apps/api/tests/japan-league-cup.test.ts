import assert from 'node:assert/strict';
import test from 'node:test';
import {
  JAPAN_LEAGUE_CUP_CLUBS as clubs,
  JAPAN_LEAGUE_CUP_EXPECTED_COUNTS as counts,
  JAPAN_LEAGUE_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/japan-league-cup.js';

const season = (year: number) => editions.find((row) => row.year === year)!;

test('现代日本联赛杯33届19队66条，只有冠亚军', () => {
  assert.equal(editions.length, 33);
  assert.equal(new Set(editions.map((row) => row.year)).size, 33);
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 66);
  assert.equal(rows.filter((row) => row.placement === 'CHAMPION').length, 33);
  assert.equal(rows.filter((row) => row.placement === 'RUNNER_UP').length, 33);
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 19);
  for (const club of clubs)
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP'].map(
        (placement) =>
          rows.filter((row) => row.clubName === club.name && row.placement === placement).length
      ),
      counts[club.name]
    );
  for (const edition of editions) {
    assert.equal(edition.name, String(edition.year));
    assert.equal(edition.season, String(edition.year));
    assert.equal(edition.standingMode, 'FINAL_ONLY');
    assert.equal(edition.championShare, null);
    assert.equal(edition.championGroupKey, null);
    assert.equal(edition.quantity, null);
    assert.ok(edition.externalUrl?.startsWith('https://www.rsssf.org/tablesj/'));
    for (const row of edition.standings) assert.ok(clubs.some((c) => c.name === row.clubName));
  }
});

test('不混入旧JSL杯、1995停办年、未完赛届次', () => {
  for (const year of [1973, 1991, 1995, 2026, 2027]) assert.equal(season(year), undefined);
  assert.deepEqual(
    season(1992).standings.map((row) => row.clubName),
    ['东京绿茵', '清水心跳']
  );
  assert.equal(clubs.find((c) => c.name === '东京绿茵')?.uid, '1196');
});

test('两回合只记一冠，延期仍归2020，2025最新完赛届次正确', () => {
  assert.equal(season(1997).standings.length, 2);
  assert.ok(season(1997).remark?.includes('总比分7-2'));
  assert.ok(season(2020).remark?.includes('2021-01-04'));
  assert.equal(season(2020).year, 2020);
  assert.deepEqual(
    season(2025).standings.map((row) => row.clubName),
    ['广岛三箭', '柏太阳神']
  );
});

test('三家新入库球队的五个名次补齐，市原与千叶沿革一致', () => {
  for (const year of [1998, 2005, 2006, 2023, 2024]) {
    assert.equal(season(year).standings.length, 2);
    assert.equal(season(year).remark?.includes('库外名次留空'), false);
  }
  assert.equal(
    season(1998).standings.find((r) => r.placement === 'RUNNER_UP')?.clubName,
    '千叶市原'
  );
  assert.equal(
    season(2005).standings.find((r) => r.placement === 'CHAMPION')?.clubName,
    '千叶市原'
  );
  assert.equal(
    season(2006).standings.find((r) => r.placement === 'CHAMPION')?.clubName,
    '千叶市原'
  );
  assert.equal(
    season(2023).standings.find((r) => r.placement === 'CHAMPION')?.clubName,
    '福冈黄蜂'
  );
  assert.equal(
    season(2024).standings.find((r) => r.placement === 'RUNNER_UP')?.clubName,
    '新泻天鹅'
  );
  assert.deepEqual(
    season(2019).standings.map((row) => row.clubName),
    ['川崎前锋', '北海道札幌冈萨多']
  );
});
