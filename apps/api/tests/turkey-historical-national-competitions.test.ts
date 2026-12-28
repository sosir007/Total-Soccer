import assert from 'node:assert/strict';
import test from 'node:test';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';
import { TURKEY_NATIONAL_DIVISION_PATCHES as national } from '../src/scripts/data/competition-results/club/domestic/turkey-national-division.js';
import { TURKEY_FOOTBALL_CHAMPIONSHIP_PATCHES as championship } from '../src/scripts/data/competition-results/club/domestic/turkey-football-championship.js';

test('两项历史全国赛事分别登记，停办年份、土超、联合会杯和1952起业余阶段不混入', () => {
  assert.deepEqual(
    national.map((row) => row.year),
    [1937, 1938, 1939, 1940, 1941, 1943, 1944, 1945, 1946, 1947, 1950]
  );
  assert.deepEqual(
    championship.map((row) => row.year),
    [1924, 1927, 1932, 1933, 1934, 1935, 1940, 1941, 1942, 1944, 1945, 1946, 1947, 1949, 1950, 1951]
  );
  for (const key of ['turkey-national-division', 'turkey-football-championship'])
    assert.equal(COMPETITION_SEEDS.filter((row) => row.key === key).length, 1);
  for (const row of [...national, ...championship]) {
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, row.name);
    assert.equal(row.includeInStats, true);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.ok(row.externalUrl?.startsWith('https://www.rsssf.org/tablest/tur'));
    assert.equal(new Set(row.standings.map((s) => s.placement)).size, row.standings.length);
    assert.ok(row.standings.every((s) => !s.countryName));
  }
});

test('库内三队精确年份及15冠15亚10季40条符合确认清单，两项同期荣誉分别保留', () => {
  const years = (rows: typeof national, name: string, placement: string) =>
    rows.flatMap((row) =>
      row.standings.some((s) => s.clubName === name && s.placement === placement) ? [row.year] : []
    );
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  const approved = [
    [national, '费内巴切', [[1937, 1940, 1943, 1945, 1946, 1950], [1944, 1947], [1941]]],
    [
      national,
      '贝西克塔斯',
      [
        [1941, 1944, 1947],
        [1938, 1945, 1946],
        [1937, 1943, 1950]
      ]
    ],
    [national, '加拉塔萨雷', [[1939], [1937, 1940, 1941, 1943, 1950], [1938, 1945, 1947]]],
    [championship, '费内巴切', [[1933, 1935, 1944], [1940, 1947], []]],
    [
      championship,
      '贝西克塔斯',
      [
        [1934, 1951],
        [1941, 1946],
        [1942, 1945, 1950]
      ]
    ],
    [championship, '加拉塔萨雷', [[], [1949], []]]
  ] as const;
  for (const [rows, name, expected] of approved)
    assert.deepEqual(
      placements.map((placement) => years([...rows], name, placement)),
      expected
    );
  const rows = [...national, ...championship]
    .flatMap((row) => row.standings)
    .filter((row) => ['费内巴切', '贝西克塔斯', '加拉塔萨雷'].includes(row.clubName!));
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [15, 15, 10]
  );
  assert.equal(national.flatMap((row) => row.standings).length, 29);
  assert.equal(championship.flatMap((row) => row.standings).length, 25);
  assert.equal(15 * 4 + 15 * 1.6 + 10, 94);
});

test('季军赛、决赛小组及无明确第三名采用不同模式，不推定早期季军或缩小赛事规模', () => {
  for (const row of national) {
    assert.equal(row.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(row.quantity, row.year === 1941 ? 10 : row.year === 1946 ? 6 : 8);
  }
  for (const row of championship) {
    assert.equal(row.quantity, null);
    if (row.year === 1924 || row.year === 1927) {
      assert.equal(row.standingMode, 'THIRD_PLACE_MATCH');
      assert.match(row.remark!, /季军赛/);
    } else if (row.year! >= 1942) {
      assert.equal(row.standingMode, 'LEAGUE_TOP_THREE');
    } else {
      assert.equal(row.standingMode, 'FINAL_ONLY');
      assert.ok(row.standings.every((s) => s.placement !== 'THIRD_PLACE'));
      assert.match(row.remark!, /季军.*留空/);
    }
  }
});

test('库外冠军和历史实体保留原始结果，不转给三大俱乐部，同分不造并列名次', () => {
  const edition = (rows: typeof national, year: number) => rows.find((row) => row.year === year)!;
  const year1938 = edition(national, 1938);
  assert.ok(!year1938.standings.some((row) => row.placement === 'CHAMPION'));
  assert.match(year1938.remark!, /冠军居内什（来源名Güneş SK）/);
  assert.match(edition(national, 1946).remark!, /Kayagücü.*与Karşıyaka不同/);
  assert.match(edition(championship, 1924).remark!, /Harbiye.*Harp Okulu/);
  assert.match(edition(championship, 1924).remark!, /季军归安卡拉古库/);
  assert.match(edition(championship, 1940).remark!, /冠军埃斯基谢希尔德米尔体育/);
  assert.match(edition(championship, 1933).remark!, /重赛费内巴切8-0.*一次冠军/);
  assert.match(edition(national, 1950).remark!, /同35分.*保留冠亚军/);
  assert.match(edition(championship, 1951).remark!, /同4分.*第三.*第四/);
  assert.equal(edition(championship, 1927).standings.length, 0);
});
