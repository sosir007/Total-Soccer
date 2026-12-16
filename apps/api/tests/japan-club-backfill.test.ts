import assert from 'node:assert/strict';
import test from 'node:test';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';
import { JAPAN_J1_LEAGUE_PATCHES } from '../src/scripts/data/competition-results/club/domestic/japan-j1-league.js';
import { JAPAN_J2_LEAGUE_PATCHES } from '../src/scripts/data/competition-results/club/domestic/japan-j2-league.js';
import { JAPAN_EMPERORS_CUP_PATCHES } from '../src/scripts/data/competition-results/club/domestic/japan-emperors-cup.js';
import { JAPAN_LEAGUE_CUP_PATCHES } from '../src/scripts/data/competition-results/club/domestic/japan-league-cup.js';
import { JAPAN_SUPER_CUP_PATCHES } from '../src/scripts/data/competition-results/club/domestic/japan-super-cup.js';
import { ASIAN_CUP_WINNERS_CUP_PATCHES } from '../src/scripts/data/competition-results/club/confederation/asian-cup-winners-cup.js';
import { AFC_CHAMPIONS_LEAGUE_ELITE_PATCHES } from '../src/scripts/data/competition-results/club/confederation/afc-champions-league-elite.js';

const requested = [
  ['1192', '京都不死鸟', 10],
  ['1197', '横滨飞翼', 6],
  ['788837', '町田泽维亚', 4],
  ['107283', '仙台七夕', 5],
  ['1187', '千叶市原', 14],
  ['1183', '福冈黄蜂', 6],
  ['107280', '新泻天鹅', 4],
  ['107314', '甲府风林', 6]
] as const;
const patches = [
  ...JAPAN_J1_LEAGUE_PATCHES,
  ...JAPAN_J2_LEAGUE_PATCHES,
  ...JAPAN_EMPERORS_CUP_PATCHES,
  ...JAPAN_LEAGUE_CUP_PATCHES,
  ...JAPAN_SUPER_CUP_PATCHES,
  ...ASIAN_CUP_WINNERS_CUP_PATCHES,
  ...AFC_CHAMPIONS_LEAGUE_ELITE_PATCHES
];

test('八队UID分别对应日本俱乐部，横滨飞翼独立且标为已解散', () => {
  for (const [uid, name] of requested) {
    const matches = MANUAL_CLUB_SEEDS.filter((club) => club.uid === uid || club.name === name);
    assert.equal(matches.length, 1);
    const [club] = matches;
    assert.equal(club.uid, uid);
    assert.equal(club.name, name);
    assert.equal(club.countryName, '日本');
    assert.equal(club.confederationCode, 'AFC');
    assert.equal(club.exists, name !== '横滨飞翼');
  }
  assert.ok(MANUAL_CLUB_SEEDS.find((club) => club.uid === '107280')?.alias?.includes('新潟天鹅'));
});

test('按已有七项赛事补齐八队55条荣誉，升级附加赛不替代联赛前三', () => {
  const rows = patches.flatMap((patch) => patch.standings);
  for (const [, name, count] of requested) {
    assert.equal(rows.filter((row) => row.clubName === name).length, count, name);
  }
  const getJ2Years = (name: string, placement: string) =>
    JAPAN_J2_LEAGUE_PATCHES.filter((patch) =>
      patch.standings.some((row) => row.clubName === name && row.placement === placement)
    ).map((patch) => patch.year);
  assert.deepEqual(getJ2Years('京都不死鸟', 'THIRD_PLACE'), [2007, 2012, 2013]);
  assert.deepEqual(getJ2Years('福冈黄蜂', 'THIRD_PLACE'), [2004, 2010, 2015]);
  assert.deepEqual(getJ2Years('甲府风林', 'THIRD_PLACE'), [2005, 2021]);
  assert.deepEqual(getJ2Years('千叶市原', 'THIRD_PLACE'), [2014, 2025]);
});

test('古河电工荣誉归千叶市原，1964天皇杯保留并列冠军且不生成亚军', () => {
  const shared = JAPAN_EMPERORS_CUP_PATCHES.find((patch) => patch.year === 1964)!;
  assert.equal(shared.championShare, 2);
  assert.deepEqual(
    shared.standings.map((row) => [row.placement, row.clubName, row.standingOrder]),
    [['CHAMPION', '千叶市原', 2]]
  );
  assert.deepEqual(
    JAPAN_EMPERORS_CUP_PATCHES.filter((patch) =>
      patch.standings.some((row) => row.clubName === '千叶市原' && row.placement === 'CHAMPION')
    ).map((patch) => patch.year),
    [1960, 1961, 1964, 1976]
  );
  assert.ok(
    AFC_CHAMPIONS_LEAGUE_ELITE_PATCHES.find((patch) => patch.name === '1986')?.standings.some(
      (row) => row.clubName === '千叶市原' && row.placement === 'CHAMPION'
    )
  );
  for (const year of [1928, 1933]) {
    assert.equal(
      JAPAN_EMPERORS_CUP_PATCHES.find((patch) => patch.year === year)?.standings.some(
        (row) => row.clubName === '京都不死鸟' || row.clubName === '仙台七夕'
      ),
      false,
      '大学队及同城历史队不归现代俱乐部'
    );
  }
});
