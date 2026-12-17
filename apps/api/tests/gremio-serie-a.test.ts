import assert from 'node:assert/strict';
import test from 'node:test';
import { BRAZIL_SERIE_A_PATCHES } from '../src/scripts/data/competition-patches/club/domestic/brazil-serie-a.js';

test('格雷米奥巴甲为2冠4亚8季，1984及1990按最终排名记季军', () => {
  const rows = BRAZIL_SERIE_A_PATCHES.flatMap((edition) =>
    edition.standings
      .filter((standing) => standing.clubName === '格雷米奥')
      .map((standing) => ({ year: edition.year, placement: standing.placement }))
  );
  assert.equal(rows.filter((row) => row.placement === 'CHAMPION').length, 2);
  assert.equal(rows.filter((row) => row.placement === 'RUNNER_UP').length, 4);
  assert.deepEqual(
    rows.filter((row) => row.placement === 'THIRD_PLACE').map((row) => row.year),
    [1959, 1967, 1984, 1990, 2002, 2006, 2012, 2015]
  );
  for (const year of [1984, 1990]) {
    const edition = BRAZIL_SERIE_A_PATCHES.find((row) => row.year === year)!;
    const thirds = edition.standings.filter((row) => row.placement === 'THIRD_PLACE');
    assert.equal(edition.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(thirds.length, 1);
    assert.equal(thirds[0].clubName, '格雷米奥');
  }
  const edition = BRAZIL_SERIE_A_PATCHES.find((row) => row.year === 1984)!;
  assert.equal(
    edition.standings.find((row) => row.placement === 'THIRD_PLACE')!.replacesClubName,
    '科林蒂安'
  );
});
