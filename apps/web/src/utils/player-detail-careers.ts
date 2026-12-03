import type { PlayerCareer, PlayerDetail } from '../services/types/catalog';
import { compareCareerStart } from './career-order';

export type PlayerDetailCareerRow = PlayerCareer & { periodText: string };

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
