import assert from 'node:assert/strict';
import test from 'node:test';
import {
  GREECE_SUPER_LEAGUE_PATCHES as editions,
  GREECE_SUPER_LEAGUE_EXPECTED_COUNTS as counts,
  GREECE_SUPER_LEAGUE_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/greece-super-league.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const clubFor = (season: string, placement: string) =>
  edition(season).standings.find((r) => r.placement === placement)?.clubName;

test('90个全国授冠赛季合并沿革，排除地区、停办和未完赛届次', () => {
  assert.equal(editions.length, 90);
  assert.equal(new Set(editions.map((r) => r.name)).size, 90);
  assert.equal(editions[0].name, '1927-28');
  assert.equal(editions.at(-1)?.name, '2025-26');
  assert.equal(editions.filter((r) => r.year! < 1960).length, 23);
  assert.equal(editions.filter((r) => r.year! >= 1960).length, 67);
  for (const season of [
    '1926-27',
    '1928-29',
    '1934-35',
    '1940-41',
    '1941-42',
    '1942-43',
    '1943-44',
    '1944-45',
    '1949-50',
    '1951-52',
    '2026-27'
  ])
    assert.equal(edition(season), undefined);
  for (const row of editions) {
    assert.equal(row.year, Number(row.name!.slice(0, 4)) + 1);
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.ok(row.externalUrl!.startsWith('https://www.rsssf.org/tablesg/grk'));
    assert.equal(new Set(row.standings.map((r) => r.placement)).size, row.standings.length);
  }
  assert.equal(COMPETITION_SEEDS.filter((r) => r.key === 'greece-super-league').length, 1);
});

test('早期全国决赛不拼凑季军，冠军与亚军采用附加赛后的最终裁定', () => {
  assert.deepEqual(
    editions.filter((r) => r.standingMode === 'FINAL_ONLY').map((r) => r.name),
    ['1933-34', '1938-39', '1939-40']
  );
  for (const season of ['1933-34', '1938-39', '1939-40']) {
    assert.equal(clubFor(season, 'THIRD_PLACE'), undefined);
    assert.match(edition(season).remark!, /不从地区排名推定/);
  }
  assert.match(edition('1938-39').remark!, /比雷埃夫斯民族仅南区第三/);
  assert.equal(clubFor('1955-56', 'RUNNER_UP'), undefined);
  assert.equal(clubFor('1955-56', 'THIRD_PLACE'), '帕纳辛奈科斯');
  assert.equal(clubFor('1956-57', 'CHAMPION'), '奥林匹亚科斯');
  assert.equal(clubFor('1959-60', 'CHAMPION'), '帕纳辛奈科斯');
  assert.equal(clubFor('1979-80', 'RUNNER_UP'), '塞萨洛尼基阿瑞斯');
});

test('欧战附加赛改变最终名次，不采用常规赛前三', () => {
  assert.equal(clubFor('2007-08', 'RUNNER_UP'), '帕纳辛奈科斯');
  assert.equal(clubFor('2009-10', 'RUNNER_UP'), '塞萨洛尼基');
  assert.ok(!edition('2009-10').standings.some((r) => r.clubName === '奥林匹亚科斯'));
  assert.equal(clubFor('2010-11', 'THIRD_PLACE'), '塞萨洛尼基');
  assert.match(edition('2010-11').remark!, /季军塞萨洛尼基（PAOK）/);
  assert.match(edition('2012-13').remark!, /季军阿特罗米托斯/);
  assert.match(edition('2014-15').remark!, /季军特里波利斯之星/);
  assert.equal(clubFor('2015-16', 'THIRD_PLACE'), '帕纳辛奈科斯');
  assert.equal(clubFor('2016-17', 'THIRD_PLACE'), '帕纳辛奈科斯');
  assert.equal(clubFor('2020-21', 'THIRD_PLACE'), '塞萨洛尼基阿瑞斯');
  assert.equal(clubFor('2025-26', 'RUNNER_UP'), '奥林匹亚科斯');
});

test('六队245条，七家库外22条保留来源，合计560.6分', () => {
  const rows = editions.flatMap((r) => r.standings);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  assert.equal(rows.length, 245);
  assert.equal(90 * 3 - 3 - rows.length, 22);
  assert.deepEqual(
    placements.map((p) => rows.filter((r) => r.placement === p).length),
    [89, 81, 75]
  );
  for (const [club, expected] of Object.entries(counts)) {
    const actual = placements.map(
      (p) => rows.filter((r) => r.clubName === club && r.placement === p).length
    );
    assert.deepEqual(actual, expected);
    assert.equal(
      Number(actual.reduce((sum, n, i) => sum + n * [4, 1.6, 1][i], 0).toFixed(2)),
      scores[club]
    );
  }
  assert.deepEqual([...new Set(rows.map((r) => r.clubName))].sort(), Object.keys(counts).sort());
  assert.equal(
    Number(
      Object.values(scores)
        .reduce((a, b) => a + b, 0)
        .toFixed(2)
    ),
    560.6
  );
  assert.equal(edition('1938-39').standings.length, 1);
  assert.match(edition('1938-39').remark!, /冠军雅典AEK.*亚军伊拉克利斯/);
});
