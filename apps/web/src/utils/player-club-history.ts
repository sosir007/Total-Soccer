import type { PlayerCareer, PlayerCareerTeamRef, PlayerListItem } from '../services/types/catalog';
import { compareCareerStart } from './career-order';

export function getPlayerClubHistoryClubs(careers: readonly PlayerCareer[] = []) {
  const clubs = new Map<string, PlayerCareerTeamRef>();
  const visibleCareers = careers
    .filter(
      (career) => career.careerType === 'CLUB' && (career.showInClubProfile ?? career.showInProfile)
    )
    .sort(compareCareerStart);

  for (const { club } of visibleCareers) {
    if (club?.id && !clubs.has(club.id)) {
      clubs.set(club.id, club);
    }
  }

  return [...clubs.values()];
}

export function getPlayerClubHistoryNames(
  player: Pick<PlayerListItem, 'careers' | 'profileClubNames' | 'clubs'>
) {
  if (player.careers?.length) {
    return getPlayerClubHistoryClubs(player.careers).map((club) => club.name);
  }

  return player.profileClubNames ?? (player.clubs ? [player.clubs] : []);
}
