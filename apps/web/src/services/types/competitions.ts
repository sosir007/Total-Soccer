import type { HonorScoreEntry, LifecycleStatus, NamedRef } from './common';

export type CompetitionTargetType = 'COUNTRY' | 'CLUB';
export type CompetitionScopeType = 'GLOBAL' | 'CONFEDERATION' | 'COUNTRY' | 'CUSTOM';
export type CompetitionCategory = '国际' | '洲际' | '国内' | '其他';
export type CompetitionLevel = '一级' | '二级' | '三级' | '四级';
export type CompetitionFormat = '联赛' | '杯赛' | '其他';
export type CompetitionStandingPlacement =
  | 'CHAMPION'
  | 'RUNNER_UP'
  | 'THIRD_PLACE'
  | 'FOURTH_PLACE'
  | 'SEMI_FINALIST';
export type CompetitionEditionStandingMode =
  | 'THIRD_PLACE_MATCH'
  | 'SEMI_FINALISTS'
  | 'FINAL_ONLY'
  | 'LEAGUE_TOP_THREE'
  | 'DOUBLE_THIRD_PLACE';

export interface CompetitionListParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  honorRuleId?: string;
  targetType?: CompetitionTargetType;
  scopeType?: CompetitionScopeType;
  confederationId?: string;
  countryId?: string;
  category?: CompetitionCategory;
  level?: CompetitionLevel;
  lifecycleStatus?: LifecycleStatus;
  enabled?: string;
}

export interface CompetitionListItem {
  id: string;
  code: string;
  name: string;
  englishName?: string | null;
  shortName?: string | null;
  alias?: string | null;
  externalUrl?: string | null;
  targetType: CompetitionTargetType;
  scopeType: CompetitionScopeType;
  category?: string | null;
  level?: string | null;
  format?: string | null;
  description?: string | null;
  dataComplete: boolean;
  dataUpdatedAt?: string | null;
  dataRemark?: string | null;
  confederationId?: string | null;
  countryId?: string | null;
  lifecycleStatus: LifecycleStatus;
  enabled: boolean;
  includeInStats: boolean;
  score?: number | null;
  scoreDescription?: string | null;
  sortOrder: number;
  confederation?: NamedRef | null;
  country?: NamedRef | null;
  scopeConfederations?: Array<{ confederation: NamedRef }>;
  scopeCountries?: Array<{ country: NamedRef }>;
  _count?: {
    editions: number;
  };
}

export interface CompetitionStanding {
  id: string;
  placement: CompetitionStandingPlacement;
  standingOrder: number;
  countryId?: string | null;
  clubId?: string | null;
  remark?: string | null;
  country?:
    | (NamedRef & {
        visibleInCatalog?: boolean | null;
        isHistorical?: boolean | null;
        detailRedirectCountryId?: string | null;
        detailRedirectCountry?: NamedRef | null;
      })
    | null;
  club?: NamedRef | null;
}

export interface CompetitionEdition {
  includeInStats?: boolean;
  id: string;
  name: string;
  season?: string | null;
  year?: number | null;
  quantity?: number | null;
  championGroupKey?: string | null;
  championShare?: number | null;
  standingMode: CompetitionEditionStandingMode;
  host?: string | null;
  externalUrl?: string | null;
  remark?: string | null;
  standings: CompetitionStanding[];
}

export interface CompetitionDetail extends CompetitionListItem {
  editions: CompetitionEdition[];
  scoreBreakdown?: HonorScoreEntry[];
}

export interface CreateCompetitionPayload {
  code: string;
  name: string;
  englishName?: string;
  shortName?: string;
  alias?: string;
  externalUrl?: string;
  targetType: CompetitionTargetType;
  scopeType: CompetitionScopeType;
  category?: string;
  level?: string;
  format?: string;
  description?: string;
  dataComplete?: boolean;
  dataUpdatedAt?: string | null;
  dataRemark?: string;
  confederationId?: string;
  confederationIds?: string[];
  countryId?: string;
  countryIds?: string[];
  lifecycleStatus?: LifecycleStatus;
  enabled?: boolean;
  includeInStats?: boolean;
  sortOrder?: number;
}

export interface CreateCompetitionEditionPayload {
  includeInStats?: boolean;
  name: string;
  season?: string;
  year?: number | null;
  quantity?: number | null;
  championShare?: number | null;
  championGroupKey?: string | null;
  standingMode?: CompetitionEditionStandingMode;
  host?: string;
  externalUrl?: string;
  remark?: string;
}

export interface SaveCompetitionStandingsPayload {
  standingMode?: CompetitionEditionStandingMode;
  standings: Array<{
    id?: string;
    placement: CompetitionStandingPlacement;
    standingOrder?: number | null;
    countryId?: string | null;
    clubId?: string | null;
    remark?: string | null;
  }>;
}

export interface SaveCompetitionResultsPayload {
  editions: Array<
    CreateCompetitionEditionPayload & SaveCompetitionStandingsPayload & { id?: string }
  >;
  deletedEditionIds?: string[];
}
