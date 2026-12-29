import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LIBYA_SUPER_CUP_PATCHES as editions,
  LIBYA_SUPER_CUP_FINALS as finals,
  LIBYA_SUPER_CUP_EXPECTED_COUNTS as counts,
  LIBYA_SUPER_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/libya-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (name: string) => editions.find((row) => row.name === name)!;
const seasons = (placement: string) =>
  editions
    .filter((row) =>
      row.standings.some((r) => r.placement === placement && r.clubName === '的黎波里联合')
    )
    .map((row) => row.name);

test('18届36个已核冠亚军，每届两队，停办及无证据的2022冠军不补造', () => {
  assert.equal(editions.length, 18);
  assert.equal(new Set(editions.map((row) => row.name)).size, 18);
  assert.equal(editions[0].name, '1997');
  assert.equal(editions.at(-1)?.name, '2025');
  for (const season of [
    '1996',
    '2011',
    '2012',
    '2013',
    '2014',
    '2015',
    '2017',
    '2019',
    '2020',
    '2021',
    '2022',
    '2023',
    '2026'
  ])
    assert.equal(edition(season), undefined);
  assert.equal(new Set(finals.flatMap(([, champion, runnerUp]) => [champion, runnerUp])).size, 14);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'libya-super-cup').length, 1);
  for (const row of editions) {
    assert.equal(row.quantity, 2);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.year, Number(row.name));
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.equal(row.includeInStats, true);
    assert.ok(row.standings.every((r) => ['CHAMPION', 'RUNNER_UP'].includes(r.placement)));
  }
});

test('五次延期保留原届次，两回合及判罚不重复授杯', () => {
  for (const [name, actualDate] of [
    ['1999', '2000-01-16'],
    ['2006', '2007-01-17'],
    ['2007', '2008-02-09'],
    ['2016', '2017-08-23'],
    ['2018', '2021-05-31']
  ]) {
    assert.ok(edition(name).remark!.includes(actualDate));
    assert.match(edition(name).remark!, /延期比赛仍归/);
  }
  assert.match(edition('1997').remark!, /两回合1-0、0-0，总比分1-0/);
  assert.match(edition('1997').remark!, /只建一个届次/);
  assert.match(edition('2000').remark!, /明确判国民2-0获杯/);
  assert.match(edition('2016').remark!, /退场后判国民3-0获杯/);
  assert.equal(
    edition('2018').standings.find((r) => r.clubName === '的黎波里联合')?.placement,
    'RUNNER_UP'
  );
});

test('2025采用逐年对阵班加西国民，保留总表分歧而不给联合授亚军', () => {
  assert.deepEqual(
    finals.find(([name]) => name === '2025'),
    ['2025', 'Al-Ahli Tripoli', 'Al-Ahli Benghazi', '0-0，点球4-3', '2025-12-08']
  );
  assert.equal(edition('2025').standings.length, 2);
  assert.match(edition('2025').remark!, /亚军班加西阿赫利/);
  assert.match(edition('2025').remark!, /总表写6月8日对联合/);
  assert.match(edition('2025').remark!, /不拆成两届/);
  assert.match(edition('2024').remark!, /第十一冠/);
});

test('扩展34条，联合原11冠1亚5.75分保留，库外名次不推定', () => {
  assert.deepEqual(seasons('CHAMPION'), [
    '1999',
    '2002',
    '2003',
    '2004',
    '2005',
    '2006',
    '2007',
    '2008',
    '2009',
    '2010',
    '2024'
  ]);
  assert.deepEqual(seasons('RUNNER_UP'), ['2018']);
  assert.equal(editions.flatMap((row) => row.standings).length, 34);
  const rows = editions
    .flatMap((row) => row.standings)
    .filter((r) => r.clubName === '的黎波里联合');
  assert.equal(rows.length, 12);
  assert.deepEqual([...new Set(rows.map((r) => r.clubName))], ['的黎波里联合']);
  const actual = ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((r) => r.placement === p).length);
  assert.deepEqual(actual, counts.的黎波里联合);
  assert.equal(actual[0] * 0.5 + actual[1] * 0.25, scores.的黎波里联合);
  assert.equal(editions.length * 2 - rows.length, 24);
  assert.ok(
    editions
      .filter((row) => row.standings.length < 2)
      .every((row) => row.remark!.includes('库外名次留空'))
  );
});
