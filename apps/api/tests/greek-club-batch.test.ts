import assert from 'node:assert/strict';
import test from 'node:test';
import { GREEK_ADDITIONAL_CLUB_SEEDS as clubs } from '../src/scripts/data/greek-club-seeds.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';
import { GREECE_SUPER_LEAGUE_PATCHES as league } from '../src/scripts/data/competition-results/club/domestic/greece-super-league.js';
import { GREECE_CUP_PATCHES as cup } from '../src/scripts/data/competition-results/club/domestic/greece-cup.js';
import { GREECE_SUPER_CUP_PATCHES as superCup } from '../src/scripts/data/competition-results/club/domestic/greece-super-cup.js';
import { BALKANS_CUP_PATCHES as balkans } from '../src/scripts/data/competition-results/club/confederation/balkans-cup.js';

const seasons = (name: string, placement: string, rows = league) =>
  rows
    .filter((e) => e.standings.some((r) => r.clubName === name && r.placement === placement))
    .map((e) => e.name);

test('用户指定两队UID及名称唯一，PAOK不与阿瑞斯合并', () => {
  assert.deepEqual(
    clubs.map((c) => [c.uid, c.name, c.englishName]),
    [
      ['967', '雅典AEK', 'AEK Athens'],
      ['982', '塞萨洛尼基', 'PAOK']
    ]
  );
  assert.match(clubs[1].alias!, /塞萨洛尼基PAOK、帕奥克/);
  for (const club of clubs) {
    assert.equal(MANUAL_CLUB_SEEDS.filter((c) => c.uid === club.uid).length, 1);
    assert.equal(club.countryName, '希腊');
    assert.equal(club.confederationCode, 'UEFA');
  }
  assert.ok(league.some((e) => e.standings.some((r) => r.clubName === '塞萨洛尼基阿瑞斯')));
  assert.equal(seasons('塞萨洛尼基', 'CHAMPION').length, 4);
});

test('两队全国冠军赛季完整，联赛附加赛后名次映射到正确俱乐部', () => {
  assert.deepEqual(seasons('雅典AEK', 'CHAMPION'), [
    '1938-39',
    '1939-40',
    '1962-63',
    '1967-68',
    '1970-71',
    '1977-78',
    '1978-79',
    '1988-89',
    '1991-92',
    '1992-93',
    '1993-94',
    '2017-18',
    '2022-23',
    '2025-26'
  ]);
  assert.deepEqual(seasons('塞萨洛尼基', 'CHAMPION'), ['1975-76', '1984-85', '2018-19', '2023-24']);
  assert.ok(seasons('塞萨洛尼基', 'THIRD_PLACE').includes('2010-11'));
  assert.ok(!seasons('雅典AEK', 'THIRD_PLACE').includes('2010-11'));
  assert.ok(seasons('雅典AEK', 'RUNNER_UP').includes('2016-17'));
  assert.ok(!seasons('塞萨洛尼基', 'RUNNER_UP').includes('2016-17'));
});

test('杯赛授冠、超级杯两冠四亚及巴尔干杯1966-67亚军补齐', () => {
  assert.ok(seasons('雅典AEK', 'CHAMPION', cup).includes('1963-64'));
  assert.ok(seasons('雅典AEK', 'CHAMPION', cup).includes('1965-66'));
  assert.deepEqual(seasons('塞萨洛尼基', 'CHAMPION', cup), [
    '1971-72',
    '1973-74',
    '2000-01',
    '2002-03',
    '2016-17',
    '2017-18',
    '2018-19',
    '2020-21'
  ]);
  assert.deepEqual(seasons('雅典AEK', 'CHAMPION', superCup), ['1989', '1996']);
  assert.deepEqual(seasons('雅典AEK', 'RUNNER_UP', superCup), ['1992', '1993', '1994', '2026']);
  assert.deepEqual(seasons('雅典AEK', 'RUNNER_UP', balkans), ['1966-67']);
  assert.deepEqual(seasons('塞萨洛尼基', 'CHAMPION', superCup), []);
});

test('两队共139条、212.35分，PAOK不接收同名罗马尼亚AEK或非正式超级杯', () => {
  const batches = [
    [league, [4, 1.6, 1]],
    [cup, [1.5, 0.75, 0]],
    [superCup, [0.5, 0.25, 0]],
    [balkans, [1, 0.5, 0]]
  ] as const;
  const expected = { 雅典AEK: [88, 142.75], 塞萨洛尼基: [51, 69.6] };
  for (const club of clubs) {
    let n = 0;
    let score = 0;
    for (const [editions, points] of batches) {
      for (const edition of editions) {
        for (const standing of edition.standings.filter((r) => r.clubName === club.name)) {
          n++;
          score += points[['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].indexOf(standing.placement)];
        }
      }
    }
    assert.deepEqual(
      [n, Math.round(score * 100) / 100],
      expected[club.name as keyof typeof expected]
    );
  }
  assert.ok(!superCup.some((e) => e.year === 1976));
});
