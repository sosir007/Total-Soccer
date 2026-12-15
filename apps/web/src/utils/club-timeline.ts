import type {
  CareerPeriodRange,
  CareerProfileLine,
  CareerTimelineGroup
} from '../services/types/catalog';

export type SeasonBasis = 'season' | 'year';
export type SeasonPresence = 'confirmed' | 'boundary' | 'none';

type Interval = { start: number; end: number };

type SeasonRecord = { season?: string | null };
export type TimelineCalendar = {
  links: SeasonRecord[];
  leagues: SeasonRecord[];
  country?: string | null;
};

function calendarEntries(records: SeasonRecord[]) {
  return records.flatMap((record) => {
    // Accept split-season labels such as "1979 Nacional", but not career ranges.
    const token = record.season
      ?.trim()
      .match(/^(\d{4}(?:[-\u2013/](?:\d{4}|\d{2}))?)(?=\s|$)/)?.[1];
    const parsed = parseSeason(token);
    return parsed
      ? [{ year: parsed.start, basis: parsed.crossYear ? ('season' as const) : ('year' as const) }]
      : [];
  });
}

export function getTimelineBases(calendar: TimelineCalendar, year: number): SeasonBasis[] {
  const links = calendarEntries(calendar.links);
  const leagues = calendarEntries(calendar.leagues);
  const decade = Math.floor(year / 10);
  const sources = [
    links.filter((entry) => entry.year === year),
    leagues.filter((entry) => entry.year === year),
    links.filter((entry) => Math.floor(entry.year / 10) === decade),
    leagues.filter((entry) => Math.floor(entry.year / 10) === decade)
  ];
  const entries = sources.find((items) => items.length);
  if (entries) return [...new Set(entries.map((entry) => entry.basis))];
  // A national default chooses the initial view only, never proves an unknown season.
  const annualDefault = [
    '巴西',
    '阿根廷',
    '美国',
    '加拿大',
    '日本',
    '韩国',
    '中国',
    '瑞典',
    '挪威',
    '芬兰',
    '冰岛'
  ];
  return annualDefault.includes(calendar.country ?? '') ? ['year', 'season'] : ['season', 'year'];
}

export function buildTimelineCalendarYears(
  players: CareerProfileLine[],
  calendar: TimelineCalendar,
  seasonOnly = false
) {
  if (seasonOnly)
    return {
      season: buildSeasonYears(players, 'season', true),
      year: buildSeasonYears(players, 'year', true)
    };
  return {
    season: buildSeasonYears(players, 'season').filter((year) =>
      getTimelineBases(calendar, year).includes('season')
    ),
    year: buildSeasonYears(players, 'year').filter((year) =>
      getTimelineBases(calendar, year).includes('year')
    )
  };
}

function parseSeason(value?: string | null) {
  const match = value?.trim().match(/^(\d{4})(?:[-\u2013/](\d{2}|\d{4}))?$/);
  if (!match) return null;
  const start = Number(match[1]);
  let end = match[2]
    ? match[2].length === 2
      ? Math.floor(start / 100) * 100 + Number(match[2])
      : Number(match[2])
    : start;
  if (match[2]?.length === 2 && end < start) end += 100;
  if (end < start || end > start + 1) return null;
  return { start, end, crossYear: end > start };
}

function validYear(value?: number | null): value is number {
  return Number.isInteger(value) && Number(value) >= 1800 && Number(value) <= 2200;
}

function intervalOf(period: CareerPeriodRange, seasonOnly = false): Interval | null {
  const first = parseSeason(period.startSeason);
  const last = parseSeason(period.endSeason);
  if (seasonOnly && (!first || !last)) return null;
  const start = first?.start ?? period.startYear;
  const end = last ? last.end + (last.crossYear ? 0 : 1) : period.endYear;
  if (!validYear(start) || !validYear(end) || end < start) return null;
  return { start, end: end === start ? start + 1 : end };
}

function unionIntervals(intervals: Interval[]): Interval[] {
  const merged: Interval[] = [];
  for (const interval of [...intervals].sort((a, b) => a.start - b.start)) {
    const previous = merged.at(-1);
    if (previous && interval.start <= previous.end)
      previous.end = Math.max(previous.end, interval.end);
    else merged.push({ ...interval });
  }
  return merged;
}

export function collectTimelinePlayers(groups: CareerTimelineGroup[]): CareerProfileLine[] {
  const players = new Map<string, CareerProfileLine>();
  for (const item of groups.flatMap((group) => group.items)) {
    const previous = players.get(item.player.id);
    if (!previous)
      players.set(item.player.id, { ...item, careerPeriods: [...(item.careerPeriods ?? [])] });
    else previous.careerPeriods!.push(...(item.careerPeriods ?? []));
  }
  return [...players.values()];
}

export function buildServiceDecades(
  players: CareerProfileLine[],
  seasonOnly = false
): CareerTimelineGroup[] {
  const buckets = new Map<number, CareerProfileLine[]>();
  const unknown: CareerProfileLine[] = [];
  for (const player of players) {
    const intervals = unionIntervals(
      (player.careerPeriods ?? [])
        .map((period) => intervalOf(period, seasonOnly))
        .filter((value): value is Interval => value !== null)
    );
    if (!intervals.length) {
      unknown.push(player);
      continue;
    }
    const weights = new Map<number, number>();
    for (const interval of intervals) {
      for (let decade = Math.floor(interval.start / 10) * 10; decade < interval.end; decade += 10) {
        const overlap = Math.max(
          0,
          Math.min(interval.end, decade + 10) - Math.max(interval.start, decade)
        );
        weights.set(decade, (weights.get(decade) ?? 0) + overlap);
      }
    }
    let selected = [...weights.entries()].filter(([, duration]) => duration >= 3);
    if (!selected.length)
      selected = [...weights.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, 1);
    for (const [decade] of selected) {
      const items = buckets.get(decade) ?? [];
      items.push(player);
      buckets.set(decade, items);
    }
  }
  const groups = [...buckets.entries()]
    .sort(([a], [b]) => a - b)
    .map(([decade, items]) => ({
      decade: `${decade}-${decade + 9}`,
      items: sortTimelinePlayers(items, seasonOnly)
    }));
  if (unknown.length)
    groups.push({ decade: '效力年代待补', items: sortTimelinePlayers(unknown, seasonOnly) });
  return groups;
}

export function sortTimelinePlayers(players: CareerProfileLine[], seasonOnly = false) {
  const firstYear = (item: CareerProfileLine) =>
    Math.min(
      ...(item.careerPeriods ?? [])
        .map((period) => intervalOf(period, seasonOnly))
        .filter((p): p is Interval => p !== null)
        .map((p) => p.start)
    );
  return [...players].sort((a, b) => {
    const left = firstYear(a);
    const right = firstYear(b);
    return (
      (left === right ? 0 : left - right) ||
      (b.player.pa ?? 0) - (a.player.pa ?? 0) ||
      a.player.chineseName.localeCompare(b.player.chineseName, 'zh-CN')
    );
  });
}

export function getSeasonPresence(
  player: CareerProfileLine,
  year: number,
  basis: SeasonBasis,
  seasonOnly = false
): SeasonPresence {
  let boundary = false;
  for (const period of player.careerPeriods ?? []) {
    const first = parseSeason(period.startSeason);
    const last = parseSeason(period.endSeason);
    if (seasonOnly) {
      if (
        !first ||
        !last ||
        !validYear(first.start) ||
        !validYear(last.end) ||
        first.start > last.start
      )
        continue;
      if (
        basis === 'season' ? !first.crossYear || !last.crossYear : first.crossYear || last.crossYear
      )
        continue;
      if (year >= first.start && year <= last.start) return 'confirmed';
      continue;
    }
    const start = first?.start ?? period.startYear;
    const end = last?.start ?? period.endYear;
    if (!validYear(start) || !validYear(end) || end < start) continue;
    if (basis === 'season') {
      const earliest = first?.crossYear ? start : start - 1;
      if (year < earliest || year > end) continue;
      const startCertain = year >= start;
      const endCertain = last?.crossYear ? year <= end : year < end;
      if (startCertain && endCertain) return 'confirmed';
      boundary = true;
    } else {
      const firstYear = first && !first.crossYear ? first.start : (period.startYear ?? start);
      const lastYear = last && !last.crossYear ? last.end : (period.endYear ?? last?.end ?? end);
      if (year < firstYear || year > lastYear) continue;
      return 'confirmed';
    }
  }
  return boundary ? 'boundary' : 'none';
}

export function buildSeasonYears(
  players: CareerProfileLine[],
  basis: SeasonBasis,
  seasonOnly = false
) {
  const ranges = players.flatMap((player) =>
    (player.careerPeriods ?? []).flatMap((period) => {
      if (!intervalOf(period, seasonOnly)) return [];
      const first = parseSeason(period.startSeason);
      const last = parseSeason(period.endSeason);
      if (seasonOnly) return first && last ? [{ start: first.start, end: last.start }] : [];
      const start = (
        basis === 'year' && first?.crossYear
          ? (period.startYear ?? first.start)
          : (first?.start ?? period.startYear)
      )!;
      const end = (last?.start ?? period.endYear)!;
      return [
        {
          start: start - (basis === 'season' && !first?.crossYear ? 1 : 0),
          end:
            basis === 'year'
              ? last && !last.crossYear
                ? last.end
                : (period.endYear ?? last?.end ?? end)
              : end
        }
      ];
    })
  );
  if (!ranges.length) return [];
  const start = Math.min(...ranges.map((range) => range.start));
  const end = Math.max(...ranges.map((range) => range.end));
  return Array.from({ length: end - start + 1 }, (_, index) => start + index)
    .filter((year) =>
      players.some((player) => getSeasonPresence(player, year, basis, seasonOnly) !== 'none')
    )
    .reverse();
}

export function groupTimelineSeasons(years: number[]) {
  const groups = new Map<number, number[]>();
  for (const year of [...new Set(years)].sort((a, b) => a - b)) {
    const decade = Math.floor(year / 10) * 10;
    const items = groups.get(decade) ?? [];
    items.push(year);
    groups.set(decade, items);
  }
  return [...groups.entries()].map(([decade, items]) => ({ decade, years: items }));
}

export function formatTimelineSeason(year: number, basis: SeasonBasis) {
  return basis === 'year' ? String(year) : `${year}-${String(year + 1).slice(-2)}`;
}

export function formatTimelinePeriod(player: CareerProfileLine) {
  const periods = (player.careerPeriods ?? []).map((period) => {
    const start = period.startYear ?? parseSeason(period.startSeason)?.start;
    const end = period.endYear ?? parseSeason(period.endSeason)?.end;
    if (!validYear(start) || !validYear(end) || end < start) return null;
    if (start === end) return String(start);
    return `${start}-${String(end).slice(-2)}`;
  });
  if (!periods.length || periods.some((period) => period === null)) return player.period;
  return [...new Set(periods)].join('、');
}

export function groupTimelinePositions(players: CareerProfileLine[], positionOrder: string[]) {
  const groups = new Map<string, CareerProfileLine[]>();
  for (const player of players) {
    const position = player.position.trim().toUpperCase() || '未分组';
    const items = groups.get(position) ?? [];
    items.push({ ...player, period: formatTimelinePeriod(player) });
    groups.set(position, items);
  }
  return [...new Set([...positionOrder, ...groups.keys()])]
    .filter((position) => groups.has(position))
    .map((position) => ({ position, items: groups.get(position)! }));
}
