import assert from 'node:assert/strict';
import test from 'node:test';
import { CZECH_SECOND_LEAGUE_PATCHES as editions } from '../src/scripts/data/competition-results/club/domestic/czech-second-league.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const seasonNames = (clubName: string, placement: string) =>
  editions
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === clubName && standing.placement === placement
      )
    )
    .map((row) => row.name);

test('捷乙33季关联库内11家一队，1996-97过渡赛季归杜克拉且不重复给普日布拉姆', () => {
  assert.equal(editions.length, 33);
  assert.equal(new Set(editions.map((row) => row.name)).size, 33);
  assert.equal(editions[0].name, '1993-94');
  assert.equal(editions.at(-1)?.name, '2025-26');
  assert.equal(edition('1992-93'), undefined);
  assert.equal(edition('2026-27'), undefined);
  assert.deepEqual(seasonNames('布拉格杜克拉', 'CHAMPION'), ['1996-97', '2010-11', '2023-24']);
  assert.deepEqual(seasonNames('布拉格杜克拉', 'THIRD_PLACE'), ['2019-20']);
  assert.deepEqual(seasonNames('普日布拉姆', 'CHAMPION'), []);
  assert.deepEqual(seasonNames('普日布拉姆', 'RUNNER_UP'), ['2007-08', '2017-18']);
  assert.deepEqual(seasonNames('普日布拉姆', 'THIRD_PLACE'), ['2022-23']);
  assert.match(edition('1996-97').standings[0].remark!, /用户确认的FM截图口径/);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'czech-second-league').length, 1);
});

test('递补升级和二队升级限制不改联赛前三，不把B队归一队', () => {
  assert.deepEqual(seasonNames('比尔森胜利', 'CHAMPION'), ['2002-03']);
  assert.deepEqual(seasonNames('比尔森胜利', 'RUNNER_UP'), ['1999-00']);
  assert.deepEqual(seasonNames('比尔森胜利', 'THIRD_PLACE'), ['2004-05']);
  assert.match(edition('2004-05').remark!, /递补升级，不改记亚军/);
  assert.match(edition('2002-03').remark!, /RSSSF.*Sparta Praha B季军/);
  assert.match(edition('2023-24').remark!, /Sigma Olomouc B.*二队/);
  assert.deepEqual(seasonNames('奥洛莫茨', 'CHAMPION'), ['2014-15', '2016-17']);
  assert.ok(!edition('2023-24').standings.some((row) => row.clubName === '奥洛莫茨'));
  assert.ok(!edition('1994-95').standings.some((row) => row.clubName === '布尔诺'));
  assert.ok(
    !edition('2025-26').standings.some(
      (row) => row.clubName === '布尔诺' && row.placement === 'THIRD_PLACE'
    )
  );
  assert.ok(!edition('2006-07').standings.some((row) => row.clubName === '奥洛莫茨'));

  assert.ok(
    !editions
      .flatMap((row) => row.standings)
      .some((row) => ['布拉格斯巴达', '布拉格斯拉维亚'].includes(row.clubName!))
  );
});

test('完赛季军和实际参赛数正常保留，退赛只作备注不取消全季荣誉', () => {
  assert.equal(edition('1994-95').quantity, 18);
  assert.equal(edition('2015-16').quantity, 15);
  assert.equal(edition('2020-21').quantity, 14);
  for (const season of ['1997-98', '2004-05']) {
    assert.equal(edition(season).quantity, 16);
    assert.match(edition(season).remark!, /初始16队.*15队/);
  }
  assert.match(edition('2019-20').remark!, /完成30轮.*正常/);
  assert.equal(
    edition('1999-00').externalUrl,
    'https://en.wikipedia.org/wiki/1999%E2%80%932000_Czech_2._Liga'
  );
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 24);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (placement) => rows.filter((row) => row.placement === placement).length
    ),
    [11, 8, 5]
  );
  for (const row of editions) {
    assert.equal(row.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(row.year, Number(row.name!.slice(0, 4)) + 1);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.equal(
      new Set(row.standings.map((standing) => standing.placement)).size,
      row.standings.length
    );
  }
});
