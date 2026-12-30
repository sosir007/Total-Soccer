import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MOROCCO_SUPER_CUP_FINALS as finals,
  MOROCCO_SUPER_CUP_PATCHES as editions,
  MOROCCO_SUPER_CUP_METADATA as metadata
} from '../src/scripts/data/competition-results/club/domestic/morocco-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('只含用户确认的五届，各来源有争议的六个年份不授予名次', () => {
  assert.deepEqual(
    editions.map((row) => row.year),
    [1959, 1961, 1962, 1963, 1975]
  );
  assert.equal(new Set(editions.map((row) => row.name)).size, 5);
  for (const year of [1957, 1958, 1960, 1964, 1965, 1966, 1976, 2010, 2014]) {
    assert.ok(!editions.some((row) => row.year === year));
  }
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'morocco-super-cup').length, 1);
});

test('准确保留皇家武装四冠、青年队一冠及10个库外名次来源，不误映射维达德或拉贾', () => {
  assert.deepEqual(
    finals.map((row) => [row.year, row.champion, row.runnerUp, row.score]),
    [
      [1959, 'AS FAR', 'EJS Casablanca', '2-0'],
      [1961, 'AS FAR', 'KAC Kénitra', '1-0'],
      [1962, 'AS FAR', 'MC Oujda', '5-3'],
      [1963, 'AS FAR', 'KAC Marrakesh', '4-1'],
      [1975, 'SCC Mohammédia', 'MC Oujda', '1-0']
    ]
  );
  assert.equal(editions.flatMap((row) => row.standings).length, 0);
  for (const row of editions) {
    const result = finals.find((item) => item.year === row.year)!;
    assert.ok(row.remark?.includes(result.champion));
    assert.ok(row.remark?.includes(result.runnerUp));
    assert.equal(row.quantity, 2);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.championShare, null);
    assert.equal(row.includeInStats, true);
  }
});

test('1975届延期至1976只记一届；争议和独立前超级杯另留说明', () => {
  const last = editions.at(-1)!;
  assert.equal(last.year, 1975);
  assert.equal(last.season, '1974-75');
  assert.match(last.remark!, /实际1976年3月/);
  assert.ok(metadata.notes?.some((row) => row.includes('1960') && row.includes('暂不录')));
  assert.ok(metadata.notes?.some((row) => row.includes('独立前时期')));
});
