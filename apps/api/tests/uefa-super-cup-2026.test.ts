import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildUefaSuperCupStandings,
  UEFA_SUPER_CUP_RESULTS as editions
} from '../src/scripts/data/competition-results/club/confederation/uefa-super-cup.js';

test('2026按欧足联赛果为巴黎冠军维拉亚军，单场一届，不推定季军', () => {
  const edition = editions.find((row) => row.year === 2026)!;
  assert.equal(edition.name, '2026年');
  assert.equal(edition.score, '2-1');
  assert.equal(edition.quantity, 2);
  assert.equal(edition.mode, 'FINAL_ONLY');
  assert.match(edition.host!, /萨尔茨堡/);
  assert.match(edition.remark!, /2026-08-12/);
  assert.ok(edition.externalUrl?.startsWith('https://www.uefa.com/'));
  assert.deepEqual(buildUefaSuperCupStandings(edition), [
    { placement: 'CHAMPION', clubName: '巴黎圣日耳曼' },
    { placement: 'RUNNER_UP', clubName: '阿斯顿维拉' }
  ]);
});

test('正式赛事51届102条，巴黎2025和2026各一冠，历史届次仍保留', () => {
  assert.equal(editions.length, 51);
  assert.equal(new Set(editions.map((row) => row.year)).size, 51);
  assert.equal(editions.flatMap(buildUefaSuperCupStandings).length, 102);
  assert.deepEqual(
    editions.filter((row) => row.champion === '巴黎圣日耳曼').map((row) => row.year),
    [2025, 2026]
  );
  assert.equal(editions.find((row) => row.year === 2025)?.runnerUp, '托特纳姆热刺');
  assert.equal(editions.find((row) => row.year === 1996)?.runnerUp, '巴黎圣日耳曼');
  assert.equal(editions.find((row) => row.year === 1982)?.champion, '阿斯顿维拉');
  assert.ok(!editions.some((row) => [1972, 1974, 1981, 1985, 2027].includes(row.year!)));
});
