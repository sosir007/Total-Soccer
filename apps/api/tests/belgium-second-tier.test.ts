import assert from 'node:assert/strict';
import test from 'node:test';
import { BELGIUM_SECOND_DIVISION_PATCHES as old } from '../src/scripts/data/competition-results/club/domestic/belgium-second-division.js';
import { BELGIUM_CHALLENGER_PRO_LEAGUE_PATCHES as modern } from '../src/scripts/data/competition-results/club/domestic/belgium-challenger-pro-league.js';

function edition(rows: typeof old, name: string) {
  const row = rows.find((r) => r.name === name);
  assert.ok(row, name);
  return row;
}

function podium(rows: typeof old, name: string, placement: string) {
  return edition(rows, name).standings.find((r) => r.placement === placement)?.clubName;
}

test('历史99个授冠赛季建120届，现行10届，库内前三统计与逐队核验一致', () => {
  assert.equal(old.length, 120);
  assert.equal(new Set(old.map((r) => r.season)).size, 99);
  assert.equal(modern.length, 10);
  for (const [rows, expected] of [
    [old, [24, 23, 17]],
    [modern, [5, 3, 3]]
  ] as const) {
    const standings = rows.flatMap((r) => r.standings);
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
        (p) => standings.filter((r) => r.placement === p).length
      ),
      expected
    );
    assert.equal(new Set(rows.map((r) => r.name)).size, rows.length);
    for (const row of rows) {
      assert.ok(row.externalUrl?.startsWith('https://'));
      assert.ok(row.remark);
      assert.equal(row.year, Number(row.season!.slice(0, 4)) + 1);
      assert.equal(new Set(row.standings.map((r) => r.placement)).size, row.standings.length);
    }
  }
  const standings = old.flatMap((r) => r.standings);
  const counts = Object.fromEntries(
    [...new Set(standings.map((r) => r.clubName))].map((name) => [
      name,
      ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
        (p) => standings.filter((r) => r.clubName === name && r.placement === p).length
      )
    ])
  );
  assert.deepEqual(counts, {
    根特: [4, 2, 3],
    梅赫伦: [6, 5, 4],
    标准列日: [1, 1, 0],
    安德莱赫特: [2, 3, 2],
    布鲁日: [4, 3, 3],
    贝弗伦: [4, 1, 0],
    安特卫普: [1, 2, 2],
    亨克: [0, 1, 1],
    利尔斯: [2, 5, 2]
  });
});

test('21个双组周期两冠共享分母，包含库外冠军，单组无分摊', () => {
  const grouped = old.filter((r) => r.championGroupKey);
  assert.equal(grouped.length, 42);
  for (const key of new Set(grouped.map((r) => r.championGroupKey))) {
    const rows = grouped.filter((r) => r.championGroupKey === key);
    assert.equal(rows.length, 2);
    assert.deepEqual(
      rows.map((r) => r.name?.slice(-2)),
      ['A组', 'B组']
    );
    for (const row of rows) assert.equal(row.championShare, 2);
  }
  assert.equal(edition(old, '1923-24 B组').standings.length, 0);
  assert.equal(edition(old, '1923-24 A组').championShare, 2);
  assert.equal(podium(old, '1934-35 A组', 'CHAMPION'), '布鲁日');
  assert.equal(podium(old, '1934-35 B组', 'CHAMPION'), '安德莱赫特');
  for (const row of [...old.filter((r) => !r.championGroupKey), ...modern]) {
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
  }
});

test('不按升级附加赛或许可改名次，早期遗漏亚季军已补齐', () => {
  assert.equal(edition(old, '1980-81').standings.length, 0);
  assert.equal(edition(old, '1989-90').standings.length, 0);
  assert.equal(podium(old, '1988-89', 'THIRD_PLACE'), '根特');
  assert.equal(podium(old, '2008-09', 'THIRD_PLACE'), '安特卫普');
  assert.equal(podium(old, '2015-16', 'CHAMPION'), undefined);
  assert.equal(podium(old, '2015-16', 'THIRD_PLACE'), '安特卫普');
  assert.equal(podium(old, '1912-13', 'THIRD_PLACE'), '梅赫伦');
  assert.equal(podium(old, '1942-43 B组', 'RUNNER_UP'), '布鲁日');
  assert.equal(podium(old, '1943-44 A组', 'THIRD_PLACE'), '布鲁日');
  assert.equal(podium(old, '1951-52 A组', 'RUNNER_UP'), '布鲁日');
});

test('前四届以总决赛确定冠亚军，延期和两队升级不增加冠军', () => {
  for (const row of modern.slice(0, 4)) {
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.ok(!row.standings.some((r) => r.placement === 'THIRD_PLACE'));
  }
  assert.equal(podium(modern, '2016-17', 'CHAMPION'), '安特卫普');
  assert.equal(podium(modern, '2017-18', 'RUNNER_UP'), '比尔肖特');
  assert.equal(podium(modern, '2018-19', 'CHAMPION'), '梅赫伦');
  assert.equal(podium(modern, '2019-20', 'CHAMPION'), '比尔肖特');
  assert.equal(podium(modern, '2019-20', 'RUNNER_UP'), undefined);
  assert.ok(edition(modern, '2019-20').remark?.includes('OH Leuven亚军'));
  for (const row of modern.slice(4)) assert.equal(row.standingMode, 'LEAGUE_TOP_THREE');
  assert.equal(podium(modern, '2022-23', 'RUNNER_UP'), '贝弗伦');
  assert.equal(podium(modern, '2022-23', 'THIRD_PLACE'), '比尔肖特');
  assert.equal(edition(modern, '2024-25').standings.length, 0);
  assert.equal(podium(modern, '2025-26', 'CHAMPION'), '贝弗伦');
  assert.equal(podium(modern, '2025-26', 'THIRD_PLACE'), '比尔肖特');
});

test('贝弗伦沿用确认的队史合并，其余同名旧实体及二队不转现队', () => {
  for (const season of ['1966-67', '1972-73', '1990-91', '1996-97']) {
    assert.equal(podium(old, season, 'CHAMPION'), '贝弗伦');
    assert.ok(edition(old, season).standings[0].remark?.includes('并非同一注册实体'));
  }
  assert.equal(podium(old, '1995-96', 'RUNNER_UP'), '亨克');
  for (const row of old) assert.ok(!row.standings.some((r) => r.clubName === '比尔肖特'));
  for (const row of modern)
    assert.ok(
      !row.standings.some((r) =>
        ['利尔斯', '布鲁日', '安德莱赫特', '亨克', '标准列日'].includes(r.clubName!)
      )
    );
  for (const season of ['1908-09', '1914-15', '1939-40', '1940-41', '1944-45', '2026-27']) {
    assert.ok(![...old, ...modern].some((r) => r.season === season));
  }
});
