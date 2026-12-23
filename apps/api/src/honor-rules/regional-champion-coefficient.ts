import { CompetitionStandingPlacement } from '@prisma/client';

export const REGIONAL_CHAMPION_SCORE_NOTE =
  '地区冠军仅展示，1941德国全国冠军另计，避免同季晋级体系重复计分';

export function regionalChampionCoefficient(
  competitionCode: string,
  year: number | null,
  placement: CompetitionStandingPlacement
) {
  // 仅处理已确认的快速1940-41头衔，不扩展到其他战时赛季或独立赛事双冠。
  return competitionCode === 'AUSTRIA_FOOTBALL_CHAMPIONSHIP' &&
    year === 1941 &&
    placement === CompetitionStandingPlacement.CHAMPION
    ? 0
    : 1;
}
