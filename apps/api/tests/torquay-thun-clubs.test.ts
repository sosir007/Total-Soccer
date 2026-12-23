import assert from 'node:assert/strict';
import test from 'node:test';
import { ALGERIAN_CLUB_UID_UPDATES as updates } from '../src/scripts/data/club-uid-updates.js';
import { MANUAL_CLUB_SEEDS as clubs } from '../src/scripts/data/manual-club-seeds.js';
import { SWISS_SUPER_LEAGUE_PATCHES as league } from '../src/scripts/data/competition-results/club/domestic/swiss-super-league.js';
import { SWISS_CUP_PATCHES as cup } from '../src/scripts/data/competition-results/club/domestic/swiss-cup.js';
import { SWISS_CHALLENGE_LEAGUE_PATCHES as second } from '../src/scripts/data/competition-results/club/domestic/swiss-challenge-league.js';
import { ALGERIA_LIGUE_1_CLUBS } from '../src/scripts/data/competition-results/club/domestic/algeria-ligue-1.js';
import { ALGERIA_CUP_CLUBS } from '../src/scripts/data/competition-results/club/domestic/algeria-cup.js';
import { ALGERIA_SUPER_CUP_CLUBS } from '../src/scripts/data/competition-results/club/domestic/algeria-super-cup.js';
import { AFRICAN_CUP_WINNERS_CUP_CLUBS } from '../src/scripts/data/competition-results/club/confederation/african-cup-winners-cup.js';

test('六队新UID在手工种子和关联赛事一致，保留名称与稳定导入标识', () => {
  assert.deepEqual(
    updates.map((row) => row.uid),
    ['5340072', '5340073', '5340078', '5340079', '5340080', '529013']
  );
  for (const update of updates) {
    const matches = clubs.filter((row) => row.uid === update.uid || row.name === update.name);
    assert.equal(matches.length, 1);
    assert.equal(matches[0].uid, update.uid);
    assert.equal(matches[0].countryName, '阿尔及利亚');
    assert.ok(matches[0].importKey?.startsWith('manual-club:'));
    assert.ok(!matches[0].remark?.includes('临时UID'));
    for (const list of [ALGERIA_LIGUE_1_CLUBS, ALGERIA_CUP_CLUBS, ALGERIA_SUPER_CUP_CLUBS])
      assert.equal(list.find((row) => row.name === update.name)?.uid, update.uid);
  }
  assert.equal(
    AFRICAN_CUP_WINNERS_CUP_CLUBS.find((row) => row.name === '卡比利亚')?.uid,
    '5340072'
  );
});

test('托基联和图恩各自唯一，正确关联英格兰和瑞士', () => {
  for (const [uid, name, countryName] of [
    ['727', '托基联', '英格兰'],
    ['514173', '图恩', '瑞士']
  ]) {
    const matches = clubs.filter((club) => club.uid === uid || club.name === name);
    assert.equal(matches.length, 1);
    assert.equal(matches[0].uid, uid);
    assert.equal(matches[0].name, name);
    assert.equal(matches[0].countryName, countryName);
    assert.equal(matches[0].confederationCode, 'UEFA');
    assert.equal(matches[0].exists, true);
  }
});

test('图恩11条荣誉逐年核对，联赛常规排名与附加赛不重复授奖', () => {
  const seasons = (rows: typeof league, placement: string) =>
    rows
      .filter((row) =>
        row.standings.some(
          (standing) => standing.clubName === '图恩' && standing.placement === placement
        )
      )
      .map((row) => row.name);
  assert.deepEqual(seasons(league, 'CHAMPION'), ['2025-26']);
  assert.deepEqual(seasons(league, 'RUNNER_UP'), ['2004-05']);
  assert.deepEqual(seasons(cup, 'RUNNER_UP'), ['1954-55', '2018-19']);
  assert.deepEqual(seasons(second, 'CHAMPION'), ['2009-10', '2024-25']);
  assert.deepEqual(seasons(second, 'RUNNER_UP'), ['1953-54', '2020-21', '2023-24']);
  assert.deepEqual(seasons(second, 'THIRD_PLACE'), ['1963-64', '1964-65']);
  assert.ok(
    second
      .find((row) => row.name === '2023-24')!
      .standings.every((row) => row.clubName !== '图恩' || row.placement === 'RUNNER_UP')
  );
  const thun = [...league, ...cup, ...second]
    .flatMap((row) => row.standings)
    .filter((row) => row.clubName === '图恩');
  assert.equal(thun.length, 11);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (placement) => thun.filter((row) => row.placement === placement).length
    ),
    [3, 6, 2]
  );
  assert.equal(Number((4 + 1.6 + 2 * 0.75 + 2 * 1 + 3 * 0.4 + 2 * 0.25).toFixed(2)), 10.8);
});
