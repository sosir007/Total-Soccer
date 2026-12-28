import assert from 'node:assert/strict';
import test from 'node:test';
import { TURKEY_SECOND_DIVISION_PATCHES as old } from '../src/scripts/data/competition-results/club/domestic/turkey-second-division.js';
import { TURKEY_FIRST_LEAGUE_PATCHES as current } from '../src/scripts/data/competition-results/club/domestic/turkey-first-league.js';

function edition(rows: typeof old, name: string) {
  const row = rows.find((r) => r.name === name);
  assert.ok(row, name);
  return row;
}

test('特拉布宗1973-74输掉组间比赛仍为足协红组冠军，与库外白组冠军分摊', () => {
  const red = edition(old, '1973-74 红组');
  const white = edition(old, '1973-74 白组');
  assert.deepEqual(
    red.standings
      .filter((r) => r.clubName === '特拉布宗体育')
      .map((r) => [r.clubName, r.placement]),
    [['特拉布宗体育', 'CHAMPION']]
  );
  assert.equal(red.championShare, 2);
  assert.equal(white.championShare, 2);
  assert.equal(red.championGroupKey, white.championGroupKey);
  assert.equal(white.standings[0].clubName, '宗古尔达克体育');
  assert.match(white.remark!, /Zonguldakspor/);
  for (const season of ['1971-72', '1972-73']) {
    const runner = edition(old, `${season} 红组`);
    assert.deepEqual(
      runner.standings
        .filter((r) => r.clubName === '特拉布宗体育')
        .map((r) => [r.clubName, r.placement]),
      [['特拉布宗体育', 'RUNNER_UP']]
    );
    assert.match(
      runner.standings.find((r) => r.clubName === '特拉布宗体育')!.remark!,
      /非全国统一亚季军/
    );
  }
});

test('伊斯坦布尔BB历史时名关联巴萨克赛尔，阶段名次及三级冠军不混入二级', () => {
  for (const [season, placement] of [
    ['2006-07', 'RUNNER_UP'],
    ['2013-14', 'CHAMPION']
  ]) {
    const row = edition(current, season);
    assert.deepEqual(
      row.standings
        .filter((r) => r.clubName === '伊斯坦布尔巴萨克赛尔')
        .map((r) => [r.clubName, r.placement]),
      [['伊斯坦布尔巴萨克赛尔', placement]]
    );
    assert.ok(row.standings.some((r) => r.remark?.includes('İstanbul BB')));
    assert.equal(row.championShare, null);
  }
  for (const season of ['1992-93', '1996-97', '1997-98']) {
    assert.ok(!edition(old, season).standings.some((r) => r.clubName === '伊斯坦布尔巴萨克赛尔'));
  }
  assert.match(edition(old, '1997-98').remark!, /不记全国前三/);
  assert.ok(
    ![...old, ...current].some((r) => r.standings.some((s) => s.clubName?.includes('1461')))
  );
});

test('旧38季分组后78届、现行25届，分母及边界保持完整，无额外季殿军', () => {
  assert.equal(old.length, 78);
  assert.equal(new Set(old.map((r) => r.season)).size, 38);
  assert.equal(current.length, 25);
  for (const key of new Set(old.flatMap((r) => (r.championGroupKey ? [r.championGroupKey] : [])))) {
    const group = old.filter((r) => r.championGroupKey === key);
    assert.ok(group.length >= 2 && group.length <= 4);
    for (const row of group) assert.equal(row.championShare, group.length);
  }
  assert.equal(edition(old, '1981-82 D组').championShare, 4);
  assert.equal(edition(old, '1988-89 B组').standings.length, 0);
  assert.match(edition(old, '1965-66').remark!, /同列冠军/);
  assert.ok(!old.some((r) => r.year! > 2001));
  assert.ok(!current.some((r) => r.year! < 2002 || r.year! > 2026));
  assert.equal(edition(old, '1999-2000').year, 2000);
  const rows = [...old, ...current];
  const standings = rows.flatMap((r) => r.standings);
  assert.equal(standings.length, 147);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'].map(
      (p) => standings.filter((r) => r.placement === p).length
    ),
    [61, 44, 42, 0]
  );
  for (const row of rows) {
    assert.equal(row.standingMode, 'LEAGUE_TOP_THREE');
    assert.ok(row.externalUrl?.startsWith('https://'));
    assert.equal(row.year, Number(row.season!.slice(0, 4)) + 1);
  }
});
