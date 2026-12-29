import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CHILE_SUPER_CUP_PATCHES as editions,
  CHILE_SUPER_CUP_FINALS as finals,
  CHILE_SUPER_CUP_CLUBS as clubs,
  CHILE_SUPER_CUP_EXPECTED_COUNTS as counts,
  CHILE_SUPER_CUP_EXPECTED_SCORES as scores
} from '../src/scripts/data/competition-results/club/domestic/chile-super-cup.js';
import { COMPETITION_SEEDS } from '../src/scripts/seed-registry.js';

const edition = (name: string) => editions.find((e) => e.name === name)!;
const at = (season: string, placement: string) =>
  edition(season).standings.find((r) => r.placement === placement)?.clubName;
const seasons = (name: string, placement: string) =>
  editions
    .filter((e) => e.standings.some((r) => r.clubName === name && r.placement === placement))
    .map((e) => e.name);

test('2013-2026十四个独立官方届次，不复制RSSSF资格来源年份或预录2027', () => {
  assert.equal(editions.length, 14);
  assert.deepEqual(
    editions.map((e) => e.name),
    Array.from({ length: 14 }, (_, i) => String(2013 + i))
  );
  assert.equal(COMPETITION_SEEDS.filter((r) => r.key === 'chile-super-cup').length, 1);
  for (const season of ['2012', '2012-13', '2013-14', '2027'])
    assert.equal(edition(season), undefined);
  assert.equal(at('2013', 'CHAMPION'), '西班牙联');
  assert.equal(at('2017', 'CHAMPION'), '科洛科洛');
  assert.equal(at('2023', 'CHAMPION'), '麦哲伦');
  for (const e of editions) {
    assert.equal(e.year, Number(e.name));
    assert.equal(e.season, e.name);
    assert.equal(e.externalUrl, 'https://en.wikipedia.org/wiki/' + e.name + '_Supercopa_de_Chile');
    assert.equal(e.includeInStats, true);
    assert.equal(e.championShare, null);
    assert.equal(e.championGroupKey, null);
  }
});

test('2020延期与2021独立，2024中断续赛及2025改期计划不拆成多届', () => {
  assert.equal(at('2020', 'CHAMPION'), '天主教大学');
  assert.equal(at('2020', 'RUNNER_UP'), '科洛科洛');
  assert.match(edition('2020').remark!, /2021-03-21/);
  assert.equal(at('2021', 'CHAMPION'), '天主教大学');
  assert.match(edition('2021').remark!, /2021-11-18/);
  assert.match(edition('2021').remark!, /乙级冠军Ñublense/);
  assert.equal(at('2024', 'CHAMPION'), '科洛科洛');
  assert.equal(at('2024', 'RUNNER_UP'), '瓦奇巴托');
  assert.match(edition('2024').remark!, /2024-02-11.*2024-11-13/);
  assert.match(edition('2024').host!, /Rancagua/);
  assert.equal(at('2025', 'CHAMPION'), '智利大学');
  assert.equal(at('2025', 'RUNNER_UP'), '科洛科洛');
  assert.match(edition('2025').remark!, /2025-09-14.*单场/);
});

test('2026首次四队制，仅最终冠亚军，不授半决赛败者季军或四强荣誉', () => {
  assert.ok(editions.filter((e) => e.name !== '2026').every((e) => e.quantity === 2));
  assert.equal(edition('2026').quantity, 4);
  assert.equal(finals.at(-1)?.[1], 'Coquimbo Unido');
  assert.equal(at('2026', 'CHAMPION'), undefined);
  assert.equal(at('2026', 'RUNNER_UP'), '天主教大学');
  assert.equal(edition('2026').standings.length, 1);
  assert.match(edition('2026').remark!, /0–0 \(8–7 p\)/);
  assert.match(edition('2026').remark!, /瓦奇巴托、利马切体育半决赛负方仅备注/);
  assert.ok(editions.every((e) => e.standingMode === 'FINAL_ONLY'));
  assert.ok(
    editions
      .flatMap((e) => e.standings)
      .every((r) => ['CHAMPION', 'RUNNER_UP'].includes(r.placement))
  );
  assert.deepEqual(seasons('瓦奇巴托', 'RUNNER_UP'), ['2024']);
});

test('8家已有球队12冠11亚23条8.75分，五个库外名次留空，冠军次数不分摊', () => {
  const rows = editions.flatMap((e) => e.standings);
  assert.equal(clubs.length, 8);
  assert.equal(new Set(rows.map((r) => r.clubName)).size, 8);
  assert.equal(rows.length, 23);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP'].map((p) => rows.filter((r) => r.placement === p).length),
    [12, 11]
  );
  assert.equal(finals.length * 2 - rows.length, 5);
  assert.equal(edition('2014').standings.length, 0);
  assert.match(edition('2014').remark!, /库外名次留空.*奥希金斯.*伊基克体育/);
  for (const club of clubs) {
    const actual = ['CHAMPION', 'RUNNER_UP'].map(
      (p) => rows.filter((r) => r.clubName === club.name && r.placement === p).length
    );
    assert.deepEqual(actual, counts[club.name]);
    assert.equal(actual[0] * 0.5 + actual[1] * 0.25, scores[club.name]);
  }
  assert.equal(
    Object.values(scores).reduce((a, b) => a + b, 0),
    8.75
  );
  assert.deepEqual(seasons('科洛科洛', 'CHAMPION'), ['2017', '2018', '2022', '2024']);
  assert.deepEqual(seasons('科洛科洛', 'RUNNER_UP'), ['2020', '2023', '2025']);
  assert.deepEqual(seasons('天主教大学', 'CHAMPION'), ['2016', '2019', '2020', '2021']);
  assert.deepEqual(seasons('天主教大学', 'RUNNER_UP'), ['2017', '2022', '2026']);
  assert.deepEqual(seasons('智利大学', 'CHAMPION'), ['2015', '2025']);
});
