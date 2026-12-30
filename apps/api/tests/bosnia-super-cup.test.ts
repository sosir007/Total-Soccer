import assert from 'node:assert/strict';
import test from 'node:test';
import {
  BOSNIA_SUPER_CUP_PATCHES as editions,
  BOSNIA_SUPER_CUP_FINALS as finals,
  BOSNIA_SUPER_CUP_CLUBS as clubs,
  BOSNIA_SUPER_CUP_METADATA as metadata,
  BOSNIA_SUPER_CUP_EXPECTED_COUNTS as counts,
  BOSNIA_SUPER_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/bosnia-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (season: string) => editions.find((e) => e.season === season)!;
const seasons = (name: string, placement: string) =>
  editions
    .filter((e) => e.standings.some((r) => r.clubName === name && r.placement === placement))
    .map((e) => e.season);

test('只录六届实赛，2001双冠授杯无原始依据仅保留说明', () => {
  assert.deepEqual(
    editions.map((e) => e.season),
    ['1997', '1998', '1999', '2000', '2024', '2025']
  );
  assert.equal(new Set(editions.map((e) => e.name)).size, 6);
  assert.equal(COMPETITION_SEEDS.filter((r) => r.key === 'bosnia-super-cup').length, 1);
  assert.match(metadata.notes!.join(' '), /2001年.*不建届次、不授冠军、不计分/);
  for (const e of editions) {
    assert.equal(e.year, Number(e.season));
    assert.equal(e.quantity, 2);
    assert.equal(e.standingMode, 'FINAL_ONLY');
    assert.equal(e.includeInStats, true);
    assert.equal(e.championShare, null);
    assert.equal(e.championGroupKey, null);
    assert.ok(e.standings.every((r) => ['CHAMPION', 'RUNNER_UP'].includes(r.placement)));
  }
});

test('延期和两回合不更改届次或重复授冠', () => {
  assert.match(edition('1997').remark!, /总比分3-3.*客场进球/);
  assert.match(edition('2000').remark!, /2001-03-14.*只计2000一届/);
  assert.match(edition('2024').remark!, /2025-05-22.*保留2024届次/);
  assert.match(edition('2025').remark!, /点球4-1.*2026-03-18.*保留2025届次/);
  assert.equal(edition('2001'), undefined);
  assert.equal(edition('2026'), undefined);
});

test('萨拉热窝一冠三亚和铁路工人两冠准确归属', () => {
  assert.deepEqual(seasons('萨拉热窝', 'CHAMPION'), ['1997']);
  assert.deepEqual(seasons('萨拉热窝', 'RUNNER_UP'), ['1998', '1999', '2025']);
  assert.deepEqual(seasons('萨拉热窝铁路工人', 'CHAMPION'), ['1998', '2000']);
  assert.deepEqual(seasons('萨拉热窝铁路工人', 'RUNNER_UP'), []);
});

test('七队六冠六亚12条4.5分，所有实赛冠亚军均已关联', () => {
  const rows = editions.flatMap((e) => e.standings);
  assert.equal(clubs.length, 7);
  assert.equal(rows.length, 12);
  assert.equal(finals.length * 2 - rows.length, 0);
  for (const c of clubs) {
    const n = ['CHAMPION', 'RUNNER_UP'].map(
      (p) => rows.filter((r) => r.clubName === c.name && r.placement === p).length
    );
    assert.deepEqual(n, counts[c.name]);
    assert.equal(n[0] * 0.5 + n[1] * 0.25, scores[c.name]);
  }
  assert.equal(
    Object.values(scores).reduce((a, b) => a + b, 0),
    4.5
  );
  assert.ok(rows.every((r) => clubs.some((c) => c.name === r.clubName)));
  assert.deepEqual(
    edition('2024').standings.map((r) => [r.placement, r.clubName]),
    [
      ['CHAMPION', '莫斯塔尔日林斯基'],
      ['RUNNER_UP', '巴尼亚卢卡战士']
    ]
  );
});
