import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHILE_CHAMPIONS_CUP_CODE as code,
  CHILE_CHAMPIONS_CUP_CLUBS as clubs,
  CHILE_CHAMPIONS_CUP_EXPECTED as expected,
  CHILE_CHAMPIONS_CUP_PATCHES as editions,
  CHILE_CHAMPIONS_CUP_METADATA as metadata
} from '../src/scripts/data/competition-results/club/domestic/chile-champions-cup.js';
import { CHILE_PRIMERA_DIVISION_PATCHES as primera } from '../src/scripts/data/competition-results/club/domestic/chile-primera-division.js';
import {
  CHILE_SECOND_DIVISION_PATCHES as second,
  CHILE_SECOND_DIVISION_METADATA as secondMetadata
} from '../src/scripts/data/competition-results/club/domestic/chile-second-division.js';
import { CHILE_CUP_PATCHES as cup } from '../src/scripts/data/competition-results/club/domestic/chile-cup.js';
import { SANTIAGO_MORNING_CLUB_SEED as morning } from '../src/scripts/data/chile-morning-club-seed.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('冠军杯三届独立，1943同分后附加赛确认冠军，不因积分表行序倒置', () => {
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'chile-champions-cup').length, 1);
  assert.deepEqual(expected, { editions: 3, standings: 6 });
  assert.deepEqual(
    editions.map((row) => [row.name, row.quantity]),
    [
      ['1943', 5],
      ['1944', 6],
      ['1945', 6]
    ]
  );
  assert.deepEqual(
    editions.map((row) => row.standings.map((standing) => [standing.placement, standing.clubName])),
    [
      [
        ['CHAMPION', morning.name],
        ['RUNNER_UP', '奥达克斯意大利人']
      ],
      [
        ['CHAMPION', morning.name],
        ['RUNNER_UP', '西班牙联']
      ],
      [
        ['CHAMPION', '科洛科洛'],
        ['RUNNER_UP', '西班牙联']
      ]
    ]
  );
  assert.match(editions[0].remark!, /同积6分.*附加决赛.*3-1.*4-3/);
  for (const edition of editions) {
    assert.equal(edition.competitionCode, code);
    assert.equal(edition.standingMode, 'FINAL_ONLY');
    assert.equal(edition.includeInStats, true);
    assert.equal(edition.championShare, null);
    assert.equal(edition.championGroupKey, null);
    assert.ok(
      edition.standings.every((standing) => clubs.some((club) => club.name === standing.clubName))
    );
  }
  assert.match(metadata.notes!.join(' '), /冠军1分.*亚军0.5分.*4.5分/);
});

test('早晨使用用户正式UID且来源统一，不与流浪者或前身合并', () => {
  assert.equal(morning.uid, '130779');
  assert.equal(morning.importKey, 'manual-club:santiago-morning');
  assert.equal(morning.visibleInCatalog, false);
  assert.equal(morning.exists, true);
  assert.equal(MANUAL_CLUB_SEEDS.filter((club) => club.uid === morning.uid).length, 1);
  assert.match(morning.remark!, /临时UID.*Santiago FC.*Morning Star.*不与圣地亚哥流浪者/);
});

test('早晨四项赛事16条6冠6亚4季15.15分，只取全国最终名次', () => {
  const sourceSets = [
    { editions, score: [1, 0.5, 0] },
    { editions: primera, score: [4, 1.6, 1] },
    { editions: second, score: [1, 0.4, 0.25] },
    { editions: cup, score: [1.5, 0.75, 0] }
  ];
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  const allRows = sourceSets.flatMap((source) =>
    source.editions.flatMap((edition) =>
      edition.standings.filter((row) => row.clubName === morning.name)
    )
  );
  assert.equal(allRows.length, 16);
  assert.deepEqual(
    placements.map((placement) => allRows.filter((row) => row.placement === placement).length),
    [6, 6, 4]
  );
  const score = sourceSets.reduce(
    (sum, source) =>
      sum +
      source.editions.reduce(
        (total, edition) =>
          total +
          edition.standings
            .filter((row) => row.clubName === morning.name)
            .reduce(
              (subtotal, row) => subtotal + source.score[placements.indexOf(row.placement)],
              0
            ),
        0
      ),
    0
  );
  assert.equal(Math.round(score * 100) / 100, 15.15);
  const seasons = (placement: string) =>
    second
      .filter((row) =>
        row.standings.some(
          (standing) => standing.clubName === morning.name && standing.placement === placement
        )
      )
      .map((row) => row.season);
  assert.deepEqual(seasons('CHAMPION'), ['1959', '1974', '2005']);
  assert.deepEqual(seasons('RUNNER_UP'), ['1957', '1958', '1981']);
  assert.deepEqual(seasons('THIRD_PLACE'), ['1980', '1998', '2007', '2021']);
  for (const year of ['1998', '2007'])
    assert.match(second.find((edition) => edition.name === year)!.remark!, /升级附加赛.*不改/);
  assert.ok(
    !primera
      .find((edition) => edition.name === '1944')!
      .standings.some((row) => row.clubName === morning.name)
  );
  assert.match(secondMetadata.notes!.join(' '), /1935-1941.*整项赛事.*不纳入本项目/);
  assert.ok(!second.some((edition) => Number(edition.name) < 1952));
});
