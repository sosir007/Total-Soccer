import assert from 'node:assert/strict';
import test from 'node:test';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';
import { YUGOSLAV_FIRST_LEAGUE_PATCHES } from '../src/scripts/data/competition-results/club/domestic/yugoslav-first-league.js';
import { SERBIA_MONTENEGRO_FIRST_LEAGUE_PATCHES } from '../src/scripts/data/competition-results/club/domestic/serbia-montenegro-first-league.js';

const patches = [...YUGOSLAV_FIRST_LEAGUE_PATCHES, ...SERBIA_MONTENEGRO_FIRST_LEAGUE_PATCHES];

test('三家指定UID分别关联波黑与塞尔维亚，FK Sarajevo不继承同城历史球队', () => {
  for (const [uid, name, country] of [
    ['1300153', '萨拉热窝', '波斯尼亚和黑塞哥维那'],
    ['1300156', '萨拉热窝铁路工人', '波斯尼亚和黑塞哥维那'],
    ['3503604', '奥比利奇', '塞尔维亚']
  ]) {
    const clubs = MANUAL_CLUB_SEEDS.filter((club) => club.uid === uid || club.name === name);
    assert.equal(clubs.length, 1);
    assert.equal(clubs[0].name, name);
    assert.equal(clubs[0].countryName, country);
    assert.equal(clubs[0].confederationCode, 'UEFA');
  }
  for (const season of ['1923', '1936', '1939-40'])
    assert.ok(
      !patches
        .find((patch) => patch.name === season)!
        .standings.some((row) => row.clubName === '萨拉热窝')
    );
});

test('三队12条荣誉年份及名次逐项核对，总分26.4', () => {
  const expected: Record<string, string[][]> = {
    萨拉热窝: [
      ['1964-65', 'RUNNER_UP'],
      ['1966-67', 'CHAMPION'],
      ['1979-80', 'RUNNER_UP'],
      ['1984-85', 'CHAMPION']
    ],
    萨拉热窝铁路工人: [
      ['1962-63', 'THIRD_PLACE'],
      ['1970-71', 'RUNNER_UP'],
      ['1971-72', 'CHAMPION'],
      ['1983-84', 'THIRD_PLACE']
    ],
    奥比利奇: [
      ['1997-98', 'CHAMPION'],
      ['1998-99', 'RUNNER_UP'],
      ['1999-00', 'THIRD_PLACE'],
      ['2000-01', 'THIRD_PLACE']
    ]
  };
  let total = 0;
  for (const [club, rows] of Object.entries(expected)) {
    const actual = patches.flatMap((patch) =>
      patch.standings
        .filter((row) => row.clubName === club)
        .map((row) => {
          total += { CHAMPION: 4, RUNNER_UP: 1.6, THIRD_PLACE: 1 }[
            row.placement as 'CHAMPION' | 'RUNNER_UP' | 'THIRD_PLACE'
          ];
          assert.doesNotMatch(
            patch.remark!,
            /库外名次留空：[^。]*?(?:FK Sarajevo|Željezničar|奥比利奇)/
          );
          return [patch.name, row.placement];
        })
    );
    assert.deepEqual(actual, rows);
  }
  assert.equal(Number(total.toFixed(2)), 26.4);
});
