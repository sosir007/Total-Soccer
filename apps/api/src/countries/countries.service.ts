import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  AwardScopeType,
  AwardTargetType,
  CompetitionStandingPlacement,
  CompetitionTargetType,
  HonorRuleConversionType,
  HonorRulePlacementScope,
  PlayerCareerType,
  Prisma
} from '@prisma/client';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { resolvePagination, toInteger } from '../common/pagination.js';
import { PrismaService } from '../database/prisma.service.js';
import { competitionScaleCoefficient } from '../honor-rules/competition-scale-coefficient.js';
import type {
  CountryHonorListQuery,
  CountryHonorSummaryQuery,
  CountryListQuery,
  CountryPayload,
  CountryHistoryPayload
} from './countries.types.js';
import {
  EVENT_TEAM_BONUS_COMPETITION_CODES,
  resolveTeamBonusScore
} from '../honor-rules/team-bonus-scoring.js';

const COUNTRY_REF_SELECT = {
  id: true,
  uid: true,
  name: true,
  externalUrl: true,
  visibleInCatalog: true,
  isHistorical: true,
  detailRedirectCountryId: true,
  detailRedirectCountry: {
    select: {
      id: true,
      uid: true,
      name: true,
      externalUrl: true
    }
  }
} satisfies Prisma.CountrySelect;

const COUNTRY_INCLUDE = {
  detailRedirectCountry: {
    select: {
      id: true,
      uid: true,
      name: true,
      externalUrl: true
    }
  },
  federationRef: {
    select: {
      id: true,
      uid: true,
      name: true,
      code: true
    }
  },
  _count: {
    select: {
      players: true,
      clubs: true
    }
  }
} satisfies Prisma.CountryInclude;

const COUNTRY_HONOR_INCLUDE = {
  country: {
    select: COUNTRY_REF_SELECT
  },
  edition: {
    include: {
      competition: {
        include: {
          confederation: {
            select: {
              id: true,
              uid: true,
              name: true,
              code: true
            }
          },
          country: {
            select: COUNTRY_REF_SELECT
          },
          scopeConfederations: {
            include: {
              confederation: {
                select: {
                  id: true,
                  uid: true,
                  name: true,
                  code: true
                }
              }
            }
          },
          scopeCountries: {
            include: {
              country: {
                select: COUNTRY_REF_SELECT
              }
            }
          },
          editions: {
            select: {
              year: true,
              quantity: true,
              championShare: true
            }
          }
        }
      },
      standings: {
        orderBy: { placement: 'asc' },
        include: {
          country: {
            select: COUNTRY_REF_SELECT
          }
        }
      }
    }
  }
} satisfies Prisma.CompetitionStandingInclude;

type CountryHonorRecord = Prisma.CompetitionStandingGetPayload<{
  include: typeof COUNTRY_HONOR_INCLUDE;
}>;
type CountryHonorCompetition = CountryHonorRecord['edition']['competition'];
type HonorSummaryRule = Prisma.HonorRuleGetPayload<{ include: { coefficients: true } }>;
type HonorSummaryScoreDetail = {
  score: number;
  placementScore: number;
  qualityCoefficient: number;
  conversionCoefficient: number;
  ruleName: string;
};
type HonorSummaryCounts = {
  totalCount: number;
  championCount: number;
  runnerUpCount: number;
  thirdPlaceCount: number;
  fourthPlaceCount: number;
  semiFinalistCount: number;
  score: number;
  details: Record<
    CompetitionStandingPlacement,
    Array<{
      id: string;
      label: string;
      year: number | null;
      season: string | null;
      host: string | null;
      externalUrl: string | null;
      competitionId: string;
      competitionName: string;
      sourceName?: string | null;
      score: number;
      placementScore: number;
      qualityCoefficient: number;
      conversionCoefficient: number;
      ruleName: string;
    }>
  >;
};
type TeamBonusHonorDetail = {
  id: string;
  awardId: string;
  awardName: string;
  editionName: string;
  year: number | null;
  season: string | null;
  rank: number | null;
  placement: string | null;
  score: number;
  baseScore: number;
  coefficient: number;
  ruleName: string;
  externalUrl: string | null;
  remark: string | null;
  sourceName?: string | null;
};
type CountryHonorSummarySortKey = 'totalCount' | 'championCount' | 'bonusHonorScore' | 'honorScore';

const PROFILE_PLAYER_SELECT = {
  id: true,
  uid: true,
  chineseName: true,
  englishName: true,
  birthDate: true,
  primaryRole: true,
  positions: true,
  pa: true,
  externalUrl: true
} satisfies Prisma.PlayerSelect;

const PROFILE_CAREER_INCLUDE = {
  player: { select: PROFILE_PLAYER_SELECT },
  country: { select: { id: true, name: true, uid: true } }
} satisfies Prisma.PlayerCareerInclude;
type CountryProfileCareer = Prisma.PlayerCareerGetPayload<{
  include: typeof PROFILE_CAREER_INCLUDE;
}>;

type CountryCareerTimelineLine = {
  id: string;
  player: Prisma.PlayerGetPayload<{ select: typeof PROFILE_PLAYER_SELECT }>;
  position: string;
  positionGroup?: string | null;
  period: string | null;
  careerPeriods: Array<{
    startYear: number | null;
    endYear: number | null;
    startSeason: string | null;
    endSeason: string | null;
  }>;
  appearances?: number | null;
  goals?: number | null;
  assists?: number | null;
  cleanSheets?: number | null;
  goalsConceded?: number | null;
  remark?: string | null;
  sourceCountries: Array<{ id: string; name: string; uid: string }>;
};

@Injectable()
export class CountriesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly catalogStats: CatalogStatsService
  ) {}

  async findAll(query: CountryListQuery) {
    const pagination = resolvePagination(query);
    const where = this.buildWhere(query);
    const orderBy = this.buildOrderBy(query);

    const items = await this.prisma.country.findMany({
      where,
      include: COUNTRY_INCLUDE,
      orderBy
    });
    const uniqueItems = this.dedupeCountriesByUid(items);
    const computedItems = await this.attachComputedStats(uniqueItems);
    const sortedItems = this.shouldSortComputedStats(query.sortBy)
      ? this.sortComputedStats(computedItems, query)
      : computedItems;

    return {
      items: sortedItems.slice(pagination.skip, pagination.skip + pagination.take),
      page: pagination.page,
      pageSize: pagination.pageSize,
      total: sortedItems.length
    };
  }

  async findOne(id: string) {
    const country = await this.prisma.country.findFirst({
      where: {
        OR: [{ id }, ...(id.trim() && id !== '-' ? [{ uid: id }] : [])]
      },
      include: COUNTRY_INCLUDE
    });

    if (!country) {
      throw new NotFoundException('国家不存在。');
    }

    const canonicalCountry = await this.resolveCanonicalCountry(country);
    const [computedCountry] = await this.attachComputedStats([canonicalCountry]);
    const bonusDetails =
      (await this.getCountryBonusHonorDetailMap([canonicalCountry.id])).get(canonicalCountry.id) ??
      [];
    const bonusHonorDetails = canonicalCountry.isHistorical
      ? bonusDetails.filter((detail) => !detail.sourceName)
      : bonusDetails;
    const historicalHonorScores = canonicalCountry.isHistorical
      ? await this.getHistoricalCountryHonorScores(
          canonicalCountry.id,
          computedCountry.playerCount ?? 0,
          bonusHonorDetails
        )
      : {};

    return {
      ...computedCountry,
      ...historicalHonorScores,
      honorRecords: await this.getCountryHonorRecords(canonicalCountry.id, 10),
      honorGroups: await this.getCountryHonorGroups(canonicalCountry.id),
      bonusHonorDetails,
      ...(await this.getCountryCareerProfile(canonicalCountry.id))
    };
  }

  async findHistory(id: string) {
    const country = await this.prisma.country.findUnique({
      where: { id },
      select: {
        id: true,
        uid: true,
        name: true,
        isHistorical: true,
        detailRedirectCountryId: true,
        historicalSuccessors: {
          select: { successorCountry: { select: { id: true, name: true, uid: true } } }
        },
        inheritedFromCountries: {
          select: { historicalCountry: { select: { id: true, name: true, uid: true } } }
        }
      }
    });
    if (!country) throw new NotFoundException('国家不存在。');
    return {
      id: country.id,
      uid: country.uid,
      name: country.name,
      isHistorical: country.isHistorical,
      detailRedirectCountryId: country.detailRedirectCountryId,
      successorCountries: country.historicalSuccessors.map((row) => row.successorCountry),
      inheritedFromCountries: country.inheritedFromCountries.map((row) => row.historicalCountry)
    };
  }

  async saveHistory(id: string, body: CountryHistoryPayload) {
    if (
      typeof body.isHistorical !== 'boolean' ||
      !Array.isArray(body.successorCountryIds) ||
      body.successorCountryIds.some((value) => typeof value !== 'string' || !value.trim())
    )
      throw new BadRequestException('历史国家标记或继承国家格式无效。');
    const successorIds = [...new Set(body.successorCountryIds.map((value) => value.trim()))];
    const redirectId = this.optionalText(body.detailRedirectCountryId);
    if (successorIds.includes(id) || redirectId === id)
      throw new BadRequestException('国家不能继承自身或跳转自身。');
    if (!body.isHistorical && (successorIds.length || redirectId))
      throw new BadRequestException('请先清空继承国家和详情跳转，再取消历史国家标记。');
    await this.prisma.$transaction(
      async (tx) => {
        const countries = await tx.country.findMany({
          select: { id: true, detailRedirectCountryId: true }
        });
        const ids = new Set(countries.map((row) => row.id));
        if (!ids.has(id)) throw new NotFoundException('国家不存在。');
        if ([...successorIds, ...(redirectId ? [redirectId] : [])].some((value) => !ids.has(value)))
          throw new BadRequestException('所选国家不存在，请重新选择。');
        const links = await tx.countrySuccessor.findMany();
        const edges = links
          .filter((link) => link.historicalCountryId !== id)
          .map((link) => [link.historicalCountryId, link.successorCountryId] as const);
        edges.push(...successorIds.map((target) => [id, target] as const));
        const assertAcyclic = (pairs: ReadonlyArray<readonly [string, string]>, label: string) => {
          const graph = new Map<string, string[]>();
          for (const [source, target] of pairs)
            graph.set(source, [...(graph.get(source) ?? []), target]);
          const visiting = new Set<string>();
          const visited = new Set<string>();
          const visit = (node: string) => {
            if (visiting.has(node)) throw new BadRequestException(`${label}不能形成循环。`);
            if (visited.has(node)) return;
            visiting.add(node);
            for (const target of graph.get(node) ?? []) visit(target);
            visiting.delete(node);
            visited.add(node);
          };
          for (const node of graph.keys()) visit(node);
        };
        assertAcyclic(edges, '荣誉继承关系');
        const redirects = countries
          .filter((row) => row.id !== id && row.detailRedirectCountryId)
          .map((row) => [row.id, row.detailRedirectCountryId!] as const);
        if (redirectId) redirects.push([id, redirectId]);
        assertAcyclic(redirects, '详情跳转');
        await tx.country.update({
          where: { id },
          data: { isHistorical: body.isHistorical, detailRedirectCountryId: redirectId }
        });
        await tx.countrySuccessor.deleteMany({
          where: { historicalCountryId: id, successorCountryId: { notIn: successorIds } }
        });
        for (const target of successorIds)
          await tx.countrySuccessor.upsert({
            where: {
              historicalCountryId_successorCountryId: {
                historicalCountryId: id,
                successorCountryId: target
              }
            },
            create: { historicalCountryId: id, successorCountryId: target },
            update: {}
          });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );
    return this.findHistory(id);
  }

  async create(body: CountryPayload) {
    const data = await this.buildCountryData(body);
    await this.assertUniqueUid(data.uid);
    const country = await this.prisma.country.create({
      data: {
        ...data,
        importKey: this.createManualImportKey('country', data.uid)
      },
      select: { id: true }
    });

    return this.findOne(country.id);
  }

  async update(id: string, body: CountryPayload) {
    const existing = await this.prisma.country.findUnique({
      where: { id },
      select: { id: true }
    });

    if (!existing) {
      throw new NotFoundException('国家不存在。');
    }

    const data = await this.buildCountryData(body);
    await this.assertUniqueUid(data.uid, id);
    await this.prisma.country.update({
      where: { id },
      data
    });

    return this.findOne(id);
  }

  async remove(id: string) {
    try {
      await this.prisma.country.delete({
        where: { id }
      });

      return { id };
    } catch (error) {
      this.handleDeleteError(error, '国家');
    }
  }

  async findHonors(query: CountryHonorListQuery) {
    const pagination = resolvePagination(query);
    const where = await this.buildHonorWhere(query);
    const [items, total] = await this.prisma.$transaction([
      this.prisma.competitionStanding.findMany({
        where,
        include: COUNTRY_HONOR_INCLUDE,
        orderBy: [
          { edition: { year: 'desc' } },
          { edition: { name: 'desc' } },
          { placement: 'asc' }
        ],
        skip: pagination.skip,
        take: pagination.take
      }),
      this.prisma.competitionStanding.count({ where })
    ]);

    return {
      items: items.map((item) => this.mapHonorRecord(item)),
      page: pagination.page,
      pageSize: pagination.pageSize,
      total
    };
  }

  async findHonorSummary(query: CountryHonorSummaryQuery) {
    const pagination = resolvePagination(query);
    const [records, rules] = await Promise.all([
      this.getCountryHonorSummaryRecords(query),
      this.getHonorSummaryRules(CompetitionTargetType.COUNTRY)
    ]);
    const scoringRecords = records.filter((record) =>
      this.resolveHonorSummaryScore(
        rules,
        record.edition.competition,
        record.placement,
        record.edition.year,
        record.edition.quantity,
        record.edition.championShare
      )
    );
    const rows = await this.buildCountryHonorSummaryRows(scoringRecords, query, rules);
    const competitions = this.buildHonorSummaryCompetitions(scoringRecords);

    return {
      items: rows.slice(pagination.skip, pagination.skip + pagination.take),
      competitions,
      page: pagination.page,
      pageSize: pagination.pageSize,
      total: rows.length
    };
  }

  private buildWhere(query: CountryListQuery): Prisma.CountryWhereInput {
    const keyword = query.keyword?.trim();
    const includeHidden = query.includeHidden === 'true';
    const includeHistorical = query.includeHistorical === 'true';
    const andConditions: Prisma.CountryWhereInput[] = [];

    if (keyword) {
      andConditions.push({
        OR: [
          { name: { contains: keyword, mode: 'insensitive' } },
          { englishName: { contains: keyword, mode: 'insensitive' } },
          { shortName: { contains: keyword, mode: 'insensitive' } },
          { uid: { contains: keyword, mode: 'insensitive' } },
          { federation: { contains: keyword, mode: 'insensitive' } }
        ]
      });
    }

    if (query.confederationId) {
      andConditions.push({ federationId: query.confederationId });
    }

    if (!includeHistorical) {
      andConditions.push({ isHistorical: false });
    }

    if (!includeHidden) {
      andConditions.push({ players: { some: {} } });
    }

    return andConditions.length ? { AND: andConditions } : {};
  }

  private async buildCountryData(
    body: CountryPayload
  ): Promise<
    Pick<
      Prisma.CountryUncheckedCreateInput,
      | 'uid'
      | 'uidSort'
      | 'name'
      | 'englishName'
      | 'shortName'
      | 'externalUrl'
      | 'remark'
      | 'federation'
      | 'federationId'
      | 'visibleInCatalog'
    >
  > {
    const uid = this.requiredText(body.uid, 'UID');
    const name = this.requiredText(body.name, '国家名称');
    const confederation = await this.findConfederation(body.confederationId);

    return {
      uid,
      uidSort: this.toUidSort(uid),
      name,
      englishName: this.optionalText(body.englishName),
      shortName: this.optionalText(body.shortName),
      externalUrl: this.optionalText(body.externalUrl),
      remark: this.optionalText(body.remark),
      federation: confederation?.name ?? null,
      federationId: confederation?.id ?? null,
      ...(body.visibleInCatalog === undefined ? {} : { visibleInCatalog: body.visibleInCatalog })
    };
  }

  private async findConfederation(id?: string) {
    const cleanId = this.optionalText(id);

    if (!cleanId) {
      return null;
    }

    const confederation = await this.prisma.confederation.findUnique({
      where: { id: cleanId },
      select: { id: true, name: true }
    });

    if (!confederation) {
      throw new BadRequestException('足联不存在。');
    }

    return confederation;
  }

  private async assertUniqueUid(uid: string, id?: string) {
    if (uid === '-') {
      return;
    }

    const duplicate = await this.prisma.country.findFirst({
      where: {
        uid,
        ...(id ? { id: { not: id } } : {})
      },
      select: { id: true }
    });

    if (duplicate) {
      throw new BadRequestException('国家 UID 已存在。');
    }
  }

  private requiredText(value: unknown, label: string) {
    const text = this.optionalText(value);

    if (!text) {
      throw new BadRequestException(`${label}不能为空。`);
    }

    return text;
  }

  private optionalText(value: unknown) {
    return typeof value === 'string' && value.trim() ? value.trim() : null;
  }

  private toUidSort(uid: string) {
    return /^\d+$/.test(uid) ? Number(uid) : null;
  }

  private createManualImportKey(entity: string, uid: string) {
    return uid === '-' ? `manual:${entity}:${randomUUID()}` : `manual:${entity}:${uid}`;
  }

  private buildOrderBy(query: CountryListQuery): Prisma.CountryOrderByWithRelationInput[] {
    const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';
    const sortBy = query.sortBy ?? 'honorScore';
    const allowedSorts = new Set([
      'honorScore',
      'playerCount',
      'clubCount',
      'totalPa',
      'averagePa',
      'medalCount',
      'championCount',
      'name',
      'uid',
      'createdAt'
    ]);

    if (!allowedSorts.has(sortBy)) {
      return [{ honorScore: { sort: 'desc', nulls: 'last' } }, { name: 'asc' }];
    }

    if (sortBy === 'clubCount') {
      return [{ clubs: { _count: sortOrder } }, { name: 'asc' }];
    }

    if (sortBy === 'uid') {
      return [{ uidSort: { sort: sortOrder, nulls: 'last' } }, { name: 'asc' }];
    }

    if (sortBy === 'honorScore') {
      return [{ honorScore: { sort: sortOrder, nulls: 'last' } }, { name: 'asc' }];
    }

    return [{ [sortBy]: sortOrder }, { name: 'asc' }];
  }

  private shouldSortComputedStats(sortBy?: string) {
    return ['playerCount', 'totalPa', 'averagePa', 'medalCount', 'championCount'].includes(
      sortBy ?? ''
    );
  }

  private dedupeCountriesByUid<T extends { uid: string; shortName?: string | null; id: string }>(
    items: T[]
  ) {
    const groups = new Map<string, T[]>();

    for (const item of items) {
      // “-”只表示没有外部UID，不能据此合并英国、南越等不同实体。
      const key = item.uid.trim() && item.uid !== '-' ? `uid:${item.uid}` : `id:${item.id}`;
      const group = groups.get(key) ?? [];
      group.push(item);
      groups.set(key, group);
    }

    return [...groups.values()].map((group) => this.pickPreferredCountry(group));
  }

  private pickPreferredCountry<T extends { shortName?: string | null; id: string }>(items: T[]) {
    if (items.length <= 1) {
      return items[0];
    }

    return [...items].sort((a, b) => {
      const aScore = a.shortName ? 1 : 0;
      const bScore = b.shortName ? 1 : 0;

      if (aScore !== bScore) {
        return bScore - aScore;
      }

      return a.id.localeCompare(b.id);
    })[0];
  }

  private async resolveCanonicalCountry<
    T extends { id: string; uid: string; shortName?: string | null }
  >(country: T) {
    if (!country.uid.trim() || country.uid === '-') {
      return country;
    }

    const sameUidCountries = await this.prisma.country.findMany({
      where: { uid: country.uid },
      include: COUNTRY_INCLUDE
    });

    if (sameUidCountries.length <= 1) {
      return country;
    }

    const preferredCountry = this.pickPreferredCountry(sameUidCountries);

    return preferredCountry ?? country;
  }

  private sortComputedStats<T extends { name?: string | null }>(
    items: T[],
    query: CountryListQuery
  ) {
    const sortBy = query.sortBy ?? 'honorScore';
    const direction = query.sortOrder === 'asc' ? 1 : -1;

    return [...items].sort((a, b) => {
      const aValue = this.toSortableNumber((a as Record<string, unknown>)[sortBy]);
      const bValue = this.toSortableNumber((b as Record<string, unknown>)[sortBy]);

      if (aValue === null && bValue === null) {
        return this.compareName(a, b);
      }

      if (aValue === null) {
        return 1;
      }

      if (bValue === null) {
        return -1;
      }

      if (aValue !== bValue) {
        return (aValue - bValue) * direction;
      }

      return this.compareName(a, b);
    });
  }

  private toSortableNumber(value: unknown) {
    return typeof value === 'number' && Number.isFinite(value) ? value : null;
  }

  private compareName(a: { name?: string | null }, b: { name?: string | null }) {
    return (a.name ?? '').localeCompare(b.name ?? '', 'zh-CN');
  }

  private async attachComputedStats<T extends { id: string }>(items: T[]) {
    if (!items.length) {
      return items;
    }

    const ids = items.map((item) => item.id);
    const [participationStats, standingStats] = await Promise.all([
      this.catalogStats.getCountryParticipationStats(ids),
      this.catalogStats.getCountryStandingStats(ids)
    ]);

    return items.map((item) => {
      const participation =
        participationStats.get(item.id) ?? this.catalogStats.getEmptyParticipationStats();
      const standings = standingStats.get(item.id) ?? this.catalogStats.getEmptyStandingStats();

      return {
        ...item,
        playerCount: participation.playerCount,
        totalPa: participation.totalPa,
        averagePa: participation.averagePa,
        championCount: standings.championCount,
        runnerUpCount: standings.runnerUpCount,
        thirdPlaceCount: standings.thirdPlaceCount,
        fourthPlaceCount: standings.fourthPlaceCount,
        medalCount: standings.medalCount,
        majorChampionCount: standings.majorChampionCount
      };
    });
  }

  private async getCountryHonorRecords(countryId: string, take: number) {
    const countryIds = await this.getCountryIdsWithInheritedSources(countryId);
    const items = await this.prisma.competitionStanding.findMany({
      where: {
        countryId: {
          in: countryIds
        },
        edition: {
          competition: {
            targetType: CompetitionTargetType.COUNTRY
          }
        }
      },
      include: COUNTRY_HONOR_INCLUDE,
      orderBy: [{ edition: { year: 'desc' } }, { edition: { name: 'desc' } }, { placement: 'asc' }],
      take
    });

    return items.map((item) => this.mapHonorRecord(item));
  }

  private async getCountryHonorGroups(countryId: string) {
    const countryIds = await this.getCountryIdsWithInheritedSources(countryId);
    const items = await this.prisma.competitionStanding.findMany({
      where: {
        countryId: {
          in: countryIds
        },
        edition: {
          competition: {
            targetType: CompetitionTargetType.COUNTRY
          }
        }
      },
      include: COUNTRY_HONOR_INCLUDE,
      orderBy: [{ edition: { year: 'asc' } }, { edition: { name: 'asc' } }, { placement: 'asc' }]
    });

    return this.buildCountryHonorGroups(items, countryId);
  }

  private async getCountryBonusHonorDetailMap(countryIds?: string[]) {
    const requestedCountryIds = countryIds?.length ? [...new Set(countryIds)] : undefined;
    const inheritedLinks = await this.prisma.countrySuccessor.findMany({
      where: requestedCountryIds?.length
        ? {
            successorCountryId: {
              in: requestedCountryIds
            }
          }
        : undefined,
      select: {
        historicalCountryId: true,
        successorCountryId: true
      }
    });
    const sourceCountryIds = requestedCountryIds?.length
      ? [
          ...new Set([
            ...requestedCountryIds,
            ...inheritedLinks.map((link) => link.historicalCountryId)
          ])
        ]
      : undefined;
    const sourceTargetMap = new Map<string, string[]>();

    if (requestedCountryIds?.length) {
      for (const countryId of requestedCountryIds) {
        sourceTargetMap.set(countryId, [countryId]);
      }
    }

    for (const link of inheritedLinks) {
      const targetIds = sourceTargetMap.get(link.historicalCountryId) ?? [];
      targetIds.push(link.successorCountryId);
      sourceTargetMap.set(link.historicalCountryId, targetIds);
    }

    const [rules, recipients, honorRules, eventTeamBonusCompetitions] = await Promise.all([
      this.prisma.teamHonorRule.findMany({
        where: { targetType: AwardTargetType.COUNTRY, enabled: true },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
      }),
      this.prisma.awardRecipient.findMany({
        where: {
          targetType: AwardTargetType.COUNTRY,
          countryId: sourceCountryIds?.length ? { in: sourceCountryIds } : { not: null }
        },
        include: {
          country: {
            select: {
              id: true,
              name: true
            }
          },
          edition: {
            include: {
              award: {
                select: {
                  id: true,
                  code: true,
                  name: true,
                  scopeType: true,
                  category: true,
                  targetType: true,
                  externalUrl: true
                }
              }
            }
          }
        },
        orderBy: [{ edition: { year: 'desc' } }, { rank: 'asc' }]
      }),
      this.prisma.honorRule.findMany({
        where: { enabled: true, isSystem: true },
        include: { coefficients: true }
      }),
      this.prisma.competition.findMany({
        where: {
          code: { in: EVENT_TEAM_BONUS_COMPETITION_CODES }
        },
        include: {
          scopeConfederations: { select: { confederationId: true } },
          scopeCountries: { select: { countryId: true } },
          editions: { select: { year: true, quantity: true } }
        }
      })
    ]);
    const detailMap = new Map<string, TeamBonusHonorDetail[]>();
    const eventTeamBonusCompetitionMap = new Map(
      eventTeamBonusCompetitions.map((competition) => [competition.code, competition])
    );

    for (const recipient of recipients) {
      if (!recipient.countryId) {
        continue;
      }

      const rule = this.findMatchingTeamHonorRule(rules, {
        targetType: recipient.targetType,
        scopeType: recipient.edition.award.scopeType,
        category: recipient.edition.award.category,
        placement: recipient.placement,
        rank: recipient.rank
      });

      if (!rule) {
        continue;
      }

      const targetIds = sourceTargetMap.get(recipient.countryId) ?? [recipient.countryId];
      const scoreDetail = resolveTeamBonusScore({
        rule,
        recipient,
        honorRules,
        competitionMap: eventTeamBonusCompetitionMap
      });

      for (const targetId of targetIds) {
        const detail: TeamBonusHonorDetail = {
          id: recipient.id,
          awardId: recipient.edition.award.id,
          awardName: recipient.edition.award.name,
          editionName: recipient.edition.name,
          year: recipient.edition.year,
          season: recipient.edition.season,
          rank: recipient.rank,
          placement: recipient.placement,
          score: scoreDetail.score,
          baseScore: scoreDetail.baseScore,
          coefficient: scoreDetail.coefficient,
          ruleName: rule.name,
          externalUrl:
            recipient.externalUrl ??
            recipient.edition.externalUrl ??
            recipient.edition.award.externalUrl,
          remark: recipient.remark,
          sourceName: targetId === recipient.countryId ? null : recipient.country?.name
        };
        const details = detailMap.get(targetId) ?? [];
        details.push(detail);
        detailMap.set(targetId, details);
      }
    }

    return detailMap;
  }

  private async getCountryHonorSummaryRecords(query: CountryHonorSummaryQuery) {
    const countryIds = query.countryId
      ? await this.getCountryIdsWithInheritedSources(query.countryId)
      : null;

    return this.prisma.competitionStanding.findMany({
      where: {
        countryId: countryIds ? { in: countryIds } : { not: null },
        ...(query.confederationId
          ? {
              country: {
                federationId: query.confederationId
              }
            }
          : {}),
        edition: {
          includeInStats: true,
          ...(query.competitionId ? { competitionId: query.competitionId } : {}),
          competition: {
            targetType: CompetitionTargetType.COUNTRY,
            includeInStats: true
          }
        }
      },
      include: COUNTRY_HONOR_INCLUDE,
      orderBy: [
        { edition: { competition: { sortOrder: 'asc' } } },
        { edition: { competition: { level: 'asc' } } },
        { edition: { competition: { name: 'asc' } } },
        { edition: { year: 'asc' } },
        { placement: 'asc' }
      ]
    });
  }

  private async getHistoricalCountryHonorScores(
    countryId: string,
    playerCount: number,
    bonusHonorDetails: TeamBonusHonorDetail[]
  ) {
    // 历史国家详情独立计算自身荣誉，不改写继承国的持久化分数或全局汇总口径。
    const [records, rules] = await Promise.all([
      this.prisma.competitionStanding.findMany({
        where: {
          countryId,
          edition: {
            includeInStats: true,
            competition: { targetType: CompetitionTargetType.COUNTRY, includeInStats: true }
          }
        },
        include: COUNTRY_HONOR_INCLUDE
      }),
      this.getHonorSummaryRules(CompetitionTargetType.COUNTRY)
    ]);
    const baseHonorScore = this.round(
      records.reduce(
        (total, record) =>
          total +
          (this.resolveHonorSummaryScore(
            rules,
            record.edition.competition,
            record.placement,
            record.edition.year,
            record.edition.quantity,
            record.edition.championShare
          )?.score ?? 0),
        0
      )
    );
    const bonusHonorScore = this.round(
      bonusHonorDetails.reduce((total, detail) => total + detail.score, 0)
    );
    const honorScore = this.round(baseHonorScore + bonusHonorScore);

    return {
      baseHonorScore,
      bonusHonorScore,
      honorScore,
      averageHonorScore: playerCount > 0 ? this.round(honorScore / playerCount) : null
    };
  }

  private async buildCountryHonorSummaryRows(
    records: CountryHonorRecord[],
    query: CountryHonorSummaryQuery,
    rules: HonorSummaryRule[]
  ) {
    const successorMap = await this.getCountrySuccessorMap(
      records.map((record) => record.countryId).filter(Boolean) as string[]
    );
    const bonusDetailMap = query.competitionId
      ? new Map<string, TeamBonusHonorDetail[]>()
      : await this.getCountryBonusHonorDetailMap(query.countryId ? [query.countryId] : undefined);
    const targetIds = new Set<string>();

    for (const record of records) {
      if (!record.countryId || !record.country) {
        continue;
      }

      if (!record.country.isHistorical) {
        targetIds.add(record.countryId);
      }

      for (const successorId of successorMap.get(record.countryId) ?? []) {
        targetIds.add(successorId);
      }
    }

    for (const countryId of bonusDetailMap.keys()) {
      targetIds.add(countryId);
    }

    const countries = targetIds.size
      ? await this.attachComputedStats(
          await this.prisma.country.findMany({
            where: {
              id: { in: [...targetIds] },
              isHistorical: false
            },
            include: COUNTRY_INCLUDE
          })
        )
      : [];
    const countryMap = new Map(countries.map((country) => [country.id, country]));
    const rowMap = new Map<string, ReturnType<typeof this.createCountryHonorSummaryRow>>();

    for (const record of records) {
      if (!record.countryId || !record.country) {
        continue;
      }

      const ids = [
        ...(record.country.isHistorical ? [] : [record.countryId]),
        ...(successorMap.get(record.countryId) ?? [])
      ];

      for (const targetId of ids) {
        const country = countryMap.get(targetId);

        if (!country) {
          continue;
        }

        const scoreDetail = this.resolveHonorSummaryScore(
          rules,
          record.edition.competition,
          record.placement,
          record.edition.year,
          record.edition.quantity,
          record.edition.championShare
        );

        if (scoreDetail === null) {
          continue;
        }

        const row = rowMap.get(targetId) ?? this.createCountryHonorSummaryRow(country);
        this.addHonorSummaryPlacement(row, record, targetId, scoreDetail);
        rowMap.set(targetId, row);
      }
    }

    for (const [countryId, details] of bonusDetailMap.entries()) {
      const country = countryMap.get(countryId);

      if (!country || !details.length) {
        continue;
      }

      const row = rowMap.get(countryId) ?? this.createCountryHonorSummaryRow(country);
      const bonusHonorScore = this.round(
        details.reduce((total, detail) => total + detail.score, 0)
      );
      row.bonusHonorScore = bonusHonorScore;
      row.bonusHonorDetails = details;
      row.honorScore = this.round((row.honorScore ?? 0) + bonusHonorScore);
      rowMap.set(countryId, row);
    }

    return [...rowMap.values()]
      .filter((row) => {
        if (query.confederationId && row.federationRef?.id !== query.confederationId) {
          return false;
        }

        const keyword = this.normalizeKeyword(query.keyword);

        if (!keyword) {
          return true;
        }

        return this.matchesText(keyword, row.name, row.uid, row.federationRef?.name);
      })
      .sort((a, b) => this.compareHonorSummaryRows(a, b, query));
  }

  private compareHonorSummaryRows(
    a: ReturnType<typeof this.createCountryHonorSummaryRow>,
    b: ReturnType<typeof this.createCountryHonorSummaryRow>,
    query: CountryHonorSummaryQuery
  ) {
    const sortBy = this.resolveHonorSummarySortBy(query.sortBy);

    if (!sortBy) {
      return this.compareDefaultHonorSummaryRows(a, b);
    }

    const direction = query.sortOrder === 'asc' ? 1 : -1;
    const sortDiff = this.compareHonorSummaryNumber(a[sortBy], b[sortBy], direction);

    return sortDiff || this.compareDefaultHonorSummaryRows(a, b);
  }

  private resolveHonorSummarySortBy(sortBy?: string): CountryHonorSummarySortKey | null {
    if (
      sortBy === 'totalCount' ||
      sortBy === 'championCount' ||
      sortBy === 'bonusHonorScore' ||
      sortBy === 'honorScore'
    ) {
      return sortBy as CountryHonorSummarySortKey;
    }

    return null;
  }

  private compareHonorSummaryNumber(
    aValue: number | null | undefined,
    bValue: number | null | undefined,
    direction: number
  ) {
    const aNumber = typeof aValue === 'number' && Number.isFinite(aValue) ? aValue : null;
    const bNumber = typeof bValue === 'number' && Number.isFinite(bValue) ? bValue : null;

    if (aNumber === null && bNumber === null) {
      return 0;
    }

    if (aNumber === null) {
      return 1;
    }

    if (bNumber === null) {
      return -1;
    }

    return aNumber === bNumber ? 0 : (aNumber - bNumber) * direction;
  }

  private compareDefaultHonorSummaryRows(
    a: ReturnType<typeof this.createCountryHonorSummaryRow>,
    b: ReturnType<typeof this.createCountryHonorSummaryRow>
  ) {
    if (a.honorScore !== b.honorScore) {
      return (b.honorScore ?? 0) - (a.honorScore ?? 0);
    }

    if (a.championCount !== b.championCount) {
      return b.championCount - a.championCount;
    }

    if (a.totalCount !== b.totalCount) {
      return b.totalCount - a.totalCount;
    }

    return a.name.localeCompare(b.name, 'zh-CN');
  }

  private buildCountryHonorGroups(
    records: Array<Prisma.CompetitionStandingGetPayload<{ include: typeof COUNTRY_HONOR_INCLUDE }>>,
    targetCountryId: string
  ) {
    const groupMap = new Map<
      string,
      {
        competition: (typeof records)[number]['edition']['competition'];
        placements: Record<
          CompetitionStandingPlacement,
          Array<{
            id: string;
            label: string;
            year: number | null;
            season: string | null;
            host: string | null;
            externalUrl: string | null;
            includeInStats?: boolean;
            sourceName?: string | null;
          }>
        >;
      }
    >();

    for (const record of records) {
      const competition = record.edition.competition;
      const group = groupMap.get(competition.id) ?? {
        competition,
        placements: this.createPlacementEntryMap<{
          id: string;
          label: string;
          year: number | null;
          season: string | null;
          host: string | null;
          externalUrl: string | null;
          includeInStats?: boolean;
          sourceName?: string | null;
        }>()
      };
      group.placements[record.placement].push({
        id: record.id,
        label: this.formatHonorEntryLabel(record.edition),
        year: record.edition.year,
        season: record.edition.season,
        host: record.edition.host,
        includeInStats: record.edition.includeInStats,
        externalUrl: record.edition.externalUrl,
        sourceName: record.countryId === targetCountryId ? null : record.country?.name
      });
      groupMap.set(competition.id, group);
    }

    return [...groupMap.values()]
      .map((group) => ({
        competition: group.competition,
        placements: group.placements
      }))
      .sort((a, b) => this.compareCompetitionOrder(a.competition, b.competition));
  }

  private buildHonorSummaryCompetitions(
    records: Array<Prisma.CompetitionStandingGetPayload<{ include: typeof COUNTRY_HONOR_INCLUDE }>>
  ) {
    const competitionMap = new Map<
      string,
      (typeof records)[number]['edition']['competition'] & {
        counts: HonorSummaryCounts;
      }
    >();

    for (const record of records) {
      const competition = competitionMap.get(record.edition.competition.id) ?? {
        ...record.edition.competition,
        counts: this.createHonorSummaryCounts()
      };

      this.addPlacementCount(competition.counts, record.placement);
      competitionMap.set(record.edition.competition.id, competition);
    }

    return [...competitionMap.values()].sort((a, b) => this.compareCompetitionOrder(a, b));
  }

  private compareCompetitionOrder(
    a: { sortOrder: number; level?: string | null; name: string },
    b: { sortOrder: number; level?: string | null; name: string }
  ) {
    if (a.sortOrder !== b.sortOrder) {
      return a.sortOrder - b.sortOrder;
    }

    const levelDiff = this.competitionLevelWeight(a.level) - this.competitionLevelWeight(b.level);

    if (levelDiff !== 0) {
      return levelDiff;
    }

    return a.name.localeCompare(b.name, 'zh-CN');
  }

  private competitionLevelWeight(level?: string | null) {
    const weights: Record<string, number> = {
      一级: 1,
      二级: 2,
      三级: 3,
      四级: 4
    };

    return weights[level ?? ''] ?? 99;
  }

  private async getCountrySuccessorMap(countryIds: string[]) {
    const links = await this.prisma.countrySuccessor.findMany({
      where: {
        historicalCountryId: {
          in: [...new Set(countryIds)]
        }
      },
      select: {
        historicalCountryId: true,
        successorCountryId: true
      }
    });
    const map = new Map<string, string[]>();

    for (const link of links) {
      const rows = map.get(link.historicalCountryId) ?? [];
      rows.push(link.successorCountryId);
      map.set(link.historicalCountryId, rows);
    }

    return map;
  }

  private createCountryHonorSummaryRow(country: {
    id: string;
    uid: string;
    name: string;
    honorScore?: number | null;
    federationRef?: { id: string; uid: string; name: string; code?: string | null } | null;
  }) {
    return {
      id: country.id,
      uid: country.uid,
      name: country.name,
      federationRef: country.federationRef,
      honorScore: 0,
      baseHonorScore: 0,
      bonusHonorScore: 0,
      bonusHonorDetails: [] as TeamBonusHonorDetail[],
      totalCount: 0,
      championCount: 0,
      runnerUpCount: 0,
      thirdPlaceCount: 0,
      fourthPlaceCount: 0,
      semiFinalistCount: 0,
      competitionStats: {} as Record<string, ReturnType<typeof this.createHonorSummaryCounts>>
    };
  }

  private addHonorSummaryPlacement(
    row: ReturnType<typeof this.createCountryHonorSummaryRow>,
    record: CountryHonorRecord,
    targetCountryId: string,
    scoreDetail: HonorSummaryScoreDetail
  ) {
    const competitionId = record.edition.competition.id;
    const placement = record.placement;
    const counts = row.competitionStats[competitionId] ?? this.createHonorSummaryCounts();
    this.addPlacementCount(counts, placement);
    this.addPlacementCount(row, placement);
    counts.details[placement].push({
      id: record.id,
      label: this.formatHonorEntryLabel(record.edition),
      year: record.edition.year,
      season: record.edition.season,
      host: record.edition.host,
      externalUrl: record.edition.externalUrl,
      competitionId,
      competitionName: record.edition.competition.name,
      sourceName: record.countryId === targetCountryId ? null : record.country?.name,
      score: scoreDetail.score,
      placementScore: scoreDetail.placementScore,
      qualityCoefficient: scoreDetail.qualityCoefficient,
      conversionCoefficient: scoreDetail.conversionCoefficient,
      ruleName: scoreDetail.ruleName
    });
    counts.score = this.round(counts.score + scoreDetail.score);
    row.baseHonorScore = this.round((row.baseHonorScore ?? 0) + scoreDetail.score);
    row.honorScore = this.round((row.honorScore ?? 0) + scoreDetail.score);
    row.competitionStats[competitionId] = counts;
  }

  private createHonorSummaryCounts() {
    return {
      totalCount: 0,
      championCount: 0,
      runnerUpCount: 0,
      thirdPlaceCount: 0,
      fourthPlaceCount: 0,
      semiFinalistCount: 0,
      score: 0,
      details: this.createPlacementEntryMap<{
        id: string;
        label: string;
        year: number | null;
        season: string | null;
        host: string | null;
        externalUrl: string | null;
        competitionId: string;
        competitionName: string;
        sourceName?: string | null;
        score: number;
        placementScore: number;
        qualityCoefficient: number;
        conversionCoefficient: number;
        ruleName: string;
      }>()
    };
  }

  private createPlacementEntryMap<T>() {
    return {
      [CompetitionStandingPlacement.CHAMPION]: [],
      [CompetitionStandingPlacement.RUNNER_UP]: [],
      [CompetitionStandingPlacement.THIRD_PLACE]: [],
      [CompetitionStandingPlacement.FOURTH_PLACE]: [],
      [CompetitionStandingPlacement.SEMI_FINALIST]: []
    } as Record<CompetitionStandingPlacement, T[]>;
  }

  private addPlacementCount(
    target: {
      totalCount: number;
      championCount: number;
      runnerUpCount: number;
      thirdPlaceCount: number;
      fourthPlaceCount: number;
      semiFinalistCount: number;
    },
    placement: CompetitionStandingPlacement
  ) {
    target.totalCount += 1;

    if (placement === CompetitionStandingPlacement.CHAMPION) {
      target.championCount += 1;
    } else if (placement === CompetitionStandingPlacement.RUNNER_UP) {
      target.runnerUpCount += 1;
    } else if (placement === CompetitionStandingPlacement.THIRD_PLACE) {
      target.thirdPlaceCount += 1;
    } else if (placement === CompetitionStandingPlacement.FOURTH_PLACE) {
      target.fourthPlaceCount += 1;
    } else if (placement === CompetitionStandingPlacement.SEMI_FINALIST) {
      target.semiFinalistCount += 1;
    }
  }

  private async getHonorSummaryRules(targetType: CompetitionTargetType) {
    return this.prisma.honorRule.findMany({
      where: {
        enabled: true,
        isSystem: true,
        targetType
      },
      include: { coefficients: true }
    });
  }

  private resolveHonorSummaryScore(
    rules: HonorSummaryRule[],
    competition: CountryHonorCompetition,
    placement: CompetitionStandingPlacement,
    year: number | null,
    quantity: number | null,
    championShare: number | null
  ) {
    const rule = this.resolveHonorSummaryRule(rules, competition, placement);

    if (!rule) {
      return null;
    }

    const placementScore = this.resolvePlacementScore(rule, placement);

    if (placementScore === null || placementScore <= 0) {
      return null;
    }

    const qualityCoefficient = this.resolveQualityCoefficient(rule, competition);
    const conversionCoefficient = this.resolveConversionCoefficient(
      rule,
      competition,
      year,
      quantity,
      placement,
      championShare
    );

    return {
      score: this.round(placementScore * qualityCoefficient * conversionCoefficient),
      placementScore,
      qualityCoefficient: this.round(qualityCoefficient),
      conversionCoefficient: this.round(conversionCoefficient),
      ruleName: rule.name
    };
  }

  private resolveHonorSummaryRule(
    rules: HonorSummaryRule[],
    competition: CountryHonorCompetition,
    placement: CompetitionStandingPlacement
  ) {
    return rules
      .filter(
        (rule) =>
          this.honorRuleMatches(rule, competition) && this.honorRuleAllowsPlacement(rule, placement)
      )
      .sort((a, b) => this.honorRuleSpecificity(b) - this.honorRuleSpecificity(a))[0];
  }

  private honorRuleMatches(rule: HonorSummaryRule, competition: CountryHonorCompetition) {
    return (
      rule.targetType === competition.targetType &&
      this.sameText(rule.category, competition.category) &&
      this.sameText(rule.level, competition.level) &&
      this.formatMatches(rule.format, competition) &&
      (!rule.scopeType || rule.scopeType === competition.scopeType) &&
      (!rule.confederationId ||
        this.competitionConfederationIds(competition).includes(rule.confederationId)) &&
      (!rule.countryId || this.competitionCountryIds(competition).includes(rule.countryId))
    );
  }

  private formatMatches(ruleFormat: string | null, competition: CountryHonorCompetition) {
    if (this.sameText(ruleFormat, competition.format)) {
      return true;
    }

    return (
      competition.format === '其他' && ruleFormat === '杯赛' && competition.category !== '国内'
    );
  }

  private honorRuleSpecificity(rule: HonorSummaryRule) {
    return [
      rule.confederationId,
      rule.countryId,
      rule.scopeType,
      rule.format,
      rule.level,
      rule.category
    ].filter(Boolean).length;
  }

  private resolvePlacementScore(rule: HonorSummaryRule, placement: CompetitionStandingPlacement) {
    if (!this.honorRuleAllowsPlacement(rule, placement)) {
      return null;
    }

    if (placement === CompetitionStandingPlacement.CHAMPION)
      return rule.championScore ?? rule.baseScore;
    if (placement === CompetitionStandingPlacement.RUNNER_UP) return rule.runnerUpScore;
    if (placement === CompetitionStandingPlacement.THIRD_PLACE) return rule.thirdPlaceScore;
    if (placement === CompetitionStandingPlacement.FOURTH_PLACE) return rule.fourthPlaceScore;
    if (placement === CompetitionStandingPlacement.SEMI_FINALIST) return rule.semiFinalistScore;

    return null;
  }

  private honorRuleAllowsPlacement(
    rule: HonorSummaryRule,
    placement: CompetitionStandingPlacement
  ) {
    if (placement === CompetitionStandingPlacement.CHAMPION) return true;

    if (placement === CompetitionStandingPlacement.RUNNER_UP) {
      return rule.placementScope !== HonorRulePlacementScope.CHAMPION_ONLY;
    }

    if (placement === CompetitionStandingPlacement.THIRD_PLACE) {
      const thirdPlaceScopes: HonorRulePlacementScope[] = [
        HonorRulePlacementScope.TOP_THREE,
        HonorRulePlacementScope.TOP_FOUR,
        HonorRulePlacementScope.LEAGUE_TOP_THREE
      ];

      return thirdPlaceScopes.includes(rule.placementScope);
    }

    if (placement === CompetitionStandingPlacement.FOURTH_PLACE) {
      return rule.placementScope === HonorRulePlacementScope.TOP_FOUR;
    }

    return rule.placementScope === HonorRulePlacementScope.TOP_FOUR;
  }

  private resolveQualityCoefficient(rule: HonorSummaryRule, competition: CountryHonorCompetition) {
    const confederationIds = this.competitionConfederationIds(competition);
    const countryIds = this.competitionCountryIds(competition);
    const coefficient = rule.coefficients.find(
      (item) =>
        (item.confederationId && confederationIds.includes(item.confederationId)) ||
        (item.countryId && countryIds.includes(item.countryId))
    );

    return coefficient?.coefficient ?? rule.qualityCoefficient;
  }

  private resolveConversionCoefficient(
    rule: HonorSummaryRule,
    competition: CountryHonorCompetition,
    year: number | null,
    quantity: number | null,
    placement: CompetitionStandingPlacement,
    championShare: number | null
  ) {
    const championShareCoefficient = this.championShareCoefficient(placement, championShare);

    if (rule.conversionType === HonorRuleConversionType.FREQUENCY_SCALE) {
      return (
        this.frequencyCoefficient(competition) *
        this.scaleCoefficient(competition, quantity) *
        championShareCoefficient
      );
    }

    if (rule.conversionType === HonorRuleConversionType.OLYMPIC_STAGE) {
      if (!year) return championShareCoefficient;
      if (year <= 1928) return 3 * championShareCoefficient;
      if (year <= 1980) return 2 * championShareCoefficient;
      if (year <= 1988) return 1.5 * championShareCoefficient;

      return championShareCoefficient;
    }

    return championShareCoefficient;
  }

  private championShareCoefficient(
    placement: CompetitionStandingPlacement,
    championShare: number | null
  ) {
    if (placement !== CompetitionStandingPlacement.CHAMPION) return 1;
    if (!championShare || championShare <= 1) return 1;
    return 1 / championShare;
  }

  private frequencyCoefficient(competition: CountryHonorCompetition) {
    const years = competition.editions.map((edition) => edition.year).filter(isNumber);

    if (years.length < 2) {
      return 1;
    }

    const firstYear = Math.min(...years);
    const lastYear = Math.max(...years);
    const averageGap = (lastYear - firstYear) / (years.length - 1);

    return Math.min(averageGap / 4, 1);
  }

  private scaleCoefficient(competition: CountryHonorCompetition, quantity: number | null) {
    const resolvedQuantity =
      quantity ?? this.median(competition.editions.map((edition) => edition.quantity));

    return competitionScaleCoefficient(competition.code, resolvedQuantity);
  }

  private median(values: Array<number | null>) {
    const numbers = values.filter(isNumber).sort((a, b) => a - b);

    if (!numbers.length) return null;

    return numbers[Math.floor(numbers.length / 2)];
  }

  private competitionConfederationIds(competition: CountryHonorCompetition) {
    return [
      competition.confederationId,
      ...competition.scopeConfederations.map((item) => item.confederationId)
    ].filter(isString);
  }

  private competitionCountryIds(competition: CountryHonorCompetition) {
    return [
      competition.countryId,
      ...competition.scopeCountries.map((item) => item.countryId)
    ].filter(isString);
  }

  private sameText(left?: string | null, right?: string | null) {
    return (left?.trim() ?? '') === (right?.trim() ?? '');
  }

  private round(value: number) {
    return Math.round(value * 100) / 100;
  }

  private formatHonorEntryLabel(edition: {
    season: string | null;
    name: string;
    year: number | null;
  }) {
    if (edition.season) {
      return edition.season;
    }

    if (edition.year) {
      return `${edition.year}年`;
    }

    return edition.name;
  }

  private normalizeKeyword(value?: string | null) {
    return value?.trim().toLocaleLowerCase('zh-CN') ?? '';
  }

  private matchesText(keyword: string, ...values: Array<string | number | null | undefined>) {
    return values.some((value) =>
      String(value ?? '')
        .toLocaleLowerCase('zh-CN')
        .includes(keyword)
    );
  }

  private findMatchingTeamHonorRule(
    rules: Array<{
      targetType: AwardTargetType;
      scopeType: AwardScopeType | null;
      category: string | null;
      placement: string | null;
      rank: number | null;
      baseScore: number;
      coefficient: number;
      name: string;
    }>,
    recipient: {
      targetType: AwardTargetType;
      scopeType: AwardScopeType | null;
      category: string | null;
      placement: string | null;
      rank: number | null;
    }
  ) {
    return rules.find((rule) => {
      if (rule.targetType !== recipient.targetType) {
        return false;
      }

      if (rule.scopeType && rule.scopeType !== recipient.scopeType) {
        return false;
      }

      if (
        rule.category &&
        this.normalizeKeyword(rule.category) !== this.normalizeKeyword(recipient.category)
      ) {
        return false;
      }

      if (rule.rank !== null && rule.rank !== recipient.rank) {
        return false;
      }

      if (rule.placement) {
        const placement = this.normalizeKeyword(recipient.placement);
        const rulePlacement = this.normalizeKeyword(rule.placement);

        if (!placement || !placement.includes(rulePlacement)) {
          return false;
        }
      }

      return true;
    });
  }

  private async getCountryIdsWithInheritedSources(countryId: string) {
    const links = await this.prisma.countrySuccessor.findMany({
      where: {
        successorCountryId: countryId
      },
      select: {
        historicalCountryId: true
      }
    });

    return [countryId, ...links.map((link) => link.historicalCountryId)];
  }

  private async getCountryCareerProfile(countryId: string) {
    const inheritedIds = (await this.getCountryIdsWithInheritedSources(countryId)).filter(
      (id) => id !== countryId
    );
    const [careers, players] = await Promise.all([
      this.prisma.playerCareer.findMany({
        where: {
          OR: [
            { countryId },
            ...(inheritedIds.length
              ? [{ countryId: { in: inheritedIds }, player: { countryId } }]
              : [])
          ],
          careerType: PlayerCareerType.COUNTRY,
          showInProfile: true,
          nationalTeamLevel: 'SENIOR'
        },
        include: PROFILE_CAREER_INCLUDE,
        orderBy: [{ sortOrder: 'asc' }, { startYear: 'asc' }]
      }),
      this.prisma.player.findMany({
        where: {
          countryId
        },
        select: PROFILE_PLAYER_SELECT,
        orderBy: [{ pa: 'desc' }, { chineseName: 'asc' }]
      })
    ]);

    const careerTimeline = this.buildCareerTimeline(careers);
    const lineupByPosition = this.buildPlayerLineup(players, careers);
    for (const line of [
      ...careerTimeline.flatMap((group) => group.items),
      ...lineupByPosition.flatMap((group) => group.items)
    ]) {
      line.sourceCountries = line.sourceCountries.filter((country) => country.id !== countryId);
    }
    return { careerTimeline, lineupByPosition };
  }

  private buildCareerTimeline(careers: CountryProfileCareer[]) {
    const map = new Map<
      string,
      {
        items: CountryCareerTimelineLine[];
        indexByKey: Map<string, number>;
      }
    >();

    for (const career of careers) {
      const decade = this.getPlayerDecade(career.player.birthDate);
      const bucket = map.get(decade) ?? { items: [], indexByKey: new Map<string, number>() };
      const line = this.mapCareerLine(career);
      const key = this.getCareerTimelineKey(career);
      const existingIndex = bucket.indexByKey.get(key);

      if (existingIndex === undefined) {
        bucket.indexByKey.set(key, bucket.items.length);
        bucket.items.push(line);
      } else {
        bucket.items[existingIndex] = this.mergeCareerTimelineLine(
          bucket.items[existingIndex],
          line
        );
      }

      map.set(decade, bucket);
    }

    return [...map.entries()]
      .sort(([a], [b]) => this.compareDecade(a, b))
      .map(([decade, bucket]) => ({ decade, items: bucket.items }));
  }

  private buildPlayerLineup(
    players: Array<Prisma.PlayerGetPayload<{ select: typeof PROFILE_PLAYER_SELECT }>>,
    careers: CountryProfileCareer[]
  ) {
    const positionOrder = ['ST', 'AML', 'AMC', 'AMR', 'MC', 'DMC', 'DL', 'DC', 'DR', 'GK'];
    const map = new Map<string, ReturnType<typeof this.mapPlayerLine>[]>();
    const careerByPlayerId = new Map(
      this.buildCareerTimeline(careers)
        .flatMap((group) => group.items)
        .map((line) => [line.player.id, line])
    );

    for (const player of players) {
      const career = careerByPlayerId.get(player.id);
      const position = this.resolvePlayerPosition(player);
      const rows = map.get(position) ?? [];
      rows.push(this.mapPlayerLine(player, career));
      map.set(position, rows);
    }

    return positionOrder.map((position) => ({
      position,
      items: map.get(position) ?? []
    }));
  }

  private mapCareerLine(career: CountryProfileCareer): CountryCareerTimelineLine {
    return {
      id: career.id,
      player: career.player,
      position: this.resolveCareerPosition(career),
      positionGroup: career.positionGroup,
      period: this.formatCareerPeriod(career),
      careerPeriods: [
        {
          startYear: career.startYear,
          endYear: career.endYear,
          startSeason: career.startSeason,
          endSeason: career.endSeason
        }
      ],
      appearances: career.appearances,
      goals: career.goals,
      assists: career.assists,
      cleanSheets: career.cleanSheets,
      goalsConceded: career.goalsConceded,
      remark: career.remark,
      sourceCountries: career.country ? [career.country] : []
    };
  }

  private mergeCareerTimelineLine(
    left: CountryCareerTimelineLine,
    right: CountryCareerTimelineLine
  ) {
    return {
      ...left,
      careerPeriods: [...left.careerPeriods, ...right.careerPeriods],
      period: this.mergeCareerPeriods(left.period, right.period),
      appearances: this.sumNullable(left.appearances, right.appearances),
      goals: this.sumNullable(left.goals, right.goals),
      assists: this.sumNullable(left.assists, right.assists),
      cleanSheets: this.sumNullable(left.cleanSheets, right.cleanSheets),
      goalsConceded: this.sumNullable(left.goalsConceded, right.goalsConceded),
      remark: left.remark ?? right.remark ?? null,
      sourceCountries: [
        ...new Map(
          [...left.sourceCountries, ...right.sourceCountries].map((country) => [
            country.id,
            country
          ])
        ).values()
      ]
    };
  }

  private mapPlayerLine(
    player: Prisma.PlayerGetPayload<{ select: typeof PROFILE_PLAYER_SELECT }>,
    career?: CountryCareerTimelineLine
  ) {
    return {
      id: player.id,
      player,
      position: this.resolvePlayerPosition(player),
      pa: player.pa,
      period: career?.period ?? null,
      appearances: career?.appearances ?? null,
      goals: career?.goals ?? null,
      assists: career?.assists ?? null,
      cleanSheets: career?.cleanSheets ?? null,
      goalsConceded: career?.goalsConceded ?? null,
      sourceCountries: career?.sourceCountries ?? []
    };
  }

  private resolveCareerPosition(
    career: Prisma.PlayerCareerGetPayload<{
      include: { player: { select: typeof PROFILE_PLAYER_SELECT } };
    }>
  ) {
    return this.resolvePositionText(
      career.position ?? career.player.primaryRole ?? career.player.positions
    );
  }

  private resolvePlayerPosition(
    player: Prisma.PlayerGetPayload<{ select: typeof PROFILE_PLAYER_SELECT }>
  ) {
    return this.resolvePositionText(player.primaryRole ?? player.positions);
  }

  private resolvePositionText(value?: string | null) {
    const [position] = (value ?? '').split(/[、,，/\s]+/).filter(Boolean);
    return position || '未分组';
  }

  private mergeCareerPeriods(left: string | null, right: string | null) {
    if (!left) return right;
    if (!right) return left;
    if (left.includes(right)) return left;
    return `${left}、${right}`;
  }

  private getCareerTimelineKey(
    career: Prisma.PlayerCareerGetPayload<{
      include: { player: { select: typeof PROFILE_PLAYER_SELECT } };
    }>
  ) {
    return career.playerId;
  }

  private sumNullable(left?: number | null, right?: number | null) {
    if (left === null || left === undefined) {
      return right ?? null;
    }

    if (right === null || right === undefined) {
      return left;
    }

    return left + right;
  }

  private formatCareerPeriod(career: {
    startSeason: string | null;
    endSeason: string | null;
    startYear: number | null;
    endYear: number | null;
  }) {
    if (career.startSeason || career.endSeason) {
      return [career.startSeason, career.endSeason].filter(Boolean).join(' - ') || null;
    }

    if (career.startYear || career.endYear) {
      if (career.startYear && career.endYear) {
        const endYearText =
          Math.floor(career.startYear / 100) === Math.floor(career.endYear / 100)
            ? String(career.endYear).slice(2)
            : String(career.endYear);

        return `${career.startYear}-${endYearText}`;
      }

      return career.startYear ? `${career.startYear}-` : `-${career.endYear}`;
    }

    return null;
  }

  private getPlayerDecade(value: number | null) {
    if (!value) {
      return '未知年代';
    }

    const year = new Date(value).getFullYear();

    if (!Number.isFinite(year)) {
      return '未知年代';
    }

    const start = Math.floor(year / 10) * 10;
    return `${start}-${start + 9}`;
  }

  private compareDecade(a: string, b: string) {
    if (a === '未知年代') return 1;
    if (b === '未知年代') return -1;
    return Number(a.slice(0, 4)) - Number(b.slice(0, 4));
  }

  private async buildHonorWhere(
    query: CountryHonorListQuery
  ): Promise<Prisma.CompetitionStandingWhereInput> {
    const keyword = query.keyword?.trim();
    const year = toInteger(query.year, Number.NaN);
    const countryIds = query.countryId
      ? await this.getCountryIdsWithInheritedSources(query.countryId)
      : null;

    return {
      countryId: countryIds ? { in: countryIds } : { not: null },
      ...(this.isPlacement(query.placement) ? { placement: query.placement } : {}),
      edition: {
        ...(query.competitionId ? { competitionId: query.competitionId } : {}),
        ...(Number.isFinite(year) ? { year } : {}),
        competition: {
          targetType: CompetitionTargetType.COUNTRY
        }
      },
      ...(keyword
        ? {
            OR: [
              { country: { name: { contains: keyword, mode: 'insensitive' } } },
              { country: { uid: { contains: keyword, mode: 'insensitive' } } },
              { remark: { contains: keyword, mode: 'insensitive' } },
              { edition: { name: { contains: keyword, mode: 'insensitive' } } },
              { edition: { season: { contains: keyword, mode: 'insensitive' } } },
              { edition: { host: { contains: keyword, mode: 'insensitive' } } },
              { edition: { competition: { name: { contains: keyword, mode: 'insensitive' } } } },
              { edition: { competition: { code: { contains: keyword, mode: 'insensitive' } } } },
              {
                edition: { competition: { category: { contains: keyword, mode: 'insensitive' } } }
              },
              { edition: { competition: { level: { contains: keyword, mode: 'insensitive' } } } },
              { edition: { competition: { format: { contains: keyword, mode: 'insensitive' } } } }
            ]
          }
        : {})
    };
  }

  private mapHonorRecord(
    item: Prisma.CompetitionStandingGetPayload<{ include: typeof COUNTRY_HONOR_INCLUDE }>
  ) {
    return {
      id: item.id,
      placement: item.placement,
      remark: item.remark,
      country: item.country,
      competition: item.edition.competition,
      edition: {
        id: item.edition.id,
        name: item.edition.name,
        season: item.edition.season,
        year: item.edition.year,
        host: item.edition.host,
        externalUrl: item.edition.externalUrl,
        remark: item.edition.remark
      },
      standings: this.mapCountryStandingSummary(item.edition.standings)
    };
  }

  private mapCountryStandingSummary(
    standings: Array<
      Prisma.CompetitionStandingGetPayload<{
        include: { country: { select: typeof COUNTRY_REF_SELECT } };
      }>
    >
  ) {
    return Object.fromEntries(
      standings.map((standing) => [standing.placement, standing.country])
    ) as Record<CompetitionStandingPlacement, (typeof standings)[number]['country']>;
  }

  private isPlacement(value: string | undefined): value is CompetitionStandingPlacement {
    return (
      value !== undefined &&
      Object.values(CompetitionStandingPlacement).includes(value as CompetitionStandingPlacement)
    );
  }

  private handleDeleteError(error: unknown, label: string): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2025') {
        throw new NotFoundException(`${label}不存在。`);
      }

      if (error.code === 'P2003') {
        throw new BadRequestException(`${label}存在关联数据，不能直接删除。`);
      }
    }

    throw error;
  }
}

function isString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number' && Number.isFinite(value);
}
