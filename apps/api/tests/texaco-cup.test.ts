import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TEXACO_CUP_CLUBS as clubs,
  TEXACO_CUP_COUNTRIES as countries,
  TEXACO_CUP_FINALS as finals,
  TEXACO_CUP_PATCHES as editions,
  TEXACO_CUP_EXPECTED_COUNTS as counts,
  TEXACO_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/confederation/texaco-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('只含德士古杯五届，赛季与结束年一致；英苏杯及全爱尔兰杯保持独立', () => {
  assert.deepEqual(
    editions.map((e) => e.season),
    ['1970-71', '1971-72', '1972-73', '1973-74', '1974-75']
  );
  assert.deepEqual(
    editions.map((e) => e.year),
    [1971, 1972, 1973, 1974, 1975]
  );
  assert.equal(new Set(editions.map((e) => e.name)).size, 5);
  assert.equal(COMPETITION_SEEDS.filter((r) => r.key === 'texaco-cup').length, 1);
  assert.equal(COMPETITION_SEEDS.find((r) => r.key === 'texaco-cup')?.scope, 'custom');
  assert.deepEqual(
    countries.map((c) => c.name),
    ['英格兰', '苏格兰', '爱尔兰', '北爱尔兰']
  );
  assert.ok(editions.every((e) => e.remark?.includes('不并入英苏杯或全爱尔兰德士古杯')));
});

test('冠亚军与比分逐届一致，单场加时、两回合和参赛规模正确', () => {
  assert.deepEqual(
    finals.map((f) => [f.champion, f.runnerUp, f.score]),
    [
      ['Wolverhampton Wanderers', 'Heart of Midlothian', '3-2'],
      ['Derby County', 'Airdrieonians', '2-1'],
      ['Ipswich Town', 'Norwich City', '4-2'],
      ['Newcastle United', 'Burnley', '2-1'],
      ['Newcastle United', 'Southampton', '3-1']
    ]
  );
  assert.deepEqual(
    editions.map((e) => e.quantity),
    [16, 16, 16, 16, 20]
  );
  assert.match(editions[3].remark!, /单场.*加时2-1/);
  assert.match(editions[4].remark!, /0-3.*加时/);
  assert.ok(editions.every((e) => e.standingMode === 'FINAL_ONLY'));
});

test('旧艾尔德里人只保留来源，不创建虚假亚军或推定季军', () => {
  assert.deepEqual(
    editions[1].standings.map((s) => [s.placement, s.clubName]),
    [['CHAMPION', '德比郡']]
  );
  assert.match(editions[1].remark!, /旧艾尔德里人未入库/);
  const records = editions.flatMap((e) => e.standings);
  assert.ok(records.every((s) => ['CHAMPION', 'RUNNER_UP'].includes(s.placement)));
  assert.deepEqual(
    [...new Set(records.map((s) => s.clubName))].sort(),
    clubs.map((c) => c.name).sort()
  );
  assert.equal(clubs.length, 8);
});

test('5冠4亚9条共7分，冠军不分摊，不对比赛规模折算', () => {
  const records = editions.flatMap((e) => e.standings);
  assert.equal(records.length, 9);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => records.filter((s) => s.placement === p).length),
    [5, 4]
  );
  assert.ok(
    editions.every(
      (e) => e.championShare === null && e.championGroupKey === null && e.includeInStats === true
    )
  );
  for (const club of clubs) {
    const actual = ['CHAMPION', 'RUNNER_UP'].map(
      (p) => records.filter((s) => s.clubName === club.name && s.placement === p).length
    );
    assert.deepEqual(actual, counts[club.name]);
    assert.equal(actual[0] + actual[1] * 0.5, scores[club.name]);
  }
  assert.equal(
    Object.values(scores).reduce((s, n) => s + n, 0),
    7
  );
});
