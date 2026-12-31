import { AFRICA_ASIA_SCOTLAND_CLUB_SEEDS as seeds } from './africa-asia-scotland-club-seeds.js';
import type { SeedClub, SeedCompetitionPatch } from '../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from './competition-metadata.js';

export type ExpansionScope = 'CAF' | 'AFC' | 'ALL' | '摩洛哥' | '苏格兰';

export function expansionClubs(scope: ExpansionScope): SeedClub[] {
  return seeds.filter(
    (row) => scope === 'ALL' || row.confederationCode === scope || row.countryName === scope
  );
}

export function expansionAliases(scope: ExpansionScope): Record<string, string> {
  const selected = new Set(expansionClubs(scope).map((row) => row.uid));
  return Object.fromEntries(
    seeds
      .filter((row) => selected.has(row.uid))
      .flatMap((row) => [row.name, ...(row.sourceNames ?? [])].map((name) => [name, row.name]))
  );
}

// Refresh only the newly admitted clubs; the independently checked legacy totals stay intact.
export function syncExpansionSources(options: {
  patches: SeedCompetitionPatch[];
  clubs?: SeedClub[];
  expected?: { editions: number; standings: number };
  counts?: Record<string, number[]>;
  displayCounts?: Record<string, number[]>;
  scores?: Record<string, number>;
  units?: number[];
  metadata: CompetitionDataMetadata;
}) {
  const { patches, clubs, expected, counts, displayCounts, scores, units, metadata } = options;
  const names = new Set(patches.flatMap((row) => row.standings.map((s) => s.clubName)));
  const added = seeds.filter((row) => names.has(row.name));
  if (clubs)
    for (const club of added) if (!clubs.some((row) => row.name === club.name)) clubs.push(club);
  const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE', 'FOURTH_PLACE'];
  const width = counts ? (Object.values(counts)[0]?.length ?? 2) : 2;
  if (counts)
    for (const club of added)
      counts[club.name] = placements.slice(0, width).map(
        (placement) =>
          patches
            .filter((row) => !displayCounts || row.includeInStats !== false)
            .flatMap((row) => row.standings)
            .filter((row) => row.clubName === club.name && row.placement === placement).length
      );
  if (displayCounts)
    for (const club of added)
      displayCounts[club.name] = placements
        .slice(0, width)
        .map(
          (placement) =>
            patches
              .flatMap((row) => row.standings)
              .filter((row) => row.clubName === club.name && row.placement === placement).length
        );
  if (scores && units)
    for (const club of added) {
      let value = 0;
      for (const edition of patches)
        for (const row of edition.standings) {
          if (row.clubName !== club.name || edition.includeInStats === false) continue;
          const index = placements.indexOf(row.placement);
          const share =
            index === 0
              ? (edition.championShare ?? 1)
              : index === 2 && edition.standingMode === 'DOUBLE_THIRD_PLACE'
                ? 2
                : 1;
          value += Math.round(((units[index] ?? 0) / share) * 100) / 100;
        }
      scores[club.name] = Math.round(value * 100) / 100;
    }
  if (expected) expected.standings = patches.reduce((sum, row) => sum + row.standings.length, 0);
  metadata.notes = (metadata.notes ?? []).map((note) =>
    /只关联|仅关联|本批仅|双方均未入库|均为库外/.test(note) ? '原始批次记录：' + note : note
  );
  metadata.notes.push(
    '本批新增球队按已核原始赛果补关联；仅补已入库赛事，不自动关联球员。当前数据共' +
      patches.length +
      '届、' +
      patches.reduce((sum, row) => sum + row.standings.length, 0) +
      '条名次。'
  );
}
