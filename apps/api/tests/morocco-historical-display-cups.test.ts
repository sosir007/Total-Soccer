import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MOROCCO_DISPLAY_CUP_SETTINGS as settings,
  MOROCCO_HISTORICAL_DISPLAY_CUPS as cups
} from '../src/scripts/data/morocco-historical-display-cups.js';
import {
  MOROCCO_ELITE_CUP_FINALS as finals,
  MOROCCO_ELITE_CUP_PATCHES as elite
} from '../src/scripts/data/competition-results/club/domestic/morocco-elite-cup.js';
import { MOROCCO_INDEPENDENCE_CUP_PATCHES as independence } from '../src/scripts/data/competition-results/club/domestic/morocco-independence-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('两项历史杯赛及全部届次仅展示，且独立注册为已停办赛事', () => {
  assert.equal(settings.includeInStats, false);
  assert.equal(settings.lifecycleStatus, 'DISCONTINUED');
  assert.equal(settings.dataComplete, false);
  assert.deepEqual(
    cups.map((cup) => cup.code),
    ['MOROCCO_ELITE_CUP', 'MOROCCO_INDEPENDENCE_CUP']
  );
  for (const cup of cups) {
    assert.ok(cup.patches.every((row) => row.includeInStats === false));
    assert.ok(cup.patches.every((row) => row.quantity === null));
    assert.equal(cup.patches.length, cup.expectedEditions);
    assert.equal(cup.patches.flatMap((row) => row.standings).length, cup.expectedStandings);
    assert.equal(COMPETITION_SEEDS.filter((row) => row.label === cup.profile.name).length, 1);
  }
});

test('精英杯保留六届，维达德仅四冠，明确U14的1948-49届不授予成年队荣誉', () => {
  assert.deepEqual(
    elite.map((row) => row.season),
    ['1944-45', '1945-46', '1946-47', '1947-48', '1951-52', '1955-56']
  );
  assert.deepEqual(
    elite.filter((row) => row.standings.length).map((row) => row.season),
    ['1944-45', '1947-48', '1951-52', '1955-56']
  );
  const season1952 = elite.find((row) => row.season === '1951-52')!;
  assert.equal(season1952.year, 1952);
  assert.match(season1952.remark!, /1951-08-26/);
  for (const [season, champion, runnerUp, score] of finals) {
    const row = elite.find((edition) => edition.season === season)!;
    for (const text of [champion, runnerUp, score]) assert.ok(row.remark?.includes(text));
  }
  assert.ok(cups[0].metadata.notes?.some((note) => /1948-49.*U14/.test(note)));
  assert.match(elite.find((row) => row.season === '1946-47')!.remark!, /16队.*不一致/);
});

test('独立杯只录1956维达德冠军，保留决赛对手及赛事性质分歧', () => {
  assert.equal(independence.length, 1);
  assert.equal(independence[0].year, 1956);
  assert.equal(independence[0].season, '1956');
  assert.match(independence[0].remark!, /1956-04-07.*Wydad AC 2-0 ASTP Morocco/);
  assert.match(independence[0].remark!, /联赛分级/);
  assert.equal(independence[0].standings.length, 1);
});

test('维达德五个历史冠军及拉巴特联盟精英杯亚军均仅展示', () => {
  const standings = cups.flatMap((cup) => cup.patches.flatMap((row) => row.standings));
  assert.equal(standings.length, 6);
  assert.equal(
    standings.filter((row) => row.clubName === '卡萨布兰卡维达德' && row.placement === 'CHAMPION')
      .length,
    5
  );
  assert.deepEqual(
    standings.filter((row) => row.placement === 'RUNNER_UP').map((row) => row.clubName),
    ['拉巴特联盟']
  );
});
