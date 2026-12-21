import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SWEDEN_FOOTBALL_CHAMPIONSHIP_PATCHES as editions,
  SWEDEN_FOOTBALL_CHAMPIONSHIP_EXPECTED_COUNTS as expected
} from '../src/scripts/data/competition-results/club/domestic/sweden-football-championship.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (year: number) => editions.find((row) => row.year === year)!;

test('瑞典历史全国锦标赛保留1896至1925三十届，仅决赛冠亚军，不混入瑞超和现代杯赛', () => {
  assert.deepEqual(
    editions.map((row) => row.year),
    Array.from({ length: 30 }, (_, i) => i + 1896)
  );
  for (const row of editions) {
    assert.equal(row.name, String(row.year));
    assert.equal(row.season, row.name);
    assert.equal(row.competitionCode, 'SWEDEN_FOOTBALL_CHAMPIONSHIP');
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.ok(row.standings.every((s) => ['CHAMPION', 'RUNNER_UP'].includes(s.placement)));
    assert.equal(new Set(row.standings.map((s) => s.placement)).size, row.standings.length);
    assert.ok(row.externalUrl);
    assert.ok(!row.externalUrl.includes('redlink'));
  }
  assert.equal(edition(1926), undefined);
  assert.equal(
    COMPETITION_SEEDS.filter((row) => row.key === 'sweden-football-championship').length,
    1
  );
});

test('库内10队26冠19亚45条，保留既有年份，补录早期全国锦标赛荣誉', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 45);
  assert.equal(editions.length * 2 - rows.length, 15);
  assert.deepEqual(
    Object.fromEntries(
      Object.keys(expected).map((name) => [
        name,
        ['CHAMPION', 'RUNNER_UP'].map(
          (p) => rows.filter((row) => row.clubName === name && row.placement === p).length
        )
      ])
    ),
    expected
  );
  const years = (name: string, placement: string) =>
    editions.flatMap((row) =>
      row.standings
        .filter((s) => s.clubName === name && s.placement === placement)
        .map(() => row.year)
    );
  assert.deepEqual(years('AIK索尔纳', 'CHAMPION'), [1900, 1901, 1911, 1914, 1916, 1923]);
  assert.deepEqual(years('AIK索尔纳', 'RUNNER_UP'), [1898, 1917]);
  assert.deepEqual(years('IFK哥德堡', 'CHAMPION'), [1908, 1910, 1918]);
  assert.deepEqual(years('赫尔辛堡', 'RUNNER_UP'), [1914, 1918]);
  assert.deepEqual(years('哈马比', 'RUNNER_UP'), [1922]);
  assert.deepEqual(years('IFK斯德哥尔摩', 'RUNNER_UP'), [1905]);
  assert.deepEqual(years('IFK斯德哥尔摩', 'CHAMPION'), []);
  assert.deepEqual(years('尤尔加登', 'CHAMPION'), [1912, 1915, 1917, 1920]);
  assert.deepEqual(years('哥德堡盖斯', 'CHAMPION'), [1919, 1922]);
  assert.deepEqual(years('斯莱普纳', 'RUNNER_UP'), [1920, 1921]);
  assert.deepEqual(years('天狼星', 'RUNNER_UP'), [1924]);
  assert.deepEqual(
    years('奥尔格里特', 'CHAMPION'),
    [1896, 1897, 1898, 1899, 1902, 1904, 1905, 1906, 1907, 1909, 1913]
  );
  assert.deepEqual(years('奥尔格里特', 'RUNNER_UP'), [1900, 1912, 1915]);
  assert.match(edition(1905).remark!, /亚军IFK斯德哥尔摩（来源名IFK Stockholm）/);
  assert.ok(!edition(1905).remark!.includes('库外名次留空：冠军Örgryte IS、亚军IFK Stockholm'));
});

test('弃权仍保留正式冠军，二队不归一队，历史拼写及重赛说明可追溯且不挂失效链接', () => {
  assert.match(edition(1901).remark!, /第二队弃权.*AIK获正式冠军/);
  assert.deepEqual(
    edition(1901).standings.map((row) => [row.placement, row.clubName]),
    [['CHAMPION', 'AIK索尔纳']]
  );
  assert.match(edition(1897).remark!, /亚军Örgryte IS 2/);
  assert.match(edition(1912).remark!, /第二次重赛.*只计一届/);
  assert.match(edition(1914).remark!, /Hälsingborgs IF.*Helsingborgs IF为同一队/);
  assert.match(edition(1922).remark!, /Hammarby FF映射既有哈马比/);
  assert.equal(edition(1914).externalUrl, 'https://www.rsssf.org/tablesz/zwedchamp1925.html#14');
  assert.equal(
    edition(1898).externalUrl,
    'https://en.wikipedia.org/wiki/1898_Svenska_M%C3%A4sterskapet'
  );
  assert.equal(edition(1925).standings.length, 0);
});
