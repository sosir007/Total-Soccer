import assert from 'node:assert/strict';
import test from 'node:test';
import { BRAZIL_SERIE_A_PATCHES } from '../src/scripts/data/competition-patches/club/domestic/brazil-serie-a.js';

test('瓜拉尼巴甲1冠2亚2季，1987仅记全国最终亚军', () => {
  const rows = BRAZIL_SERIE_A_PATCHES.flatMap((edition) =>
    edition.standings
      .filter((standing) => standing.clubName === '瓜拉尼')
      .map((standing) => [edition.year, standing.placement])
  );
  assert.deepEqual(rows, [
    [1978, 'CHAMPION'],
    [1982, 'THIRD_PLACE'],
    [1986, 'RUNNER_UP'],
    [1987, 'RUNNER_UP'],
    [1994, 'THIRD_PLACE']
  ]);
  for (const year of rows.map(([year]) => year)) {
    const editions = BRAZIL_SERIE_A_PATCHES.filter((edition) => edition.year === year);
    assert.equal(editions.length, 1);
    const edition = editions[0];
    assert.equal(edition.standingMode, 'LEAGUE_TOP_THREE');
    assert.ok(edition.externalUrl);
    const keys = edition.standings.map((row) => `${row.placement}:${row.standingOrder ?? 0}`);
    assert.equal(new Set(keys).size, keys.length);
  }
});
