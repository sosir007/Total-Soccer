import assert from 'node:assert/strict';
import test from 'node:test';
import {
  ROMANIAN_LIGA_I_PATCHES as editions,
  ROMANIAN_LIGA_I_EXPECTED_COUNTS as counts,
  ROMANIAN_LIGA_I_CLUBS as clubs
} from '../src/scripts/data/competition-results/club/domestic/romanian-liga-i.js';
import { UEFA_CHAMPIONS_LEAGUE_RESULTS } from '../src/scripts/data/competition-results/club/confederation/uefa-champions-league.js';
import { UEFA_SUPER_CUP_RESULTS } from '../src/scripts/data/competition-results/club/confederation/uefa-super-cup.js';
import { EUROPEAN_SOUTH_AMERICAN_CUP_RESULTS } from '../src/scripts/data/competition-results/club/global/european-south-american-cup.js';
import { ROMANIAN_ADDITIONAL_CLUB_SEEDS } from '../src/scripts/data/romanian-club-seeds.js';

const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
const rows = editions.flatMap((edition) => edition.standings);
const edition = (name: string) => editions.find((r) => r.name === name);

test('库内十九队100季231条，跨年结束年及冠亚季计分一致', () => {
  assert.equal(clubs.length, 19);
  assert.equal(editions.length, 100);
  assert.equal(new Set(editions.map((r) => r.name)).size, 100);
  assert.equal(rows.length, 231);
  assert.deepEqual(
    placements.map((p) => rows.filter((r) => r.placement === p).length),
    [97, 76, 58]
  );
  for (const [name, expected] of Object.entries(counts))
    assert.deepEqual(
      placements.map((p) => rows.filter((r) => r.clubName === name && r.placement === p).length),
      expected
    );
  assert.equal(
    Number(
      rows.reduce((sum, r) => sum + [4, 1.6, 1][placements.indexOf(r.placement)], 0).toFixed(2)
    ),
    567.6
  );
  for (const row of editions) {
    assert.equal(row.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(row.year, Number(row.name!.slice(0, 4)) + (row.name!.includes('-') ? 1 : 0));
    assert.equal(new Set(row.standings.map((r) => r.placement)).size, row.standings.length);
    assert.equal(new Set(row.standings.map((r) => r.clubName)).size, row.standings.length);
  }
});

test('FM星队切分边界及克拉约瓦新旧队不重复归属', () => {
  assert.ok(
    edition('2002-03')!.standings.some(
      (r) => r.clubName === 'CSA布加勒斯特星' && r.placement === 'RUNNER_UP'
    )
  );
  assert.ok(
    edition('2003-04')!.standings.some(
      (r) => r.clubName === '布加勒斯特星' && r.placement === 'RUNNER_UP'
    )
  );
  assert.ok(
    edition('2000-01')!.standings.some(
      (r) => r.clubName === 'CSA布加勒斯特星' && r.placement === 'CHAMPION'
    )
  );
  for (const row of editions)
    for (const standing of row.standings) {
      if (standing.clubName === 'CSA布加勒斯特星') assert.ok(row.year! <= 2003);
      if (standing.clubName === '布加勒斯特星') assert.ok(row.year! >= 2004);
      if (standing.clubName === '克拉约瓦大学1948') assert.ok(row.year! <= 2013);
      if (standing.clubName === '克拉约瓦大学') assert.ok(row.year! > 2013);
    }
  assert.ok(
    edition('2025-26')!.standings.some(
      (r) => r.clubName === '克拉约瓦大学' && r.placement === 'CHAMPION'
    )
  );
});

test('不推定早期全国第三、不录未完赛赛季、分阶段取最终榜', () => {
  assert.deepEqual(
    edition('1932-33')!.standings.map((r) => [r.clubName, r.placement]),
    [
      ['蒂米什瓦拉里彭西亚', 'CHAMPION'],
      ['克卢日大学', 'RUNNER_UP']
    ]
  );
  assert.equal(
    edition('1932-33')!.standings.some((r) => r.placement === 'THIRD_PLACE'),
    false
  );
  assert.equal(
    edition('1937-38')!.standings.some((r) => r.placement === 'THIRD_PLACE'),
    false
  );
  assert.equal(edition('2026-27'), undefined);
  assert.equal(edition('1941-42'), undefined);
  assert.equal(edition('1951')!.season, null);
  assert.match(edition('2016-17')!.remark!, /争冠附加赛最终名次/);
  assert.match(edition('1999-00')!.externalUrl!, /1999%E2%80%932000/);
});

test('四项旧国际洲际荣誉源数据全部归CSA，未来重跑不回迁FCSB', () => {
  assert.equal(
    UEFA_CHAMPIONS_LEAGUE_RESULTS.find((r) => r.season === '1985-86')!.champion,
    'CSA布加勒斯特星'
  );
  assert.equal(
    UEFA_CHAMPIONS_LEAGUE_RESULTS.find((r) => r.season === '1988-89')!.runnerUp,
    'CSA布加勒斯特星'
  );
  assert.equal(UEFA_SUPER_CUP_RESULTS.find((r) => r.year === 1986)!.champion, 'CSA布加勒斯特星');
  assert.equal(
    EUROPEAN_SOUTH_AMERICAN_CUP_RESULTS.find((r) => r.year === 1986)!.runnerUp,
    'CSA布加勒斯特星'
  );
});

test('新增十队UID和别名独立，未来成绩承继灯塔而不混入其他蒂米什瓦拉球队', () => {
  assert.deepEqual(
    ROMANIAN_ADDITIONAL_CLUB_SEEDS.map((r) => r.uid),
    [
      '57113687',
      '57151160',
      '1502',
      '2000104441',
      '57110823',
      '1515',
      '7546743',
      '7542199',
      '7546405',
      '7546756'
    ]
  );
  assert.equal(new Set(ROMANIAN_ADDITIONAL_CLUB_SEEDS.map((r) => r.uid)).size, 10);
  assert.equal(
    ROMANIAN_ADDITIONAL_CLUB_SEEDS.find((r) => r.uid === '1502')!.alias,
    '阿尔杰什皮特什蒂、阿加斯'
  );
  assert.equal(
    ROMANIAN_ADDITIONAL_CLUB_SEEDS.find((r) => r.uid === '57113687')!.shortName,
    'UTA阿拉德'
  );
  assert.equal(
    ROMANIAN_ADDITIONAL_CLUB_SEEDS.find((r) => r.uid === '7546756')!.englishName,
    'Chinezul Timișoara'
  );
  for (const definition of ROMANIAN_ADDITIONAL_CLUB_SEEDS) {
    assert.equal(definition.countryName, '罗马尼亚');
    assert.equal(definition.confederationCode, 'UEFA');
    assert.equal(definition.exists, !['7546756', '7542199', '57110823'].includes(definition.uid));
  }
  const newNames = new Set(ROMANIAN_ADDITIONAL_CLUB_SEEDS.map((r) => r.name));
  const additional = rows.filter((r) => newNames.has(r.clubName!));
  assert.equal(additional.length, 61);
  assert.deepEqual(
    placements.map((p) => additional.filter((r) => r.placement === p).length),
    [33, 13, 15]
  );
  assert.deepEqual(
    editions.filter((r) => r.standings.some((s) => s.clubName === '蒂米什瓦拉')).map((r) => r.name),
    ['1921-22', '1922-23', '1923-24', '1924-25', '1925-26', '1926-27']
  );
  for (const name of ['2016-17', '2018-19'])
    assert.match(
      edition(name)!.standings.find((r) => r.clubName === '康斯坦察灯塔')!.remark!,
      /Viitorul/
    );
  assert.match(
    edition('1929-30')!.standings.find((r) => r.clubName === '佩特罗鲁')!.remark!,
    /Juventus București/
  );
});

test('维纳斯按确认的维基口径7冠1亚，1920-21不同时录冠军', () => {
  assert.deepEqual(
    edition('1920-21')!.standings.map((r) => [r.clubName, r.placement]),
    [['布加勒斯特维纳斯', 'RUNNER_UP']]
  );
  assert.match(edition('1920-21')!.remark!, /RSSSF/);
  assert.match(edition('1920-21')!.remark!, /用户确认/);
  assert.deepEqual(counts.布加勒斯特维纳斯, [7, 1, 1]);
});
