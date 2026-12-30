import assert from 'node:assert/strict';
import test from 'node:test';
import {
  WATNEY_CUP_PROFILE as profile,
  WATNEY_CUP_FINALS as finals,
  WATNEY_CUP_PATCHES as editions,
  WATNEY_CUP_CLUBS as clubs,
  WATNEY_CUP_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/watney-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('四届自然年和八队规模，赛事及全部届次仅展示且不设计分级别', () => {
  assert.deepEqual(
    editions.map((e) => [e.name, e.season, e.year]),
    [1970, 1971, 1972, 1973].map((y) => [String(y), String(y), y])
  );
  assert.equal(profile.includeInStats, false);
  assert.equal(profile.level, null);
  assert.equal(profile.lifecycleStatus, 'DISCONTINUED');
  assert.equal(profile.dataComplete, false);
  for (const e of editions) {
    assert.equal(e.quantity, 8);
    assert.equal(e.includeInStats, false);
    assert.equal(e.standingMode, 'FINAL_ONLY');
    assert.equal(e.championShare, null);
  }
  assert.equal(COMPETITION_SEEDS.filter((r) => r.key === 'watney-cup').length, 1);
});

test('四届决赛比分及主场正确，点球胜者唯一，库外冠军只保留来源', () => {
  assert.deepEqual(
    finals.map((r) => [r.year, r.champion, r.runnerUp, r.score, r.venue]),
    [
      [1970, 'Derby County', 'Manchester United', '4-1', 'Baseball Ground'],
      [1971, 'Colchester United', 'West Bromwich Albion', '4-4，点球4-3', 'The Hawthorns'],
      [1972, 'Bristol Rovers', 'Sheffield United', '0-0，点球7-6', 'Eastville Stadium'],
      [1973, 'Stoke City', 'Hull City', '2-0', 'Victoria Ground']
    ]
  );
  assert.deepEqual(
    editions[1].standings.map((s) => [s.placement, s.clubName]),
    [['RUNNER_UP', '西布朗维奇']]
  );
  assert.match(editions[1].remark!, /Colchester United.*未入库/);
  assert.equal(editions[2].standings.filter((s) => s.placement === 'CHAMPION').length, 1);
  assert.match(editions[2].remark!, /唯一冠军/);
});

test('七家已有球队3冠4亚，全部名次明确排除球队积分和计数', () => {
  const rows = editions.flatMap((e) => e.standings);
  assert.equal(clubs.length, 7);
  assert.equal(rows.length, 7);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((r) => r.placement === p).length),
    [3, 4]
  );
  assert.deepEqual(
    [...new Set(rows.map((r) => r.clubName))].sort(),
    clubs.map((c) => c.name).sort()
  );
  for (const club of clubs) {
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP'].map(
        (p) => rows.filter((r) => r.clubName === club.name && r.placement === p).length
      ),
      counts[club.name]
    );
  }
  assert.ok(rows.every((r) => r.remark?.includes('仅展示0分')));
});
