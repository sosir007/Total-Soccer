import 'reflect-metadata';
import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BALKAN_CUP_RESULTS as results,
  BALKAN_CUP_EDITIONS as editions,
  BALKAN_CUP_EXPECTED_COUNTS as counts,
  BALKAN_CUP_EXPECTED_SCORES as scores,
  buildBalkanCupStandings as buildStandings
} from '../src/scripts/data/competition-results/national-team/global/balkan-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';
import { compareCompetitionEditionPeriods as comparePeriods } from '../../web/src/utils/competition-edition-order.js';

const order = [
  '1929-31',
  '1931',
  '1932',
  '1933',
  '1934-35',
  '1935',
  '1936',
  '1946',
  '1947',
  '1948',
  '1973-76',
  '1977-80'
];

test('按用户截图录入12届42条，1931正常计分，11冠11亚13季7殿共40.8分', () => {
  const rows = editions.flatMap(buildStandings);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'];
  assert.equal(results.length, 11);
  assert.equal(editions.length, 12);
  assert.equal(new Set(editions.map((row) => row.name)).size, 12);
  assert.equal(rows.length, 42);
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [11, 11, 13, 7]
  );
  assert.deepEqual(
    Object.fromEntries(
      Object.keys(counts).map((name) => [
        name,
        placements.map(
          (p) => rows.filter((row) => row.countryName === name && row.placement === p).length
        )
      ])
    ),
    counts
  );
  assert.ok(editions.every((row) => row.includeInStats === true));
  const values: Record<string, number> = {
    CHAMPION: 2,
    RUNNER_UP: 1,
    THIRD_PLACE: 0.6,
    FOURTH_PLACE: 0
  };
  const actual = Object.fromEntries(
    Object.keys(scores).map((name) => [
      name,
      Math.round(
        rows
          .filter((row) => row.countryName === name)
          .reduce((total, row) => total + values[row.placement], 0) * 100
      ) / 100
    ])
  );
  assert.deepEqual(actual, scores);
  assert.equal(Math.round(Object.values(actual).reduce((a, b) => a + b, 0) * 100) / 100, 40.8);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'balkan-cup').length, 1);
});

test('1935采用截图南斯拉夫冠军口径，1948只保留中止届次不授冠', () => {
  assert.deepEqual(
    editions.filter((row) => row.year === 1931).map((row) => [row.name, row.includeInStats]),
    [
      ['1929-31', true],
      ['1931', true]
    ]
  );
  const disputed = results.find((row) => row.name === '1935')!;
  assert.deepEqual(
    buildStandings(disputed)
      .slice(0, 2)
      .map((row) => row.countryName),
    ['南斯拉夫', '保加利亚']
  );
  assert.match(disputed.remark!, /RSSSF.*1936.*最终裁定保加利亚冠军/);
  const abandoned = editions.find((row) => row.name === '1948')!;
  assert.deepEqual(buildStandings(abandoned), []);
  assert.match(abandoned.remark!, /16场.*中止.*匈牙利暂居榜首/);
  assert.ok(!editions.flatMap(buildStandings).some((row) => row.countryName === '塞尔维亚'));
});

test('末两届按图各补两队并列季军，不创建殿军', () => {
  for (const [name, countries] of [
    ['1973-76', ['希腊', '土耳其']],
    ['1977-80', ['希腊', '保加利亚']]
  ] as const) {
    const result = results.find((row) => row.name === name)!;
    const rows = buildStandings(result);
    assert.equal(result.mode, 'DOUBLE_THIRD_PLACE');
    assert.equal(rows.length, 4);
    assert.deepEqual(
      rows
        .filter((row) => row.placement === 'THIRD_PLACE')
        .map((row) => [row.countryName, row.standingOrder]),
      countries.map((country, index) => [country, index + 1])
    );
    assert.ok(!rows.some((row) => row.placement === 'FOURTH_PLACE'));
  }
});

test('查看与编辑的排序均与截图一致，倒序反转，结束年份保持不变', () => {
  const reversed = [...editions].reverse();
  assert.deepEqual(
    reversed.sort((a, b) => comparePeriods('BALKAN_CUP', a, b, true)).map((row) => row.name),
    order
  );
  assert.deepEqual(
    reversed.sort((a, b) => comparePeriods('BALKAN_CUP', a, b, false)).map((row) => row.name),
    [...order].reverse()
  );
  const drafts = editions.map((row) => ({ year: String(row.year), season: row.season })).reverse();
  assert.deepEqual(
    drafts.sort((a, b) => comparePeriods('BALKAN_CUP', a, b, true)).map((row) => row.season),
    order
  );
  assert.equal(editions.find((row) => row.name === '1929-31')!.year, 1931);
  assert.equal(editions.find((row) => row.name === '1934-35')!.year, 1935);
  assert.equal(
    comparePeriods(
      'OTHER_CUP',
      { year: 1931, season: '1931' },
      { year: 1931, season: '1929-31' },
      true
    ),
    0
  );
  assert.equal(comparePeriods('OTHER_CUP', { year: 1931 }, { year: 1932 }, true), -1);
});
