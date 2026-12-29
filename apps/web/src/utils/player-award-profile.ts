import type { AwardListItem, AwardScopeType } from '../services/types/awards';
import type { PlayerCareer } from '../services/types/catalog';

export const GUERIN_SERIE_A_LINEUP_CODE = 'GUERIN_SPORTIVO_SERIE_A_TEAM_OF_THE_YEAR';
export const CORRIERE_SERIE_A_LINEUP_CODE = 'CORRIERE_DELLO_SPORT_SERIE_A_TEAM_OF_THE_YEAR';

type ProfileAward = Pick<AwardListItem, 'code' | 'scopeType'>;
export type PlayerAwardProfileScope = AwardScopeType | 'DOMESTIC';

export function isPlayerUruguayDomesticAward(award: ProfileAward) {
  return award.code === 'EL_PAIS_URUGUAY_DOMESTIC_PLAYER_OF_THE_YEAR';
}

export function isPlayerMediaLeagueLineup(award: ProfileAward) {
  return (
    award.scopeType === 'MEDIA' &&
    [GUERIN_SERIE_A_LINEUP_CODE, CORRIERE_SERIE_A_LINEUP_CODE].includes(award.code)
  );
}

export function isPlayerMediaExtraAward(
  award: Pick<AwardListItem, 'targetType' | 'scopeType' | 'category'>
) {
  return (
    award.targetType === 'PLAYER' &&
    award.scopeType === 'MEDIA' &&
    award.category?.trim() === '附加分'
  );
}

// Display placement is independent of the stored scoring scope.
export function getPlayerAwardProfileScope(award: ProfileAward): PlayerAwardProfileScope {
  if (isPlayerUruguayDomesticAward(award)) return 'DOMESTIC';
  if (award.scopeType === 'MEDIA') {
    if (award.code === 'BBC_AFRICAN_FOOTBALLER_OF_THE_YEAR') return 'CONFEDERATION';
    if (award.code === 'GUERIN_SPORTIVO_WORLD_TEAM_OF_THE_YEAR') return 'WORLD';
    if (['ONZE_TEAM_OF_THE_YEAR', 'ESM_TEAM_OF_THE_SEASON'].includes(award.code))
      return 'CONFEDERATION';
    if (isPlayerMediaLeagueLineup(award)) return 'LEAGUE';
  }

  return award.scopeType;
}

export function findPlayerJapanLeagueAwardCareer(
  year: number | null | undefined,
  careers: PlayerCareer[],
  countryId?: string | null
) {
  if (!year || !countryId) return null;
  const matches = careers.filter(
    (career) =>
      career.careerType === 'CLUB' &&
      career.club?.countryRef?.id === countryId &&
      year >= (career.startYear ?? Number.MAX_SAFE_INTEGER) &&
      year <= (career.endYear ?? Number.MAX_SAFE_INTEGER)
  );
  return matches.length === 1 ? matches[0] : null;
}

export function findPlayerMediaAwardCareer(
  award: ProfileAward,
  year: number | null | undefined,
  careers: PlayerCareer[],
  season?: string | null
) {
  if (award.scopeType === 'MEDIA' && award.code === CORRIERE_SERIE_A_LINEUP_CODE) {
    if (!season) return null;
    const matches = careers.filter(
      (career) =>
        career.careerType === 'CLUB' &&
        career.club?.id &&
        career.startSeason &&
        career.endSeason &&
        season >= career.startSeason &&
        season <= career.endSeason
    );
    return matches.length === 1 ? matches[0] : null;
  }

  if (award.scopeType !== 'MEDIA' || award.code !== GUERIN_SERIE_A_LINEUP_CODE || !year) {
    return null;
  }

  const matches = careers.filter(
    (career) =>
      career.careerType === 'CLUB' &&
      career.club?.id &&
      career.startYear !== null &&
      career.startYear !== undefined &&
      year >= career.startYear &&
      year <= (career.endYear ?? Number.MAX_SAFE_INTEGER)
  );

  return matches.length === 1 ? matches[0] : null;
}
