import type { PlayerCareer, PlayerDetail } from '../services/types/catalog';
import { compareCareerStart } from './career-order';

export type PlayerDetailCareerRow = PlayerCareer & { periodText: string };

export interface PlayerCareerSummary {
  period: string;
  appearances: number | null;
  goals: number | null;
  assists: number | null;
  cleanSheets: number | null;
  goalsConceded: number | null;
}

export function summarizePlayerCareerSpells(careers: readonly PlayerCareer[]): PlayerCareerSummary {
  const uniqueCareers = [...new Map(careers.map((career) => [career.id, career])).values()];
  const periods = uniqueCareers.sort(compareCareerStart).map(formatPlayerCareerPeriod);

  return {
    period: [...new Set(periods.filter((period) => period !== '-'))].join('、'),
    appearances: sumNullable(uniqueCareers.map((career) => career.appearances)),
    goals: sumNullable(uniqueCareers.map((career) => career.goals)),
    assists: sumNullable(uniqueCareers.map((career) => career.assists)),
    cleanSheets: sumNullable(uniqueCareers.map((career) => career.cleanSheets)),
    goalsConceded: sumNullable(uniqueCareers.map((career) => career.goalsConceded))
  };
}

export function formatPlayerCareerStats(
  career: Pick<PlayerCareer, 'appearances' | 'goals' | 'assists' | 'cleanSheets' | 'goalsConceded'>,
  isGoalkeeper: boolean
) {
  const stats = isGoalkeeper
    ? [career.appearances, career.cleanSheets, career.goalsConceded]
    : [career.appearances, career.goals, ...((career.assists ?? 0) > 0 ? [career.assists] : [])];
  if (stats.every((value) => value === null || value === undefined)) return '';

  const labels = isGoalkeeper ? ['场次', '零封', '失球'] : ['场次', '进球', '助攻'];
  return stats.map((value, index) => `${labels[index]} ${value ?? '-'}`).join(' / ');
}

export function isGoalkeeperPosition(position?: string | null) {
  const normalized = (position ?? '').trim().toUpperCase();
  return (
    normalized === 'GK' ||
    normalized.includes('GOALKEEPER') ||
    normalized.includes('门将') ||
    normalized.includes('守门')
  );
}

function sumNullable(values: Array<number | null | undefined>) {
  const validValues = values.filter(
    (value): value is number => value !== null && value !== undefined
  );
  return validValues.length ? validValues.reduce((total, value) => total + value, 0) : null;
}

export function buildPlayerDetailCareers(
  player: Pick<
    PlayerDetail,
    'careers' | 'profileClubCareers' | 'countryCareers' | 'primaryRole' | 'positions'
  >
): PlayerDetailCareerRow[] {
  const visibleCareers = [...(player.profileClubCareers ?? []), ...(player.countryCareers ?? [])];
  const clubFlags = new Map<string, { isRepresentative: boolean; isLegend: boolean }>();

  for (const career of player.careers ?? visibleCareers) {
    const clubId = career.club?.id ?? career.clubId;
    if (career.careerType !== 'CLUB' || !clubId) continue;

    const previous = clubFlags.get(clubId);
    clubFlags.set(clubId, {
      isRepresentative: Boolean(previous?.isRepresentative || career.isRepresentative),
      isLegend: Boolean(previous?.isLegend || career.isLegend)
    });
  }

  return visibleCareers.sort(compareCareerStart).map((career) => {
    const clubId = career.club?.id ?? career.clubId;
    const flags = career.careerType === 'CLUB' && clubId ? clubFlags.get(clubId) : undefined;

    return {
      ...career,
      ...flags,
      isLoan: career.careerType === 'CLUB' && career.isLoan === true,
      periodText: formatPlayerCareerPeriod(career),
      position:
        [career.position, career.positionGroup, player.primaryRole, player.positions]
          .map((value) => value?.trim())
          .find(Boolean) ?? null
    };
  });
}

export function formatPlayerCareerPeriod(
  career: Pick<PlayerCareer, 'startYear' | 'endYear' | 'startSeason' | 'endSeason'>
) {
  const values = [career.startYear ?? career.startSeason, career.endYear ?? career.endSeason]
    .filter((value) => value !== null && value !== undefined && value !== '')
    .map((value) => String(value).replace(/[–—]/g, '-'));

  return [...new Set(values)].join(' - ') || '-';
}
