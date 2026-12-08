import type { CompetitionEdition } from '../../../../services/types/competitions';
import type { PlacementField } from './types';

export function getEditionStanding(
  edition: Pick<CompetitionEdition, 'standingMode' | 'standings'>,
  field: PlacementField
) {
  if (field.placement === 'THIRD_PLACE') {
    const isShared = edition.standingMode === 'DOUBLE_THIRD_PLACE';
    const hasSingleThird = ['THIRD_PLACE_MATCH', 'LEAGUE_TOP_THREE'].includes(edition.standingMode);
    if (field.standingOrder ? !isShared : !hasSingleThird) return undefined;
  }
  if (field.placement === 'FOURTH_PLACE' && edition.standingMode !== 'THIRD_PLACE_MATCH') {
    return undefined;
  }
  if (field.placement === 'SEMI_FINALIST' && edition.standingMode !== 'SEMI_FINALISTS') {
    return undefined;
  }

  const exact = edition.standings.find(
    (item) => item.placement === field.placement && item.standingOrder === field.standingOrder
  );
  if (exact) return exact;

  // 仅在该届允许的列内兼容旧数据，不跨名次口径回填其他列。
  if (field.standingOrder === 1) {
    return edition.standings.find(
      (item) => item.placement === field.placement && !item.standingOrder
    );
  }
  if (field.standingOrder === 0) {
    return edition.standings.find((item) => item.placement === field.placement);
  }
  return undefined;
}
