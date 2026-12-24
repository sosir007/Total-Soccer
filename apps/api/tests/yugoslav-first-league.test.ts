import assert from 'node:assert/strict';
import test from 'node:test';
import {
  YUGOSLAV_FIRST_LEAGUE_PATCHES as editions,
  YUGOSLAV_FIRST_LEAGUE_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/yugoslav-first-league.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;
const seasons = (club: string, placement: string) =>
  editions
    .filter((row) =>
      row.standings.some(
        (standing) => standing.clubName === club && standing.placement === placement
      )
    )
    .map((row) => row.name);

test('南甲63届包括战前17届及战后46届，不混入代表队、地区冠军或后继联赛', () => {
  assert.equal(editions.length, 63);
  assert.equal(new Set(editions.map((row) => row.name)).size, 63);
  assert.equal(editions.filter((row) => row.year! < 1941).length, 17);
  assert.equal(editions[0].name, '1923');
  assert.equal(editions.at(-1)?.name, '1991-92');
  for (const season of ['1934', '1940-41', '1945', '1945-46', '1949', '1992-93'])
    assert.equal(edition(season), undefined);
  assert.equal(edition('1948-49').year, 1949);
  assert.equal(COMPETITION_SEEDS.filter((row) => row.key === 'yugoslav-first-league').length, 1);
});

test('战前市民不归现代迪纳摩，早期淘汰赛不推定季军', () => {
  for (const row of editions.filter((row) => row.year! < 1941))
    assert.ok(
      !row.standings.some((standing) => ['萨格勒布迪纳摩', '萨格勒布'].includes(standing.clubName!))
    );
  assert.match(edition('1939-40').remark!, /Građanski Zagreb.*不归萨格勒布迪纳摩/);
  for (const season of ['1923', '1924', '1925', '1926', '1932', '1936']) {
    assert.match(edition(season).remark!, /淘汰赛.*不从半决赛推定/);
    assert.ok(!edition(season).standings.some((row) => row.placement === 'THIRD_PLACE'));
  }
  assert.deepEqual(
    seasons('哈伊杜克斯普利特', 'THIRD_PLACE').filter(
      (season) => Number(season!.slice(0, 4)) < 1941
    ),
    ['1930']
  );
});

test('争议赛季按最终裁决，不将欧冠参赛或阶段榜首另算冠军', () => {
  assert.deepEqual(
    edition('1985-86').standings.map((row) => row.clubName),
    ['贝尔格莱德游击', '贝尔格莱德红星', '莫斯塔尔维列兹']
  );
  assert.deepEqual(
    edition('1986-87').standings.map((row) => row.clubName),
    ['贝尔格莱德游击', '莫斯塔尔维列兹', '贝尔格莱德红星']
  );
  assert.match(edition('1986-87').remark!, /瓦尔达尔第五/);
  assert.deepEqual(seasons('瓦尔达尔', 'CHAMPION'), []);
  assert.deepEqual(
    edition('1952').standings.map((row) => row.clubName),
    ['哈伊杜克斯普利特', '贝尔格莱德红星', '萨格勒布火车头']
  );
  assert.match(edition('1952').remark!, /最终争冠组/);
  assert.deepEqual(
    edition('1978-79').standings.map((row) => row.clubName),
    ['哈伊杜克斯普利特', '萨格勒布迪纳摩', '贝尔格莱德红星']
  );
  assert.equal(edition('1978-79').championShare, null);
});

test('伏伊伏丁那1957关联塞尔维亚，只录两冠三亚两季', () => {
  const club = MANUAL_CLUB_SEEDS.filter((row) => row.uid === '1957');
  assert.equal(club.length, 1);
  assert.equal(club[0].name, '伏伊伏丁那');
  assert.equal(club[0].countryName, '塞尔维亚');
  assert.equal(club[0].confederationCode, 'UEFA');
  assert.deepEqual(seasons('伏伊伏丁那', 'CHAMPION'), ['1965-66', '1988-89']);
  assert.deepEqual(seasons('伏伊伏丁那', 'RUNNER_UP'), ['1956-57', '1961-62', '1974-75']);
  assert.deepEqual(seasons('伏伊伏丁那', 'THIRD_PLACE'), ['1958-59', '1991-92']);
});

test('九队137条荣誉采用一级联赛计分，库外名次保留来源且不造球队', () => {
  const rows = editions.flatMap((row) => row.standings);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  assert.equal(rows.length, 137);
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 9);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [48, 49, 40]
  );
  assert.deepEqual(
    Object.fromEntries(
      Object.keys(counts).map((club) => [
        club,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club && row.placement === placement).length
        )
      ])
    ),
    counts
  );
  assert.equal(
    Number(
      rows.reduce((sum, row) => sum + [4, 1.6, 1][placements.indexOf(row.placement)], 0).toFixed(2)
    ),
    310.4
  );
  assert.match(edition('1923').remark!, /库外名次留空：冠军Građanski Zagreb、亚军SAŠK Sarajevo/);
  for (const row of editions) {
    assert.equal(row.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.match(row.externalUrl!, /^https:\/\/en\.wikipedia\.org\/wiki\//);
    assert.equal(
      new Set(row.standings.map((standing) => standing.placement)).size,
      row.standings.length
    );
  }
});
