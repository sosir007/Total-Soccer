import type { AwardRecipientRecord } from './awards';
import type { LifecycleStatus, NamedRef } from './common';
import type { CompetitionStandingPlacement } from './competitions';

export interface HonorEditionRef {
  includeInStats?: boolean;
  id: string;
  name: string;
  season?: string | null;
  year?: number | null;
  host?: string | null;
  externalUrl?: string | null;
  remark?: string | null;
}

export interface HonorCompetitionRef {
  id: string;
  code: string;
  name: string;
  shortName?: string | null;
  externalUrl?: string | null;
  targetType: 'COUNTRY' | 'CLUB';
  scopeType: 'GLOBAL' | 'CONFEDERATION' | 'COUNTRY' | 'CUSTOM';
  category?: string | null;
  level?: string | null;
  format?: string | null;
  lifecycleStatus?: LifecycleStatus;
  enabled?: boolean;
  includeInStats?: boolean;
  sortOrder?: number;
  confederation?: NamedRef | null;
  country?: NamedRef | null;
  scopeConfederations?: Array<{ confederation: NamedRef }>;
  scopeCountries?: Array<{ country: NamedRef }>;
}

export interface HonorRecord {
  id: string;
  placement: CompetitionStandingPlacement;
  remark?: string | null;
  country?: NamedRef | null;
  club?: (NamedRef & { exists?: boolean }) | null;
  competition: HonorCompetitionRef;
  edition: HonorEditionRef;
  standings: Partial<Record<CompetitionStandingPlacement, NamedRef | null>>;
}

export interface HonorSummaryCounts {
  totalCount: number;
  championCount: number;
  runnerUpCount: number;
  thirdPlaceCount: number;
  fourthPlaceCount: number;
  semiFinalistCount: number;
  score?: number;
  details?: Partial<Record<CompetitionStandingPlacement, HonorSummaryDetail[]>>;
}

export interface HonorSummaryDetail {
  id: string;
  label: string;
  year?: number | null;
  season?: string | null;
  host?: string | null;
  externalUrl?: string | null;
  competitionId?: string | null;
  competitionName?: string | null;
  sourceName?: string | null;
  score?: number | null;
  placementScore?: number | null;
  qualityCoefficient?: number | null;
  conversionCoefficient?: number | null;
  combinationCoefficient?: number | null;
  ruleName?: string | null;
}

export interface TeamBonusHonorDetail {
  id: string;
  awardId: string;
  awardName: string;
  editionName: string;
  year?: number | null;
  season?: string | null;
  rank?: number | null;
  placement?: string | null;
  score: number;
  baseScore: number;
  coefficient: number;
  ruleName: string;
  externalUrl?: string | null;
  remark?: string | null;
  sourceName?: string | null;
}

export interface HonorSummaryCompetition extends HonorCompetitionRef {
  counts?: HonorSummaryCounts;
}

export interface HonorSummaryRow extends HonorSummaryCounts {
  id: string;
  uid: string;
  name: string;
  countryRef?: NamedRef | null;
  federationRef?: NamedRef | null;
  honorScore?: number | null;
  baseHonorScore?: number | null;
  bonusHonorScore?: number | null;
  bonusHonorDetails?: TeamBonusHonorDetail[];
  competitionStats: Record<string, HonorSummaryCounts>;
}

export interface HonorGroupedPlacementEntry {
  includeInStats?: boolean;
  id: string;
  label: string;
  year?: number | null;
  season?: string | null;
  host?: string | null;
  externalUrl?: string | null;
  sourceName?: string | null;
}

export interface HonorGroupedRecord {
  competition: HonorCompetitionRef;
  titleLinks?: Array<Pick<HonorCompetitionRef, 'id' | 'name'>>;
  placements: Partial<Record<CompetitionStandingPlacement, HonorGroupedPlacementEntry[]>>;
}

export type PlayerCareerType = 'CLUB' | 'COUNTRY';
export type PlayerTeamHonorSourceType = 'MANUAL' | 'CAREER_MATCH' | 'IMPORT';
export type PlayerTeamHonorStatus = 'CONFIRMED' | 'PENDING' | 'EXCLUDED';
export type PlayerCareerTeamRef = NamedRef & {
  exists?: boolean;
  federationRef?: NamedRef | null;
  countryRef?: (NamedRef & { shortName?: string | null }) | null;
};

export interface PlayerCareer {
  id: string;
  nationalTeamLevel?: 'SENIOR' | 'OLYMPIC';
  careerType: PlayerCareerType;
  clubId?: string | null;
  countryId?: string | null;
  startYear?: number | null;
  endYear?: number | null;
  startSeason?: string | null;
  endSeason?: string | null;
  appearances?: number | null;
  goals?: number | null;
  assists?: number | null;
  cleanSheets?: number | null;
  goalsConceded?: number | null;
  position?: string | null;
  positionGroup?: string | null;
  showInProfile: boolean;
  showInClubProfile?: boolean;
  isLoan: boolean;
  isRepresentative: boolean;
  isLegend: boolean;
  sortOrder: number;
  remark?: string | null;
  club?: PlayerCareerTeamRef | null;
  country?: PlayerCareerTeamRef | null;
}

export interface TeamHonorStandingOption {
  id: string;
  placement: CompetitionStandingPlacement;
  standingOrder: number;
  remark?: string | null;
  country?: PlayerCareerTeamRef | null;
  club?: PlayerCareerTeamRef | null;
  edition: HonorEditionRef & {
    competition: HonorCompetitionRef;
  };
}

export interface PlayerTeamHonor {
  id: string;
  playerId: string;
  standingId: string;
  careerId?: string | null;
  sourceType: PlayerTeamHonorSourceType;
  status: PlayerTeamHonorStatus;
  isScoring?: boolean;
  competitionChampionScore?: number | null;
  remark?: string | null;
  standing: TeamHonorStandingOption;
  career?: PlayerCareer | null;
}

export interface PlayerAwardRecipientGroupPayload {
  awardId: string;
  recipients: PlayerAwardRecipientPayload[];
}

export interface PlayerHonorPayload {
  name?: string;
  season?: string;
  score?: number | string | null;
  isScoring?: boolean | string | null;
  externalUrl?: string;
  remark?: string;
  sortOrder?: number | string | null;
}

export type PaSourceContext = Partial<
  Record<
    | 'reincarnationPa'
    | 'superDiamondPa'
    | 'websitePa'
    | 'doubaoPa'
    | 'dpPa'
    | 'yuanbaoPa'
    | 'qianwenPa'
    | 'geminiPa'
    | 'codexPa',
    { scope: 'UNKNOWN' | 'PEAK' | 'POTENTIAL' | 'CAREER'; url: string; note: string }
  >
>;

export interface PlayerPaEvaluationPayload {
  applySuggestedPa?: boolean;
  suggestedPa?: number | null;
  evidenceStatus?: 'UNREVIEWED' | 'PARTIAL' | 'VERIFIED';
  careerAssessment?: string;
  honorAssessment?: string;
  comparisonAssessment?: string;
  evaluationReason?: string;
  sourceContext?: PaSourceContext;
  pa?: number | string | null;
  initialPa?: number | string | null;
  reincarnationPa?: string;
  superDiamondPa?: string;
  websitePa?: string;
  doubaoPa?: string;
  dpPa?: string;
  yuanbaoPa?: string;
  qianwenPa?: string;
  geminiPa?: string;
  codexPa?: string;
  coreEvaluation?: string;
  playerPositioning?: string;
  teamContribution?: string;
}

export interface PlayerPaEvaluationRecord {
  suggestedPa?: number | null;
  evidenceStatus?: 'UNREVIEWED' | 'PARTIAL' | 'VERIFIED';
  careerAssessment?: string | null;
  honorAssessment?: string | null;
  comparisonAssessment?: string | null;
  evaluationReason?: string | null;
  sourceContext?: PaSourceContext | null;
  id: string;
  playerId: string;
  initialPa?: number | null;
  reincarnationPa?: string | null;
  superDiamondPa?: string | null;
  websitePa?: string | null;
  doubaoPa?: string | null;
  dpPa?: string | null;
  yuanbaoPa?: string | null;
  qianwenPa?: string | null;
  geminiPa?: string | null;
  codexPa?: string | null;
  coreEvaluation?: string | null;
  playerPositioning?: string | null;
  teamContribution?: string | null;
  createdAt?: string | number | null;
  updatedAt?: string | number | null;
}

export interface PlayerPaEvaluationRow {
  honorSummary?: {
    awardCount: number;
    teamHonorCount: number;
    achievementCount: number;
    personalAwardScore: number;
    teamHonorScore: number;
    achievementScore: number;
    totalScore: number;
  };
  id: string;
  uid: string;
  chineseName: string;
  englishName?: string | null;
  birthDate?: number | string | null;
  primaryRole?: string | null;
  positions?: string | null;
  country?: NamedRef | null;
  club?: (NamedRef & { exists?: boolean | null }) | null;
  pa?: number | null;
  evaluation?: PlayerPaEvaluationRecord | null;
}

export interface PlayerPaAdjustmentPayloadItem {
  playerId: string;
  pa?: number | string | null;
  remark?: string;
}

export interface PlayerPaAdjustmentBatchPayload {
  label?: string;
  remark?: string;
  items?: PlayerPaAdjustmentPayloadItem[];
}

export interface PlayerPaAdjustmentColumn {
  key: string;
  label: string;
  kind: 'initial' | 'batch';
  createdAt?: string | number | null;
}

export interface PlayerPaAdjustmentRow {
  id: string;
  uid: string;
  chineseName: string;
  englishName?: string | null;
  birthDate?: number | string | null;
  primaryRole?: string | null;
  positions?: string | null;
  country?: NamedRef | null;
  club?: (NamedRef & { exists?: boolean | null }) | null;
  initialPa?: number | null;
  currentPa?: number | null;
  values: Record<string, number | null>;
}

export interface PlayerPaAdjustmentResult {
  items: PlayerPaAdjustmentRow[];
  columns: PlayerPaAdjustmentColumn[];
  page: number;
  pageSize: number;
  total: number;
}

export interface CareerPeriodRange {
  startYear?: number | null;
  endYear?: number | null;
  startSeason?: string | null;
  endSeason?: string | null;
}

export interface CareerProfileLine {
  id: string;
  sourceCountries?: Array<{ id: string; name: string; uid: string }>;
  player: {
    id: string;
    uid: string;
    chineseName: string;
    englishName?: string | null;
    birthDate?: number | null;
    primaryRole?: string | null;
    positions?: string | null;
    pa?: number | null;
    externalUrl?: string | null;
  };
  position: string;
  positionGroup?: string | null;
  period?: string | null;
  careerPeriods?: CareerPeriodRange[];
  appearances?: number | null;
  goals?: number | null;
  assists?: number | null;
  cleanSheets?: number | null;
  goalsConceded?: number | null;
  isLegend?: boolean | null;
  remark?: string | null;
}

export interface CareerTimelineGroup {
  decade: string;
  items: CareerProfileLine[];
}

export interface LineupPositionGroup {
  position: string;
  items: CareerProfileLine[];
}

export interface PlayerListItem {
  id: string;
  uid: string;
  chineseName: string;
  englishName?: string | null;
  birthDate?: number | string | null;
  deathDate?: number | string | null;
  retirementDate?: number | string | null;
  retirementYear?: number | null;
  externalUrl?: string | null;
  primaryRole?: string | null;
  positions?: string | null;
  ca?: number | null;
  pa?: number | null;
  honorScore?: number | null;
  totalScore?: number | null;
  awardScore?: number | null;
  teamHonorScore?: number | null;
  achievementScore?: number | null;
  awardCount?: number | null;
  teamHonorCount?: number | null;
  achievementCount?: number | null;
  topAwardCount?: number | null;
  age?: number | null;
  height?: number | null;
  weight?: number | null;
  shirtNumber?: string | null;
  skinTone?: string | null;
  hairColor?: string | null;
  hairColorRef?: (NamedRef & { description?: string | null }) | null;
  ethnicity?: string | null;
  foot?: string | null;
  playerType?: string | null;
  confederation?: string | null;
  countryUid?: string | null;
  nationality?: string | null;
  representedCountry?: string | null;
  birthCityUid?: string | null;
  birthCity?: string | null;
  birthCountryId?: string | null;
  birthCityId?: string | null;
  clubUid?: string | null;
  primaryClub?: string | null;
  initialClubId?: string | null;
  initialClub?: string | null;
  clubs?: string | null;
  marketValue?: number | null;
  retired?: boolean | null;
  deceased?: boolean | null;
  databaseSource?: string | null;
  staffRoles?: string | null;
  achievement?: string | null;
  coreEvaluation?: string | null;
  remark?: string | null;
  country?: (NamedRef & { shortName?: string | null }) | null;
  birthCountry?: (NamedRef & { shortName?: string | null }) | null;
  birthCityRef?:
    | (NamedRef & { country?: (NamedRef & { shortName?: string | null }) | null })
    | null;
  nationalities?: Array<{
    country: NamedRef & { shortName?: string | null };
  }>;
  club?: (NamedRef & { exists: boolean }) | null;
  initialClubRef?: (NamedRef & { exists: boolean }) | null;
  confederationRef?: NamedRef | null;
  playerTypeRef?: NamedRef | null;
  ethnicityRef?: NamedRef | null;
  preferredFootRef?: NamedRef | null;
  careers?: PlayerCareer[];
  representativeClubCareer?: PlayerCareer | null;
  profileClubCareers?: PlayerCareer[];
  countryCareers?: PlayerCareer[];
  representativeClubName?: string | null;
  profileClubNames?: string[];
}

export type PlayerHonorListColumnKey =
  | 'worldAward'
  | 'continentalAward'
  | 'countryAward'
  | 'mediaAward'
  | 'worldCupTrophy'
  | 'worldCupAward'
  | 'continentalCupTrophy'
  | 'continentalCupAward'
  | 'continentalLeagueTrophy'
  | 'continentalLeagueAward'
  | 'domesticLeagueTrophy'
  | 'domesticLeagueAward'
  | 'domesticCupTrophy'
  | 'domesticCupAward'
  | 'otherCountryTrophy'
  | 'otherCountryAward'
  | 'otherClubTrophy'
  | 'otherClubAward'
  | 'achievement';

export type PlayerHonorSummaryScoreKey = PlayerHonorListColumnKey;

export interface PlayerHonorScoreDetail {
  label: string;
  competitionName?: string | null;
  placementLabel?: string | null;
  score: number;
  placementScore: number;
  qualityCoefficient: number;
  conversionCoefficient: number;
  editionShareCoefficient?: number | null;
  combinationCoefficient?: number | null;
  ruleName: string;
  externalUrl?: string | null;
  sourceName?: string | null;
}

export interface PlayerHonorSummaryColumn {
  key: PlayerHonorSummaryScoreKey;
  label: string;
  group: string;
  sourceType: 'AWARD' | 'TEAM' | 'ACHIEVEMENT';
}

export interface PlayerHonorSummaryRow {
  id: string;
  uid: string;
  chineseName: string;
  englishName?: string | null;
  pa?: number | null;
  primaryRole?: string | null;
  positions?: string | null;
  country?: NamedRef | null;
  club?: (NamedRef & { exists?: boolean | null }) | null;
  awardCount: number;
  teamHonorCount: number;
  achievementCount: number;
  awardScore: number;
  achievementScore: number;
  teamHonorScore: number;
  totalScore: number;
  scores: Record<PlayerHonorSummaryScoreKey, number>;
  scoreDetails: Record<PlayerHonorSummaryScoreKey, PlayerHonorScoreDetail[]>;
}

export interface PlayerHonorSummaryParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  confederationId?: string;
  countryId?: string;
  clubId?: string;
  position?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface PlayerPaEvaluationParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  confederationId?: string;
  countryId?: string;
  clubId?: string;
  position?: string;
}

export interface PlayerHonorSummaryResult {
  items: PlayerHonorSummaryRow[];
  columns: PlayerHonorSummaryColumn[];
  page: number;
  pageSize: number;
  total: number;
}

export interface PlayerHonorListColumn {
  key: PlayerHonorListColumnKey;
  label: string;
  group: string;
  sourceType: 'AWARD' | 'TEAM' | 'ACHIEVEMENT';
}

export interface PlayerHonorListCell {
  text: string;
  items: string[];
}

export interface PlayerHonorListRow {
  id: string;
  uid: string;
  chineseName: string;
  englishName?: string | null;
  birthDate?: string | number | null;
  pa?: number | null;
  primaryRole?: string | null;
  positions?: string | null;
  country?: NamedRef | null;
  club?: (NamedRef & { exists?: boolean | null }) | null;
  countryTeams: Array<{
    id?: string | null;
    name?: string | null;
    shortName?: string | null;
    federationRef?: NamedRef | null;
    period?: string | null;
  }>;
  trophyClubs: Array<{
    id?: string | null;
    name?: string | null;
    shortName?: string | null;
    federationRef?: NamedRef | null;
    countryRef?: NamedRef | null;
    period?: string | null;
  }>;
  awardCount: number;
  teamHonorCount: number;
  achievementCount: number;
  awardScore: number;
  achievementScore: number;
  teamHonorScore: number;
  totalScore: number;
  cells: Record<PlayerHonorListColumnKey, PlayerHonorListCell>;
}

export interface PlayerHonorListSummaryResult {
  items: PlayerHonorListRow[];
  columns: PlayerHonorListColumn[];
  page: number;
  pageSize: number;
  total: number;
}

export interface PlayerDetail extends PlayerListItem {
  birthDate?: number | string | null;
  deathDate?: number | string | null;
  shirtNumber?: string | null;
  skinTone?: string | null;
  hairColor?: string | null;
  ethnicity?: string | null;
  foot?: string | null;
  playerType?: string | null;
  confederation?: string | null;
  nationality?: string | null;
  representedCountry?: string | null;
  birthCity?: string | null;
  primaryClub?: string | null;
  initialClub?: string | null;
  clubs?: string | null;
  marketValue?: number | null;
  databaseSource?: string | null;
  staffRoles?: string | null;
  achievement?: string | null;
  remark?: string | null;
  hairColorRef?: NamedRef | null;
  personalHonors?: AwardRecipientRecord[];
  teamHonors?: PlayerTeamHonor[];
  honors?: PlayerHonor[];
  paEvaluation?: PlayerPaEvaluationRecord | null;
}

export interface PlayerHonor {
  id: string;
  playerId: string;
  name: string;
  score: number;
  isScoring: boolean;
  season?: string | null;
  externalUrl?: string | null;
  remark?: string | null;
  sortOrder: number;
  createdAt?: string | number | null;
  updatedAt?: string | number | null;
}

export interface CountryListItem {
  id: string;
  uid: string;
  name: string;
  englishName?: string | null;
  shortName?: string | null;
  externalUrl?: string | null;
  remark?: string | null;
  visibleInCatalog?: boolean | null;
  isHistorical?: boolean | null;
  detailRedirectCountryId?: string | null;
  detailRedirectCountry?: NamedRef | null;
  federation?: string | null;
  playerCount?: number | null;
  totalPa?: number | null;
  averagePa?: number | null;
  medalCount?: number | null;
  championCount?: number | null;
  runnerUpCount?: number | null;
  thirdPlaceCount?: number | null;
  fourthPlaceCount?: number | null;
  majorChampionCount?: number | null;
  honorScore?: number | null;
  baseHonorScore?: number | null;
  bonusHonorScore?: number | null;
  averageHonorScore?: number | null;
  federationRef?: NamedRef | null;
  _count?: {
    players: number;
    clubs: number;
  };
}

export type CountryDetail = CountryListItem & {
  honorRecords?: HonorRecord[];
  honorGroups?: HonorGroupedRecord[];
  bonusHonorDetails?: TeamBonusHonorDetail[];
  careerTimeline?: CareerTimelineGroup[];
  lineupByPosition?: LineupPositionGroup[];
};

export interface ClubListItem {
  id: string;
  uid: string;
  name: string;
  englishName?: string | null;
  shortName?: string | null;
  formerName?: string | null;
  alias?: string | null;
  externalUrl?: string | null;
  remark?: string | null;
  exists: boolean;
  visibleInCatalog: boolean;
  country?: string | null;
  federation?: string | null;
  playerCount?: number | null;
  totalPa?: number | null;
  averagePa?: number | null;
  lineupPlayerCount?: number | null;
  lineupTotalPa?: number | null;
  lineupAveragePa?: number | null;
  trophyCount?: number | null;
  championCount?: number | null;
  runnerUpCount?: number | null;
  thirdPlaceCount?: number | null;
  fourthPlaceCount?: number | null;
  honorScore?: number | null;
  baseHonorScore?: number | null;
  bonusHonorScore?: number | null;
  countryRef?: NamedRef | null;
  federationRef?: NamedRef | null;
  _count?: {
    players: number;
  };
}

export type ClubDetail = ClubListItem & {
  honorRecords?: HonorRecord[];
  honorGroups?: HonorGroupedRecord[];
  bonusHonorDetails?: TeamBonusHonorDetail[];
  seasonLinks?: ClubSeasonLinkGroup[];
  seasonCalendar?: Array<{ season: string | null; year: number | null }>;
  careerTimeline?: CareerTimelineGroup[];
  lineupByPosition?: LineupPositionGroup[];
  representativeLineupByPosition?: LineupPositionGroup[];
};

export interface ClubSeasonLinkGroup {
  decade: string;
  items: ClubSeasonLink[];
}

export interface ClubSeasonLink {
  id: string;
  year: number;
  season: string;
  externalUrl?: string | null;
  sourceName?: string | null;
  remark?: string | null;
  sortOrder?: number | null;
}

export interface ClubSeasonLinkPayload {
  season: string;
  externalUrl?: string | null;
  sourceName?: string | null;
  remark?: string | null;
}

export interface CountryHistory {
  id: string;
  uid: string;
  name: string;
  isHistorical: boolean;
  detailRedirectCountryId: string | null;
  successorCountries: NamedRef[];
  inheritedFromCountries: NamedRef[];
}

export interface CountryHistoryPayload {
  isHistorical: boolean;
  successorCountryIds: string[];
  detailRedirectCountryId: string | null;
}

export interface PlayerListParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  confederationId?: string;
  countryId?: string;
  clubId?: string;
  position?: string;
  playerTypeId?: string;
  minPa?: number;
  maxPa?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface TeamHonorStandingOptionParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  targetType?: 'COUNTRY' | 'CLUB';
  competitionId?: string;
  countryId?: string;
  clubId?: string;
}

export interface CountryListParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  confederationId?: string;
  includeHidden?: boolean;
  includeHistorical?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface CountryHonorListParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  competitionId?: string;
  placement?: CompetitionStandingPlacement;
  year?: number;
  countryId?: string;
}

export interface CountryHonorSummaryParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  competitionId?: string;
  countryId?: string;
  confederationId?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ClubListParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  confederationId?: string;
  countryId?: string;
  includeHidden?: boolean;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ClubHonorListParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  competitionId?: string;
  placement?: CompetitionStandingPlacement;
  year?: number;
  clubId?: string;
}

export interface ClubHonorSummaryParams {
  page?: number;
  pageSize?: number;
  keyword?: string;
  competitionId?: string;
  clubId?: string;
  confederationId?: string;
  countryId?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface HonorSummaryResult<TItem> {
  items: TItem[];
  competitions: HonorSummaryCompetition[];
  page: number;
  pageSize: number;
  total: number;
}

export interface CountryPayload {
  uid: string;
  name: string;
  englishName?: string;
  shortName?: string;
  confederationId?: string;
  externalUrl?: string;
  remark?: string;
  visibleInCatalog?: boolean;
}

export interface ClubPayload {
  uid: string;
  name: string;
  englishName?: string;
  shortName?: string;
  formerName?: string;
  alias?: string;
  countryId?: string;
  confederationId?: string;
  exists: boolean;
  visibleInCatalog?: boolean;
  externalUrl?: string;
  remark?: string;
}

export interface PlayerWorkshopPayload {
  requestId: string;
  player: PlayerPayload;
  references: { reincarnationPa: string; superDiamondPa: string; websitePa: string };
  sourceUids: { nation: string; city: string; club: string };
}

export interface PlayerPayload {
  uid: string;
  chineseName: string;
  englishName?: string;
  birthDate?: string | number;
  deathDate?: string | number | null;
  retirementDate?: string | number | null;
  retirementYear?: number | null;
  countryId?: string;
  nationalityIds?: string[];
  birthCountryId?: string;
  birthCityId?: string;
  clubId?: string;
  confederationId?: string;
  initialClubId?: string;
  primaryRole?: string;
  position?: string;
  positions?: string;
  clubHistoryIds?: string[];
  playerTypeId?: string;
  ethnicityId?: string;
  hairColorId?: string;
  preferredFootId?: string;
  foot?: string;
  pa?: number | null;
  ca?: number | null;
  height?: number | null;
  weight?: number | null;
  shirtNumber?: string;
  skinTone?: string;
  birthCityUid?: string;
  birthCity?: string;
  initialClub?: string;
  clubs?: string;
  marketValue?: number | null;
  retired?: boolean | null;
  deceased?: boolean | null;
  databaseSource?: string;
  staffRoles?: string;
  achievement?: string;
  externalUrl?: string;
  remark?: string;
  careers?: PlayerCareerPayload[];
}

export interface PlayerCareerPayload {
  id?: string;
  nationalTeamLevel?: 'SENIOR' | 'OLYMPIC';
  careerType: PlayerCareerType;
  clubId?: string | null;
  countryId?: string | null;
  startYear?: number | null;
  endYear?: number | null;
  startSeason?: string;
  endSeason?: string;
  appearances?: number | null;
  goals?: number | null;
  assists?: number | null;
  cleanSheets?: number | null;
  goalsConceded?: number | null;
  position?: string;
  positionGroup?: string;
  showInProfile?: boolean;
  showInClubProfile?: boolean;
  isLoan?: boolean;
  isRepresentative?: boolean;
  isLegend?: boolean;
  sortOrder?: number | null;
  remark?: string;
}

export interface SavePlayerCareersPayload {
  careers: PlayerCareerPayload[];
}

export interface PlayerAwardRecipientPayload {
  editionId?: string;
  rank?: number | null;
  placement?: string;
  externalUrl?: string;
  remark?: string;
}

export interface PlayerTeamHonorPayload {
  isScoring?: boolean;
  standingId?: string;
  careerId?: string | null;
  sourceType?: PlayerTeamHonorSourceType;
  status?: PlayerTeamHonorStatus;
  remark?: string;
}

export interface SavePlayerTeamHonorGroupPayload {
  originalHonorIds: string[];
  careerId: string | null;
  competitionId: string;
  honors: Array<PlayerTeamHonorPayload & { standingId: string }>;
}
