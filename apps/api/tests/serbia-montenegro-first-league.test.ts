import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SERBIA_MONTENEGRO_COUNTRY as country,
  SERBIA_MONTENEGRO_FIRST_LEAGUE_PATCHES as editions,
  SERBIA_MONTENEGRO_FIRST_LEAGUE_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/serbia-montenegro-first-league.js';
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

test('南联盟与塞黑阶段连续14届，旧南甲和现代塞超独立', () => {
  assert.equal(editions.length, 14);
  assert.equal(new Set(editions.map((row) => row.name)).size, 14);
  assert.equal(edition('1991-92'), undefined);
  assert.equal(edition('2006-07'), undefined);
  assert.equal(editions[0].name, '1992-93');
  assert.equal(editions.at(-1)?.name, '2005-06');
  assert.equal(edition('1999-00').year, 2000);
  assert.match(edition('1999-00').externalUrl!, /1999%E2%80%932000_First_League_of_FR_Yugoslavia$/);
  assert.match(edition('2002-03').remark!, /国家改称.*不另建重复赛事/);
  assert.match(edition('2005-06').externalUrl!, /Serbia_and_Montenegro_SuperLiga$/);
  assert.equal(
    COMPETITION_SEEDS.filter((row) => row.key === 'serbia-montenegro-first-league').length,
    1
  );
  assert.equal(country.uid, '-');
  assert.equal(country.name, '塞尔维亚和黑山');
  assert.equal(country.isHistorical, true);
});

test('春季和IA最终排名只计一次，伏伊伏丁那秋季榜首不授冠', () => {
  for (const season of ['1993-94', '1994-95', '1995-96'])
    assert.match(edition(season).remark!, /包含秋季奖励分的春季IA最终前三/);
  assert.deepEqual(
    edition('1994-95').standings.map((row) => row.clubName),
    ['贝尔格莱德红星', '贝尔格莱德游击', '伏伊伏丁那']
  );
  assert.deepEqual(seasons('伏伊伏丁那', 'CHAMPION'), []);
  assert.deepEqual(seasons('伏伊伏丁那', 'THIRD_PLACE'), [
    '1992-93',
    '1993-94',
    '1994-95',
    '1995-96',
    '1996-97'
  ]);
});

test('1998-99提前结束但正式授冠，奥比利奇入库后保留原始来源', () => {
  assert.match(edition('1998-99').remark!, /5月14日.*中止.*6月12日.*授予游击冠军/);
  assert.deepEqual(
    edition('1998-99').standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '贝尔格莱德游击'],
      ['RUNNER_UP', '奥比利奇'],
      ['THIRD_PLACE', '贝尔格莱德红星']
    ]
  );
  assert.doesNotMatch(edition('1997-98').remark!, /库外名次留空/);
  assert.equal(
    edition('1997-98').standings.find((row) => row.placement === 'CHAMPION')?.clubName,
    '奥比利奇'
  );
  assert.match(edition('2002-03').remark!, /季军OFK贝尔格莱德（来源名OFK Beograd）/);
  assert.equal(edition('2002-03').standings.length, 2);
});

test('四队37条次数与冠军年份一致，按国内一级联赛计87.4分', () => {
  assert.deepEqual(seasons('贝尔格莱德游击', 'CHAMPION'), [
    '1992-93',
    '1993-94',
    '1995-96',
    '1996-97',
    '1998-99',
    '2001-02',
    '2002-03',
    '2004-05'
  ]);
  assert.deepEqual(seasons('贝尔格莱德红星', 'CHAMPION'), [
    '1994-95',
    '1999-00',
    '2000-01',
    '2003-04',
    '2005-06'
  ]);
  const rows = editions.flatMap((row) => row.standings);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  assert.equal(rows.length, 37);
  assert.equal(new Set(rows.map((row) => row.clubName)).size, 4);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [14, 14, 9]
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
    87.4
  );
  for (const row of editions) {
    assert.equal(row.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(row.quantity, null);
    assert.equal(row.championShare, null);
    assert.equal(row.championGroupKey, null);
    assert.equal(
      new Set(row.standings.map((standing) => standing.placement)).size,
      row.standings.length
    );
  }
});
