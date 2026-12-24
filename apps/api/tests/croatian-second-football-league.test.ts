import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CROATIAN_SECOND_FOOTBALL_LEAGUE_PATCHES as editions,
  CROATIAN_SECOND_FOOTBALL_LEAGUE_EXPECTED_COUNTS as counts,
  CROATIAN_SECOND_FOOTBALL_LEAGUE_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/croatian-second-football-league.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (name: string) => editions.find((e) => e.name === name)!;
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const seasons = (club: string, placement: string) =>
  editions
    .filter((e) => e.standings.some((r) => r.clubName === club && r.placement === placement))
    .map((e) => e.name);

test('35个已完结赛季按历史分区建50届，1992全国决赛不重复建地区冠军', () => {
  assert.equal(editions.length, 50);
  assert.equal(new Set(editions.map((e) => e.name)).size, 50);
  assert.equal(new Set(editions.map((e) => e.season)).size, 35);
  assert.equal(editions.at(-1)?.season, '2025-26');
  assert.deepEqual(
    editions.filter((e) => e.season === '1992').map((e) => e.name),
    ['1992']
  );
  assert.match(edition('1992').remark!, /Radnik Velika Gorica.*Pazinka Pazin.*全国季军未确认留空/);
  assert.equal(editions.filter((e) => e.season === '1997-98').length, 5);
  for (const e of editions) {
    assert.equal(e.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(e.year, e.season === '1992' ? 1992 : Number(e.season!.slice(0, 4)) + 1);
    assert.equal(e.quantity, null);
    assert.match(e.externalUrl!, /rsssf\.org\/tablesk\/kroa\d+\.html$/);
    const grouped = editions.filter((r) => r.season === e.season);
    assert.equal(e.championShare, grouped.length > 1 ? grouped.length : null);
    assert.equal(
      e.championGroupKey,
      grouped.length > 1 ? `CROATIAN_SECOND_FOOTBALL_LEAGUE:${e.season}` : null
    );
  }
  assert.equal(
    COMPETITION_SEEDS.filter((s) => s.key === 'croatian-second-football-league').length,
    1
  );
});

test('只补四队10条，马尔索尼亚分区及全国冠军和斯拉文1.B亚军方向正确', () => {
  assert.deepEqual(seasons('马尔索尼亚', 'CHAMPION'), ['1993-94 北区', '1999-00', '2002-03 北区']);
  assert.deepEqual(seasons('马尔索尼亚', 'RUNNER_UP'), ['1992-93 北区', '2004-05 北区']);
  assert.deepEqual(seasons('斯拉文贝鲁波', 'CHAMPION'), ['1995-96 北区']);
  assert.deepEqual(seasons('斯拉文贝鲁波', 'RUNNER_UP'), ['1996-97']);
  assert.deepEqual(seasons('斯拉文贝鲁波', 'THIRD_PLACE'), ['1994-95 北区']);
  assert.deepEqual(seasons('萨格勒布', 'CHAMPION'), ['2013-14']);
  assert.deepEqual(seasons('萨格勒布火车头', 'THIRD_PLACE'), ['2008-09']);
  const rows = editions.flatMap((e) => e.standings);
  assert.equal(rows.length, 10);
  assert.deepEqual(
    placements.map((p) => rows.filter((r) => r.placement === p).length),
    [5, 3, 2]
  );
  for (const [club, expected] of Object.entries(counts))
    assert.deepEqual(
      placements.map((p) => rows.filter((r) => r.clubName === club && r.placement === p).length),
      expected
    );
});

test('只分摊分区冠军，三分之一按规则保留两位，四队合计5.03分', () => {
  const totals: Record<string, number> = {};
  for (const e of editions)
    for (const r of e.standings) {
      const points =
        r.placement === 'CHAMPION'
          ? 1 / (e.championShare || 1)
          : r.placement === 'RUNNER_UP'
            ? 0.4
            : 0.25;
      totals[r.clubName!] =
        Math.round(((totals[r.clubName!] || 0) + Math.round(points * 100) / 100) * 100) / 100;
    }
  assert.deepEqual(totals, scores);
  assert.equal(Math.round(Object.values(totals).reduce((s, v) => s + v, 0) * 100) / 100, 5.03);
});

test('排除保级组第一、升级附加赛第一、第三层和B队，保留来源但不归母队', () => {
  assert.equal(editions.filter((e) => e.season === '1996-97').length, 1);
  assert.match(edition('1996-97').remark!, /五区2.HNL为第三级.*附加赛组第一不另算/);
  for (const e of editions.filter((e) => e.season === '2005-06'))
    assert.ok(e.standings.every((r) => r.clubName !== '马尔索尼亚'));
  assert.match(edition('2005-06 北区').remark!, /保级组第一/);
  assert.equal(edition('1998-99').standings.length, 0);
  for (const [season, name] of [
    ['2017-18', 'Dinamo Zagreb B'],
    ['2018-19', 'Osijek B']
  ]) {
    assert.match(edition(season).remark!, new RegExp(name));
    assert.equal(edition(season).standings.length, 0);
  }
  assert.match(edition('2019-20').remark!, /疫情中止但积分榜宣告为最终有效榜/);
  assert.match(edition('2011-12').remark!, /Marsonia1909为新建实体/);
});
