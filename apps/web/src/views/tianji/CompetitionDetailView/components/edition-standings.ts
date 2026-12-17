import type { CompetitionEdition } from '../../../../services/types/competitions';
import type { PlacementField } from './types';

export function getEditionTableStanding(edition: CompetitionEdition, field: PlacementField) {
  const columns = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'];
  // 三组冠军仅在结果表中借用前三栏，原始名次仍供编辑、统计和计分使用。
  if (
    edition.standingMode === 'LEAGUE_TOP_THREE' &&
    edition.championShare === 3 &&
    edition.standings.length === 3 &&
    edition.standings.every((standing) => standing.placement === 'CHAMPION')
  ) {
    const index = columns.indexOf(field.placement);
    if (field.standingOrder || index < 0) return undefined;
    return [...edition.standings].sort((a, b) => a.standingOrder - b.standingOrder)[index];
  }
  return getEditionStanding(edition, field);
}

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
