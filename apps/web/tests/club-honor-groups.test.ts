import assert from 'node:assert/strict';
import test from 'node:test';
import type { HonorGroupedRecord } from '../src/services/types/catalog';
import {
  mergeEnglishTopFlightGroups,
  mergeJapaneseHonorGroups
} from '../src/views/clubs/ClubDetailView/utils/honor-groups';

function group(
  code: string,
  years: Partial<Record<'CHAMPION' | 'RUNNER_UP' | 'THIRD_PLACE', string[]>>,
  lifecycleStatus: 'CURRENT' | 'DISCONTINUED' = 'CURRENT'
): HonorGroupedRecord {
  return {
    competition: {
      id: `${code}-id`,
      code,
      name: `${code}-name`,
      targetType: 'CLUB',
      scopeType: 'COUNTRY',
      category: '国内',
      level: '一级',
      lifecycleStatus
    },
    placements: Object.fromEntries(
      Object.entries(years).map(([placement, seasons]) => [
        placement,
        seasons.map((season) => ({
          id: `${code}-${placement}-${season}`,
          label: season,
          season,
          year: Number(season.slice(0, 4)),
          externalUrl: `https://example.com/${code}/${season}`
        }))
      ])
    )
  };
}

test('柏太阳神顶级、二级和联赛杯分别合并次数，年份升序并保留各来源链接', () => {
  const input = [
    group('JAPAN_J1_LEAGUE', {
      CHAMPION: ['2011'],
      RUNNER_UP: ['2025'],
      THIRD_PLACE: ['1999', '2000']
    }),
    group(
      'JAPAN_JSL_DIVISION_1',
      {
        CHAMPION: ['1972'],
        RUNNER_UP: ['1973'],
        THIRD_PLACE: ['1970', '1974', '1975', '1977', '1979']
      },
      'DISCONTINUED'
    ),
    group('JAPAN_EMPERORS_CUP', { CHAMPION: ['2012'] }),
    group('JAPAN_J2_LEAGUE', { CHAMPION: ['2010', '2019'], RUNNER_UP: ['2006'] }),
    group(
      'JAPAN_JSL_DIVISION_2',
      { CHAMPION: ['1990-91'], RUNNER_UP: ['1988-89'] },
      'DISCONTINUED'
    ),
    group('JAPAN_OLD_JFL', { RUNNER_UP: ['1992', '1994'] }, 'DISCONTINUED'),
    group('JAPAN_LEAGUE_CUP', { CHAMPION: ['1999', '2013'], RUNNER_UP: ['2020', '2025'] }),
    group('JAPAN_JSL_CUP', { CHAMPION: ['1976'], RUNNER_UP: ['1980'] }, 'DISCONTINUED')
  ];
  const snapshot = structuredClone(input);
  const merged = mergeJapaneseHonorGroups(input);
  assert.deepEqual(
    merged.map((row) => row.competition.code),
    ['JAPAN_TOP_FLIGHT', 'JAPAN_EMPERORS_CUP', 'JAPAN_SECOND_TIER', 'JAPAN_COMBINED_LEAGUE_CUP']
  );
  assert.deepEqual(
    merged[0].placements.CHAMPION?.map((row) => row.season),
    ['1972', '2011']
  );
  assert.deepEqual(
    merged[0].placements.RUNNER_UP?.map((row) => row.season),
    ['1973', '2025']
  );
  assert.equal(merged[0].placements.THIRD_PLACE?.length, 7);
  assert.deepEqual(
    merged[2].placements.CHAMPION?.map((row) => row.season),
    ['1990-91', '2010', '2019']
  );
  assert.deepEqual(
    merged[2].placements.RUNNER_UP?.map((row) => row.season),
    ['1988-89', '1992', '1994', '2006']
  );
  assert.deepEqual(
    merged[3].placements.CHAMPION?.map((row) => row.season),
    ['1976', '1999', '2013']
  );
  assert.deepEqual(
    merged[3].placements.RUNNER_UP?.map((row) => row.season),
    ['1980', '2020', '2025']
  );
  assert.deepEqual(
    merged[2].titleLinks?.map((row) => row.id),
    ['JAPAN_J2_LEAGUE-id', 'JAPAN_OLD_JFL-id', 'JAPAN_JSL_DIVISION_2-id']
  );
  const entries = (rows: HonorGroupedRecord[]) =>
    rows
      .flatMap((row) => Object.values(row.placements).flat())
      .sort((a, b) => a!.id.localeCompare(b!.id));
  assert.deepEqual(entries(merged), entries(input));
  assert.deepEqual(input, snapshot);
  assert.deepEqual(mergeJapaneseHonorGroups(merged), merged);
});

test('第二级任意两个阶段可合并，只有历史阶段时维持停办状态', () => {
  for (const codes of [
    ['JAPAN_J2_LEAGUE', 'JAPAN_OLD_JFL'],
    ['JAPAN_J2_LEAGUE', 'JAPAN_JSL_DIVISION_2'],
    ['JAPAN_OLD_JFL', 'JAPAN_JSL_DIVISION_2']
  ]) {
    const input = codes.map((code) =>
      group(code, { CHAMPION: ['1992'] }, code === 'JAPAN_J2_LEAGUE' ? 'CURRENT' : 'DISCONTINUED')
    );
    const merged = mergeJapaneseHonorGroups(input);
    assert.equal(merged.length, 1);
    assert.equal(merged[0].placements.CHAMPION?.length, 2);
    assert.equal(
      merged[0].competition.lifecycleStatus,
      codes.includes('JAPAN_J2_LEAGUE') ? 'CURRENT' : 'DISCONTINUED'
    );
  }
});

test('空荣誉、单一阶段和其他赛事保持原样，天皇杯与超级杯不合并', () => {
  assert.deepEqual(mergeJapaneseHonorGroups([]), []);
  for (const code of [
    'JAPAN_J1_LEAGUE',
    'JAPAN_JSL_DIVISION_1',
    'JAPAN_JSL_DIVISION_2',
    'JAPAN_OLD_JFL',
    'JAPAN_JSL_CUP'
  ]) {
    const input = [group(code, { CHAMPION: ['1972'] })];
    assert.deepEqual(mergeJapaneseHonorGroups(input), input);
  }
  const other = [
    group('JAPAN_EMPERORS_CUP', { CHAMPION: ['2012'] }),
    group('JAPAN_SUPER_CUP', { CHAMPION: ['2012'] })
  ];
  assert.deepEqual(mergeJapaneseHonorGroups(other), other);
});

test('现有英格兰新旧联赛合并及赛事入口不变', () => {
  const input = [
    group('ENGLAND_PREMIER_LEAGUE', { CHAMPION: ['2020'] }),
    group('ENGLAND_FIRST_DIVISION', { CHAMPION: ['1990'] }, 'DISCONTINUED')
  ];
  const [merged] = mergeEnglishTopFlightGroups(input);
  assert.equal(merged.competition.code, 'ENGLAND_TOP_FLIGHT');
  assert.equal(merged.competition.lifecycleStatus, 'CURRENT');
  assert.deepEqual(
    merged.placements.CHAMPION?.map((row) => row.season),
    ['1990', '2020']
  );
  assert.deepEqual(
    merged.titleLinks?.map((row) => row.id),
    ['ENGLAND_PREMIER_LEAGUE-id', 'ENGLAND_FIRST_DIVISION-id']
  );
});
