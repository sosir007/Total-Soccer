import assert from 'node:assert/strict';
import test from 'node:test';
import { PAN_PACIFIC_ADDITIONAL_CLUB_SEEDS as clubs } from '../src/scripts/data/pan-pacific-club-seeds.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';
import {
  PAN_PACIFIC_CHAMPIONSHIP_CLUBS as allClubs,
  PAN_PACIFIC_CHAMPIONSHIP_PATCHES as editions,
  PAN_PACIFIC_CHAMPIONSHIP_EXPECTED as expected
} from '../src/scripts/data/competition-results/club/global/pan-pacific-championship.js';

test('用户UID及山东别名准确，悉尼FC不与西悉尼流浪者混同', () => {
  assert.deepEqual(
    clubs.map((club) => [club.uid, club.name, club.countryName]),
    [
      ['1300490', '悉尼FC', '澳大利亚'],
      ['116403', '山东泰山', '中国']
    ]
  );
  assert.equal(clubs[0].englishName, 'Sydney FC');
  assert.equal(clubs[1].alias, '山东鲁能泰山');
  assert.equal(allClubs.length, 7);
  for (const club of clubs) {
    assert.equal(MANUAL_CLUB_SEEDS.filter((row) => row.uid === club.uid).length, 1);
    assert.equal(club.confederationCode, 'AFC');
  }
});

test('2008悉尼与2009山东殿军完整关联，两届全部名次仍仅展示', () => {
  assert.deepEqual(expected, { editions: 2, standings: 8 });
  assert.deepEqual(
    editions.map((edition) => edition.standings[3].clubName),
    ['悉尼FC', '山东泰山']
  );
  for (const edition of editions) {
    assert.equal(edition.includeInStats, false);
    assert.equal(edition.standingMode, 'THIRD_PLACE_MATCH');
    assert.equal(edition.quantity, 4);
    assert.deepEqual(
      edition.standings.map((row) => row.placement),
      ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE']
    );
    assert.equal(edition.remark?.includes('库外'), false);
    assert.ok(edition.standings.every((row) => row.remark?.includes('仅展示、不计分')));
  }
  assert.match(editions[1].remark!, /山东泰山当届名称山东鲁能泰山/);
});
