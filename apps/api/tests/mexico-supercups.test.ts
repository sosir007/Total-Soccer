import assert from 'node:assert/strict';
import test from 'node:test';
import {
  MEXICO_SUPERCOPA_MX_CLUBS,
  MEXICO_SUPERCOPA_MX_CODE,
  MEXICO_SUPERCOPA_MX_PATCHES
} from '../src/scripts/data/competition-results/club/domestic/mexico-supercopa-mx.js';
import {
  MEXICO_LIGA_MX_SUPERCUP_CLUBS,
  MEXICO_LIGA_MX_SUPERCUP_CODE,
  MEXICO_LIGA_MX_SUPERCUP_PATCHES
} from '../src/scripts/data/competition-results/club/domestic/mexico-liga-mx-supercup.js';
import { MEXICO_CAMPEON_DE_CAMPEONES_PATCHES } from '../src/scripts/data/competition-results/club/domestic/mexico-campeon-de-campeones.js';

test('墨超杯六届只关联八家现有球队，五冠五亚', () => {
  assert.equal(MEXICO_SUPERCOPA_MX_CLUBS.length, 8);
  assert.deepEqual(
    MEXICO_SUPERCOPA_MX_PATCHES.map((row) => row.year),
    [2014, 2015, 2016, 2017, 2018, 2019]
  );
  const standings = MEXICO_SUPERCOPA_MX_PATCHES.flatMap((row) => row.standings);
  assert.equal(standings.length, 10);
  assert.equal(standings.filter((s) => s.placement === 'CHAMPION').length, 5);
  assert.equal(standings.filter((s) => s.placement === 'RUNNER_UP').length, 5);
  const names = new Set(MEXICO_SUPERCOPA_MX_CLUBS.map((club) => club.name));
  assert.ok(standings.every((s) => names.has(s.clubName!)));
});

test('逐届名次核对，2018不把来源左列蒙特雷误当冠军', () => {
  const results: Array<[number, string | null, string | null]> = [
    [2014, '莫雷利亚', '新莱昂自治大学老虎'],
    [2015, '普埃布拉', '莫雷利亚'],
    [2016, '瓜达拉哈拉', null],
    [2017, null, '墨西哥美洲'],
    [2018, '内卡萨', '蒙特雷'],
    [2019, '蓝十字', '内卡萨']
  ];
  for (const [year, champion, runnerUp] of results) {
    const row = MEXICO_SUPERCOPA_MX_PATCHES.find((item) => item.year === year)!;
    assert.equal(row.standings.find((s) => s.placement === 'CHAMPION')?.clubName ?? null, champion);
    assert.equal(
      row.standings.find((s) => s.placement === 'RUNNER_UP')?.clubName ?? null,
      runnerUp
    );
  }
  assert.ok(
    MEXICO_SUPERCOPA_MX_PATCHES.find((row) => row.year === 2016)?.remark?.includes(
      '未入库球队对应名次不关联：韦拉克鲁斯'
    )
  );
  assert.ok(
    MEXICO_SUPERCOPA_MX_PATCHES.find((row) => row.year === 2017)?.remark?.includes(
      '未入库球队对应名次不关联：克雷塔罗'
    )
  );
});

test('联赛超级杯两届四条全部关联，直接授冠军杯不被覆盖', () => {
  assert.equal(MEXICO_LIGA_MX_SUPERCUP_CLUBS.length, 4);
  assert.deepEqual(
    MEXICO_LIGA_MX_SUPERCUP_PATCHES.map((row) => [row.year, row.standings]),
    [
      [
        2022,
        [
          { placement: 'CHAMPION', clubName: '蓝十字' },
          { placement: 'RUNNER_UP', clubName: '阿特拉斯' }
        ]
      ],
      [
        2024,
        [
          { placement: 'CHAMPION', clubName: '墨西哥美洲' },
          { placement: 'RUNNER_UP', clubName: '新莱昂自治大学老虎' }
        ]
      ]
    ]
  );
  for (const [year, clubName] of [
    [2022, '阿特拉斯'],
    [2024, '墨西哥美洲']
  ] as const) {
    assert.deepEqual(
      MEXICO_CAMPEON_DE_CAMPEONES_PATCHES.find((row) => row.year === year)?.standings,
      [{ placement: 'CHAMPION', clubName }]
    );
  }
});

test('两项独立、自然年外链齐全、只有冠亚军且不折半', () => {
  assert.notEqual(MEXICO_SUPERCOPA_MX_CODE, MEXICO_LIGA_MX_SUPERCUP_CODE);
  for (const [code, patches, suffix] of [
    [MEXICO_SUPERCOPA_MX_CODE, MEXICO_SUPERCOPA_MX_PATCHES, 'Supercopa_MX'],
    [MEXICO_LIGA_MX_SUPERCUP_CODE, MEXICO_LIGA_MX_SUPERCUP_PATCHES, 'Supercopa_de_la_Liga_MX']
  ] as const) {
    assert.equal(new Set(patches.map((row) => row.name)).size, patches.length);
    for (const row of patches) {
      assert.equal(row.competitionCode, code);
      assert.equal(row.name, String(row.year));
      assert.equal(row.season, row.name);
      assert.equal(row.externalUrl, `https://en.wikipedia.org/wiki/${row.year}_${suffix}`);
      assert.equal(row.quantity, 1);
      assert.equal(row.championShare, null);
      assert.equal(row.championGroupKey, null);
      assert.equal(row.standingMode, 'FINAL_ONLY');
      assert.ok(row.standings.every((s) => ['CHAMPION', 'RUNNER_UP'].includes(s.placement)));
    }
  }
});
