import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MEXICO_SEGUNDA_DIVISION_CLUBS,
  MEXICO_SEGUNDA_DIVISION_PATCHES
} from '../src/scripts/data/competition-results/club/domestic/mexico-segunda-division.js';
import {
  MEXICO_ASCENSO_MX_CLUBS,
  MEXICO_ASCENSO_MX_PATCHES
} from '../src/scripts/data/competition-results/club/domestic/mexico-ascenso-mx.js';
import {
  MEXICO_LIGA_EXPANSION_CLUBS,
  MEXICO_LIGA_EXPANSION_PATCHES
} from '../src/scripts/data/competition-results/club/domestic/mexico-liga-expansion.js';
import type { SeedCompetitionPatch } from '../src/scripts/helpers/competition-seed.js';

function edition(rows: SeedCompetitionPatch[], name: string) {
  const result = rows.find((row) => row.name === name);
  assert.ok(result, name);
  return result;
}

test('三个二级历史阶段不重叠，只关联现有球队冠亚军并保留外链', () => {
  for (const [rows, clubs, editions, champions, runners] of [
    [MEXICO_SEGUNDA_DIVISION_PATCHES, MEXICO_SEGUNDA_DIVISION_CLUBS, 45, 16, 10],
    [MEXICO_ASCENSO_MX_PATCHES, MEXICO_ASCENSO_MX_CLUBS, 49, 17, 11],
    [MEXICO_LIGA_EXPANSION_PATCHES, MEXICO_LIGA_EXPANSION_CLUBS, 13, 6, 7]
  ] as const) {
    assert.equal(rows.length, editions);
    assert.equal(new Set(rows.map((row) => row.name)).size, editions);
    const standings = rows.flatMap((row) => row.standings);
    assert.equal(standings.filter((s) => s.placement === 'CHAMPION').length, champions);
    assert.equal(standings.filter((s) => s.placement === 'RUNNER_UP').length, runners);
    assert.equal(standings.length, champions + runners);
    const names = new Set(clubs.map((club) => club.name));
    assert.ok(standings.every((s) => names.has(s.clubName!)));
    assert.ok(
      rows.every(
        (row) => row.name === row.season && row.externalUrl && row.standingMode === 'FINAL_ONLY'
      )
    );
  }
  assert.equal(MEXICO_SEGUNDA_DIVISION_PATCHES[0].name, '1950-51');
  assert.equal(MEXICO_SEGUNDA_DIVISION_PATCHES.at(-1)?.name, '1993-94');
  assert.equal(MEXICO_ASCENSO_MX_PATCHES[0].name, '1994-95');
  assert.equal(MEXICO_ASCENSO_MX_PATCHES.at(-1)?.name, '2019 Apertura');
  assert.equal(MEXICO_LIGA_EXPANSION_PATCHES[0].name, '2020 Guard1anes');
});

test('短赛按跨年周期配对，分母包含库外冠军，取消届次不计入', () => {
  for (const [rows, first, second] of [
    [MEXICO_SEGUNDA_DIVISION_PATCHES, '1969-70', '1970 México'],
    [MEXICO_ASCENSO_MX_PATCHES, '1996 Invierno', '1997 Verano'],
    [MEXICO_ASCENSO_MX_PATCHES, '1997 Invierno', '1998 Verano'],
    [MEXICO_LIGA_EXPANSION_PATCHES, '2020 Guard1anes', '2021 Guard1anes'],
    [MEXICO_LIGA_EXPANSION_PATCHES, '2024 Apertura', '2025 Clausura']
  ] as const) {
    assert.equal(edition(rows, first).championShare, 2);
    assert.equal(edition(rows, second).championShare, 2);
    assert.equal(edition(rows, first).championGroupKey, edition(rows, second).championGroupKey);
  }
  assert.notEqual(
    edition(MEXICO_ASCENSO_MX_PATCHES, '1997 Verano').championGroupKey,
    edition(MEXICO_ASCENSO_MX_PATCHES, '1997 Invierno').championGroupKey
  );
  assert.equal(edition(MEXICO_ASCENSO_MX_PATCHES, '2019 Apertura').championShare, null);
  assert.ok(!MEXICO_ASCENSO_MX_PATCHES.some((row) => row.name === '2020 Clausura'));
  assert.equal(edition(MEXICO_LIGA_EXPANSION_PATCHES, '2026 Apertura').championShare, null);
  assert.ok(!MEXICO_LIGA_EXPANSION_PATCHES.some((row) => row.name === '2027 Clausura'));
});

test('升级附加赛不替代联赛冠亚军，二队及同城队不继承一队荣誉', () => {
  const special = edition(MEXICO_SEGUNDA_DIVISION_PATCHES, '1970 México');
  assert.deepEqual(
    special.standings.map((s) => [s.placement, s.clubName]),
    [['RUNNER_UP', '普埃布拉']]
  );
  assert.ok(special.remark?.includes('冠军制革工人联盟'));
  assert.equal(edition(MEXICO_SEGUNDA_DIVISION_PATCHES, '1975-76').standings.length, 0);
  assert.equal(edition(MEXICO_ASCENSO_MX_PATCHES, '1998 Verano').standings.length, 0);
  assert.equal(edition(MEXICO_ASCENSO_MX_PATCHES, '1998 Invierno').standings.length, 0);
  assert.deepEqual(
    edition(MEXICO_LIGA_EXPANSION_PATCHES, '2024 Apertura').standings.map((s) => [
      s.placement,
      s.clubName
    ]),
    [['RUNNER_UP', '塞拉亚']]
  );
  const historical = edition(MEXICO_ASCENSO_MX_PATCHES, '1994-95').standings[0];
  assert.equal(historical.clubName, '塞拉亚');
  assert.ok(historical.remark?.includes('Atlético Celaya'));
  assert.deepEqual(edition(MEXICO_ASCENSO_MX_PATCHES, '2019 Apertura').standings, []);
});

test('二级联赛2002-03仍用Invierno和Verano，不套顶级更名时间，外链包含具体阶段', () => {
  const leon = edition(MEXICO_ASCENSO_MX_PATCHES, '2003 Verano');
  assert.equal(leon.standings[0].clubName, '莱昂');
  assert.ok(leon.externalUrl?.endsWith('#Verano_2003'));
  assert.ok(!MEXICO_ASCENSO_MX_PATCHES.some((row) => row.name === '2003 Clausura'));
  assert.ok(
    edition(MEXICO_ASCENSO_MX_PATCHES, '2000 Verano').externalUrl?.includes('1999%E2%80%932000_')
  );
  assert.ok(
    edition(MEXICO_LIGA_EXPANSION_PATCHES, '2021 Guard1anes').externalUrl?.endsWith(
      '#Torneo_Guard1anes_2021'
    )
  );
});
