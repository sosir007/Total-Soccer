import assert from 'node:assert/strict';
import test from 'node:test';
import {
  JAPAN_SUPER_CUP_CLUBS as clubs,
  JAPAN_SUPER_CUP_EARLY_EDITIONS as early,
  JAPAN_SUPER_CUP_EXPECTED_COUNTS as counts,
  JAPAN_SUPER_CUP_MODERN_EDITIONS as modern,
  JAPAN_SUPER_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/japan-super-cup.js';

const season = (year: number) => editions.find((row) => row.year === year)!;

test('日本超级杯33届，18队33冠33亚，无季殿军或冠军分摊', () => {
  assert.deepEqual(
    editions.map((e) => e.year),
    [1984, ...Array.from({ length: 32 }, (_, i) => 1994 + i)]
  );
  const rows = editions.flatMap((e) => e.standings);
  assert.equal(rows.length, 66);
  assert.equal(new Set(rows.map((r) => r.clubName)).size, 18);
  assert.equal(rows.filter((r) => r.placement === 'CHAMPION').length, 33);
  assert.equal(rows.filter((r) => r.placement === 'RUNNER_UP').length, 33);
  for (const club of clubs)
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP'].map(
        (v) => rows.filter((r) => r.placement === v && r.clubName === club.name).length
      ),
      counts[club.name]
    );
  for (const edition of editions) {
    assert.equal(edition.name, String(edition.year));
    assert.equal(edition.season, String(edition.year));
    assert.equal(edition.quantity, 2);
    assert.equal(edition.standingMode, 'FINAL_ONLY');
    assert.equal(edition.championShare, null);
    assert.equal(edition.championGroupKey, null);
    assert.ok(edition.externalUrl?.startsWith('https://'));
    for (const row of edition.standings) assert.ok(clubs.some((c) => c.name === row.clubName));
  }
});

test('只补1984已核实旧超级杯，现代32届名次保持，三和银行杯不混入', () => {
  assert.equal(early.length, 1);
  assert.equal(modern.length, 32);
  assert.equal(modern.flatMap((e) => e.standings).length, 64);
  assert.deepEqual(
    season(1984).standings.map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '东京绿茵'],
      ['RUNNER_UP', '横滨水手']
    ]
  );
  assert.ok(season(1984).externalUrl?.endsWith('#Super_Cup_in_JSL_era'));
  assert.ok(season(1984).remark?.includes('1984-03-25读卖2-0日产'));
  assert.equal(season(1978), undefined);
  assert.equal(new Set(editions.map((e) => e.competitionCode)).size, 1);
});

test('三条新增亚军正确关联，历史球队不误并入', () => {
  for (const year of [1994, 2003, 2023]) {
    assert.equal(season(year).standings.length, 2);
    assert.equal(season(year).standings[0].placement, 'CHAMPION');
    assert.equal(season(year).remark?.includes('库外名次留空'), false);
  }
  assert.ok(season(1994).remark?.includes('亚军不归横滨水手'));
  assert.equal(season(1994).standings[1].clubName, '横滨飞翼');
  assert.equal(season(2003).standings[1].clubName, '京都不死鸟');
  assert.equal(season(2023).standings[1].clubName, '甲府风林');
  assert.deepEqual(
    season(1995).standings.map((r) => r.clubName),
    ['东京绿茵', '湘南比马']
  );
});

test('按超级杯比赛年归档而非参赛资格年份，不预录2026', () => {
  assert.equal(season(2000).year, 2000);
  assert.ok(season(2000).externalUrl?.endsWith('jap99.html'));
  assert.deepEqual(
    season(2025).standings.map((r) => r.clubName),
    ['广岛三箭', '神户胜利船']
  );
  assert.ok(season(2025).remark?.includes('2025-02-08'));
  assert.equal(season(2026), undefined);
  assert.equal(season(1993), undefined);
});
