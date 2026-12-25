import type {
  CompetitionScopeType,
  CompetitionEditionStandingMode,
  CompetitionStandingPlacement,
  CompetitionTargetType,
  LifecycleStatus
} from '@prisma/client';

export interface CompetitionListQuery {
  page?: string;
  pageSize?: string;
  keyword?: string;
  honorRuleId?: string;
  targetType?: CompetitionTargetType;
  scopeType?: CompetitionScopeType;
  confederationId?: string;
  countryId?: string;
  category?: string;
  level?: string;
  lifecycleStatus?: LifecycleStatus;
  enabled?: string;
  includeInStats?: string;
}

export interface CreateCompetitionBody {
  code?: string;
  name?: string;
  englishName?: string;
  shortName?: string;
  alias?: string;
  externalUrl?: string;
  targetType?: CompetitionTargetType;
  scopeType?: CompetitionScopeType;
  category?: string;
  level?: string;
  format?: string;
  description?: string;
  dataComplete?: boolean;
  dataUpdatedAt?: string | Date | null;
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

export type UpdateCompetitionBody = CreateCompetitionBody;

export interface CreateCompetitionEditionBody {
  includeInStats?: boolean;
  name?: string;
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

export type UpdateCompetitionEditionBody = CreateCompetitionEditionBody;

export interface SaveCompetitionStandingsBody {
  standingMode?: CompetitionEditionStandingMode;
  standings?: Array<{
    id?: string;
    placement?: CompetitionStandingPlacement;
    standingOrder?: number | null;
    countryId?: string | null;
    clubId?: string | null;
    remark?: string | null;
  }>;
}

export interface SaveCompetitionResultsBody {
  editions: Array<CreateCompetitionEditionBody & SaveCompetitionStandingsBody & { id?: string }>;
  deletedEditionIds?: string[];
}
