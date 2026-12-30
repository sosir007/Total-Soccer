import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHILE_SECOND_DIVISION_PATCHES as editions,
  CHILE_SECOND_DIVISION_PODIUMS as podiums,
  CHILE_SECOND_DIVISION_CLUBS as clubs,
  CHILE_SECOND_DIVISION_EXPECTED_COUNTS as counts,
  CHILE_SECOND_DIVISION_EXPECTED_SCORES as scores,
  CHILE_SECOND_DIVISION_TOTAL_SCORE as totalScore
} from '../src/scripts/data/competition-results/club/domestic/chile-second-division.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((e) => e.season === season)!;
const at = (season: string, placement: string) =>
  edition(season).standings.find((r) => r.placement === placement)?.clubName;
const seasons = (name: string, placement: string) =>
  editions
    .filter((e) => e.standings.some((r) => r.clubName === name && r.placement === placement))
    .map((e) => e.season);

test('1952起统一职业二级沿革，1997双冠，2013及2017过渡赛独立', () => {
  assert.equal(editions.length, 77);
  assert.equal(new Set(editions.map((e) => e.name)).size, 77);
  assert.equal(new Set(editions.map((e) => e.season!.split(' ')[0])).size, 76);
  assert.equal(COMPETITION_SEEDS.filter((r) => r.key === 'chile-second-division').length, 1);
  assert.equal(editions[0].season, '1952');
  assert.equal(editions.at(-1)?.season, '2026');
  for (const season of ['1936', '1937', '1941', '2027']) assert.equal(edition(season), undefined);
  for (const e of editions) {
    assert.equal(e.competitionCode, 'CHILE_SECOND_DIVISION');
    assert.equal(e.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(e.includeInStats, true);
    assert.equal(e.quantity, null);
    const start = Number(e.season!.slice(0, 4));
    assert.equal(e.year, e.season!.includes('-') ? start + 1 : start);
    if (e.season!.startsWith('1997 ')) {
      assert.equal(e.championShare, 2);
      assert.equal(e.championGroupKey, 'CHILE_SECOND_DIVISION:1997');
    } else {
      assert.equal(e.championShare, null);
      assert.equal(e.championGroupKey, null);
    }
  }
  assert.deepEqual(
    editions.filter((e) => e.year === 2017).map((e) => e.season),
    ['2016-17', '2017 Transición']
  );
  assert.equal(edition('2013 Transición').year, 2013);
  assert.equal(edition('2013-14').year, 2014);
});

test('修正汇总表错误，不把阶段榜、升级附加赛或旧版未完赛榜当最终名次', () => {
  assert.equal(at('1974', 'CHAMPION'), '圣地亚哥早晨');
  assert.equal(podiums.find((r) => r[0] === '1974')?.[1], 'Santiago Morning');
  assert.equal(at('1974', 'RUNNER_UP'), '比尼亚德尔马埃弗顿');
  assert.equal(at('1956', 'CHAMPION'), '天主教大学');
  assert.equal(at('1989', 'CHAMPION'), '智利大学');
  assert.equal(at('1989', 'RUNNER_UP'), '巴勒斯坦人');
  assert.equal(at('1991', 'RUNNER_UP'), '瓦奇巴托');
  assert.deepEqual(seasons('比尼亚德尔马埃弗顿', 'CHAMPION'), ['2003']);
  assert.deepEqual(seasons('比尼亚德尔马埃弗顿', 'RUNNER_UP'), [
    '1974',
    '1982',
    '1997 Apertura',
    '1997 Clausura'
  ]);
  assert.deepEqual(seasons('比尼亚德尔马埃弗顿', 'THIRD_PLACE'), ['1973', '1999', '2014-15']);
  assert.equal(at('2015-16', 'THIRD_PLACE'), '科布雷罗阿');
  assert.match(edition('2015-16').externalUrl!, /es.wikipedia.*2015-16/);
  assert.match(edition('2015-16').remark!, /30轮.*Everton44分第六/);
  assert.equal(at('2017 Transición', 'THIRD_PLACE'), '科布雷罗阿');
  assert.equal(at('2018', 'RUNNER_UP'), '科布雷罗阿');
  assert.equal(at('2024', 'RUNNER_UP'), '麦哲伦');
  assert.equal(at('2026', 'CHAMPION'), '科布雷罗阿');
  assert.match(edition('2026').remark!, /2026-11-21.*5-4/);
  assert.equal(podiums.find((r) => r[0] === '1998')?.[1], 'Cobresal');
  assert.equal(podiums.find((r) => r[0] === '2002')?.[1], 'Deportes Puerto Montt');
});

test('21家库内球队104条明确荣誉，未知名次留空，科洛科洛及二队不补造', () => {
  const rows = editions.flatMap((e) => e.standings);
  assert.equal(clubs.length, 21);
  assert.equal(rows.length, 104);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (p) => rows.filter((r) => r.placement === p).length
    ),
    [44, 48, 12]
  );
  assert.equal(podiums.length * 2 - 44 - 48, 62);
  assert.ok(rows.every((r) => clubs.some((c) => c.name === r.clubName)));
  assert.equal(
    rows.some((r) => r.clubName === '科洛科洛'),
    false
  );
  for (const season of ['1988', '1989', '1990', '1991', '1997 Apertura', '2011', '2012'])
    assert.equal(at(season, 'THIRD_PLACE'), undefined);
  let sum = 0;
  for (const club of clubs) {
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
        (p) => rows.filter((r) => r.clubName === club.name && r.placement === p).length
      ),
      counts[club.name]
    );
    const score = editions.reduce(
      (total, e) =>
        total +
        e.standings.reduce(
          (subtotal, r) =>
            r.clubName !== club.name
              ? subtotal
              : subtotal +
                (r.placement === 'CHAMPION'
                  ? 1 / (e.championShare ?? 1)
                  : r.placement === 'RUNNER_UP'
                    ? 0.4
                    : 0.25),
          0
        ),
      0
    );
    assert.equal(Math.round(score * 100) / 100, scores[club.name]);
    sum += scores[club.name];
  }
  assert.equal(Math.round(sum * 100) / 100, totalScore);
  assert.equal(totalScore, 65.2);
});
