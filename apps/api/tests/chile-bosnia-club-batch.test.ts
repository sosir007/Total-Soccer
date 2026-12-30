import assert from 'node:assert/strict';
import test from 'node:test';
import { CHILE_BOSNIA_CLUB_SEEDS as clubs } from '../src/scripts/data/chile-bosnia-club-seeds.js';
import { CHILE_BOSNIA_HONOR_BATCHES as batches } from '../src/scripts/data/chile-bosnia-honor-batches.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';

const rowsFor = (name: string, code?: string) =>
  batches
    .filter((batch) => !code || batch.code === code)
    .flatMap((batch) =>
      batch.patches.flatMap((edition) =>
        edition.standings
          .filter((row) => row.clubName === name)
          .map((row) => ({ code: batch.code, season: edition.name, placement: row.placement }))
      )
    );

test('32队正式UID唯一，七个临时UID替换且手动目录每队只注册一次', () => {
  assert.equal(clubs.length, 32);
  assert.equal(new Set(clubs.map((club) => club.uid)).size, 32);
  assert.equal(clubs.filter((club) => club.countryName === '智利').length, 18);
  assert.equal(clubs.filter((club) => club.oldUid).length, 7);
  assert.deepEqual(
    clubs.map((club) => club.uid),
    [
      '130778',
      '130797',
      '130782',
      '120921',
      '104362',
      '130780',
      '130795',
      '400',
      '120924',
      '130779',
      '130784',
      '104363',
      '130796',
      '130789',
      '130787',
      '130798',
      '75034130',
      '130788',
      '650047',
      '8401073',
      '1300143',
      '652649',
      '5742023',
      '5747925',
      '5756204',
      '5746630',
      '5742029',
      '5749011',
      '5747678',
      '1300165',
      '1300147',
      '21026935'
    ]
  );
  for (const club of clubs) {
    assert.equal(MANUAL_CLUB_SEEDS.filter((row) => row.name === club.name).length, 1);
    assert.equal(MANUAL_CLUB_SEEDS.find((row) => row.name === club.name)?.uid, club.uid);
    assert.ok(!MANUAL_CLUB_SEEDS.some((row) => club.oldUid && row.uid === club.oldUid));
  }
});

test('全部源名次都有球队定义，批次不改变届次并禁止同名次重复', () => {
  assert.equal(batches.length, 14);
  for (const batch of batches) {
    assert.equal(new Set(batch.patches.map((edition) => edition.name)).size, batch.patches.length);
    for (const edition of batch.patches) {
      assert.equal(
        new Set(edition.standings.map((row) => `${row.placement}:${row.standingOrder ?? 0}`)).size,
        edition.standings.length
      );
      for (const row of edition.standings)
        assert.ok(
          batch.clubs.some((club) => club.name === row.clubName),
          `${batch.code} ${edition.name} ${row.clubName}`
        );
    }
  }
});

test('特木科及奥希金斯不吸收合并前的独立前身荣誉，利马切四强不授季军', () => {
  assert.equal(clubs.find((club) => club.name === '特木科')?.formerName, '绿十字');
  assert.ok(
    !rowsFor('特木科').some((row) => ['1945', '1959', '1960', '1963'].includes(row.season))
  );
  assert.ok(!rowsFor('奥希金斯').some((row) => row.season === '1954'));
  assert.deepEqual(rowsFor('利马切', 'CHILE_SUPER_CUP'), []);
});

test('跨国历史赛事归属和重建沿革明确，不误绑萨拉热窝或同名工人队', () => {
  assert.deepEqual(rowsFor('东萨拉热窝斯拉维亚', 'YUGOSLAV_FIRST_LEAGUE'), [
    { code: 'YUGOSLAV_FIRST_LEAGUE', season: '1936', placement: 'RUNNER_UP' },
    { code: 'YUGOSLAV_FIRST_LEAGUE', season: '1939-40', placement: 'THIRD_PLACE' }
  ]);
  assert.deepEqual(rowsFor('图兹拉自由', 'YUGOSLAV_FIRST_LEAGUE'), [
    { code: 'YUGOSLAV_FIRST_LEAGUE', season: '1976-77', placement: 'THIRD_PLACE' }
  ]);
  assert.deepEqual(rowsFor('图兹拉自由', 'YUGOSLAV_CUP'), [
    { code: 'YUGOSLAV_CUP', season: '1970-71', placement: 'RUNNER_UP' }
  ]);
  assert.deepEqual(
    rowsFor('泽尼察钢铁', 'MITROPA_CUP').map((row) => [row.season, row.placement]),
    [
      ['1971', 'CHAMPION'],
      ['1972', 'CHAMPION'],
      ['1973', 'RUNNER_UP'],
      ['1979-80', 'RUNNER_UP']
    ]
  );
  assert.equal(clubs.find((club) => club.name === '萨拉热窝奥林匹克')?.exists, false);
  assert.ok(!rowsFor('比耶利纳工人').some((row) => row.code === 'BOSNIA_FEDERATION_FIRST_LEAGUE'));
  const krupa = rowsFor('克鲁帕', 'BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE');
  assert.equal(krupa.filter((row) => row.placement === 'CHAMPION').length, 4);
  assert.equal(krupa.filter((row) => row.placement === 'RUNNER_UP').length, 1);
});
