import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CAMPEONATO_CARIOCA_PATCHES as editions,
  CAMPEONATO_CARIOCA_CLUBS as clubs,
  CAMPEONATO_CARIOCA_EXPECTED_COUNTS as counts
} from '../src/scripts/data/competition-results/club/domestic/campeonato-carioca.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

test('里约州赛事只录1906-2006已核实范围及现有四队，不误绑同名外州球队', () => {
  assert.equal(editions.length, 108);
  assert.equal(new Set(editions.map((e) => e.name)).size, 108);
  const rows = editions.flatMap((e) => e.standings);
  assert.equal(rows.length, 208);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (p) => rows.filter((s) => s.placement === p).length
    ),
    [98, 71, 39]
  );
  assert.deepEqual(
    Object.fromEntries(
      clubs.map((club) => [
        club.name,
        ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
          (p) => rows.filter((s) => s.clubName === club.name && s.placement === p).length
        )
      ])
    ),
    counts
  );
  assert.ok(
    editions.every((e) => e.year! >= 1906 && e.year! <= 2006 && e.season === String(e.year))
  );
  assert.ok(rows.every((s) => clubs.some((c) => c.name === s.clubName)));
  assert.equal(COMPETITION_SEEDS.filter((s) => s.key === 'campeonato-carioca').length, 1);
});

test('1907共享冠军无亚军并分摊分值，平行赛事和1979双届不折半', () => {
  assert.deepEqual(
    editions.filter((e) => e.year === 1979).map((e) => e.name),
    ['1979（10队赛）', '1979（18队赛）']
  );
  const shared = editions.find((e) => e.year === 1907)!;
  assert.equal(shared.championShare, 2);
  assert.ok(shared.championGroupKey);
  assert.deepEqual(
    shared.standings.map((s) => [s.placement, s.standingOrder, s.clubName]),
    [
      ['CHAMPION', 0, '弗鲁米嫩塞'],
      ['CHAMPION', 1, '博塔弗戈']
    ]
  );
  for (const year of [1912, 1924, 1933, 1934, 1935, 1936, 1979]) {
    const rows = editions.filter((e) => e.year === year);
    assert.equal(rows.length, 2);
    assert.ok(rows.every((e) => e.championShare === null && e.championGroupKey === null));
  }
  assert.ok(!editions.some((e) => e.name?.includes('瓜纳巴拉') || e.name?.includes('里约杯')));
});

test('1991冠军弗拉门戈、亚军弗鲁米嫩塞，不由小组表推定季军', () => {
  const edition = editions.find((e) => e.year === 1991)!;
  assert.deepEqual(
    edition.standings.map((s) => [s.placement, s.clubName]),
    [
      ['CHAMPION', '弗拉门戈'],
      ['RUNNER_UP', '弗鲁米嫩塞']
    ]
  );
  assert.equal(edition.externalUrl, 'https://www.rsssf.org/tablesr/rio91.html');
  for (const year of [1928, 1955, 1961, 1992])
    assert.ok(
      !editions.find((e) => e.year === year)!.standings.some((s) => s.placement === 'THIRD_PLACE')
    );
});
