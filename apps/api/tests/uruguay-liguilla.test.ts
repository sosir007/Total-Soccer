import assert from 'node:assert/strict';
import test from 'node:test';
import {
  URUGUAY_LIGUILLA_CLUBS,
  URUGUAY_LIGUILLA_CODE,
  URUGUAY_LIGUILLA_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/uruguay-liguilla.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const bySeason = (season: string) => editions.find((edition) => edition.season === season)!;
const runnerUp = (season: string) =>
  bySeason(season).standings.find((row) => row.placement === 'RUNNER_UP')?.clubName;

test('历史联赛杯35届仅关联库内四队22冠19亚，冠军年份与球队累计核对', () => {
  assert.equal(editions.length, 35);
  assert.equal(new Set(editions.map((edition) => edition.name)).size, 35);
  assert.equal(editions.flatMap((edition) => edition.standings).length, 41);
  const expected = [
    ['佩纳罗尔', 12, 4],
    ['乌拉圭国民', 8, 6],
    ['多瑙河', 1, 5],
    ['贝拉维斯塔', 1, 4]
  ];
  const standings = editions.flatMap((edition) => edition.standings);
  assert.deepEqual(
    URUGUAY_LIGUILLA_CLUBS.map((club) => [
      club.name,
      standings.filter((row) => row.clubName === club.name && row.placement === 'CHAMPION').length,
      standings.filter((row) => row.clubName === club.name && row.placement === 'RUNNER_UP').length
    ]),
    expected
  );
  assert.deepEqual(
    editions
      .filter((edition) =>
        edition.standings.some((row) => row.clubName === '佩纳罗尔' && row.placement === 'CHAMPION')
      )
      .map((edition) => edition.season),
    ['1974', '1975', '1977', '1978', '1980', '1984', '1985', '1986', '1988', '1994', '1997', '2004']
  );
});

test('出线资格不改写赛事亚军，争冠与同分排名附加赛仍决定赛事名次', () => {
  assert.equal(runnerUp('1975'), '多瑙河');
  assert.equal(runnerUp('1988'), undefined);
  assert.ok(bySeason('1988').remark?.includes('亚军防卫者竞技'));
  assert.equal(runnerUp('1990'), undefined);
  assert.ok(bySeason('1990').remark?.includes('亚军蒙得维的亚竞技'));
  assert.equal(runnerUp('1995'), undefined);
  assert.ok(bySeason('1995').remark?.includes('亚军蒙得维的亚利物浦'));
  assert.equal(runnerUp('1996'), '多瑙河');
  assert.equal(runnerUp('1998'), '佩纳罗尔');
  assert.equal(runnerUp('2003'), '多瑙河');
  assert.deepEqual(bySeason('2008-09').standings, []);
  assert.equal(
    bySeason('2007-08').standings.some((row) => row.clubName === '佩纳罗尔'),
    false
  );
});

test('所属赛季年份不随解放者杯年份后移，取消届次及其他杯赛不混入', () => {
  assert.deepEqual(
    editions.slice(-4).map((edition) => [edition.season, edition.year, edition.quantity]),
    [
      ['2005-06', 2006, 6],
      ['2006-07', 2007, 6],
      ['2007-08', 2008, 6],
      ['2008-09', 2009, 6]
    ]
  );
  assert.equal(
    editions.some((edition) => ['2005', '2009-10', '2010-11'].includes(edition.name!)),
    false
  );
  assert.equal(bySeason('1998').quantity, 4);
  assert.equal(bySeason('2004').quantity, 10);
  for (const edition of editions) {
    assert.equal(edition.competitionCode, URUGUAY_LIGUILLA_CODE);
    assert.equal(edition.name, edition.season);
    assert.equal(edition.standingMode, 'FINAL_ONLY');
    assert.equal(edition.championShare, null);
    assert.equal(edition.championGroupKey, null);
    assert.ok(edition.externalUrl?.startsWith('https://www.rsssf.org/'));
    assert.ok(edition.standings.every((row) => ['CHAMPION', 'RUNNER_UP'].includes(row.placement)));
  }
  assert.equal(COMPETITION_SEEDS.filter((item) => item.key === 'uruguay-liguilla').length, 1);
});
