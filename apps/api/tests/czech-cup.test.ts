import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CZECH_CUP_CLUBS as clubs,
  CZECH_CUP_EXPECTED_COUNTS as expected,
  CZECH_CUP_PATCHES as editions
} from '../src/scripts/data/competition-results/club/domestic/czech-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((row) => row.name === season)!;

test('现代捷克杯33届，库内12队29冠29亚，早期杯赛和未完赛届次独立', () => {
  assert.equal(editions.length, 33);
  assert.equal(new Set(editions.map((row) => row.name)).size, 33);
  assert.equal(editions[0].name, '1993-94');
  assert.equal(editions.at(-1)?.name, '2025-26');
  assert.equal(edition('1992-93'), undefined);
  assert.equal(edition('2026-27'), undefined);
  const rows = editions.flatMap((row) => row.standings);
  assert.equal(rows.length, 58);
  assert.deepEqual(
    Object.fromEntries(
      clubs.map((club) => [
        club.name,
        ['CHAMPION', 'RUNNER_UP'].map(
          (placement) =>
            rows.filter((row) => row.clubName === club.name && row.placement === placement).length
        )
      ])
    ),
    expected
  );
  for (const row of editions) {
    assert.equal(row.year, Number(row.name!.slice(0, 4)) + 1);
    assert.equal(row.standingMode, 'FINAL_ONLY');
    assert.equal(row.quantity, null);
    assert.equal(row.championGroupKey, null);
    assert.equal(row.championShare, null);
    assert.ok(row.externalUrl?.endsWith('_Czech_Cup'));
    assert.ok(row.host);
    assert.ok(row.remark?.includes('决赛'));
    assert.equal(new Set(row.standings.map((r) => r.placement)).size, row.standings.length);
    assert.ok(row.standings.every((r) => ['CHAMPION', 'RUNNER_UP'].includes(r.placement)));
    assert.ok(row.standings.every((r) => clubs.some((c) => c.name === r.clubName)));
  }
  assert.equal(COMPETITION_SEEDS.filter((seed) => seed.key === 'czech-cup').length, 1);
});

test('库外名次留空且库内球队正确绑定，延期与点球只算一次冠亚军', () => {
  assert.deepEqual(
    edition('1994-95').standings.map((r) => [r.placement, r.clubName]),
    [['RUNNER_UP', '日兹科夫胜利']]
  );
  assert.deepEqual(
    edition('2010-11').standings.map((r) => r.clubName),
    ['博莱斯拉夫', '奥洛莫茨']
  );
  assert.deepEqual(
    edition('2025-26').standings.map((r) => [r.placement, r.clubName]),
    [['RUNNER_UP', '亚布洛内茨']]
  );
  assert.match(edition('2025-26').remark!, /库外名次留空：冠军Karviná/);
  assert.match(edition('1996-97').remark!, /Příbram.*FK Dukla Praha/);
  assert.deepEqual(
    edition('1996-97').standings.map((r) => r.clubName),
    ['布拉格斯拉维亚', '布拉格杜克拉']
  );
  assert.deepEqual(
    edition('2019-20').standings.map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '布拉格斯巴达'],
      ['RUNNER_UP', '利贝雷茨']
    ]
  );
  assert.equal(edition('2019-20').year, 2020);
  assert.match(edition('2019-20').remark!, /2020-07-01/);
  assert.match(edition('2013-14').remark!, /点球8-7/);
  assert.deepEqual(
    edition('2013-14').standings.map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '布拉格斯巴达'],
      ['RUNNER_UP', '比尔森胜利']
    ]
  );
  assert.match(edition('1999-00').externalUrl!, /1999%E2%80%932000/);
});
