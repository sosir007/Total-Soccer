import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildMitropaCupStandings,
  MITROPA_CUP_RESULTS
} from '../src/scripts/data/competition-results/club/confederation/mitropa-cup.js';
import { CZECH_CUP_PATCHES } from '../src/scripts/data/competition-results/club/domestic/czech-cup.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';

test('老杜克拉1955亚军归普日布拉姆，1996-97过渡赛季亚军归现杜克拉，互不重复', () => {
  const historical = MITROPA_CUP_RESULTS.find((row) => row.year === 1955)!;
  assert.equal(historical.runnerUp, '布拉格杜克拉', '保留历史来源队名');
  const oldRows = buildMitropaCupStandings(historical);
  assert.deepEqual(
    oldRows.map((row) => [row.placement, row.standingOrder, row.clubName]),
    [
      ['CHAMPION', 1, 'MTK布达佩斯'],
      ['RUNNER_UP', 2, '普日布拉姆']
    ]
  );
  assert.match(oldRows[1].remark!, /老布拉格杜克拉.*ÚDA Praha/);
  const transition = CZECH_CUP_PATCHES.find((row) => row.name === '1996-97')!;
  assert.deepEqual(
    transition.standings.map((row) => [row.placement, row.clubName]),
    [
      ['CHAMPION', '布拉格斯拉维亚'],
      ['RUNNER_UP', '布拉格杜克拉']
    ]
  );
  assert.ok(!transition.standings.some((row) => row.clubName === '普日布拉姆'));
  assert.match(transition.standings[1].remark!, /用户确认的FM截图口径/);
  const dukla = MANUAL_CLUB_SEEDS.find((row) => row.uid === '5640780')!;
  const pribram = MANUAL_CLUB_SEEDS.find((row) => row.uid === '131288')!;
  assert.equal(dukla.name, '布拉格杜克拉');
  assert.equal(pribram.name, '普日布拉姆');
  assert.equal(dukla.countryName, '捷克');
  assert.equal(pribram.countryName, '捷克');
  assert.match(pribram.alias!, /普里布拉姆/);
  assert.ok(!pribram.remark!.includes('待确认后替换'));
});
