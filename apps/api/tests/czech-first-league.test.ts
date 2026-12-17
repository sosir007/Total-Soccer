import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CZECH_FIRST_LEAGUE_CLUBS as clubs,
  CZECH_FIRST_LEAGUE_EXPECTED_COUNTS as expected,
  CZECH_FIRST_LEAGUE_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/czech-first-league.js';
import { MANUAL_CLUB_SEEDS } from '../src/scripts/data/manual-club-seeds.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (name: string) => editions.find((row) => row.name === name)!;
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];

test('现代捷甲33个完赛赛季与旧捷克斯洛伐克赛事独立，99条冠亚季军完整关联', () => {
  assert.equal(editions.length, 33);
  assert.equal(new Set(editions.map((row) => row.name)).size, 33);
  assert.equal(editions[0].name, '1993-94');
  assert.equal(editions.at(-1)?.name, '2025-26');
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 99);
  assert.deepEqual(
    placements.map((placement) => rows.filter((row) => row.placement === placement).length),
    [33, 33, 33]
  );
  assert.deepEqual(
    Object.fromEntries(
      clubs.map((club) => [
        club.name,
        placements.map(
          (placement) =>
            rows.filter((row) => row.clubName === club.name && row.placement === placement).length
        )
      ])
    ),
    expected
  );
  assert.equal(
    edition('2003-04').standings.find((row) => row.placement === 'CHAMPION')?.clubName,
    '俄斯特拉发矿工'
  );
  assert.equal(
    edition('1995-96').standings.find((row) => row.placement === 'RUNNER_UP')?.clubName,
    '奥洛莫茨'
  );
  assert.ok(
    editions.every((row) => row.standings.length === 3 && !row.remark?.includes('库外名次留空'))
  );
  assert.equal(edition('2026-27'), undefined);
  assert.equal(edition('1992-93'), undefined);
  for (const row of editions) {
    assert.equal(row.year, Number(row.name!.slice(0, 4)) + 1);
    assert.ok(row.externalUrl?.endsWith('_Czech_First_League'));
    assert.equal(row.standingMode, 'LEAGUE_TOP_THREE');
    assert.equal(row.championGroupKey, null);
    assert.equal(row.championShare, null);
    assert.equal(new Set(row.standings.map((r) => r.placement)).size, row.standings.length);
    for (const standing of row.standings)
      assert.ok(clubs.some((club) => club.name === standing.clubName));
  }
  assert.match(edition('1999-00').externalUrl!, /1999%E2%80%932000/);
});

test('疫情赛季保留已完成争冠组，18队赛季不重复生成争冠组名次', () => {
  for (const name of ['2018-19', '2019-20']) {
    assert.deepEqual(
      edition(name).standings.map((row) => row.clubName),
      ['布拉格斯拉维亚', '比尔森胜利', '布拉格斯巴达']
    );
  }
  assert.match(edition('2019-20').remark!, /争冠组已完成/);
  assert.equal(edition('2020-21').quantity, 18);
  assert.match(edition('2020-21').remark!, /不设争冠组/);
  assert.ok(editions.filter((row) => row.name !== '2020-21').every((row) => row.quantity === 16));
  assert.deepEqual(
    edition('2025-26').standings.map((row) => row.clubName),
    ['布拉格斯拉维亚', '布拉格斯巴达', '比尔森胜利']
  );
});

test('三个指定UID唯一建档，捷甲入口可独立执行', () => {
  for (const [uid, name] of [
    ['477', '比尔森胜利'],
    ['474', '布拉格斯拉维亚'],
    ['475', '利贝雷茨']
  ]) {
    const matches = MANUAL_CLUB_SEEDS.filter((club) => club.uid === uid || club.name === name);
    assert.equal(matches.length, 1);
    assert.equal(matches[0].uid, uid);
    assert.equal(matches[0].name, name);
    assert.equal(matches[0].countryName, '捷克');
    assert.equal(matches[0].confederationCode, 'UEFA');
  }
  assert.equal(COMPETITION_SEEDS.filter((seed) => seed.key === 'czech-first-league').length, 1);
});
