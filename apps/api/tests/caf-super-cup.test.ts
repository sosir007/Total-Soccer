import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CAF_SUPER_CUP_CLUBS as clubs,
  CAF_SUPER_CUP_FINALS as finals,
  CAF_SUPER_CUP_PATCHES as editions,
  CAF_SUPER_CUP_EXPECTED_COUNTS as counts,
  CAF_SUPER_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/confederation/caf-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('CAF正式超级杯35届，首届1993，1982与未来届次不混入', () => {
  assert.equal(finals.length, 35);
  assert.equal(new Set(editions.map((e) => e.name)).size, 35);
  assert.equal(finals[0].name, '1993');
  assert.deepEqual(finals.at(-1), {
    name: '2026',
    year: 2026,
    playedOn: '2026-11-08',
    champion: 'USM Alger',
    runnerUp: 'Mamelodi Sundowns',
    score: '3–1',
    venue: 'Loftus Versfeld Stadium, Pretoria',
    note: 'CAF官方赛后报道确认USM Alger第2冠，比赛于2026-11-08在比勒陀利亚举行。'
  });
  assert.ok(editions.every((e) => e.year! >= 1993 && e.year! <= 2026 && e.quantity === 2));
  assert.equal(COMPETITION_SEEDS.filter((r) => r.key === 'caf-super-cup').length, 1);
});

test('2021年两届独立建档，延期届不重复、不折半且月份正确排序', () => {
  const rows = editions
    .filter((e) => e.year === 2021)
    .sort((a, b) => a.name!.localeCompare(b.name!));
  assert.deepEqual(
    rows.map((e) => e.name),
    ['2021（05月）', '2021（12月）']
  );
  assert.deepEqual(
    rows.map((e) => e.standings.filter((r) => r.placement === 'CHAMPION').map((r) => r.clubName)),
    [['开罗国民'], ['开罗国民']]
  );
  assert.deepEqual(
    rows[1].standings.map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '开罗国民'],
      ['RUNNER_UP', '卡萨布兰卡拉贾']
    ]
  );
  assert.match(rows[0].remark!, /原称2020.*2021-05-28/);
  assert.match(rows[0].externalUrl!, /2021_CAF_Super_Cup_\(May\)/);
  assert.match(rows[1].externalUrl!, /2021_CAF_Super_Cup_\(December\)/);
  assert.deepEqual(
    editions.filter((e) => e.year === 2020).map((e) => e.standings[0].clubName),
    ['扎马雷克']
  );
  assert.ok(rows.every((e) => e.championShare === null && e.championGroupKey === null));
});

test('关联21队63条，卡比利亚只有1996亚军，库外7条保留结果', () => {
  const records = editions.flatMap((e) => e.standings);
  assert.equal(clubs.length, 21);
  assert.deepEqual(
    [...new Set(records.map((r) => r.clubName))].sort(),
    clubs.map((c) => c.name).sort()
  );
  assert.equal(
    editions.reduce((sum, e) => sum + 2 - e.standings.length, 0),
    7
  );
  assert.deepEqual(
    editions
      .filter((e) => e.standings.some((r) => r.clubName === '卡比利亚'))
      .map((e) => [e.name, e.standings.find((row) => row.clubName === '卡比利亚')!.placement]),
    [['1996', 'RUNNER_UP']]
  );
  assert.deepEqual(
    editions.find((e) => e.name === '2026')!.standings.map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', 'USM阿尔及尔'],
      ['RUNNER_UP', '马梅洛迪日落']
    ]
  );
  for (const year of ['1995']) {
    const row = editions.find((e) => e.name === year)!;
    assert.equal(row.standings.length, 1);
    assert.equal(row.standings[0].clubName, '突尼斯希望');
    assert.match(row.remark!, /库外名次留空/);
  }
});

test('33冠30亚57.6分，开罗国民八冠四亚，决赛点球不构成并列冠军', () => {
  const records = editions.flatMap((e) => e.standings);
  assert.equal(records.length, 63);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => records.filter((r) => r.placement === p).length),
    [33, 30]
  );
  assert.ok(
    editions.every(
      (e) =>
        e.standingMode === 'FINAL_ONLY' &&
        e.includeInStats &&
        e.standings.every((r) => ['CHAMPION', 'RUNNER_UP'].includes(r.placement))
    )
  );
  for (const club of clubs) {
    const actual = ['CHAMPION', 'RUNNER_UP'].map(
      (p) => records.filter((r) => r.clubName === club.name && r.placement === p).length
    );
    assert.deepEqual(actual, counts[club.name]);
    assert.equal(Math.round((actual[0] * 1.2 + actual[1] * 0.6) * 100) / 100, scores[club.name]);
  }
  assert.equal(Math.round(Object.values(scores).reduce((sum, n) => sum + n, 0) * 100) / 100, 57.6);
  assert.deepEqual(
    editions
      .filter((e) =>
        e.standings.some((r) => r.clubName === '开罗国民' && r.placement === 'CHAMPION')
      )
      .map((e) => e.name),
    ['2002', '2006', '2007', '2009', '2013', '2014', '2021（05月）', '2021（12月）']
  );
  assert.deepEqual(
    editions.find((e) => e.name === '2024')!.standings.map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '扎马雷克'],
      ['RUNNER_UP', '开罗国民']
    ]
  );
});
