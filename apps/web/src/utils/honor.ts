import type { HonorRecord } from '@/services/types/catalog';
import type { NamedRef } from '@/services/types/common';
import type { CompetitionStandingPlacement } from '@/services/types/competitions';

export const placementOptions: Array<{ label: string; value: CompetitionStandingPlacement }> = [
  { label: '冠军', value: 'CHAMPION' },
  { label: '亚军', value: 'RUNNER_UP' },
  { label: '季军', value: 'THIRD_PLACE' },
  { label: '殿军', value: 'FOURTH_PLACE' },
  { label: '四强', value: 'SEMI_FINALIST' }
];

export const placementLabels = Object.fromEntries(
  placementOptions.map((placement) => [placement.value, placement.label])
) as Record<CompetitionStandingPlacement, string>;

export function formatPlacement(value?: CompetitionStandingPlacement | null) {
  return value ? placementLabels[value] : '-';
}

export function formatHonorSubject(ref?: NamedRef | null) {
  return ref?.name ?? '-';
}

export function formatHonorEditionLabel(
  edition?: {
    season?: string | null;
    name?: string | null;
    year?: number | null;
    month?: number | null;
    remark?: string | null;
    competition?: { code?: string | null } | null;
  } | null
) {
  if (!edition) {
    return '-';
  }

  const period = normalizeHonorEditionLabel(
    edition.season || edition.name || (edition.year ? String(edition.year) : '-')
  );
  const tournamentName =
    edition.competition?.code === 'BRAZIL_SERIE_A' ? getBrazilTournamentName(edition) : '';
  const label = tournamentName ? `${edition.year ?? period} ${tournamentName}` : period;

  return edition.month ? `${label} ${edition.month}月` : label;
}

export function getBrazilTournamentName(edition: { name?: string | null; remark?: string | null }) {
  const text = `${edition.name ?? ''} ${edition.remark ?? ''}`;

  if (/Taça Brasil|塔萨巴西尔/.test(text)) {
    return 'Taça Brasil';
  }

  if (/Roberto Gomes Pedrosa|罗伯托-戈麦斯-佩德罗萨/.test(text)) {
    return text.includes('Taça de Prata')
      ? 'Torneio Roberto Gomes Pedrosa / Taça de Prata'
      : 'Torneio Roberto Gomes Pedrosa';
  }

  if (text.includes('Copa dos Campeões Estaduais')) {
    return 'Copa dos Campeões Estaduais';
  }

  return '';
}

export function formatHonorEdition(record: HonorRecord) {
  return formatHonorEditionLabel(record.edition);
}

export function getStandingName(record: HonorRecord, placement: CompetitionStandingPlacement) {
  return record.standings[placement]?.name ?? '-';
}

export function getStandingRef(record: HonorRecord, placement: CompetitionStandingPlacement) {
  return record.standings[placement] ?? null;
}

export function getCountryEntityLinkId(ref?: NamedRef | null) {
  if (!ref) {
    return null;
  }

  if (ref.isHistorical) {
    return ref.detailRedirectCountryId ?? null;
  }

  return ref.id;
}

export function shouldHideCountryLink(ref?: NamedRef | null) {
  return Boolean(ref?.isHistorical && !ref?.detailRedirectCountryId);
}

export function normalizeHonorEditionLabel(value: string) {
  return value.replace(/\s*年$/, '').replace(/^(\d{4})\s+\(([^)]+)\)$/, '$1 $2');
}
