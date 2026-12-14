import assert from 'node:assert/strict';
import test from 'node:test';
import { leagueThirdPlaceShareCoefficient } from '../src/honor-rules/league-third-place-share.js';
import { ITALY_SERIE_A_PATCHES } from '../src/scripts/data/competition-patches/club/domestic/italy-serie-a.js';

test('1937-38 米兰与热那亚并列季军，次数各一且合计仍为一份季军分', () => {
  const edition = ITALY_SERIE_A_PATCHES.find((row) => row.season === '1937-38')!;
  assert.equal(edition.standingMode, 'DOUBLE_THIRD_PLACE');
  assert.deepEqual(
    edition.standings.map((row) => [row.placement, row.standingOrder, row.clubName]),
    [
      ['CHAMPION', 0, '国际米兰'],
      ['RUNNER_UP', 0, '尤文图斯'],
      ['THIRD_PLACE', 1, 'AC米兰'],
      ['THIRD_PLACE', 2, '热那亚']
    ]
  );
  const scores = edition.standings
    .filter((row) => row.placement === 'THIRD_PLACE')
    .map(
      (row) =>
        2 *
        leagueThirdPlaceShareCoefficient(
          { targetType: 'CLUB', category: '国内', format: '联赛' },
          row.placement,
          edition.standingMode!
        )
    );
  assert.deepEqual(scores, [1, 1]);
  assert.equal(
    scores.reduce((sum, score) => sum + score, 0),
    2
  );
});

test('热那亚意甲为九冠四亚三季，不影响1927-28共享季军与1979-80处罚名次', () => {
  const counts = { CHAMPION: 0, RUNNER_UP: 0, THIRD_PLACE: 0 };
  for (const row of ITALY_SERIE_A_PATCHES.flatMap((edition) => edition.standings)) {
    if (row.clubName === '热那亚' && row.placement in counts) {
      counts[row.placement as keyof typeof counts] += 1;
    }
  }
  assert.deepEqual(counts, { CHAMPION: 9, RUNNER_UP: 4, THIRD_PLACE: 3 });
  const earlyShared = ITALY_SERIE_A_PATCHES.find((row) => row.season === '1927-28')!;
  assert.equal(earlyShared.standingMode, 'DOUBLE_THIRD_PLACE');
  assert.deepEqual(
    earlyShared.standings
      .filter((row) => row.placement === 'THIRD_PLACE')
      .map((row) => row.clubName),
    ['亚历山德里亚', '尤文图斯']
  );
  const penalty = ITALY_SERIE_A_PATCHES.find((row) => row.season === '1979-80')!;
  assert.equal(penalty.standingMode, 'LEAGUE_TOP_THREE');
  const third = penalty.standings.find((row) => row.placement === 'THIRD_PLACE')!;
  assert.equal(third.clubName, '都灵');
  assert.equal(third.standingOrder, 0);
  assert.equal(third.replacesClubName, 'AC米兰');
});
