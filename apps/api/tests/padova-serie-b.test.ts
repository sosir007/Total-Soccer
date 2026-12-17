import assert from 'node:assert/strict';
import test from 'node:test';
import { ITALY_SERIE_B_PATCHES } from '../src/scripts/data/competition-patches/club/domestic/italy-serie-b.js';

test('1947-48意乙三组冠军各计一次，冠军分摊为三份', () => {
  const edition = ITALY_SERIE_B_PATCHES.find((row) => row.name === '1947-48')!;
  assert.equal(edition.championShare, 3);
  assert.equal(edition.championGroupKey, '1947-48');
  assert.deepEqual(
    edition.standings.map((row) => [row.clubName, row.placement, row.standingOrder]),
    [
      ['诺瓦拉', 'CHAMPION', 1],
      ['帕多瓦', 'CHAMPION', 2],
      ['巴勒莫', 'CHAMPION', 3]
    ]
  );
  assert.match(edition.remark!, /A组冠军.*B组冠军.*C组冠军/);
});

test('帕多瓦意乙为1冠2亚，不再将1947-48记为亚军', () => {
  const rows = ITALY_SERIE_B_PATCHES.flatMap((edition) =>
    edition.standings
      .filter((row) => row.clubName === '帕多瓦')
      .map((row) => [edition.name, row.placement])
  );
  assert.deepEqual(rows, [
    ['1931-32', 'RUNNER_UP'],
    ['1947-48', 'CHAMPION'],
    ['1954-55', 'RUNNER_UP']
  ]);
});
