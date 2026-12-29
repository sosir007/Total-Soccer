import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BOSNIA_PREMIER_LEAGUE_PATCHES as editions,
  BOSNIA_PREMIER_LEAGUE_PODIUMS as podiums,
  BOSNIA_PREMIER_LEAGUE_CLUBS as clubs,
  BOSNIA_PREMIER_LEAGUE_EXPECTED_COUNTS as counts,
  BOSNIA_PREMIER_LEAGUE_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/bosnia-premier-league.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((e) => e.season === season)!;
const at = (season: string, placement: string) =>
  edition(season).standings.find((r) => r.placement === placement)?.clubName;
const seasons = (name: string, placement: string) =>
  editions
    .filter((e) => e.standings.some((r) => r.clubName === name && r.placement === placement))
    .map((e) => e.season);

test('1994-95认可前身至2025-26共32届；2000改制、2002统一和冠名不拆赛事', () => {
  assert.equal(editions.length, 32);
  assert.equal(new Set(editions.map((e) => e.name)).size, 32);
  assert.equal(COMPETITION_SEEDS.filter((r) => r.key === 'bosnia-premier-league').length, 1);
  assert.deepEqual(
    editions.map((e) => e.season),
    Array.from({ length: 32 }, (_, i) => `${1994 + i}-${String(1995 + i).slice(-2)}`)
  );
  for (const e of editions) {
    const end = Number(e.season!.slice(0, 4)) + 1;
    assert.equal(e.year, end);
    assert.equal(e.competitionCode, 'BOSNIA_PREMIER_LEAGUE');
    assert.equal(e.includeInStats, true);
    assert.equal(e.championShare, null);
    assert.equal(e.championGroupKey, null);
    assert.equal(e.quantity, null);
    assert.equal(
      e.externalUrl,
      `https://www.rsssf.org/tablesb/bih${end < 2010 ? String(end).slice(-2) : end}.html`
    );
  }
  assert.equal(edition('2026-27'), undefined);
});

test('早期全国决赛优先，不将分区冠军、争冠组第三或南斯拉夫荣誉混入', () => {
  assert.equal(at('1994-95', 'RUNNER_UP'), '萨拉热窝');
  assert.equal(at('1997-98', 'CHAMPION'), '萨拉热窝铁路工人');
  assert.equal(at('1997-98', 'RUNNER_UP'), '萨拉热窝');
  assert.equal(at('1998-99', 'CHAMPION'), '萨拉热窝');
  assert.match(edition('1998-99').remark!, /取消.*正式认可/);
  assert.equal(podiums.find((r) => r[0] === '1999-00')?.[1], 'Brotnjo');
  for (const season of ['1997-98', '1999-00']) {
    assert.equal(edition(season).standingMode, 'FINAL_ONLY');
    assert.equal(at(season, 'THIRD_PLACE'), undefined);
  }
  assert.match(edition('1999-00').remark!, /Sarajevo是争冠组B第三而非全国第三/);
  assert.equal(edition('1999-00').standings.length, 0);
  assert.equal(edition('1966-67'), undefined);
  assert.equal(
    edition('2005-06').standings.some((r) => r.clubName === '莫斯塔尔维列兹'),
    false
  );
});

test('2016-18取最终争冠组，2019-20正式授冠有效，2025-26采用完赛结果', () => {
  assert.equal(at('2016-17', 'RUNNER_UP'), '萨拉热窝铁路工人');
  assert.equal(at('2017-18', 'THIRD_PLACE'), '萨拉热窝');
  assert.match(edition('2017-18').remark!, /相互战绩排第三/);
  assert.equal(at('2019-20', 'CHAMPION'), '萨拉热窝');
  assert.equal(at('2019-20', 'RUNNER_UP'), '萨拉热窝铁路工人');
  assert.match(edition('2019-20').remark!, /疫情.*正式授冠/);
  assert.equal(at('2025-26', 'THIRD_PLACE'), '萨拉热窝');
  assert.equal(podiums.at(-1)?.[1], 'Borac');
  assert.deepEqual(seasons('莫斯塔尔维列兹', 'THIRD_PLACE'), ['2020-21', '2023-24']);
});

test('仅库内三队11冠14亚12季37条78.4分，其余57条已核库外名次保留来源', () => {
  const rows = editions.flatMap((e) => e.standings);
  assert.equal(clubs.length, 3);
  assert.equal(rows.length, 37);
  assert.equal(podiums.flatMap((r) => r.slice(1).filter(Boolean)).length - rows.length, 57);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (p) => rows.filter((r) => r.placement === p).length
    ),
    [11, 14, 12]
  );
  for (const club of clubs) {
    const n = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (p) => rows.filter((r) => r.clubName === club.name && r.placement === p).length
    );
    assert.deepEqual(n, counts[club.name]);
    assert.equal(Math.round((n[0] * 4 + n[1] * 1.6 + n[2]) * 100) / 100, scores[club.name]);
  }
  assert.equal(Math.round(Object.values(scores).reduce((a, b) => a + b, 0) * 100) / 100, 78.4);
  assert.deepEqual(seasons('萨拉热窝', 'CHAMPION'), [
    '1998-99',
    '2006-07',
    '2014-15',
    '2018-19',
    '2019-20'
  ]);
  assert.deepEqual(seasons('萨拉热窝铁路工人', 'CHAMPION'), [
    '1997-98',
    '2000-01',
    '2001-02',
    '2009-10',
    '2011-12',
    '2012-13'
  ]);
});
