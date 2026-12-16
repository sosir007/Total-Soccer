import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BRAZIL_SERIE_B_PATCHES,
  BRAZIL_SERIE_B_PATCH_METADATA
} from '../src/scripts/data/competition-patches/club/domestic/brazil-serie-b.js';

test('瓜拉尼巴乙1冠2亚1季，1990按全国最终排名记季军', () => {
  const rows = BRAZIL_SERIE_B_PATCHES.flatMap((edition) =>
    edition.standings
      .filter((standing) => standing.clubName === '瓜拉尼')
      .map((standing) => [edition.year, standing.placement])
  );
  assert.deepEqual(rows, [
    [1981, 'CHAMPION'],
    [1990, 'THIRD_PLACE'],
    [1991, 'RUNNER_UP'],
    [2009, 'RUNNER_UP']
  ]);
  const editions = BRAZIL_SERIE_B_PATCHES.filter((edition) => edition.year === 1990);
  assert.equal(editions.length, 1);
  const edition = editions[0];
  assert.equal(edition.standingMode, 'LEAGUE_TOP_THREE');
  assert.deepEqual(
    edition.standings.map((standing) => [standing.placement, standing.clubName]),
    [
      ['CHAMPION', '累西腓体育'],
      ['RUNNER_UP', '巴拉纳竞技'],
      ['THIRD_PLACE', '瓜拉尼']
    ]
  );
  const keys = edition.standings.map((row) => `${row.placement}:${row.standingOrder ?? 0}`);
  assert.equal(new Set(keys).size, keys.length);
  assert.ok(
    BRAZIL_SERIE_B_PATCH_METADATA.sources.some(
      (source) => source.url === 'https://www.bolanaarea.com/serie_b_1990.htm'
    )
  );
});
