import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AUSTRIA_BUNDESLIGA_CLUBS,
  AUSTRIA_BUNDESLIGA_PATCHES
} from '../src/scripts/data/competition-results/club/domestic/austria-bundesliga.js';
import {
  AUSTRIA_FOOTBALL_CHAMPIONSHIP_CLUBS,
  AUSTRIA_FOOTBALL_CHAMPIONSHIP_PATCHES
} from '../src/scripts/data/competition-results/club/domestic/austria-football-championship.js';
import { AUSTRIA_LINZ_HISTORY_REMARK } from '../src/scripts/data/competition-results/club/domestic/austria-top-flight-shared.js';
import { AUSTRIA_TOP_FLIGHT_ROWS } from '../src/scripts/data/competition-results/club/domestic/austria-top-flight-rows.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';

const all = [...AUSTRIA_FOOTBALL_CHAMPIONSHIP_PATCHES, ...AUSTRIA_BUNDESLIGA_PATCHES];
function row(season: string) {
  const result = all.find((edition) => edition.name === season);
  assert.ok(result, season);
  return result;
}

test('114个完赛赛季按1974改制分段，旧锦标赛62届115条、奥超52届132条', () => {
  assert.equal(AUSTRIA_TOP_FLIGHT_ROWS.length, 114);
  for (const [patches, clubs, editions, standings] of [
    [AUSTRIA_FOOTBALL_CHAMPIONSHIP_PATCHES, AUSTRIA_FOOTBALL_CHAMPIONSHIP_CLUBS, 62, 115],
    [AUSTRIA_BUNDESLIGA_PATCHES, AUSTRIA_BUNDESLIGA_CLUBS, 52, 132]
  ] as const) {
    assert.equal(patches.length, editions);
    assert.equal(patches.flatMap((edition) => edition.standings).length, standings);
    const names = new Set(clubs.map((club) => club.name));
    assert.ok(
      patches
        .flatMap((edition) => edition.standings)
        .every((standing) => names.has(standing.clubName!))
    );
  }
  assert.equal(AUSTRIA_FOOTBALL_CHAMPIONSHIP_PATCHES.at(-1)?.name, '1973-74');
  assert.equal(AUSTRIA_BUNDESLIGA_PATCHES[0].name, '1974-75');
  assert.equal(AUSTRIA_BUNDESLIGA_PATCHES.at(-1)?.name, '2025-26');
  assert.equal(new Set(all.map((edition) => edition.name)).size, 114);
  assert.ok(!all.some((edition) => edition.name === '1944-45' || edition.name === '2026-27'));
});

test('用户确认蓝白林茨合并老FC林茨，一冠两亚一季且逐届注明时名', () => {
  const honors = all.flatMap((edition) =>
    edition.standings
      .filter((standing) => standing.clubName === '蓝白林茨')
      .map((standing) => [edition.name, standing.placement, standing.remark])
  );
  assert.deepEqual(
    honors.map(([season, placement]) => [season, placement]),
    [
      ['1971-72', 'THIRD_PLACE'],
      ['1973-74', 'CHAMPION'],
      ['1974-75', 'RUNNER_UP'],
      ['1979-80', 'RUNNER_UP']
    ]
  );
  assert.ok(
    honors.every(
      ([, , remark]) => remark?.includes('老FC林茨时期') && remark.includes('非同一法律实体')
    )
  );
  assert.ok(row('1973-74').remark?.includes(AUSTRIA_LINZ_HISTORY_REMARK));
  assert.equal(
    row('1979-80').standings.find((standing) => standing.placement === 'RUNNER_UP')?.clubName,
    '蓝白林茨'
  );
  assert.equal(
    row('1979-80').standings.find((standing) => standing.placement === 'THIRD_PLACE')?.clubName,
    '林茨竞技'
  );
  assert.ok(row('1979-80').remark?.includes('季军林茨竞技（时名Linzer ASK）'));
});

test('争冠组最终名次不被秋季和常规赛覆盖，不作阶段冠军折半', () => {
  assert.equal(
    row('1990-91').standings.find((standing) => standing.placement === 'CHAMPION')?.clubName,
    '奥地利维也纳'
  );
  assert.ok(!row('1990-91').standings.some((standing) => standing.clubName === '维也纳快速'));
  assert.deepEqual(
    row('2019-20').standings.map((standing) => [standing.placement, standing.clubName]),
    [
      ['CHAMPION', '萨尔茨堡红牛'],
      ['RUNNER_UP', '维也纳快速'],
      ['THIRD_PLACE', '沃尔夫斯贝格']
    ]
  );
  for (const edition of all) {
    assert.equal(edition.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(edition.championGroupKey, null);
    assert.equal(edition.championShare, null);
    assert.equal(edition.season, edition.name);
    assert.equal(edition.year, Number(edition.name!.slice(0, 4)) + 1);
    assert.ok(edition.externalUrl?.startsWith('https://www.rsssf.org/tableso/'));
  }
});

test('萨尔茨堡沿用既有分段，冠军总数与历史队名映射核对', () => {
  assert.equal(
    row('1993-94').standings.find((standing) => standing.placement === 'CHAMPION')?.clubName,
    '奥地利萨尔茨堡'
  );
  assert.equal(
    row('2005-06').standings.find((standing) => standing.placement === 'RUNNER_UP')?.clubName,
    '萨尔茨堡红牛'
  );
  const champions = all.flatMap((edition) =>
    edition.standings.filter((standing) => standing.placement === 'CHAMPION')
  );
  for (const [name, count] of [
    ['维也纳快速', 32],
    ['奥地利维也纳', 24],
    ['奥地利萨尔茨堡', 3],
    ['萨尔茨堡红牛', 14],
    ['蓝白林茨', 1]
  ] as const) {
    assert.equal(champions.filter((standing) => standing.clubName === name).length, count, name);
  }
  assert.ok(row('1923-24').standings[0].remark?.includes('SV Amateure'));
  assert.equal(row('1975-76').standings[0].clubName, '奥地利维也纳');
});

test('新增四队UID与37条顶级荣誉对应，LASK不归蓝白林茨', () => {
  for (const [uid, name, champions, runners, thirds] of [
    ['156', '格拉茨风暴', 5, 9, 6],
    ['154', '林茨竞技', 2, 2, 6],
    ['16034828', '沃尔夫斯贝格', 0, 0, 2],
    ['137947', '弗洛里茨多夫', 1, 3, 1]
  ] as const) {
    const profile = MANUAL_CLUB_SEEDS.filter((club) => club.uid === uid);
    assert.equal(profile.length, 1);
    assert.equal(profile[0].name, name);
    assert.equal(profile[0].countryName, '奥地利');
    const standings = all
      .flatMap((edition) => edition.standings)
      .filter((item) => item.clubName === name);
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
        (placement) => standings.filter((item) => item.placement === placement).length
      ),
      [champions, runners, thirds]
    );
  }
  for (const [name, seasons] of [
    ['格拉茨风暴', ['1997-98', '1998-99', '2010-11', '2023-24', '2024-25']],
    ['林茨竞技', ['1964-65', '2025-26']],
    ['弗洛里茨多夫', ['1917-18']]
  ] as const) {
    assert.deepEqual(
      all
        .filter((edition) =>
          edition.standings.some((item) => item.clubName === name && item.placement === 'CHAMPION')
        )
        .map((edition) => edition.name),
      seasons
    );
  }
  assert.equal(row('1964-65').standings[0].clubName, '林茨竞技');
  assert.ok(!row('1964-65').standings.some((item) => item.clubName === '蓝白林茨'));
});

test('新补四队顶级联赛34条名次，现代瓦克尔和WSG不继承旧因斯布鲁克', () => {
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  for (const [name, expected] of [
    ['第一维也纳', [6, 6, 11]],
    ['格拉茨AK', [1, 2, 6]],
    ['里德', [0, 1, 0]],
    ['阿尔特阿赫', [0, 0, 1]],
    ['瓦克尔因斯布鲁克', [0, 0, 0]],
    ['WSG蒂罗尔', [0, 0, 0]]
  ] as const) {
    const honors = all.flatMap((edition) => edition.standings).filter((s) => s.clubName === name);
    assert.deepEqual(
      placements.map((p) => honors.filter((s) => s.placement === p).length),
      expected,
      name
    );
  }
  for (const season of ['1970-71', '1974-75', '1988-89', '1999-00']) {
    assert.ok(
      !row(season).standings.some((s) => ['瓦克尔因斯布鲁克', 'WSG蒂罗尔'].includes(s.clubName!))
    );
  }
});
