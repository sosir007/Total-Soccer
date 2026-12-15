import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { CareerPeriodRange, CareerProfileLine } from '../src/services/types/catalog';
import {
  buildSeasonYears,
  buildTimelineCalendarYears,
  buildServiceDecades,
  collectTimelinePlayers,
  formatTimelinePeriod,
  formatTimelineSeason,
  getSeasonPresence,
  getTimelineBases,
  groupTimelinePositions,
  groupTimelineSeasons
} from '../src/utils/club-timeline';

function player(id: string, periods: CareerPeriodRange[]): CareerProfileLine {
  return { id, player: { id, uid: id, chineseName: id }, position: 'DC', careerPeriods: periods };
}

function decades(periods: CareerPeriodRange[]) {
  return buildServiceDecades([player('test', periods)]).map((group) => group.decade);
}

test('俱乐部仅按明确赛季生成名单，不回退年份或推测边界', () => {
  const item = player('strict', [
    { startYear: 1900, endYear: 2100, startSeason: '1999-00', endSeason: '2001-02' }
  ]);
  assert.equal(getSeasonPresence(item, 1998, 'season', true), 'none');
  assert.equal(getSeasonPresence(item, 1999, 'season', true), 'confirmed');
  assert.equal(getSeasonPresence(item, 2001, 'season', true), 'confirmed');
  assert.equal(getSeasonPresence(item, 2002, 'season', true), 'none');
  assert.equal(getSeasonPresence(item, 1999, 'year', true), 'none');
  assert.deepEqual(buildSeasonYears([item], 'season', true), [2001, 2000, 1999]);
  assert.deepEqual(
    buildServiceDecades([item], true).map((g) => g.decade),
    ['2000-2009']
  );
  const missing = player('missing', [{ startYear: 1960, endYear: 1978 }]);
  assert.equal(getSeasonPresence(missing, 1960, 'season', true), 'none');
  assert.deepEqual(buildSeasonYears([missing], 'season', true), []);
  assert.equal(buildServiceDecades([missing], true)[0].decade, '效力年代待补');
});

test('自然年起止均包含，俱乐部赛季不受无关赛季资料过滤', () => {
  const natural = player('natural', [
    { startYear: 1950, endYear: 1980, startSeason: '1956', endSeason: '1974' }
  ]);
  assert.equal(getSeasonPresence(natural, 1955, 'year', true), 'none');
  assert.equal(getSeasonPresence(natural, 1956, 'year', true), 'confirmed');
  assert.equal(getSeasonPresence(natural, 1974, 'year', true), 'confirmed');
  assert.equal(getSeasonPresence(natural, 1975, 'year', true), 'none');
  assert.equal(getSeasonPresence(natural, 1956, 'season', true), 'none');
  const years = buildTimelineCalendarYears(
    [natural],
    { links: [{ season: '1974-75' }], leagues: [] },
    true
  );
  assert.deepEqual(years.season, []);
  assert.equal(years.year.length, 19);
});

test('同队多段经历各按自身赛季口径，不填平离队间隔', () => {
  const item = player('spells', [
    { startSeason: '1981', endSeason: '1981' },
    { startSeason: '1995-96', endSeason: '1997-98' }
  ]);
  const years = buildTimelineCalendarYears([item], { links: [], leagues: [] }, true);
  assert.deepEqual(years, { year: [1981], season: [1997, 1996, 1995] });
  assert.equal(getSeasonPresence(item, 1990, 'season', true), 'none');
  assert.equal(getSeasonPresence(item, 1981, 'season', true), 'none');
});

test('calendar bases use actual seasons before national defaults and ignore career ranges', () => {
  assert.deepEqual(
    getTimelineBases({ links: [{ season: '1974' }], leagues: [], country: '巴西' }, 1974),
    ['year']
  );
  assert.deepEqual(
    getTimelineBases({ links: [], leagues: [{ season: '1988-89' }], country: '意大利' }, 1988),
    ['season']
  );
  assert.deepEqual(
    getTimelineBases({ links: [], leagues: [{ season: '2010-11' }], country: '俄罗斯' }, 2010),
    ['season']
  );
  assert.deepEqual(getTimelineBases({ links: [], leagues: [], country: '巴西' }, 1974), [
    'year',
    'season'
  ]);
  assert.deepEqual(
    getTimelineBases({ links: [{ season: '1960-78' }], leagues: [], country: '意大利' }, 1960),
    ['season', 'year']
  );
  assert.deepEqual(
    getTimelineBases({ links: [], leagues: [{ season: '1999–2000' }], country: '威尔士' }, 1999),
    ['season']
  );
});

test('Argentine split seasons and historical calendar changes are resolved by year', () => {
  const calendar = {
    links: [],
    leagues: [
      { season: '1979 Metropolitano' },
      { season: '1979 Nacional' },
      { season: '1985' },
      { season: '1985-86' },
      { season: '1986-87' }
    ],
    country: '阿根廷'
  };
  assert.deepEqual(getTimelineBases(calendar, 1979), ['year']);
  assert.deepEqual(getTimelineBases(calendar, 1985), ['year', 'season']);
  assert.deepEqual(getTimelineBases(calendar, 1986), ['season']);
  const years = buildTimelineCalendarYears(
    [player('test', [{ startYear: 1979, endYear: 1987 }])],
    calendar
  );
  assert.ok(years.year.includes(1979));
  assert.ok(!years.season.includes(1979));
  assert.ok(years.year.includes(1985) && years.season.includes(1985));
  assert.ok(!years.year.includes(1986));
  assert.ok(years.season.includes(1986));
});

test('club season links override league evidence without creating seasons outside careers', () => {
  const calendar = { links: [{ season: '1974' }], leagues: [{ season: '1974-75' }] };
  const years = buildTimelineCalendarYears(
    [player('test', [{ startYear: 1974, endYear: 1974 }])],
    calendar
  );
  assert.deepEqual(years.year, [1974]);
  assert.deepEqual(years.season, []);
  assert.deepEqual(buildTimelineCalendarYears([], calendar), { year: [], season: [] });
});

test('season lineup follows lineup positions, hides empty positions and preserves other roles', () => {
  const players = ['GK', 'AMC', 'ST', 'DL', 'WBL', 'AMC'].map((position, index) => ({
    ...player(String(index), [{ startYear: 1960, endYear: 1978 }]),
    position
  }));
  const groups = groupTimelinePositions(players, [
    'ST',
    'AML',
    'AMC',
    'AMR',
    'MC',
    'DMC',
    'DL',
    'DC',
    'DR',
    'GK'
  ]);
  assert.deepEqual(
    groups.map((group) => group.position),
    ['ST', 'AMC', 'DL', 'GK', 'WBL']
  );
  assert.equal(groups[1].items.length, 2);
  assert.equal(groups[0].items[0].period, '1960-78');
  assert.equal(players[0].period, undefined);
  assert.deepEqual(groupTimelinePositions([], ['ST', 'AML']), []);
});

test('long service appears in every meaningful decade', () => {
  assert.deepEqual(decades([{ startYear: 1960, endYear: 1978 }]), ['1960-1969', '1970-1979']);
});

test('short service in one decade is never hidden', () => {
  assert.deepEqual(decades([{ startYear: 1981, endYear: 1982 }]), ['1980-1989']);
  assert.deepEqual(decades([{ startYear: 1981, endYear: 1981 }]), ['1980-1989']);
});

test('minor cross-decade overlap is hidden, with longest/earliest fallback', () => {
  assert.deepEqual(decades([{ startYear: 1978, endYear: 1986 }]), ['1980-1989']);
  assert.deepEqual(decades([{ startYear: 1988, endYear: 1992 }]), ['1980-1989']);
  assert.deepEqual(decades([{ startYear: 1989, endYear: 1992 }]), ['1990-1999']);
});

test('multiple spells preserve gaps and overlapping records do not inflate weight', () => {
  assert.deepEqual(
    decades([
      { startYear: 1981, endYear: 1982 },
      { startYear: 1995, endYear: 1997 }
    ]),
    ['1990-1999']
  );
  assert.deepEqual(
    decades([
      { startYear: 1978, endYear: 1986 },
      { startYear: 1978, endYear: 1979 }
    ]),
    ['1980-1989']
  );
  const item = player('boca', [
    { startYear: 1981, endYear: 1982 },
    { startYear: 1995, endYear: 1997 }
  ]);
  assert.equal(getSeasonPresence(item, 1990, 'season'), 'none');
});

test('missing and invalid dates are visible as undated, without guessed seasons', () => {
  assert.deepEqual(decades([{}]), ['效力年代待补']);
  assert.deepEqual(decades([{ startYear: 1990 }]), ['效力年代待补']);
  assert.deepEqual(decades([{ startYear: 1995, endYear: 1990 }]), ['效力年代待补']);
  assert.deepEqual(buildSeasonYears([player('unknown', [{}])], 'season'), []);
});

test('calendar-year boundaries are uncertain for cross-year seasons', () => {
  const item = player('facchetti', [{ startYear: 1960, endYear: 1978 }]);
  assert.equal(getSeasonPresence(item, 1977, 'season'), 'confirmed');
  assert.equal(getSeasonPresence(item, 1978, 'season'), 'boundary');
  assert.equal(getSeasonPresence(item, 1959, 'season'), 'boundary');
  assert.equal(getSeasonPresence(item, 1979, 'season'), 'none');
  assert.equal(getSeasonPresence(item, 1978, 'year'), 'confirmed');
});

test('explicit season endpoints take precedence over numeric year fields', () => {
  const item = player('exact', [
    { startYear: 1999, endYear: 2000, startSeason: '1999-00', endSeason: '2000-01' }
  ]);
  assert.equal(getSeasonPresence(item, 1999, 'season'), 'confirmed');
  assert.equal(getSeasonPresence(item, 2000, 'season'), 'confirmed');
  assert.equal(getSeasonPresence(item, 1998, 'season'), 'none');
  assert.equal(getSeasonPresence(item, 2001, 'season'), 'none');
  assert.deepEqual(buildSeasonYears([item], 'season'), [2000, 1999]);
});

test('verified club spells exclude adjacent non-service seasons and preserve compact years', () => {
  for (const period of [
    { startYear: 1960, endYear: 1978, startSeason: '1960-61', endSeason: '1977-78' },
    { startYear: 1988, endYear: 1992, startSeason: '1988-89', endSeason: '1991-92' },
    { startYear: 1977, endYear: 1997, startSeason: '1977-78', endSeason: '1996-97' },
    { startYear: 1990, endYear: 1999, startSeason: '1990-91', endSeason: '1998-99' },
    { startYear: 1999, endYear: 2001, startSeason: '1999-00', endSeason: '2000-01' },
    { startYear: 2001, endYear: 2005, startSeason: '2001-02', endSeason: '2004-05' },
    { startYear: 2005, endYear: 2011, startSeason: '2005-06', endSeason: '2010-11' },
    { startYear: 1962, endYear: 1973, startSeason: '1962-63', endSeason: '1972-73' }
  ]) {
    const item = player('verified', [period]);
    const first = period.startYear;
    const last = period.endYear - 1;
    assert.equal(formatTimelinePeriod(item), `${first}-${String(period.endYear).slice(-2)}`);
    assert.equal(getSeasonPresence(item, first - 1, 'season'), 'none');
    assert.equal(getSeasonPresence(item, first, 'season'), 'confirmed');
    assert.equal(getSeasonPresence(item, last, 'season'), 'confirmed');
    assert.equal(getSeasonPresence(item, last + 1, 'season'), 'none');
    assert.deepEqual(
      buildSeasonYears([item], 'season'),
      Array.from({ length: last - first + 1 }, (_, index) => last - index)
    );
  }
});

test('compact timeline periods preserve separate spells and cross-century years', () => {
  assert.equal(
    formatTimelinePeriod(
      player('spells', [
        { startYear: 1981, endYear: 1982 },
        { startYear: 1995, endYear: 1997 }
      ])
    ),
    '1981-82、1995-97'
  );
  assert.equal(
    formatTimelinePeriod(player('century', [{ startSeason: '1999-00', endSeason: '2001-02' }])),
    '1999-02'
  );
  assert.equal(
    formatTimelinePeriod(player('redondo', [{ startYear: 1994, endYear: 2000 }])),
    '1994-00'
  );
  assert.equal(formatTimelinePeriod({ ...player('unknown', [{}]), period: '1960-' }), '1960-');
});

test('Maradona Boca spells retain 1997-98 but do not invent calendar-year appearances', () => {
  const item = player('maradona', [
    { startYear: 1981, endYear: 1982, startSeason: '1981', endSeason: '1981' },
    { startYear: 1995, endYear: 1997, startSeason: '1995-96', endSeason: '1997-98' }
  ]);
  assert.equal(getSeasonPresence(item, 1981, 'year'), 'confirmed');
  assert.equal(getSeasonPresence(item, 1982, 'year'), 'none');
  assert.equal(getSeasonPresence(item, 1994, 'season'), 'none');
  assert.equal(getSeasonPresence(item, 1997, 'season'), 'confirmed');
  assert.equal(getSeasonPresence(item, 1998, 'season'), 'none');
  assert.equal(getSeasonPresence(item, 1997, 'year'), 'confirmed');
  assert.equal(getSeasonPresence(item, 1998, 'year'), 'none');
  assert.deepEqual(buildSeasonYears([item], 'year'), [1997, 1996, 1995, 1981]);
  assert.equal(formatTimelinePeriod(item), '1981-82、1995-97');
});

test('verified Maradona, Lampard and Gerrard cross-year boundaries are exact', () => {
  for (const [startYear, endYear, startSeason, endSeason] of [
    [1982, 1984, '1982-83', '1983-84'],
    [1984, 1991, '1984-85', '1990-91'],
    [1992, 1993, '1992-93', '1992-93'],
    [1995, 2001, '1995-96', '2000-01'],
    [2001, 2014, '2001-02', '2013-14'],
    [2014, 2015, '2014-15', '2014-15'],
    [1998, 2015, '1998-99', '2014-15']
  ] as const) {
    const item = player('verified', [{ startYear, endYear, startSeason, endSeason }]);
    assert.equal(getSeasonPresence(item, startYear - 1, 'season'), 'none');
    assert.equal(getSeasonPresence(item, startYear, 'season'), 'confirmed');
    assert.equal(getSeasonPresence(item, endYear - 1, 'season'), 'confirmed');
    assert.equal(getSeasonPresence(item, endYear, 'season'), 'none');
  }
});

test('Law, Brehme and Shearer verified spells handle mid-season arrivals and cup-only final seasons', () => {
  for (const [startYear, endYear, startSeason, endSeason] of [
    [1956, 1960, '1956-57', '1959-60'],
    [1960, 1961, '1959-60', '1960-61'],
    [1961, 1962, '1961-62', '1961-62'],
    [1973, 1974, '1973-74', '1974-75'],
    [1980, 1981, '1980-81', '1980-81'],
    [1981, 1986, '1981-82', '1985-86'],
    [1986, 1988, '1986-87', '1987-88'],
    [1992, 1993, '1992-93', '1992-93'],
    [1993, 1998, '1993-94', '1997-98'],
    [1988, 1992, '1987-88', '1991-92'],
    [1992, 1996, '1992-93', '1995-96'],
    [1996, 2006, '1996-97', '2005-06']
  ] as const) {
    const item = player('verified', [{ startYear, endYear, startSeason, endSeason }]);
    const first = Number(startSeason.slice(0, 4));
    const last = Number(endSeason.slice(0, 4));
    assert.equal(getSeasonPresence(item, first - 1, 'season'), 'none');
    assert.equal(getSeasonPresence(item, first, 'season'), 'confirmed');
    assert.equal(getSeasonPresence(item, last, 'season'), 'confirmed');
    assert.equal(getSeasonPresence(item, last + 1, 'season'), 'none');
    assert.deepEqual(
      buildSeasonYears([item], 'season'),
      Array.from({ length: last - first + 1 }, (_, index) => last - index)
    );
  }
  const law = player('law', [
    { startYear: 1960, endYear: 1961, startSeason: '1959-60', endSeason: '1960-61' },
    { startYear: 1973, endYear: 1974, startSeason: '1973-74', endSeason: '1974-75' }
  ]);
  assert.equal(formatTimelinePeriod(law), '1960-61、1973-74');
  assert.equal(getSeasonPresence(law, 1965, 'season'), 'none');
  assert.equal(getSeasonPresence(law, 1975, 'year'), 'none');
  const shearer = player('shearer', [
    { startYear: 1988, endYear: 1992, startSeason: '1987-88', endSeason: '1991-92' }
  ]);
  assert.equal(formatTimelinePeriod(shearer), '1988-92');
  assert.equal(getSeasonPresence(shearer, 1987, 'year'), 'none');
});

test('Zamora verified seasons include early friendlies without extending later spells', () => {
  const espanyol = player('zamora', [
    { startYear: 1916, endYear: 1919, startSeason: '1915-16', endSeason: '1918-19' },
    { startYear: 1922, endYear: 1930, startSeason: '1922-23', endSeason: '1929-30' }
  ]);
  assert.equal(getSeasonPresence(espanyol, 1914, 'season'), 'none');
  assert.equal(getSeasonPresence(espanyol, 1915, 'season'), 'confirmed');
  assert.equal(getSeasonPresence(espanyol, 1918, 'season'), 'confirmed');
  assert.equal(getSeasonPresence(espanyol, 1919, 'season'), 'none');
  assert.equal(getSeasonPresence(espanyol, 1922, 'season'), 'confirmed');
  assert.equal(getSeasonPresence(espanyol, 1929, 'season'), 'confirmed');
  assert.equal(getSeasonPresence(espanyol, 1930, 'season'), 'none');
  assert.equal(formatTimelinePeriod(espanyol), '1916-19、1922-30');
  for (const [startYear, endYear, startSeason, endSeason] of [
    [1919, 1922, '1918-19', '1921-22'],
    [1930, 1936, '1930-31', '1935-36']
  ] as const) {
    const item = player('zamora', [{ startYear, endYear, startSeason, endSeason }]);
    const first = Number(startSeason.slice(0, 4));
    const last = Number(endSeason.slice(0, 4));
    assert.equal(getSeasonPresence(item, first - 1, 'season'), 'none');
    assert.equal(getSeasonPresence(item, first, 'season'), 'confirmed');
    assert.equal(getSeasonPresence(item, last, 'season'), 'confirmed');
    assert.equal(getSeasonPresence(item, last + 1, 'season'), 'none');
    assert.equal(formatTimelinePeriod(item), `${startYear}-${String(endYear).slice(-2)}`);
  }
});

test('natural-year seasons and multiple records produce one player per group', () => {
  const item = player('calendar', [{ startSeason: '2011', endSeason: '2012' }]);
  assert.equal(getSeasonPresence(item, 2011, 'year'), 'confirmed');
  assert.equal(getSeasonPresence(item, 2012, 'year'), 'confirmed');
  const combined = collectTimelinePlayers([{ decade: '1940-1949', items: [item, item] }]);
  assert.equal(combined.length, 1);
  assert.equal(buildServiceDecades(combined)[0].items.length, 1);
  assert.equal(formatTimelineSeason(1999, 'season'), '1999-00');
  assert.equal(formatTimelineSeason(2011, 'year'), '2011');
});

test('season navigation hides empty years between spells and groups by starting decade', () => {
  const item = player('spells', [
    { startYear: 1981, endYear: 1982 },
    { startYear: 1995, endYear: 1997 }
  ]);
  const years = buildSeasonYears([item], 'season');
  assert.ok(!years.includes(1990));
  assert.equal(getSeasonPresence(item, 1990, 'season'), 'none');
  const groups = groupTimelineSeasons(years);
  assert.deepEqual(
    groups.map((group) => group.decade),
    [1980, 1990]
  );
  assert.deepEqual(groups[0].years, [1980, 1981, 1982]);
  assert.deepEqual(groupTimelineSeasons([1971, 1970, 1970, 1980]), [
    { decade: 1970, years: [1970, 1971] },
    { decade: 1980, years: [1980] }
  ]);
});
