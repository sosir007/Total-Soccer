import assert from 'node:assert/strict';
import test from 'node:test';
import type { HonorGroupedRecord } from '../src/services/types/catalog';
import {
  mergeEnglishTopFlightGroups,
  mergeJapaneseHonorGroups,
  mergeSwedishTopFlightGroups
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

test('AIK历史锦标赛与瑞超合并为12冠17亚12季，保留原始年份、来源及两个赛事入口', () => {
  const league = group('SWEDEN_ALLSVENSKAN', {
    CHAMPION: ['1931-32', '1936-37', '1992', '1998', '2009', '2018'],
    RUNNER_UP: [
      '1930-31',
      '1934-35',
      '1935-36',
      '1938-39',
      '1946-47',
      '1972',
      '1974',
      '1986',
      '1999',
      '2006',
      '2011',
      '2013',
      '2016',
      '2017',
      '2021'
    ],
    THIRD_PLACE: [
      '1940-41',
      '1943-44',
      '1947-48',
      '1954-55',
      '1963',
      '1965',
      '1993',
      '2000',
      '2001',
      '2014',
      '2015',
      '2024'
    ]
  });
  const history = group(
    'SWEDEN_FOOTBALL_CHAMPIONSHIP',
    {
      CHAMPION: ['1900', '1901', '1911', '1914', '1916', '1923'],
      RUNNER_UP: ['1898', '1917']
    },
    'DISCONTINUED'
  );
  const cup = group('SWEDEN_CUP', { CHAMPION: ['2009'] });
  const second = group('SWEDEN_SUPERETTAN', { CHAMPION: ['2005'] });
  const superCup = group('SWEDEN_SUPER_CUP', { CHAMPION: ['2010'] }, 'DISCONTINUED');
  const input = [league, history, cup, second, superCup];
  const snapshot = structuredClone(input);
  const merged = mergeSwedishTopFlightGroups(input);
  assert.deepEqual(
    merged.map((g) => g.competition.code),
    ['SWEDEN_TOP_FLIGHT', 'SWEDEN_CUP', 'SWEDEN_SUPERETTAN', 'SWEDEN_SUPER_CUP']
  );
  assert.equal(merged[0].competition.lifecycleStatus, 'CURRENT');
  assert.equal(merged[0].competition.shortName, '瑞典顶级联赛');
  assert.deepEqual(
    (['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'] as const).map((p) => merged[0].placements[p]?.length),
    [12, 17, 12]
  );
  assert.deepEqual(
    merged[0].placements.CHAMPION?.map((e) => e.season),
    [
      '1900',
      '1901',
      '1911',
      '1914',
      '1916',
      '1923',
      '1931-32',
      '1936-37',
      '1992',
      '1998',
      '2009',
      '2018'
    ]
  );
  assert.deepEqual(
    merged[0].placements.RUNNER_UP?.slice(0, 2).map((e) => e.season),
    ['1898', '1917']
  );
  assert.deepEqual(
    merged[0].titleLinks?.map((link) => link.id),
    ['SWEDEN_ALLSVENSKAN-id', 'SWEDEN_FOOTBALL_CHAMPIONSHIP-id']
  );
  const entries = (rows: HonorGroupedRecord[]) =>
    rows
      .flatMap((g) => Object.values(g.placements).flat())
      .sort((a, b) => a!.id.localeCompare(b!.id));
  assert.deepEqual(entries(merged), entries(input));
  assert.deepEqual(input, snapshot);
  assert.deepEqual(mergeSwedishTopFlightGroups(merged), merged);
});

test('瑞典空数据和单阶段维持原样，输入顺序相反时仍保留现行状态及固定赛事入口顺序', () => {
  assert.deepEqual(mergeSwedishTopFlightGroups([]), []);
  for (const code of [
    'SWEDEN_ALLSVENSKAN',
    'SWEDEN_FOOTBALL_CHAMPIONSHIP',
    'SWEDEN_SUPERETTAN',
    'SWEDEN_CUP'
  ]) {
    const input = [group(code, { CHAMPION: ['1900'] }, 'DISCONTINUED')];
    assert.deepEqual(mergeSwedishTopFlightGroups(input), input);
  }
  const [merged] = mergeSwedishTopFlightGroups([
    group('SWEDEN_FOOTBALL_CHAMPIONSHIP', { CHAMPION: ['1900'] }, 'DISCONTINUED'),
    group('SWEDEN_ALLSVENSKAN', { CHAMPION: ['2018'] })
  ]);
  assert.equal(merged.competition.lifecycleStatus, 'CURRENT');
  assert.deepEqual(
    merged.titleLinks?.map((link) => link.id),
    ['SWEDEN_ALLSVENSKAN-id', 'SWEDEN_FOOTBALL_CHAMPIONSHIP-id']
  );
  assert.deepEqual(
    merged.placements.CHAMPION?.map((e) => e.season),
    ['1900', '2018']
  );
});
