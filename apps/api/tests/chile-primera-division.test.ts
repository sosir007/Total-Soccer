import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHILE_PRIMERA_DIVISION_PATCHES as editions,
  CHILE_PRIMERA_DIVISION_PODIUMS as podiums,
  CHILE_PRIMERA_DIVISION_CLUBS as clubs,
  CHILE_ADDITIONAL_CLUBS as additions,
  CHILE_PRIMERA_DIVISION_EXPECTED_COUNTS as counts,
  CHILE_PRIMERA_DIVISION_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/chile-primera-division.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (name: string) => editions.find((row) => row.name === name)!;
const clubAt = (name: string, placement: string) =>
  edition(name).standings.find((row) => row.placement === placement)?.clubName;
const score = (name: string) =>
  Number(
    editions
      .reduce(
        (sum, row) =>
          sum +
          row.standings.reduce((n, standing) => {
            if (standing.clubName !== name) return n;
            return (
              n +
              (standing.placement === 'CHAMPION'
                ? 4 / (row.championShare ?? 1)
                : standing.placement === 'RUNNER_UP'
                  ? 1.6
                  : 1)
            );
          }, 0),
        0
      )
      .toFixed(2)
  );

test('1933至2026完整保留110个独立授冠届次，不随更名拆赛事或混入旧开幕杯', () => {
  assert.equal(editions.length, 110);
  assert.equal(new Set(editions.map((row) => row.name)).size, 110);
  assert.equal(editions[0].name, '1933');
  assert.equal(editions.at(-1)?.name, '2026');
  assert.equal(new Set(podiums.map((row) => row[1])).size, 17);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'chile-primera-division').length, 1);
  assert.equal(clubAt('1933', 'CHAMPION'), '麦哲伦');
  assert.equal(clubAt('1933', 'RUNNER_UP'), '科洛科洛');
  assert.equal(clubAt('2026', 'CHAMPION'), '科洛科洛');
  assert.equal(clubAt('2026', 'RUNNER_UP'), '智利大学');
  assert.equal(clubAt('2026', 'THIRD_PLACE'), '天主教大学');
});

test('15个双冠周期各分摊一半，过渡季独立，年份准确且亚季分不折减', () => {
  const groups = new Map<string, typeof editions>();
  for (const row of editions) {
    if (row.championGroupKey)
      groups.set(row.championGroupKey, [...(groups.get(row.championGroupKey) ?? []), row]);
    else assert.equal(row.championShare, null);
  }
  assert.equal(groups.size, 15);
  for (const group of groups.values()) {
    assert.equal(group.length, 2);
    assert.ok(group.every((row) => row.championShare === 2));
  }
  assert.equal(edition('2013 Transición').championShare, null);
  assert.equal(edition('2017 Transición').championShare, null);
  assert.equal(edition('2013-14 Apertura').year, 2013);
  assert.equal(edition('2013-14 Clausura').year, 2014);
  assert.equal(edition('1970').year, 1970);
  assert.equal(edition('2020').year, 2020);
  assert.equal(edition('2020-21'), undefined);
});

test('采用最终争冠阶段和附加赛结果，不用预赛或全年累计榜代替独立短赛', () => {
  assert.equal(clubAt('1946', 'CHAMPION'), '奥达克斯意大利人');
  assert.equal(clubAt('1951', 'CHAMPION'), '西班牙联');
  assert.equal(clubAt('1951', 'THIRD_PLACE'), '科洛科洛');
  assert.equal(clubAt('1954', 'THIRD_PLACE'), '奥达克斯意大利人');
  assert.equal(clubAt('1970', 'CHAMPION'), '科洛科洛');
  assert.equal(clubAt('1984', 'THIRD_PLACE'), '西班牙联');
  assert.equal(clubAt('1984', 'RUNNER_UP'), undefined);
  assert.equal(clubAt('1997 Clausura', 'THIRD_PLACE'), '奥达克斯意大利人');
  assert.equal(clubAt('2013-14 Apertura', 'CHAMPION'), undefined);
  assert.equal(clubAt('2013-14 Apertura', 'RUNNER_UP'), '天主教大学');
  assert.equal(clubAt('2013-14 Apertura', 'THIRD_PLACE'), '西班牙联');
  assert.match(edition('2013-14 Apertura').remark!, /O’Higgins 1-0/);
  assert.equal(clubAt('2019', 'CHAMPION'), '天主教大学');
  assert.equal(clubAt('2019', 'THIRD_PLACE'), '巴勒斯坦人');
});

test('19个淘汰赛不臆造季军，2007开幕循环赛第三有效；库外冠军不建球队', () => {
  const finals = editions.filter((row) => row.standingMode === 'FINAL_ONLY');
  assert.equal(finals.length, 19);
  assert.ok(finals.every((row) => !row.standings.some((s) => s.placement === 'THIRD_PLACE')));
  assert.equal(clubAt('2007 Apertura', 'THIRD_PLACE'), '奥达克斯意大利人');
  assert.equal(clubAt('2014-15 Clausura', 'CHAMPION'), undefined);
  assert.match(edition('2014-15 Clausura').remark!, /库外已核名次留空.*Cobresal/);
  assert.equal(clubAt('2025', 'CHAMPION'), undefined);
  assert.equal(clubAt('2025', 'RUNNER_UP'), '天主教大学');
  assert.equal(additions.length, 7);
  assert.deepEqual(
    additions.map((c) => c.uid),
    [
      '9000000005',
      '9000000006',
      '9000000007',
      '9000000008',
      '9000000009',
      '9000000010',
      '9000000011'
    ]
  );
  assert.equal(new Set(clubs.map((c) => c.name)).size, 12);
});

test('12队105冠96亚72季共273条589.6分，冠军数量与阶段分摊分别核算', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 273);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (p) => rows.filter((r) => r.placement === p).length
    ),
    [105, 96, 72]
  );
  for (const club of clubs) {
    assert.deepEqual(
      ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
        (p) => rows.filter((r) => r.clubName === club.name && r.placement === p).length
      ),
      counts[club.name]
    );
    assert.equal(score(club.name), scores[club.name]);
  }
  assert.equal(Number(clubs.reduce((sum, club) => sum + score(club.name), 0).toFixed(2)), 589.6);
  assert.deepEqual(counts['科洛科洛'], [35, 22, 17]);
  assert.deepEqual(counts['西班牙联'], [7, 10, 7]);
  assert.equal(score('科布雷罗阿'), 44.8);
});
