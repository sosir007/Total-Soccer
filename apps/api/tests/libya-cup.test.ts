import assert from 'node:assert/strict';
import test from 'node:test';
import {
  LIBYA_CUP_PATCHES as editions,
  LIBYA_CUP_FINALS as finals,
  LIBYA_CUP_EXPECTED_COUNTS as counts,
  LIBYA_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/libya-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (name: string) => editions.find((row) => row.name === name)!;
const seasons = (placement: string) =>
  editions
    .filter((row) =>
      row.standings.some((r) => r.placement === placement && r.clubName === '的黎波里联合')
    )
    .map((row) => row.name);

test('26届52个已核冠亚军，停办、中止及模糊授杯不录入', () => {
  assert.equal(editions.length, 26);
  assert.equal(new Set(editions.map((row) => row.name)).size, 26);
  assert.equal(editions[0].name, '1976');
  assert.equal(editions.at(-1)?.name, '2026');
  for (const season of [
    '1978',
    '1986',
    '1987',
    '1988',
    '1989',
    '1990',
    '1993',
    '1995',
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
    '2024',
    '2027'
  ])
    assert.equal(edition(season), undefined);
  assert.equal(new Set(finals.flatMap(([, champion, runnerUp]) => [champion, runnerUp])).size, 16);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'libya-cup').length, 1);
  for (const row of editions) {
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.equal(row.includeInStats, true);
    assert.ok(row.standings.every((r) => ['CHAMPION', 'RUNNER_UP'].includes(r.placement)));
  }
});

test('延期、点球和判罚保持同届，2025和2026独立', () => {
  assert.equal(edition('1987-88').year, 1988);
  assert.equal(
    edition('1987-88').standings.find((r) => r.clubName === '的黎波里联合')?.placement,
    'RUNNER_UP'
  );
  assert.match(edition('1987-88').remark!, /点球4-3/);
  assert.match(edition('1994').remark!, /最终判.*2-0.*联合仍记亚军/);
  assert.equal(
    edition('1994').standings.find((r) => r.clubName === '的黎波里联合')?.placement,
    'RUNNER_UP'
  );
  assert.match(edition('2000').remark!, /未参加决赛.*保留明确冠亚军/);
  assert.equal(edition('2022-23').year, 2023);
  assert.match(edition('2022-23').remark!, /2023-05-02/);
  assert.equal(edition('2022-23').externalUrl, 'https://www.rsssf.org/tablesl/lib2022.html');
  assert.match(edition('2025').remark!, /2025-12-04.*第八冠/);
  assert.match(edition('2026').remark!, /2026-06-09.*第九冠/);
  assert.match(edition('2009').remark!, /加时2-2，点球3-2/);
  assert.match(edition('2018').remark!, /加时2-0/);
});

test('扩展46条，联合原7冠4亚13.5分保留，军队同名队不归联合', () => {
  assert.deepEqual(seasons('CHAMPION'), ['1992', '1999', '2004', '2005', '2007', '2009', '2018']);
  assert.deepEqual(seasons('RUNNER_UP'), ['1987-88', '1994', '2002', '2003']);
  assert.equal(editions.flatMap((row) => row.standings).length, 46);
  const rows = editions
    .flatMap((row) => row.standings)
    .filter((r) => r.clubName === '的黎波里联合');
  assert.equal(rows.length, 11);
  assert.deepEqual([...new Set(rows.map((r) => r.clubName))], ['的黎波里联合']);
  const actual = ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((r) => r.placement === p).length);
  assert.deepEqual(actual, counts.的黎波里联合);
  assert.equal(actual[0] * 1.5 + actual[1] * 0.75, scores.的黎波里联合);
  assert.equal(26 * 2 - rows.length, 41);
  assert.deepEqual(
    edition('1996').standings.map((r) => [r.placement, r.clubName]),
    [['CHAMPION', '班加西阿赫利']]
  );
  assert.match(edition('1996').remark!, /亚军军队联合/);
  assert.equal(finals.filter(([, champion]) => champion === 'Al-Ahli Tripoli').length, 9);
  assert.equal(finals.filter(([, champion]) => champion === 'Al-Madina').length, 1);
  assert.equal(finals.filter(([, , runnerUp]) => runnerUp === 'Al-Ahli Benghazi').length, 2);
});
