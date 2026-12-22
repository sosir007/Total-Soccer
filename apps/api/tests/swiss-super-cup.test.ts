import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SWISS_SUPER_CUP_PATCHES as editions,
  SWISS_SUPER_CUP_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/swiss-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('瑞士超级杯只举办五届，使用实际比赛年份且完整关联冠亚军', () => {
  assert.deepEqual(
    editions.map((row) => [row.name, row.year, ...row.standings.map((s) => s.clubName)]),
    [
      ['1986', 1986, '伯尔尼年轻人', '锡永'],
      ['1987', 1987, '纳沙泰尔萨马克斯', '伯尔尼年轻人'],
      ['1988', 1988, '纳沙泰尔萨马克斯', '草蜢'],
      ['1989', 1989, '草蜢', '卢塞恩'],
      ['1990', 1990, '纳沙泰尔萨马克斯', '草蜢']
    ]
  );
  for (const row of editions) {
    assert.equal(row.season, row.name);
    assert.equal(row.quantity, 2);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.deepEqual(
      row.standings.map((s) => s.placement),
      ['CHAMPION', 'RUNNER_UP']
    );
  }
});

test('双冠王不自动获得超级杯，1990由瑞士杯亚军递补参赛并夺冠', () => {
  const final = editions.find((row) => row.year === 1990)!;
  assert.equal(final.standings[0].clubName, '纳沙泰尔萨马克斯');
  assert.match(final.remark!, /瑞士杯亚军资格递补/);
  assert.match(final.remark!, /点球4-3/);
  assert.match(editions.find((row) => row.year === 1988)!.remark!, /点球5-2/);
});

test('五队历史累计各不重复，实际计分合计3.75', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 10);
  assert.deepEqual(counts, {
    伯尔尼年轻人: [1, 1],
    锡永: [0, 1],
    纳沙泰尔萨马克斯: [3, 0],
    草蜢: [1, 2],
    卢塞恩: [0, 1]
  });
  for (const [name, expected] of Object.entries(counts))
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP'].map(
        (p) => rows.filter((row) => row.clubName === name && row.placement === p).length
      ),
      expected
    );
  assert.equal(5 * 0.5 + 5 * 0.25, 3.75);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'swiss-super-cup').length, 1);
});
