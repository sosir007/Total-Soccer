import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CROATIAN_FIRST_FOOTBALL_LEAGUE_PATCHES as editions,
  CROATIAN_FIRST_FOOTBALL_LEAGUE_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/croatian-first-football-league.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';
import { YUGOSLAV_CUP_PATCHES } from '../src/scripts/data/competition-results/club/domestic/yugoslav-cup.js';
import { YUGOSLAV_FIRST_LEAGUE_PATCHES } from '../src/scripts/data/competition-results/club/domestic/yugoslav-first-league.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const podium = (season: string) => edition(season).standings.map((row) => row.clubName);
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];

test('1992自然年首届独立于南甲，35届只含完赛赛季，97条保留八个库外缺项', () => {
  assert.equal(editions.length, 35);
  assert.equal(new Set(editions.map((row) => row.name)).size, 35);
  assert.equal(editions[0].name, '1992');
  assert.equal(editions[0].year, 1992);
  assert.equal(editions.at(-1)?.name, '2025-26');
  assert.equal(edition('1991-92'), undefined);
  assert.equal(edition('2026-27'), undefined);
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 97);
  assert.deepEqual(
    placements.map((p) => rows.filter((r) => r.placement === p).length),
    [35, 34, 28]
  );
  for (const [name, expected] of Object.entries(counts))
    assert.deepEqual(
      placements.map((p) => rows.filter((r) => r.clubName === name && r.placement === p).length),
      expected
    );
  assert.equal(
    Number(
      rows.reduce((sum, row) => sum + [4, 1.6, 1][placements.indexOf(row.placement)], 0).toFixed(2)
    ),
    222.4
  );
  for (const row of editions) {
    assert.equal(row.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(new Set(row.standings.map((r) => r.clubName)).size, row.standings.length);
  }
});

test('迪纳摩旧名合并但不吞并NK Zagreb，分阶段按最终争冠组', () => {
  assert.deepEqual(podium('1993-94'), ['哈伊杜克斯普利特', '萨格勒布', '萨格勒布迪纳摩']);
  assert.deepEqual(podium('1998-99'), ['萨格勒布迪纳摩', '里耶卡', '哈伊杜克斯普利特']);
  assert.deepEqual(podium('2000-01'), ['哈伊杜克斯普利特', '萨格勒布迪纳摩', '奥西耶克']);
  assert.deepEqual(podium('2001-02'), ['萨格勒布', '哈伊杜克斯普利特', '萨格勒布迪纳摩']);
  assert.match(edition('1998-99').remark!, /最终争冠组/);
});

test('同65分不授并列冠军，旧新瓦拉日丁分别保留原名而不自动建队', () => {
  assert.deepEqual(podium('2024-25'), ['里耶卡', '萨格勒布迪纳摩', '哈伊杜克斯普利特']);
  assert.match(edition('2024-25').remark!, /不记并列/);
  assert.match(edition('1995-96').remark!, /库外名次留空：季军Varteks Varazdin/);
  assert.match(edition('2025-26').remark!, /库外名次留空：季军Varaždin/);
  assert.equal(edition('2025-26').year, 2026);
  assert.equal(edition('1996-97').standings.length, 2);
  assert.doesNotMatch(edition('1996-97').remark!, /30 13 10/);
});

test('四队使用已确认FM UID，补里耶卡南杯两冠一亚及火车头1952南甲季军', () => {
  const names = ['里耶卡', '奥西耶克', '斯拉文贝鲁波', '萨格勒布火车头'];
  names.forEach((name, index) => {
    const rows = MANUAL_CLUB_SEEDS.filter((row) => row.name === name);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].uid, ['441', '440', '106749', '129859'][index]);
    assert.equal(rows[0].countryName, '克罗地亚');
    assert.equal(rows[0].confederationCode, 'UEFA');
    assert.equal(rows[0].visibleInCatalog, false);
  });
  assert.deepEqual(
    YUGOSLAV_CUP_PATCHES.flatMap((row) =>
      row.standings.filter((r) => r.clubName === '里耶卡').map((r) => [row.name, r.placement])
    ),
    [
      ['1977-78', 'CHAMPION'],
      ['1978-79', 'CHAMPION'],
      ['1986-87', 'RUNNER_UP']
    ]
  );
  assert.deepEqual(
    YUGOSLAV_FIRST_LEAGUE_PATCHES.flatMap((row) =>
      row.standings
        .filter((r) => r.clubName === '萨格勒布火车头')
        .map((r) => [row.name, r.placement])
    ),
    [['1952', 'THIRD_PLACE']]
  );
});
