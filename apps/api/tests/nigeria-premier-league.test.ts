import assert from 'node:assert/strict';
import test from 'node:test';
import {
  NIGERIA_PREMIER_LEAGUE_PATCHES as editions,
  NIGERIA_PREMIER_LEAGUE_PODIUMS as podiums,
  NIGERIA_PREMIER_LEAGUE_EXPECTED_COUNTS as counts,
  NIGERIA_PREMIER_LEAGUE_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/nigeria-premier-league.js';
import { BRIDGE_CLUB_SEED as bridge } from '../src/scripts/data/bridge-club-seed.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const years = (club: string, placement: string) =>
  editions
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === club && standing.placement === placement
      )
    )
    .map((row) => row.name);

test('1972起53届授冠赛季，排除独立杯赛、取消赛季和未完赛赛季', () => {
  assert.equal(editions.length, 53);
  assert.equal(new Set(editions.map((row) => row.name)).size, 53);
  for (const season of ['1971', '2018', '2019-20', '2026-27'])
    assert.equal(edition(season), undefined);
  assert.equal(edition('2025-26').year, 2026);
  assert.equal(edition('2011-12').year, 2012);
  assert.ok(editions.every((row) => row.championShare === null && row.championGroupKey === null));
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'nigeria-premier-league').length, 1);
});

test('取最终争冠阶段，不能把常规赛或分组榜重复授冠', () => {
  assert.equal(podiums.find((row) => row[0] === '2000')![1], 'Julius Berger');
  assert.deepEqual(
    edition('2000').standings.map((row) => [row.placement, row.clubName]),
    [['CHAMPION', '布里奇']]
  );
  assert.equal(podiums.find((row) => row[0] === '2001')![1], 'Enyimba');
  assert.ok(!edition('2001').standings.some((row) => row.clubName === '埃努古流浪者'));
  assert.deepEqual(
    edition('2019').standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '安耶巴国际'],
      ['THIRD_PLACE', '埃努古流浪者']
    ]
  );
  assert.equal(
    edition('2022-23').standings.filter((row) => row.placement === 'CHAMPION').length,
    1
  );
  assert.match(edition('2022-23').remark!, /同9分.*不记并冠/);
  assert.match(edition('1977').remark!, /抽签.*不记并冠/);
});

test('判罚更正优先于未更新旧榜，中途榜与未知名次不推定荣誉', () => {
  assert.deepEqual(
    edition('2020-21').standings.map((row) => [row.placement, row.clubName]),
    [['THIRD_PLACE', '安耶巴国际']]
  );
  assert.match(edition('2020-21').remark!, /判罚.*RSSSF/);
  assert.ok(!edition('1988').standings.some((row) => row.clubName === '埃努古流浪者'));
  assert.match(edition('1988').remark!, /中途/);
  assert.equal(podiums.filter((row) => row[2] === null).length, 14);
  assert.equal(podiums.filter((row) => row[3] === null).length, 16);
  assert.ok(!edition('1995').standings.some((row) => row.placement === 'THIRD_PLACE'));
});

test('仅关联三队20冠9亚8季37条102.4分，布里奇历史队名连续且临时UID唯一', () => {
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 37);
  assert.deepEqual(
    placements.map((p) => rows.filter((row) => row.placement === p).length),
    [20, 9, 8]
  );
  for (const club of Object.keys(counts)) {
    assert.deepEqual(
      placements.map(
        (p) => rows.filter((row) => row.clubName === club && row.placement === p).length
      ),
      counts[club]
    );
    const score = rows.reduce(
      (sum, row) =>
        sum +
        (row.clubName !== club
          ? 0
          : row.placement === 'CHAMPION'
            ? 4
            : row.placement === 'RUNNER_UP'
              ? 1.6
              : 1),
      0
    );
    assert.equal(Number(score.toFixed(2)), scores[club]);
  }
  assert.equal(
    Number(
      Object.values(scores)
        .reduce((a, b) => a + b, 0)
        .toFixed(2)
    ),
    102.4
  );
  assert.deepEqual(years('布里奇', 'CHAMPION'), ['1991', '2000']);
  assert.deepEqual(years('布里奇', 'RUNNER_UP'), ['2003']);
  assert.match(edition('1991').standings[0].remark!, /来源队名Julius Berger/);
  assert.equal(bridge.uid, '9000000005');
  assert.equal(bridge.alias, '布迪治、朱利叶斯贝格');
  assert.equal(MANUAL_CLUB_SEEDS.filter((row) => row.uid === bridge.uid).length, 1);
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 3);
});
