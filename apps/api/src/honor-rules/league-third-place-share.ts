import {
  CompetitionEditionStandingMode,
  CompetitionStandingPlacement,
  CompetitionTargetType
} from '@prisma/client';

export function leagueThirdPlaceShareCoefficient(
  competition: {
    targetType: CompetitionTargetType;
    category: string | null;
    format: string | null;
  },
  placement: CompetitionStandingPlacement,
  standingMode: CompetitionEditionStandingMode
) {
  // 届次口径确定共有两支季军，即使库内只录入其中一队，也按一半计分。
  return competition.targetType === CompetitionTargetType.CLUB &&
    competition.category === '国内' &&
    competition.format === '联赛' &&
    standingMode === CompetitionEditionStandingMode.DOUBLE_THIRD_PLACE &&
    placement === CompetitionStandingPlacement.THIRD_PLACE
    ? 0.5
    : 1;
}
