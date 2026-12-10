import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FRANCE_SUPER_CUP_CLUBS as clubs,
  FRANCE_SUPER_CUP_EXPECTED_COUNTS as expected,
  FRANCE_SUPER_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/france-super-cup.js';

const byYear = (year: number) => editions.find((edition) => edition.year === year)!;

test('法国超级杯50届22队98条，逐队51冠47亚且均有外链', () => {
  assert.equal(editions.length, 50);
  assert.equal(new Set(editions.map((edition) => edition.name)).size, 50);
  assert.equal(clubs.length, 22);
  const rows = editions.flatMap((edition) => edition.standings);
  assert.equal(rows.length, 98);
  assert.equal(rows.filter((row) => row.placement === 'CHAMPION').length, 51);
  assert.equal(rows.filter((row) => row.placement === 'RUNNER_UP').length, 47);
  for (const [name, counts] of Object.entries(expected)) {
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP'].map(
        (placement) =>
          rows.filter((row) => row.clubName === name && row.placement === placement).length
      ),
      counts,
      name
    );
  }
  for (const edition of editions) {
    assert.equal(edition.name, String(edition.year));
    assert.equal(edition.season, String(edition.year));
    assert.equal(edition.quantity, 2);
    assert.equal(edition.standingMode, 'FINAL_ONLY');
    assert.ok(edition.externalUrl?.startsWith('https://'));
    assert.equal(
      new Set(edition.standings.map((row) => `${row.placement}:${row.standingOrder}`)).size,
      edition.standings.length
    );
    for (const row of edition.standings)
      assert.ok(clubs.some((club) => club.name === row.clubName));
  }
});

test('1971两队共享冠军，次数不折减、冠军分各取一半；1961仅摩纳哥冠军', () => {
  const shared = byYear(1971);
  assert.equal(shared.championShare, 2);
  assert.deepEqual(
    shared.standings.map((row) => [row.clubName, row.placement, row.standingOrder]),
    [
      ['马赛', 'CHAMPION', 1],
      ['雷恩', 'CHAMPION', 2]
    ]
  );
  assert.equal((1 * 0.85) / shared.championShare!, 0.425);
  assert.equal(byYear(1961).championShare, null);
  assert.deepEqual(
    byYear(1961).standings.map((row) => [row.clubName, row.placement]),
    [
      ['摩纳哥', 'CHAMPION'],
      ['色当', 'RUNNER_UP']
    ]
  );
  for (const edition of editions.filter((row) => row.year !== 1971)) {
    assert.equal(edition.championShare, null);
    assert.equal(edition.championGroupKey, null);
  }
});

test('库外球队及历史实体不继承，1949与未办年份不生成荣誉', () => {
  for (const year of [1949, 1963, 1964, 1974, 1984, 1987, 1994, 1996, 2027]) {
    assert.equal(byYear(year), undefined);
  }
  for (const year of [1957, 2002]) {
    assert.equal(byYear(year).standings.length, 1);
    assert.equal(byYear(year).standings[0].placement, 'CHAMPION');
    assert.ok(byYear(year).remark?.includes('库外名次不关联'));
  }
  for (const year of [2009, 2014]) {
    assert.equal(byYear(year).standings.length, 2);
    assert.ok(
      byYear(year).standings.some((row) => row.clubName === '甘冈' && row.placement === 'RUNNER_UP')
    );
    assert.ok(!byYear(year).remark?.includes('库外名次不关联'));
  }
  assert.ok(byYear(1957).remark?.includes('不归现代图卢兹'));
  assert.deepEqual(
    editions
      .filter((edition) => edition.standings.some((row) => row.clubName === '图卢兹'))
      .map((edition) => edition.year),
    [2023]
  );
});

test('延期仍保留官方届次年份，2026朗斯夺冠', () => {
  for (const [year, date] of [
    [1986, '1987-01-23'],
    [1995, '1996-01-03'],
    [2020, '2021-01-13'],
    [2023, '2024-01-03'],
    [2024, '2025-01-05'],
    [2025, '2026-01-08']
  ] as const)
    assert.ok(byYear(year).remark?.includes(date));
  assert.deepEqual(
    byYear(2026).standings.map((row) => [row.clubName, row.placement]),
    [
      ['朗斯', 'CHAMPION'],
      ['巴黎圣日耳曼', 'RUNNER_UP']
    ]
  );
});
