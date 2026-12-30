import assert from 'node:assert/strict';
import test from 'node:test';
import { ENGLAND_FA_CUP_PATCHES as editions } from '../src/scripts/data/competition-patches/club/domestic/fa-cup.js';
import { ENGLAND_FA_CUP_REQUIRED_CLUBS as clubs } from '../src/scripts/data/competition-results/club/domestic/fa-cup.js';

test('苏格兰女王公园两次足总杯亚军准确关联，保留布莱克本冠军', () => {
  const target = editions.filter((edition) =>
    edition.standings.some((row) => row.clubName === '女王公园')
  );
  assert.deepEqual(
    target.map((edition) => edition.season),
    ['1883-84', '1884-85']
  );
  for (const edition of target) {
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.clubName]),
      [
        ['CHAMPION', '布莱克本流浪者'],
        ['RUNNER_UP', '女王公园']
      ]
    );
    assert.ok(!edition.remark?.includes('暂无对应俱乐部'));
  }
});

test('女王公园与女王公园巡游者按国家和UID区分，其他缺项继续保留', () => {
  const scottish = clubs.find((club) => club.name === '女王公园')!;
  const english = clubs.find((club) => club.name === '女王公园巡游者')!;
  assert.deepEqual(
    [scottish.uid, scottish.englishName, scottish.countryName],
    ['1591', "Queen's Park", '苏格兰']
  );
  assert.deepEqual([english.uid, english.countryName], ['701', '英格兰']);
  assert.deepEqual(editions.find((edition) => edition.season === '1981-82')!.standings, [
    { placement: 'CHAMPION', clubName: '托特纳姆热刺' },
    { placement: 'RUNNER_UP', clubName: '女王公园巡游者' }
  ]);
  assert.equal(editions.find((edition) => edition.season === '1881-82')!.standings.length, 1);
  assert.equal(
    editions.find((edition) => edition.season === '1882-83'),
    undefined
  );
});
