import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import {
  AwardScopeType,
  AwardTargetType,
  CompetitionEditionStandingMode,
  CompetitionScopeType,
  CompetitionStandingPlacement,
  CompetitionTargetType,
  HonorRuleConversionType,
  HonorRulePlacementScope,
  PlayerCareerType,
  PlayerTeamHonorSourceType,
  PlayerTeamHonorStatus,
  Prisma
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import {
  AWARD_SCORING_COMPETITION_INCLUDE,
  resolveAwardCompetition
} from '../awards/award-competition-history.js';
import { parsePaSourceContext } from './pa-evaluation.js';
import { parseWorkshopPa } from './player-workshop.js';
import { findInitialClubCareer } from './initial-club.js';
import { resolvePagination, toNumber } from '../common/pagination.js';
import { resolvePreferredFootValue } from '../common/player-preferred-foot.js';
import { competitionScaleCoefficient } from '../honor-rules/competition-scale-coefficient.js';
import { leagueThirdPlaceShareCoefficient } from '../honor-rules/league-third-place-share.js';
import {
  regionalChampionCoefficient,
  REGIONAL_CHAMPION_SCORE_NOTE
} from '../honor-rules/regional-champion-coefficient.js';
import {
  buildLeagueComprehensiveAwardGroupKey,
  buildMonthlyAwardGroupKey,
  selectHalfScoringAnnualLineupRecipientIds,
  selectHighestLeagueComprehensiveAwardRecipientIds,
  selectNonScoringOnzeRecipientIds,
  selectScoringMonthlyAwardRecipientIds
} from '../award-rules/award-score-combination.js';
import type {
  PlayerAwardRecipientPayload,
  PlayerCareerPayload,
  PlayerHonorPayload,
  PlayerHonorSummaryQuery,
  PlayerListQuery,
  PlayerPaAdjustmentBatchPayload,
  PlayerPaAdjustmentColumn,
  PlayerPaAdjustmentResult,
  PlayerPaEvaluationPayload,
  PlayerPaEvaluationQuery,
  PlayerPaEvaluationRow,
  PlayerPayload,
  PlayerWorkshopPayload,
  PlayerTeamHonorPayload,
  SavePlayerAwardRecipientGroupBody,
  SavePlayerCareersBody,
  SavePlayerTeamHonorGroupBody,
  TeamHonorStandingOptionQuery
} from './players.types.js';

const FIFA_WORLD_CUP_GOLDEN_BALL_CODE = 'FIFA_WORLD_CUP_GOLDEN_BALL';
const DOMESTIC_LEAGUE_MONTHLY_AWARD_CATEGORY = '国联月度奖';

const PLAYER_CAREER_INCLUDE = {
  club: {
    select: {
      id: true,
      uid: true,
      name: true,
      shortName: true,
      externalUrl: true,
      exists: true,
      federationRef: {
        select: {
          id: true,
          uid: true,
          code: true,
          name: true
        }
      },
      countryRef: {
        select: {
          id: true,
          uid: true,
          name: true,
          shortName: true
        }
      }
    }
  },
  country: {
    select: {
      id: true,
      uid: true,
      name: true,
      shortName: true,
      externalUrl: true,
      federationRef: {
        select: {
          id: true,
          uid: true,
          code: true,
          name: true
        }
      }
    }
  }
} satisfies Prisma.PlayerCareerInclude;

const CLUB_NAME_REF_SELECT = {
  id: true,
  uid: true,
  name: true,
  shortName: true,
  externalUrl: true,
  exists: true,
  federationRef: {
    select: {
      id: true,
      uid: true,
      code: true,
      name: true
    }
  }
} satisfies Prisma.ClubSelect;

const PLAYER_LIST_INCLUDE = {
  hairColorRef: {
    select: {
      id: true,
      code: true,
      name: true,
      description: true
    }
  },
  country: {
    select: {
      id: true,
      uid: true,
      name: true,
      shortName: true,
      externalUrl: true,
      federationRef: {
        select: {
          id: true,
          uid: true,
          code: true,
          name: true
        }
      }
    }
  },
  club: {
    select: {
      id: true,
      uid: true,
      name: true,
      shortName: true,
      externalUrl: true,
      exists: true,
      countryRef: {
        select: {
          id: true,
          uid: true,
          name: true,
          shortName: true
        }
      }
    }
  },
  initialClubRef: {
    select: CLUB_NAME_REF_SELECT
  },
  confederationRef: {
    select: {
      id: true,
      uid: true,
      name: true,
      code: true
    }
  },
  playerTypeRef: {
    select: {
      id: true,
      code: true,
      name: true
    }
  },
  ethnicityRef: {
    select: {
      id: true,
      code: true,
      name: true
    }
  },
  preferredFootRef: {
    select: {
      id: true,
      code: true,
      name: true
    }
  },
  birthCountry: {
    select: {
      id: true,
      uid: true,
      name: true,
      shortName: true
    }
  },
  birthCityRef: {
    select: {
      id: true,
      uid: true,
      name: true,
      country: {
        select: {
          id: true,
          uid: true,
          name: true,
          shortName: true
        }
      }
    }
  },
  nationalities: {
    include: {
      country: {
        select: {
          id: true,
          uid: true,
          name: true,
          shortName: true
        }
      }
    }
  },
  careers: {
    include: PLAYER_CAREER_INCLUDE,
    orderBy: [{ sortOrder: 'asc' }, { startYear: 'asc' }, { startSeason: 'asc' }]
  }
} satisfies Prisma.PlayerInclude;

const PLAYER_AWARD_RECIPIENT_INCLUDE = {
  edition: {
    include: {
      competitionEdition: {
        include: {
          competition: { include: AWARD_SCORING_COMPETITION_INCLUDE }
        }
      },
      award: {
        include: {
          competition: { include: AWARD_SCORING_COMPETITION_INCLUDE },
          confederation: {
            select: {
              id: true,
              uid: true,
              code: true,
              name: true
            }
          },
          country: {
            select: {
              id: true,
              uid: true,
              name: true,
              externalUrl: true
            }
          }
        }
      }
    }
  }
} satisfies Prisma.AwardRecipientInclude;

const TEAM_HONOR_STANDING_INCLUDE = {
  edition: {
    include: {
      competition: {
        include: {
          scopeConfederations: true,
          scopeCountries: true,
          editions: {
            select: {
              year: true,
              quantity: true,
              championShare: true
            }
          }
        }
      }
    }
  },
  country: {
    select: {
      id: true,
      uid: true,
      name: true,
      shortName: true,
      externalUrl: true,
      federationRef: {
        select: {
          id: true,
          uid: true,
          code: true,
          name: true
        }
      }
    }
  },
  club: {
    select: {
      id: true,
      uid: true,
      name: true,
      shortName: true,
      externalUrl: true,
      exists: true,
      federationRef: {
        select: {
          id: true,
          uid: true,
          code: true,
          name: true
        }
      },
      countryRef: {
        select: {
          id: true,
          uid: true,
          name: true,
          shortName: true
        }
      }
    }
  }
} satisfies Prisma.CompetitionStandingInclude;

const PLAYER_TEAM_HONOR_INCLUDE = {
  standing: {
    include: TEAM_HONOR_STANDING_INCLUDE
  },
  career: {
    include: PLAYER_CAREER_INCLUDE
  }
} satisfies Prisma.PlayerTeamHonorInclude;

const PLAYER_LIST_SCORE_INCLUDE = {
  ...PLAYER_LIST_INCLUDE,
  awardRecipients: {
    where: { targetType: AwardTargetType.PLAYER },
    include: PLAYER_AWARD_RECIPIENT_INCLUDE,
    orderBy: [{ edition: { year: 'desc' } }, { rank: 'asc' }, { placement: 'asc' }]
  },
  teamHonors: {
    where: { status: PlayerTeamHonorStatus.CONFIRMED },
    include: PLAYER_TEAM_HONOR_INCLUDE,
    orderBy: [{ createdAt: 'desc' }]
  },
  honors: {
    orderBy: [{ sortOrder: 'asc' }, { season: 'asc' }, { name: 'asc' }]
  },
  paEvaluation: true
} satisfies Prisma.PlayerInclude;

const PLAYER_DETAIL_INCLUDE = {
  ...PLAYER_LIST_INCLUDE,
  ethnicityRef: {
    select: {
      id: true,
      code: true,
      name: true,
      description: true
    }
  },
  hairColorRef: {
    select: {
      id: true,
      code: true,
      name: true,
      description: true
    }
  },
  preferredFootRef: {
    select: {
      id: true,
      code: true,
      name: true,
      description: true
    }
  },
  awardRecipients: {
    where: { targetType: AwardTargetType.PLAYER },
    include: PLAYER_AWARD_RECIPIENT_INCLUDE,
    orderBy: [{ edition: { year: 'desc' } }, { rank: 'asc' }, { placement: 'asc' }]
  },
  teamHonors: {
    where: { status: PlayerTeamHonorStatus.CONFIRMED },
    include: PLAYER_TEAM_HONOR_INCLUDE,
    orderBy: [{ createdAt: 'desc' }]
  },
  honors: {
    orderBy: [{ sortOrder: 'asc' }, { season: 'asc' }, { name: 'asc' }]
  },
  paEvaluation: true,
  paAdjustmentEntries: {
    include: {
      batch: true
    },
    orderBy: [{ batch: { createdAt: 'asc' } }, { createdAt: 'asc' }]
  }
} satisfies Prisma.PlayerInclude;

type PlayerHonorSummaryPlayer = Prisma.PlayerGetPayload<{
  include: typeof PLAYER_DETAIL_INCLUDE;
}>;
type PlayerListScorePlayer = Prisma.PlayerGetPayload<{
  include: typeof PLAYER_LIST_SCORE_INCLUDE;
}>;
type PlayerPaEvaluationPlayer = Prisma.PlayerGetPayload<{
  include: typeof PLAYER_PA_EVALUATION_INCLUDE;
}>;
type PlayerPaAdjustmentPlayer = Prisma.PlayerGetPayload<{
  include: typeof PLAYER_PA_ADJUSTMENT_INCLUDE;
}>;
type PlayerAwardRecipientRecord = PlayerHonorSummaryPlayer['awardRecipients'][number];
type PlayerTeamHonorRecord = PlayerHonorSummaryPlayer['teamHonors'][number];
type PlayerAwardCompetition = NonNullable<
  PlayerAwardRecipientRecord['edition']['award']['competition']
>;
type PlayerHonorCompetition = PlayerTeamHonorRecord['standing']['edition']['competition'];
type PlayerAwardRule = Prisma.AwardRuleGetPayload<Record<string, never>>;
type PlayerHonorRule = Prisma.HonorRuleGetPayload<{ include: { coefficients: true } }>;
type PlayerHonorScoreBucketKey =
  | 'worldAwardScore'
  | 'continentalAwardScore'
  | 'countryAwardScore'
  | 'leagueAwardScore'
  | 'clubAwardScore'
  | 'mediaAwardScore'
  | 'worldCupScore'
  | 'continentalCupScore'
  | 'continentalLeagueScore'
  | 'domesticLeagueScore'
  | 'domesticCupScore'
  | 'countryCupScore'
  | 'internationalClubScore'
  | 'otherTeamHonorScore';
type PlayerHonorListColumnKey =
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
type PlayerHonorSummaryScoreKey = PlayerHonorListColumnKey;
type PlayerHonorSummaryScoreMap = Record<PlayerHonorSummaryScoreKey, number>;
type PlayerHonorScoreDetail = {
  label: string;
  competitionName: string | null;
  placementLabel: string | null;
  score: number;
  placementScore: number;
  qualityCoefficient: number;
  conversionCoefficient: number;
  editionShareCoefficient?: number | null;
  combinationCoefficient: number;
  ruleName: string;
  externalUrl: string | null;
  sourceName: string | null;
};
type PlayerHonorScoreDetailMap = Record<PlayerHonorSummaryScoreKey, PlayerHonorScoreDetail[]>;
type PlayerHonorListColumn = {
  key: PlayerHonorListColumnKey;
  label: string;
  group: string;
  sourceType: 'AWARD' | 'TEAM' | 'ACHIEVEMENT';
};
type PlayerHonorSummaryColumn = PlayerHonorListColumn & {
  key: PlayerHonorSummaryScoreKey;
  sourceType: 'AWARD' | 'TEAM' | 'ACHIEVEMENT';
};
type PlayerHonorListCell = {
  text: string;
  items: string[];
};
type PlayerHonorListCellMap = Record<PlayerHonorListColumnKey, PlayerHonorListCell>;
type PlayerHonorListEntry = {
  title: string;
  subjectName: string | null;
  periods: Array<{
    sourceId?: string;
    label: string;
    sortYear: number;
    placement: string | null;
  }>;
  sortOrder: number;
};
type PlayerHonorListUnit = {
  title: string;
  label: string;
  sortYear: number;
  sortOrder: number;
};
type PlayerPaAdjustmentBatchRecord = Prisma.PlayerPaAdjustmentBatchGetPayload<
  Record<string, never>
>;
type PlayerPaEvaluationData = {
  suggestedPa?: number | null;
  evidenceStatus?: string;
  careerAssessment?: string | null;
  honorAssessment?: string | null;
  comparisonAssessment?: string | null;
  evaluationReason?: string | null;
  sourceContext?: Prisma.InputJsonObject;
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
};
type ScoredPlayerAward = {
  recipientId: string;
  playerId: string;
  scoreKey: PlayerHonorSummaryScoreKey;
  groupKey: string;
  leagueComprehensiveGroupKey: string | null;
  monthlyAwardGroupKey: string | null;
  rule: PlayerAwardRule;
  score: number;
  scopeType: AwardScopeType;
  category: string | null;
  competitionId: string | null;
  competitionEditionId: string | null;
  period: string;
  awardSortOrder: number;
  awardCode: string;
  year: number | null;
  confederationId: string | null;
  detail: PlayerHonorScoreDetail;
};

const PLAYER_HONOR_LIST_COLUMNS: PlayerHonorListColumn[] = [
  { key: 'worldAward', label: '世界', group: '奖项', sourceType: 'AWARD' },
  { key: 'continentalAward', label: '洲际', group: '奖项', sourceType: 'AWARD' },
  { key: 'countryAward', label: '国家', group: '奖项', sourceType: 'AWARD' },
  { key: 'mediaAward', label: '媒体/附加', group: '奖项', sourceType: 'AWARD' },
  { key: 'worldCupTrophy', label: '奖杯', group: '世界杯', sourceType: 'TEAM' },
  { key: 'worldCupAward', label: '奖项', group: '世界杯', sourceType: 'AWARD' },
  { key: 'continentalCupTrophy', label: '奖杯', group: '洲际杯', sourceType: 'TEAM' },
  { key: 'continentalCupAward', label: '奖项', group: '洲际杯', sourceType: 'AWARD' },
  { key: 'continentalLeagueTrophy', label: '奖杯', group: '洲际联赛', sourceType: 'TEAM' },
  { key: 'continentalLeagueAward', label: '奖项', group: '洲际联赛', sourceType: 'AWARD' },
  { key: 'domesticLeagueTrophy', label: '奖杯', group: '国内联赛', sourceType: 'TEAM' },
  { key: 'domesticLeagueAward', label: '奖项', group: '国内联赛', sourceType: 'AWARD' },
  { key: 'domesticCupTrophy', label: '奖杯', group: '国内杯赛', sourceType: 'TEAM' },
  { key: 'domesticCupAward', label: '奖项', group: '国内杯赛', sourceType: 'AWARD' },
  { key: 'otherCountryTrophy', label: '奖杯', group: '其他国家队', sourceType: 'TEAM' },
  { key: 'otherCountryAward', label: '奖项', group: '其他国家队', sourceType: 'AWARD' },
  { key: 'otherClubTrophy', label: '奖杯', group: '其他俱乐部', sourceType: 'TEAM' },
  { key: 'otherClubAward', label: '奖项', group: '其他俱乐部', sourceType: 'AWARD' },
  { key: 'achievement', label: '成就', group: '成就', sourceType: 'ACHIEVEMENT' }
];

const PLAYER_HONOR_SUMMARY_COLUMNS: PlayerHonorSummaryColumn[] = PLAYER_HONOR_LIST_COLUMNS;
const PLAYER_ACHIEVEMENT_SCORE_CAP = 10;
type PlayerHonorSummarySortKey =
  | 'achievementScore'
  | 'pa'
  | 'awardCount'
  | 'teamHonorCount'
  | 'awardScore'
  | 'teamHonorScore'
  | 'totalScore';
const PLAYER_PA_EVALUATION_INCLUDE = {
  ...PLAYER_LIST_SCORE_INCLUDE
} satisfies Prisma.PlayerInclude;
const PLAYER_PA_ADJUSTMENT_INCLUDE = {
  ...PLAYER_LIST_INCLUDE,
  paEvaluation: true,
  paAdjustmentEntries: {
    include: {
      batch: true
    },
    orderBy: [{ batch: { createdAt: 'asc' } }, { createdAt: 'asc' }]
  }
} satisfies Prisma.PlayerInclude;

@Injectable()
export class PlayersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PlayerListQuery) {
    const pagination = resolvePagination(query);
    const where = this.buildWhere(query);
    const orderBy = this.buildOrderBy(query);
    const [items, total, awardRules, honorRules] = await this.prisma.$transaction([
      this.prisma.player.findMany({
        where,
        include: PLAYER_LIST_SCORE_INCLUDE,
        orderBy,
        skip: pagination.skip,
        take: pagination.take
      }),
      this.prisma.player.count({ where }),
      this.prisma.awardRule.findMany({
        where: { enabled: true },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
      }),
      this.prisma.honorRule.findMany({
        where: { enabled: true },
        include: { coefficients: true },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
      })
    ]);

    const listItems = items.map((item) => {
      const scoreRow = this.buildPlayerHonorSummaryRow(item, awardRules, honorRules);
      const enrichedItem = this.attachCareerSummaries(item);
      const listItem = { ...enrichedItem } as Partial<typeof enrichedItem>;
      const coreEvaluation = enrichedItem.paEvaluation?.coreEvaluation ?? null;

      delete listItem.awardRecipients;
      delete listItem.teamHonors;
      delete listItem.honors;
      delete listItem.paEvaluation;

      return {
        ...listItem,
        coreEvaluation,
        honorScore: scoreRow.totalScore,
        totalScore: scoreRow.totalScore,
        awardCount: scoreRow.awardCount,
        teamHonorCount: scoreRow.teamHonorCount,
        achievementCount: scoreRow.achievementCount,
        awardScore: scoreRow.personalAwardScore,
        teamHonorScore: scoreRow.teamHonorScore,
        achievementScore: scoreRow.achievementScore
      };
    });

    return {
      items: await this.attachInitialClubRefs(listItems),
      page: pagination.page,
      pageSize: pagination.pageSize,
      total
    };
  }

  async findPaEvaluations(query: PlayerPaEvaluationQuery) {
    const pagination = resolvePagination(query);
    const where = this.buildHonorSummaryWhere(query);
    const [items, total, awardRules, honorRules] = await this.prisma.$transaction([
      this.prisma.player.findMany({
        where,
        include: PLAYER_PA_EVALUATION_INCLUDE,
        orderBy: [{ pa: { sort: 'desc', nulls: 'last' } }, { chineseName: 'asc' }, { uid: 'asc' }],
        skip: pagination.skip,
        take: pagination.take
      }),
      this.prisma.player.count({ where }),
      this.prisma.awardRule.findMany({ where: { enabled: true } }),
      this.prisma.honorRule.findMany({ where: { enabled: true }, include: { coefficients: true } })
    ]);

    return {
      items: items.map((item) => {
        const score = this.buildPlayerHonorSummaryRow(item, awardRules, honorRules);
        return {
          ...this.toPaEvaluationRow(item),
          honorSummary: {
            awardCount: score.awardCount,
            teamHonorCount: score.teamHonorCount,
            achievementCount: score.achievementCount,
            personalAwardScore: score.personalAwardScore,
            teamHonorScore: score.teamHonorScore,
            achievementScore: score.achievementScore,
            totalScore: score.totalScore
          }
        };
      }),
      page: pagination.page,
      pageSize: pagination.pageSize,
      total
    };
  }

  async updatePaEvaluation(id: string, body: PlayerPaEvaluationPayload) {
    const player = await this.prisma.player.findUnique({
      where: { id },
      select: { id: true, pa: true }
    });

    if (!player) {
      throw new NotFoundException('球员不存在。');
    }

    const pa = Object.prototype.hasOwnProperty.call(body, 'pa')
      ? this.optionalInteger(body.pa, 'PA', 0, 200)
      : undefined;
    const evaluationData = this.buildPaEvaluationData(body);
    if (body.applySuggestedPa !== undefined && typeof body.applySuggestedPa !== 'boolean') {
      throw new BadRequestException('采用建议值参数无效。');
    }

    await this.prisma.$transaction(
      async (tx) => {
        const currentPlayer = await tx.player.findUniqueOrThrow({
          where: { id },
          select: { pa: true, chineseName: true }
        });
        const existingEvaluation = await tx.playerPaEvaluation.findUnique({
          where: { playerId: id },
          select: {
            initialPa: true,
            suggestedPa: true,
            evaluationReason: true,
            evidenceStatus: true,
            careerAssessment: true,
            honorAssessment: true,
            comparisonAssessment: true
          }
        });
        const suggestion =
          evaluationData.suggestedPa !== undefined
            ? evaluationData.suggestedPa
            : existingEvaluation?.suggestedPa;
        const reason =
          evaluationData.evaluationReason !== undefined
            ? evaluationData.evaluationReason
            : existingEvaluation?.evaluationReason;
        let status =
          evaluationData.evidenceStatus ?? existingEvaluation?.evidenceStatus ?? 'UNREVIEWED';
        if (suggestion !== null && suggestion !== undefined && !reason) {
          throw new BadRequestException('填写建议值时须补充评定理由。');
        }
        const hasAssessment = !['careerAssessment', 'honorAssessment', 'comparisonAssessment'].some(
          (key) => {
            const field = key as 'careerAssessment' | 'honorAssessment' | 'comparisonAssessment';
            return !(evaluationData[field] !== undefined
              ? evaluationData[field]
              : existingEvaluation?.[field]);
          }
        );
        const hasProposal = suggestion !== null && suggestion !== undefined && Boolean(reason);
        if (body.applySuggestedPa || status === 'VERIFIED') {
          if (!hasProposal || !hasAssessment) {
            throw new BadRequestException(
              '确认评定前须填写建议值、评定理由及生涯、荣誉和标杆比较。'
            );
          }
          status = 'VERIFIED';
        } else if (status === 'UNREVIEWED' && hasProposal && hasAssessment) {
          status = 'PARTIAL';
        }
        evaluationData.evidenceStatus = status;
        const nextPa = body.applySuggestedPa ? suggestion : pa;
        if (body.applySuggestedPa && pa !== undefined && pa !== suggestion) {
          throw new BadRequestException('正式值与采用的建议值不一致。');
        }
        const initialPa =
          evaluationData.initialPa ??
          existingEvaluation?.initialPa ??
          currentPlayer.pa ??
          nextPa ??
          null;

        if (nextPa !== undefined && nextPa !== currentPlayer.pa) {
          await tx.player.update({
            where: { id },
            data: { pa: nextPa }
          });
          const inputBatch = await this.getOrCreatePaInputBatch(tx);
          await tx.playerPaAdjustmentEntry.upsert({
            where: { batchId_playerId: { batchId: inputBatch.id, playerId: id } },
            create: { batchId: inputBatch.id, playerId: id, pa: nextPa, remark: reason ?? null },
            update: { pa: nextPa, remark: reason ?? null }
          });
        }

        await tx.playerPaEvaluation.upsert({
          where: { playerId: id },
          create: {
            playerId: id,
            ...evaluationData,
            initialPa
          },
          update: evaluationData
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );

    const updated = await this.prisma.player.findUniqueOrThrow({
      where: { id },
      include: PLAYER_PA_EVALUATION_INCLUDE
    });

    return this.toPaEvaluationRow(updated);
  }

  async findPaAdjustments(query: PlayerPaEvaluationQuery): Promise<PlayerPaAdjustmentResult> {
    const pagination = resolvePagination(query);
    const where = this.buildHonorSummaryWhere(query);
    const [players, total, batches] = await this.prisma.$transaction([
      this.prisma.player.findMany({
        where,
        include: PLAYER_PA_ADJUSTMENT_INCLUDE,
        orderBy: [{ pa: { sort: 'desc', nulls: 'last' } }, { chineseName: 'asc' }, { uid: 'asc' }],
        skip: pagination.skip,
        take: pagination.take
      }),
      this.prisma.player.count({ where }),
      this.prisma.playerPaAdjustmentBatch.findMany({
        orderBy: [{ createdAt: 'asc' }, { label: 'asc' }]
      })
    ]);
    const columns: PlayerPaAdjustmentColumn[] = [
      { key: 'initial', label: '初始', kind: 'initial' },
      { key: 'input', label: '录入', kind: 'batch' },
      ...batches
        .filter((batch) => batch.label !== '录入')
        .map((batch) => ({
          key: batch.id,
          label: batch.label,
          kind: 'batch' as const,
          createdAt: batch.createdAt.getTime()
        }))
    ];

    return {
      items: players.map((player) => this.toPaAdjustmentRow(player, batches)),
      columns,
      page: pagination.page,
      pageSize: pagination.pageSize,
      total
    };
  }

  async createPaAdjustmentBatch(body: PlayerPaAdjustmentBatchPayload) {
    const label = this.optionalText(body.label) ?? this.createPaAdjustmentBatchLabel();
    const items = body.items ?? [];

    if (!items.length) {
      throw new BadRequestException('请至少录入一名球员的 PA 调整。');
    }

    const parsedItems = items.map((item) => {
      const playerId = this.requiredText(item.playerId, '球员');
      const pa = this.optionalInteger(item.pa, 'PA', 0, 200);

      if (pa === null) {
        throw new BadRequestException('PA不能为空。');
      }

      return {
        playerId,
        pa,
        remark: this.optionalText(item.remark)
      };
    });
    const playerIds = [...new Set(parsedItems.map((item) => item.playerId))];

    if (playerIds.length !== parsedItems.length) {
      throw new BadRequestException('同一批次不能重复录入同一名球员。');
    }

    const players = await this.prisma.player.findMany({
      where: { id: { in: playerIds } },
      select: { id: true, pa: true }
    });

    if (players.length !== playerIds.length) {
      throw new BadRequestException('存在无效球员，无法创建 PA 调整。');
    }

    const playerMap = new Map(players.map((player) => [player.id, player]));

    return this.prisma.$transaction(
      async (tx) => {
        const batch =
          label === '录入'
            ? await this.getOrCreatePaInputBatch(tx)
            : await tx.playerPaAdjustmentBatch.create({
                data: {
                  label,
                  remark: this.optionalText(body.remark)
                }
              });

        for (const item of parsedItems) {
          const player = playerMap.get(item.playerId)!;
          const existingEvaluation = await tx.playerPaEvaluation.findUnique({
            where: { playerId: item.playerId },
            select: { initialPa: true }
          });

          if (!existingEvaluation) {
            await tx.playerPaEvaluation.create({
              data: {
                playerId: item.playerId,
                initialPa: player.pa
              }
            });
          } else if (existingEvaluation.initialPa === null) {
            await tx.playerPaEvaluation.update({
              where: { playerId: item.playerId },
              data: { initialPa: player.pa }
            });
          }

          await tx.playerPaAdjustmentEntry.upsert({
            where: { batchId_playerId: { batchId: batch.id, playerId: item.playerId } },
            create: {
              batchId: batch.id,
              playerId: item.playerId,
              pa: item.pa,
              remark: item.remark
            },
            update: { pa: item.pa, remark: item.remark }
          });
          await tx.player.update({
            where: { id: item.playerId },
            data: { pa: item.pa }
          });
        }

        return tx.playerPaAdjustmentBatch.findUniqueOrThrow({
          where: { id: batch.id },
          include: {
            entries: {
              include: {
                player: {
                  select: {
                    id: true,
                    uid: true,
                    chineseName: true,
                    englishName: true,
                    birthDate: true,
                    primaryRole: true,
                    positions: true,
                    country: {
                      select: {
                        id: true,
                        uid: true,
                        name: true,
                        shortName: true
                      }
                    },
                    club: {
                      select: {
                        id: true,
                        uid: true,
                        name: true,
                        shortName: true,
                        externalUrl: true,
                        exists: true
                      }
                    }
                  }
                }
              }
            }
          }
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
    );
  }

  private async getOrCreatePaInputBatch(tx: Prisma.TransactionClient) {
    const existing = await tx.playerPaAdjustmentBatch.findFirst({
      where: { label: '录入' },
      orderBy: [{ createdAt: 'desc' }, { id: 'desc' }]
    });
    return (
      existing ??
      tx.playerPaAdjustmentBatch.create({
        data: { label: '录入', remark: '球员资料录入后确认的正式 PA，持续更新此列。' }
      })
    );
  }

  async findHonorSummary(query: PlayerHonorSummaryQuery) {
    const pagination = resolvePagination(query);
    const where = this.buildHonorSummaryWhere(query);
    const [players, awardRules, honorRules] = await Promise.all([
      this.prisma.player.findMany({
        where,
        include: PLAYER_DETAIL_INCLUDE,
        orderBy: [{ pa: { sort: 'desc', nulls: 'last' } }, { chineseName: 'asc' }, { uid: 'asc' }]
      }),
      this.prisma.awardRule.findMany({
        where: { enabled: true },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
      }),
      this.prisma.honorRule.findMany({
        where: { enabled: true },
        include: { coefficients: true },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
      })
    ]);
    const rows = players
      .map((player) => this.buildPlayerHonorSummaryRow(player, awardRules, honorRules))
      .filter((row) => row.totalScore > 0 || row.awardCount > 0 || row.teamHonorCount > 0);
    const sortedRows = this.sortPlayerHonorSummaryRows(rows, query);

    return {
      items: sortedRows.slice(pagination.skip, pagination.skip + pagination.take),
      columns: PLAYER_HONOR_SUMMARY_COLUMNS,
      page: pagination.page,
      pageSize: pagination.pageSize,
      total: sortedRows.length
    };
  }

  async findHonorListSummary(query: PlayerHonorSummaryQuery) {
    const pagination = resolvePagination(query);
    const where = this.buildHonorSummaryWhere(query);
    const [players, awardRules, honorRules] = await Promise.all([
      this.prisma.player.findMany({
        where,
        include: PLAYER_DETAIL_INCLUDE,
        orderBy: [{ pa: { sort: 'desc', nulls: 'last' } }, { chineseName: 'asc' }, { uid: 'asc' }]
      }),
      this.prisma.awardRule.findMany({
        where: { enabled: true },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
      }),
      this.prisma.honorRule.findMany({
        where: { enabled: true },
        include: { coefficients: true },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
      })
    ]);
    const rows = players
      .map((player) => {
        const scoreRow = this.buildPlayerHonorSummaryRow(player, awardRules, honorRules);

        return {
          ...this.buildPlayerHonorListRow(player, awardRules, honorRules),
          awardCount: scoreRow.awardCount,
          teamHonorCount: scoreRow.teamHonorCount,
          achievementCount: scoreRow.achievementCount,
          awardScore: scoreRow.awardScore,
          achievementScore: scoreRow.achievementScore,
          teamHonorScore: scoreRow.teamHonorScore,
          totalScore: scoreRow.totalScore
        };
      })
      .filter((row) => row.totalScore > 0 || row.awardCount > 0 || row.teamHonorCount > 0);
    const sortedRows = this.sortPlayerHonorSummaryRows(rows, query);

    return {
      items: sortedRows.slice(pagination.skip, pagination.skip + pagination.take),
      columns: PLAYER_HONOR_LIST_COLUMNS.filter((column) => column.key !== 'mediaAward'),
      page: pagination.page,
      pageSize: pagination.pageSize,
      total: sortedRows.length
    };
  }

  private sortPlayerHonorSummaryRows<
    T extends {
      chineseName: string;
      pa?: number | null;
      awardCount: number;
      teamHonorCount: number;
      achievementCount: number;
      awardScore: number;
      achievementScore: number;
      teamHonorScore: number;
      totalScore: number;
    }
  >(rows: T[], query: PlayerHonorSummaryQuery) {
    return [...rows].sort((left, right) => this.comparePlayerHonorSummaryRows(left, right, query));
  }

  private comparePlayerHonorSummaryRows<
    T extends {
      chineseName: string;
      pa?: number | null;
      awardCount: number;
      teamHonorCount: number;
      achievementCount: number;
      awardScore: number;
      achievementScore: number;
      teamHonorScore: number;
      totalScore: number;
    }
  >(left: T, right: T, query: PlayerHonorSummaryQuery) {
    const sortBy = this.resolvePlayerHonorSummarySortBy(query.sortBy);

    if (sortBy) {
      const direction = query.sortOrder === 'asc' ? 1 : -1;
      const sortDiff = this.compareNumber(left[sortBy], right[sortBy], direction);

      if (sortDiff !== 0) {
        return sortDiff;
      }
    }

    return this.compareDefaultPlayerHonorSummaryRows(left, right);
  }

  private resolvePlayerHonorSummarySortBy(sortBy?: string): PlayerHonorSummarySortKey | null {
    const sortMap = {
      achievement: 'achievementScore',
      achievementScore: 'achievementScore',
      pa: 'pa',
      awardCount: 'awardCount',
      teamHonorCount: 'teamHonorCount',
      awardScore: 'awardScore',
      teamHonorScore: 'teamHonorScore',
      totalScore: 'totalScore'
    } as const;

    return (
      (sortMap[sortBy as keyof typeof sortMap] as PlayerHonorSummarySortKey | undefined) ?? null
    );
  }

  private compareDefaultPlayerHonorSummaryRows(
    left: { chineseName: string; pa?: number | null; totalScore: number },
    right: { chineseName: string; pa?: number | null; totalScore: number }
  ) {
    if (left.totalScore !== right.totalScore) return right.totalScore - left.totalScore;
    if ((left.pa ?? 0) !== (right.pa ?? 0)) return (right.pa ?? 0) - (left.pa ?? 0);
    return left.chineseName.localeCompare(right.chineseName, 'zh-CN');
  }

  private compareNumber(
    leftValue: number | null | undefined,
    rightValue: number | null | undefined,
    direction: number
  ) {
    const leftNumber =
      typeof leftValue === 'number' && Number.isFinite(leftValue) ? leftValue : null;
    const rightNumber =
      typeof rightValue === 'number' && Number.isFinite(rightValue) ? rightValue : null;

    if (leftNumber === null && rightNumber === null) {
      return 0;
    }

    if (leftNumber === null) {
      return 1;
    }

    if (rightNumber === null) {
      return -1;
    }

    return leftNumber === rightNumber ? 0 : (leftNumber - rightNumber) * direction;
  }

  async findOne(id: string) {
    const player = await this.prisma.player.findUnique({
      where: { id },
      include: PLAYER_DETAIL_INCLUDE
    });

    if (!player) {
      throw new NotFoundException('球员不存在。');
    }

    const [enrichedPlayer] = await this.attachInitialClubRefs([this.attachCareerSummaries(player)]);
    const [awardRules, honorRules] = await Promise.all([
      this.prisma.awardRule.findMany({ where: { enabled: true } }),
      this.prisma.honorRule.findMany({
        where: { enabled: true },
        include: { coefficients: true },
        orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
      })
    ]);
    const sortedRules = this.sortPlayerAwardRulesBySpecificity(awardRules);
    const scoreRow = this.buildPlayerHonorSummaryRow(player, awardRules, honorRules);

    return {
      ...this.attachPlayerRelations(enrichedPlayer),
      honorScore: scoreRow.totalScore,
      teamHonors: player.teamHonors.map((honor) => {
        const edition = honor.standing.edition;
        return {
          ...honor,
          competitionChampionScore:
            this.resolveCompetitionStandingScoreDetail(
              honorRules,
              edition.competition,
              CompetitionStandingPlacement.CHAMPION,
              edition.year,
              edition.quantity,
              edition.championShare,
              edition.standingMode,
              edition.includeInStats
            )?.score ?? null
        };
      }),
      personalHonors: player.awardRecipients.map((recipient) => {
        const rule = this.findMatchingPlayerAwardRule(sortedRules, {
          scopeType: recipient.edition.award.scopeType,
          category: recipient.edition.award.category,
          placement: recipient.placement,
          rank: recipient.rank
        });
        const eventCoefficient = this.resolveEventAwardCoefficient({
          competition: resolveAwardCompetition(
            recipient.edition.award,
            recipient.edition.competitionEdition
          ),
          competitionEdition: recipient.edition.competitionEdition,
          honorRules
        });

        return {
          ...recipient,
          // Eligibility precedes the same-season highest-award and monthly-award caps.
          isScoring: Boolean(
            rule &&
            rule.baseScore *
              rule.coefficient *
              eventCoefficient.competitionCoefficient *
              eventCoefficient.editionShareCoefficient >
              0
          )
        };
      })
    };
  }

  async create(body: PlayerPayload) {
    const { data, nationalityIds, careers } = await this.buildPlayerData(body);
    await this.assertUniqueUid(data.uid);
    const player = await this.prisma.$transaction(async (tx) => {
      const created = await tx.player.create({
        data: {
          ...data,
          importKey: this.createManualImportKey('player', data.uid)
        },
        select: { id: true }
      });
      await this.replaceNationalities(tx, created.id, nationalityIds);
      if (careers) {
        await this.replaceCareers(tx, created.id, careers);
      }

      return created;
    });

    return this.findOne(player.id);
  }

  async createFromWorkshop(body: PlayerWorkshopPayload) {
    if (
      !body ||
      !/^[\da-f]{8}-[\da-f]{4}-4[\da-f]{3}-[89ab][\da-f]{3}-[\da-f]{12}$/i.test(
        body.requestId ?? ''
      )
    ) {
      throw new BadRequestException('草稿标识无效，请重新打开巨星工坊。');
    }
    const importKey = `workshop:player:${body.requestId}`;
    const prior = await this.prisma.player.findUnique({
      where: { importKey },
      select: { id: true }
    });
    if (prior) return { player: await this.findOne(prior.id), alreadyCreated: true };
    if (!body.player || typeof body.player !== 'object' || Array.isArray(body.player)) {
      throw new BadRequestException('球员草稿格式无效。');
    }
    const references = body.references ?? {};
    const evaluation = {
      reincarnationPa: parseWorkshopPa(references.reincarnationPa, '转世PA'),
      superDiamondPa: parseWorkshopPa(references.superDiamondPa, '超钻石PA'),
      websitePa: parseWorkshopPa(references.websitePa, '网站PA')
    };
    const { data, nationalityIds } = await this.buildPlayerData({
      ...body.player,
      uid: body.player.uid?.trim() || '-',
      ca: undefined,
      foot: undefined
    });
    if (
      data.skinTone &&
      (!/^\d+$/.test(data.skinTone) || Number(data.skinTone) < 1 || Number(data.skinTone) > 20)
    ) {
      throw new BadRequestException('肤色须为1–20之间的整数。');
    }
    const notes: string[] = [];
    for (const [key, label, id] of [
      ['nation', '国籍', data.countryId],
      ['city', '出生城市', data.birthCityId],
      ['club', '初始俱乐部', data.initialClubId]
    ] as const) {
      const uid = body.sourceUids?.[key];
      if (uid !== undefined && (typeof uid !== 'string' || uid.length > 200))
        throw new BadRequestException('原始UID格式无效。');
      if (uid?.trim() && !id) notes.push(`FM代码${label}UID ${uid.trim()}未找到唯一对应记录。`);
    }
    data.remark = [data.remark, ...notes].filter(Boolean).join('\n') || null;
    data.databaseSource = data.databaseSource || 'FM巨星工坊';
    let id: string;
    try {
      id = await this.prisma.$transaction(
        async (tx) => {
          if (
            data.uid !== '-' &&
            (await tx.player.findFirst({ where: { uid: data.uid }, select: { id: true } }))
          ) {
            throw new BadRequestException('球员UID已存在，请核对已有球员。');
          }
          const name = data.englishName;
          if (
            name &&
            (await tx.player.findFirst({
              where: {
                englishName: { equals: name, mode: 'insensitive' },
                birthDate: data.birthDate
              },
              select: { id: true }
            }))
          )
            throw new BadRequestException(
              '已有相同英文名和出生日期的球员，请先核对，避免重复入库。'
            );
          const created = await tx.player.create({
            data: { ...data, importKey },
            select: { id: true }
          });
          await this.replaceNationalities(tx, created.id, nationalityIds);
          await tx.playerPaEvaluation.create({
            data: { playerId: created.id, ...evaluation, evidenceStatus: 'UNREVIEWED' }
          });
          return created.id;
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
      );
    } catch (error) {
      const existing = await this.prisma.player.findUnique({
        where: { importKey },
        select: { id: true }
      });
      if (existing) return { player: await this.findOne(existing.id), alreadyCreated: true };
      throw error;
    }
    return { player: await this.findOne(id), alreadyCreated: false };
  }

  async update(id: string, body: PlayerPayload) {
    const existing = await this.prisma.player.findUnique({
      where: { id },
      select: {
        id: true,
        retirementDate: true,
        retirementYear: true,
        retired: true,
        deathDate: true,
        deceased: true
      }
    });

    if (!existing) {
      throw new NotFoundException('球员不存在。');
    }

    const retirementTimeOmitted =
      body.retirementDate === undefined && body.retirementYear === undefined;
    const { data, nationalityIds, careers } = await this.buildPlayerData({
      ...body,
      deathDate: body.deathDate === undefined ? existing.deathDate : body.deathDate,
      deceased: body.deceased === undefined ? existing.deceased : body.deceased,
      retirementDate: retirementTimeOmitted ? existing.retirementDate : body.retirementDate,
      retirementYear: retirementTimeOmitted ? existing.retirementYear : body.retirementYear,
      retired: body.retired === undefined ? existing.retired : body.retired
    });
    await this.assertUniqueUid(data.uid, id);
    await this.prisma.$transaction(async (tx) => {
      await tx.player.update({
        where: { id },
        data
      });
      await this.replaceNationalities(tx, id, nationalityIds);
      if (careers) {
        await this.replaceCareers(tx, id, careers);
      } else {
        await this.syncInitialClub(tx, id);
      }
    });

    return this.findOne(id);
  }

  async remove(id: string) {
    try {
      await this.prisma.player.delete({
        where: { id }
      });

      return { id };
    } catch (error) {
      this.handleDeleteError(error, '球员');
    }
  }

  async saveCareers(id: string, body: SavePlayerCareersBody) {
    await this.assertPlayerExists(id);
    const careers = await this.buildCareerData(body.careers ?? []);

    await this.prisma.$transaction(async (tx) => {
      await this.replaceCareers(tx, id, careers);
    });

    return this.findOne(id);
  }

  async createAwardRecipient(id: string, body: PlayerAwardRecipientPayload) {
    await this.assertPlayerExists(id);
    const editionId = this.requiredText(body.editionId, '奖项届次');
    await this.assertAwardEditionExists(editionId);
    const data = this.buildAwardRecipientData(body);

    return this.prisma.awardRecipient.upsert({
      where: {
        editionId_targetType_playerId: {
          editionId,
          targetType: AwardTargetType.PLAYER,
          playerId: id
        }
      },
      create: {
        editionId,
        targetType: AwardTargetType.PLAYER,
        playerId: id,
        ...data
      },
      update: data,
      include: PLAYER_AWARD_RECIPIENT_INCLUDE
    });
  }

  async saveAwardRecipientGroup(id: string, body: SavePlayerAwardRecipientGroupBody) {
    await this.assertPlayerExists(id);
    const awardId = this.requiredText(body.awardId, '奖项');
    await this.assertPlayerAwardExists(awardId);

    const recipientRows = await this.buildAwardRecipientGroupRows(awardId, body.recipients ?? []);
    const editionIds = recipientRows.map((row) => row.editionId);

    await this.prisma.$transaction(async (tx) => {
      await tx.awardRecipient.deleteMany({
        where: {
          playerId: id,
          targetType: AwardTargetType.PLAYER,
          edition: {
            awardId
          },
          ...(editionIds.length ? { editionId: { notIn: editionIds } } : {})
        }
      });

      for (const row of recipientRows) {
        await tx.awardRecipient.upsert({
          where: {
            editionId_targetType_playerId: {
              editionId: row.editionId,
              targetType: AwardTargetType.PLAYER,
              playerId: id
            }
          },
          create: {
            editionId: row.editionId,
            targetType: AwardTargetType.PLAYER,
            playerId: id,
            ...row.data
          },
          update: row.data
        });
      }
    });

    return this.prisma.awardRecipient.findMany({
      where: {
        playerId: id,
        targetType: AwardTargetType.PLAYER,
        edition: {
          awardId
        }
      },
      include: PLAYER_AWARD_RECIPIENT_INCLUDE,
      orderBy: [{ edition: { year: 'asc' } }, { rank: 'asc' }, { placement: 'asc' }]
    });
  }

  async updateAwardRecipient(id: string, recipientId: string, body: PlayerAwardRecipientPayload) {
    await this.assertPlayerExists(id);
    await this.assertAwardRecipientBelongsToPlayer(recipientId, id);

    return this.prisma.awardRecipient.update({
      where: { id: recipientId },
      data: this.buildAwardRecipientData(body),
      include: PLAYER_AWARD_RECIPIENT_INCLUDE
    });
  }

  async removeAwardRecipient(id: string, recipientId: string) {
    await this.assertPlayerExists(id);
    await this.assertAwardRecipientBelongsToPlayer(recipientId, id);
    await this.prisma.awardRecipient.delete({
      where: { id: recipientId }
    });

    return { id: recipientId };
  }

  async findTeamHonors(id: string) {
    await this.assertPlayerExists(id);

    return this.prisma.playerTeamHonor.findMany({
      where: { playerId: id },
      include: PLAYER_TEAM_HONOR_INCLUDE,
      orderBy: [{ createdAt: 'desc' }]
    });
  }

  async createTeamHonor(id: string, body: PlayerTeamHonorPayload) {
    await this.assertPlayerExists(id);
    const standingId = this.requiredText(body.standingId, '赛事结果');
    await this.assertStandingExists(standingId);
    const data = await this.buildTeamHonorData(id, body);

    return this.prisma.playerTeamHonor.upsert({
      where: {
        playerId_standingId: {
          playerId: id,
          standingId
        }
      },
      create: {
        playerId: id,
        standingId,
        ...data
      },
      update: data,
      include: PLAYER_TEAM_HONOR_INCLUDE
    });
  }

  async saveTeamHonorGroup(playerId: string, body: SavePlayerTeamHonorGroupBody) {
    await this.assertPlayerExists(playerId);
    const competitionId = this.requiredText(body.competitionId, '赛事');
    const careerId = this.optionalText(body.careerId);
    if (!Array.isArray(body.originalHonorIds) || !Array.isArray(body.honors))
      throw new BadRequestException('荣誉清单格式不正确。');
    const originalIds = body.originalHonorIds;
    const rows = body.honors.map((row) => ({
      standingId: this.requiredText(row.standingId, '赛事结果'),
      sourceType: this.parseTeamHonorSourceType(row.sourceType),
      status: this.parseTeamHonorStatus(row.status),
      isScoring: this.optionalBoolean(row.isScoring) ?? true,
      remark: this.optionalText(row.remark)
    }));
    if (
      new Set(originalIds).size !== originalIds.length ||
      new Set(rows.map((row) => row.standingId)).size !== rows.length
    )
      throw new BadRequestException('荣誉记录不能重复。');
    return this.prisma.$transaction(async (tx) => {
      const original = await tx.playerTeamHonor.findMany({
        where: { playerId, id: { in: originalIds } },
        include: { standing: { include: { edition: true } } }
      });
      if (original.length !== originalIds.length)
        throw new BadRequestException('原荣誉不存在或不属于当前球员，请刷新后重试。');
      const first = original[0];
      if (
        first &&
        original.some(
          (row) =>
            row.careerId !== first.careerId ||
            row.standing.clubId !== first.standing.clubId ||
            row.standing.countryId !== first.standing.countryId ||
            row.standing.edition.competitionId !== competitionId
        )
      )
        throw new BadRequestException('只能一次保存同一球队、经历和赛事的荣誉。');
      const career = careerId
        ? await tx.playerCareer.findFirst({ where: { id: careerId, playerId } })
        : null;
      if (careerId && !career) throw new BadRequestException('球员经历不存在。');
      if (!career && !first) throw new BadRequestException('新增荣誉请选择关联经历。');
      const standings = await tx.competitionStanding.findMany({
        where: { id: { in: rows.map((row) => row.standingId) } },
        include: { edition: true }
      });
      if (standings.length !== rows.length)
        throw new BadRequestException('赛事结果不存在，请刷新后重试。');
      const team = career ?? first.standing;
      if (
        standings.some(
          (row) =>
            row.edition.competitionId !== competitionId ||
            row.clubId !== team.clubId ||
            row.countryId !== team.countryId
        )
      )
        throw new BadRequestException('荣誉与所选经历的球队或赛事不一致。');
      if (!career && rows.some((row) => !original.some((old) => old.standingId === row.standingId)))
        throw new BadRequestException('未绑定经历时不能新增届次。');
      const existing = await tx.playerTeamHonor.findMany({
        where: { playerId, standingId: { in: rows.map((row) => row.standingId) } }
      });
      if (existing.some((row) => !originalIds.includes(row.id)))
        throw new BadRequestException('所选荣誉已在其他分组中，请刷新后编辑原记录。');
      const removed = original.filter(
        (row) => !rows.some((next) => next.standingId === row.standingId)
      );
      if (removed.length)
        await tx.playerTeamHonor.deleteMany({
          where: { playerId, id: { in: removed.map((row) => row.id) } }
        });
      for (const row of rows) {
        const old = original.find((honor) => honor.standingId === row.standingId);
        if (old)
          await tx.playerTeamHonor.update({ where: { id: old.id }, data: { ...row, careerId } });
        else await tx.playerTeamHonor.create({ data: { ...row, careerId, playerId } });
      }
      return tx.playerTeamHonor.findMany({
        where: { playerId },
        include: PLAYER_TEAM_HONOR_INCLUDE
      });
    });
  }

  async updateTeamHonor(id: string, honorId: string, body: PlayerTeamHonorPayload) {
    await this.assertPlayerExists(id);
    const existing = await this.assertTeamHonorBelongsToPlayer(honorId, id);
    const data = await this.buildTeamHonorData(id, {
      ...body,
      standingId: body.standingId ?? existing.standingId
    });

    return this.prisma.playerTeamHonor.update({
      where: { id: honorId },
      data,
      include: PLAYER_TEAM_HONOR_INCLUDE
    });
  }

  async removeTeamHonor(id: string, honorId: string) {
    await this.assertPlayerExists(id);
    await this.assertTeamHonorBelongsToPlayer(honorId, id);
    await this.prisma.playerTeamHonor.delete({
      where: { id: honorId }
    });

    return { id: honorId };
  }

  async findPlayerHonors(id: string) {
    await this.assertPlayerExists(id);

    return this.prisma.playerHonor.findMany({
      where: { playerId: id },
      orderBy: [{ sortOrder: 'asc' }, { season: 'asc' }, { name: 'asc' }]
    });
  }

  async createPlayerHonor(id: string, body: PlayerHonorPayload) {
    await this.assertPlayerExists(id);

    return this.prisma.playerHonor.create({
      data: {
        playerId: id,
        ...this.buildPlayerHonorData(body)
      }
    });
  }

  async updatePlayerHonor(id: string, honorId: string, body: PlayerHonorPayload) {
    await this.assertPlayerExists(id);
    await this.assertPlayerHonorBelongsToPlayer(honorId, id);

    return this.prisma.playerHonor.update({
      where: { id: honorId },
      data: this.buildPlayerHonorData(body)
    });
  }

  async removePlayerHonor(id: string, honorId: string) {
    await this.assertPlayerExists(id);
    await this.assertPlayerHonorBelongsToPlayer(honorId, id);
    await this.prisma.playerHonor.delete({
      where: { id: honorId }
    });

    return { id: honorId };
  }

  async findTeamHonorStandingOptions(query: TeamHonorStandingOptionQuery) {
    const pagination = resolvePagination(query);
    const keyword = query.keyword?.trim();
    const targetType = this.parseOptionalCompetitionTargetType(query.targetType);
    const competitionId = this.optionalText(query.competitionId);
    const countryId = this.optionalText(query.countryId);
    const clubId = this.optionalText(query.clubId);
    const competitionWhere: Prisma.CompetitionWhereInput = {
      ...(targetType ? { targetType } : {}),
      ...(competitionId ? { id: competitionId } : {})
    };
    const hasCompetitionWhere = Object.keys(competitionWhere).length > 0;
    const where: Prisma.CompetitionStandingWhereInput = {
      ...(hasCompetitionWhere
        ? {
            edition: {
              competition: competitionWhere
            }
          }
        : {}),
      ...(countryId ? { countryId } : {}),
      ...(clubId ? { clubId } : {}),
      ...(keyword
        ? {
            OR: [
              { edition: { name: { contains: keyword, mode: 'insensitive' } } },
              { edition: { season: { contains: keyword, mode: 'insensitive' } } },
              { edition: { competition: { name: { contains: keyword, mode: 'insensitive' } } } },
              { edition: { competition: { alias: { contains: keyword, mode: 'insensitive' } } } },
              { edition: { competition: { code: { contains: keyword, mode: 'insensitive' } } } },
              { country: { name: { contains: keyword, mode: 'insensitive' } } },
              { country: { uid: { contains: keyword, mode: 'insensitive' } } },
              { club: { name: { contains: keyword, mode: 'insensitive' } } },
              { club: { uid: { contains: keyword, mode: 'insensitive' } } }
            ]
          }
        : {})
    };
    const [items, total] = await this.prisma.$transaction([
      this.prisma.competitionStanding.findMany({
        where,
        include: TEAM_HONOR_STANDING_INCLUDE,
        orderBy: [
          { edition: { competition: { sortOrder: 'asc' } } },
          { edition: { year: 'asc' } },
          { standingOrder: 'asc' },
          { placement: 'asc' }
        ],
        skip: pagination.skip,
        take: pagination.take
      }),
      this.prisma.competitionStanding.count({ where })
    ]);

    return {
      items,
      page: pagination.page,
      pageSize: pagination.pageSize,
      total
    };
  }

  private async assertPlayerExists(id: string) {
    const player = await this.prisma.player.findUnique({
      where: { id },
      select: { id: true }
    });

    if (!player) {
      throw new NotFoundException('球员不存在。');
    }

    return player;
  }

  private async assertAwardEditionExists(id: string) {
    const edition = await this.prisma.awardEdition.findUnique({
      where: { id },
      select: {
        id: true,
        award: {
          select: {
            targetType: true
          }
        }
      }
    });

    if (!edition) {
      throw new BadRequestException('奖项届次不存在。');
    }

    if (edition.award.targetType !== AwardTargetType.PLAYER) {
      throw new BadRequestException('球员详情只能绑定球员奖项。');
    }
  }

  private async assertPlayerAwardExists(id: string) {
    const award = await this.prisma.award.findUnique({
      where: { id },
      select: {
        id: true,
        targetType: true
      }
    });

    if (!award) {
      throw new BadRequestException('奖项不存在。');
    }

    if (award.targetType !== AwardTargetType.PLAYER) {
      throw new BadRequestException('球员详情只能绑定球员奖项。');
    }
  }

  private async assertAwardRecipientBelongsToPlayer(id: string, playerId: string) {
    const recipient = await this.prisma.awardRecipient.findUnique({
      where: { id },
      select: { id: true, targetType: true, playerId: true }
    });

    if (
      !recipient ||
      recipient.targetType !== AwardTargetType.PLAYER ||
      recipient.playerId !== playerId
    ) {
      throw new NotFoundException('球员奖项记录不存在。');
    }

    return recipient;
  }

  private buildAwardRecipientData(body: PlayerAwardRecipientPayload) {
    return {
      rank: this.optionalInteger(body.rank, '名次', 1, 999),
      placement: this.optionalText(body.placement),
      externalUrl: this.optionalText(body.externalUrl),
      remark: this.optionalText(body.remark)
    } satisfies Prisma.AwardRecipientUncheckedUpdateInput;
  }

  private async buildAwardRecipientGroupRows(
    awardId: string,
    recipients: PlayerAwardRecipientPayload[]
  ) {
    const editionIds = [
      ...new Set(
        recipients
          .map((recipient) => this.optionalText(recipient.editionId))
          .filter((editionId): editionId is string => Boolean(editionId))
      )
    ];

    if (!editionIds.length) {
      return [];
    }

    const editions = await this.prisma.awardEdition.findMany({
      where: {
        id: { in: editionIds },
        awardId,
        award: {
          targetType: AwardTargetType.PLAYER
        }
      },
      select: { id: true }
    });
    const existingIds = new Set(editions.map((edition) => edition.id));

    if (existingIds.size !== editionIds.length) {
      throw new BadRequestException('奖项届次不存在或不属于当前奖项。');
    }

    return recipients.flatMap((recipient) => {
      const editionId = this.optionalText(recipient.editionId);

      if (!editionId) {
        return [];
      }

      return [
        {
          editionId,
          data: this.buildAwardRecipientData(recipient)
        }
      ];
    });
  }

  private async assertStandingExists(id: string) {
    const standing = await this.prisma.competitionStanding.findUnique({
      where: { id },
      select: { id: true }
    });

    if (!standing) {
      throw new BadRequestException('赛事结果不存在。');
    }
  }

  private async assertCareerBelongsToPlayer(id: string, playerId: string) {
    const career = await this.prisma.playerCareer.findUnique({
      where: { id },
      select: { id: true, playerId: true }
    });

    if (!career || career.playerId !== playerId) {
      throw new BadRequestException('球员经历不存在。');
    }
  }

  private async assertTeamHonorBelongsToPlayer(id: string, playerId: string) {
    const honor = await this.prisma.playerTeamHonor.findUnique({
      where: { id },
      select: { id: true, playerId: true, standingId: true }
    });

    if (!honor || honor.playerId !== playerId) {
      throw new NotFoundException('球员关联荣誉不存在。');
    }

    return honor;
  }

  private async assertPlayerHonorBelongsToPlayer(id: string, playerId: string) {
    const honor = await this.prisma.playerHonor.findUnique({
      where: { id },
      select: { id: true, playerId: true }
    });

    if (!honor || honor.playerId !== playerId) {
      throw new NotFoundException('球员成就不存在。');
    }

    return honor;
  }

  private buildPlayerHonorData(body: PlayerHonorPayload) {
    return {
      name: this.requiredText(body.name, '成就名称'),
      season: this.optionalText(body.season),
      score: this.optionalFloat(body.score, '成就分', 0, PLAYER_ACHIEVEMENT_SCORE_CAP) ?? 1,
      isScoring: this.optionalBoolean(body.isScoring) ?? true,
      externalUrl: this.optionalText(body.externalUrl),
      remark: this.optionalText(body.remark),
      sortOrder: this.optionalInteger(body.sortOrder, '排序', 0, 999999) ?? 0
    } satisfies Prisma.PlayerHonorUncheckedUpdateInput;
  }

  private async buildTeamHonorData(playerId: string, body: PlayerTeamHonorPayload) {
    const careerId = this.optionalText(body.careerId);

    if (careerId) {
      await this.assertCareerBelongsToPlayer(careerId, playerId);
    }

    return {
      careerId,
      sourceType: this.parseTeamHonorSourceType(body.sourceType),
      status: this.parseTeamHonorStatus(body.status),
      isScoring: this.optionalBoolean(body.isScoring) ?? undefined,
      remark: this.optionalText(body.remark)
    } satisfies Prisma.PlayerTeamHonorUncheckedUpdateInput;
  }

  private parseTeamHonorSourceType(value?: PlayerTeamHonorPayload['sourceType']) {
    if (!value) {
      return PlayerTeamHonorSourceType.MANUAL;
    }

    if (!Object.values(PlayerTeamHonorSourceType).includes(value)) {
      throw new BadRequestException('关联荣誉来源不合法。');
    }

    return value;
  }

  private parseTeamHonorStatus(value?: PlayerTeamHonorPayload['status']) {
    if (!value) {
      return PlayerTeamHonorStatus.CONFIRMED;
    }

    if (!Object.values(PlayerTeamHonorStatus).includes(value)) {
      throw new BadRequestException('关联荣誉状态不合法。');
    }

    return value;
  }

  private parseOptionalCompetitionTargetType(value?: TeamHonorStandingOptionQuery['targetType']) {
    if (!value) {
      return undefined;
    }

    if (!Object.values(CompetitionTargetType).includes(value)) {
      throw new BadRequestException('赛事对象不合法。');
    }

    return value;
  }

  private buildWhere(query: PlayerListQuery): Prisma.PlayerWhereInput {
    const keyword = query.keyword?.trim();
    const minPa = toNumber(query.minPa);
    const maxPa = toNumber(query.maxPa);

    return {
      ...(keyword
        ? {
            OR: [
              { chineseName: { contains: keyword, mode: 'insensitive' } },
              { englishName: { contains: keyword, mode: 'insensitive' } },
              { uid: { contains: keyword, mode: 'insensitive' } },
              { nationality: { contains: keyword, mode: 'insensitive' } },
              { representedCountry: { contains: keyword, mode: 'insensitive' } },
              { primaryClub: { contains: keyword, mode: 'insensitive' } }
            ]
          }
        : {}),
      ...(query.confederationId ? { confederationId: query.confederationId } : {}),
      ...(query.countryId ? { countryId: query.countryId } : {}),
      ...(query.clubId ? { clubId: query.clubId } : {}),
      ...(query.playerTypeId ? { playerTypeId: query.playerTypeId } : {}),
      ...(query.position?.trim()
        ? { positions: { contains: query.position.trim(), mode: 'insensitive' } }
        : {}),
      ...(minPa !== undefined || maxPa !== undefined
        ? {
            pa: {
              ...(minPa !== undefined ? { gte: minPa } : {}),
              ...(maxPa !== undefined ? { lte: maxPa } : {})
            }
          }
        : {})
    };
  }

  private buildHonorSummaryWhere(query: PlayerHonorSummaryQuery): Prisma.PlayerWhereInput {
    const keyword = query.keyword?.trim();
    const position = query.position?.trim();
    const andConditions: Prisma.PlayerWhereInput[] = [];

    if (keyword) {
      andConditions.push({
        OR: [
          { chineseName: { contains: keyword, mode: 'insensitive' } },
          { englishName: { contains: keyword, mode: 'insensitive' } },
          { uid: { contains: keyword, mode: 'insensitive' } },
          { nationality: { contains: keyword, mode: 'insensitive' } },
          { representedCountry: { contains: keyword, mode: 'insensitive' } },
          { primaryClub: { contains: keyword, mode: 'insensitive' } },
          { club: { name: { contains: keyword, mode: 'insensitive' } } },
          { club: { uid: { contains: keyword, mode: 'insensitive' } } },
          { careers: { some: { club: { name: { contains: keyword, mode: 'insensitive' } } } } },
          { careers: { some: { club: { uid: { contains: keyword, mode: 'insensitive' } } } } },
          {
            teamHonors: {
              some: {
                standing: {
                  club: { name: { contains: keyword, mode: 'insensitive' } }
                }
              }
            }
          },
          {
            teamHonors: {
              some: {
                standing: {
                  club: { uid: { contains: keyword, mode: 'insensitive' } }
                }
              }
            }
          }
        ]
      });
    }

    if (query.confederationId) {
      andConditions.push({
        OR: [
          { confederationId: query.confederationId },
          { country: { federationId: query.confederationId } },
          {
            careers: {
              some: {
                OR: [
                  { country: { federationId: query.confederationId } },
                  { club: { federationId: query.confederationId } }
                ]
              }
            }
          },
          {
            teamHonors: {
              some: {
                standing: {
                  OR: [
                    { country: { federationId: query.confederationId } },
                    { club: { federationId: query.confederationId } }
                  ]
                }
              }
            }
          }
        ]
      });
    }

    if (query.countryId) {
      andConditions.push({
        OR: [
          { countryId: query.countryId },
          { careers: { some: { countryId: query.countryId } } },
          {
            teamHonors: {
              some: {
                standing: {
                  countryId: query.countryId
                }
              }
            }
          }
        ]
      });
    }

    if (query.clubId) {
      andConditions.push({
        OR: [
          { clubId: query.clubId },
          { initialClubId: query.clubId },
          { careers: { some: { clubId: query.clubId } } },
          {
            teamHonors: {
              some: {
                standing: {
                  clubId: query.clubId
                }
              }
            }
          }
        ]
      });
    }

    if (position) {
      andConditions.push({
        primaryRole: { contains: position, mode: 'insensitive' }
      });
    }

    return andConditions.length ? { AND: andConditions } : {};
  }

  private buildPlayerHonorSummaryRow(
    player: PlayerHonorSummaryPlayer | PlayerListScorePlayer,
    awardRules: PlayerAwardRule[],
    honorRules: PlayerHonorRule[]
  ) {
    const scores = this.createEmptyPlayerHonorScores();
    const scoreDetails = this.createEmptyPlayerHonorScoreDetails();
    const awardScore = this.addPlayerAwardScores(
      scores,
      scoreDetails,
      player.awardRecipients,
      awardRules,
      honorRules
    );
    const teamHonorScore = this.addPlayerTeamHonorScores(
      scores,
      scoreDetails,
      player.teamHonors,
      honorRules
    );
    const scoringHonors = player.honors.filter((honor) => honor.isScoring);
    const achievementScore = this.addPlayerAchievementScores(scores, scoreDetails, scoringHonors);
    const totalAwardScore = this.round(awardScore + achievementScore);
    const totalScore = this.round(totalAwardScore + teamHonorScore);

    return {
      id: player.id,
      uid: player.uid,
      chineseName: player.chineseName,
      englishName: player.englishName,
      pa: player.pa,
      primaryRole: player.primaryRole,
      positions: player.positions,
      country: player.country,
      club: player.club,
      awardCount: player.awardRecipients.length,
      teamHonorCount: player.teamHonors.filter((honor) => honor.isScoring).length,
      achievementCount: scoringHonors.length,
      personalAwardScore: this.round(awardScore),
      achievementScore,
      awardScore: totalAwardScore,
      teamHonorScore: this.round(teamHonorScore),
      totalScore,
      scores,
      scoreDetails
    };
  }

  private buildPlayerHonorListRow(
    player: PlayerHonorSummaryPlayer,
    awardRules: PlayerAwardRule[],
    honorRules: PlayerHonorRule[]
  ) {
    const entryMap = this.createEmptyPlayerHonorListEntryMap();
    const sortedRules = this.sortPlayerAwardRulesBySpecificity(awardRules);
    const primaryDomesticLeagueChampionCountryIds =
      this.resolvePrimaryDomesticLeagueChampionCountryIds(player);
    const visibleAwardRecipients = player.awardRecipients.filter(
      (recipient) =>
        this.isHonorListScoringAward(recipient, sortedRules, honorRules) &&
        !this.shouldHideHonorListAward(
          recipient.edition.award,
          primaryDomesticLeagueChampionCountryIds
        )
    );
    const nonMediaRecipients = visibleAwardRecipients.filter(
      (recipient) => !this.isMediaExtraAward(recipient.edition.award)
    );
    const columnsWithNonMediaAwards = new Set(
      nonMediaRecipients.map((recipient) =>
        this.resolveHonorListAwardDisplayColumn(recipient.edition.award)
      )
    );
    const columnsWithOtherAwards = new Set(
      nonMediaRecipients
        .filter(
          (recipient) =>
            recipient.edition.award.category?.trim() !== DOMESTIC_LEAGUE_MONTHLY_AWARD_CATEGORY
        )
        .map((recipient) => this.resolveHonorListAwardDisplayColumn(recipient.edition.award))
    );

    for (const recipient of visibleAwardRecipients) {
      const award = recipient.edition.award;
      const column = this.resolveHonorListAwardDisplayColumn(award);
      if (this.isMediaExtraAward(award) && columnsWithNonMediaAwards.has(column)) {
        continue;
      }
      if (
        award.category?.trim() === DOMESTIC_LEAGUE_MONTHLY_AWARD_CATEGORY &&
        columnsWithOtherAwards.has(column)
      ) {
        continue;
      }

      const period = this.resolveAwardEditionPeriod(recipient.edition);
      const displayPeriod = this.resolveAwardEditionDisplayPeriod(recipient.edition);

      this.addPlayerHonorListEntry(entryMap, column, {
        title: this.formatHonorListAwardTitle(recipient),
        subjectName: null,
        periods: [
          {
            label: displayPeriod,
            sortYear: recipient.edition.year ?? this.resolveSortYear(period),
            placement: this.formatAwardRecipientPlacement(recipient)
          }
        ],
        sortOrder: award.sortOrder
      });
    }

    for (const teamHonor of player.teamHonors) {
      if (!teamHonor.isScoring) continue;
      const standing = teamHonor.standing;
      const competition = standing.edition.competition;
      if (
        this.shouldHideHonorListCompetition(competition, primaryDomesticLeagueChampionCountryIds)
      ) {
        continue;
      }

      const period =
        standing.edition.season || String(standing.edition.year ?? standing.edition.name);

      this.addPlayerHonorListEntry(entryMap, this.resolveHonorListTeamColumn(competition), {
        title: this.formatEntityDisplayName(competition),
        subjectName: this.resolveTeamHonorListSubject(player, teamHonor),
        periods: [
          {
            sourceId: standing.edition.id,
            label: period,
            sortYear: standing.edition.year ?? this.resolveSortYear(period),
            placement: this.formatStandingPlacement(standing.placement)
          }
        ],
        sortOrder: competition.sortOrder
      });
    }

    for (const honor of player.honors.filter((item) => item.isScoring && item.score > 0)) {
      this.addPlayerHonorListEntry(entryMap, 'achievement', {
        title: honor.name,
        subjectName: null,
        periods: [
          {
            label: honor.season || '-',
            sortYear: this.resolveSortYear(honor.season),
            placement: null
          }
        ],
        sortOrder: honor.sortOrder
      });
    }

    return {
      id: player.id,
      uid: player.uid,
      chineseName: player.chineseName,
      englishName: player.englishName,
      birthDate: player.birthDate,
      pa: player.pa,
      primaryRole: player.primaryRole,
      positions: player.positions,
      country: player.country,
      club: player.club,
      countryTeams: this.buildPlayerHonorListCountryTeams(player),
      trophyClubs: this.buildPlayerHonorListTrophyClubs(player),
      cells: this.toPlayerHonorListCells(entryMap)
    };
  }

  private toPaEvaluationRow(player: PlayerPaEvaluationPlayer): PlayerPaEvaluationRow {
    return {
      id: player.id,
      uid: player.uid,
      chineseName: player.chineseName,
      englishName: player.englishName,
      birthDate: player.birthDate,
      primaryRole: player.primaryRole,
      positions: player.positions,
      country: player.country,
      club: player.club,
      pa: player.pa,
      evaluation: player.paEvaluation
        ? {
            id: player.paEvaluation.id,
            playerId: player.paEvaluation.playerId,
            initialPa: player.paEvaluation.initialPa,
            reincarnationPa: player.paEvaluation.reincarnationPa,
            superDiamondPa: player.paEvaluation.superDiamondPa,
            websitePa: player.paEvaluation.websitePa,
            doubaoPa: player.paEvaluation.doubaoPa,
            dpPa: player.paEvaluation.dpPa,
            yuanbaoPa: player.paEvaluation.yuanbaoPa,
            qianwenPa: player.paEvaluation.qianwenPa,
            geminiPa: player.paEvaluation.geminiPa,
            codexPa: player.paEvaluation.codexPa,
            coreEvaluation: player.paEvaluation.coreEvaluation,
            playerPositioning: player.paEvaluation.playerPositioning,
            teamContribution: player.paEvaluation.teamContribution,
            suggestedPa: player.paEvaluation.suggestedPa,
            evidenceStatus: player.paEvaluation.evidenceStatus,
            careerAssessment: player.paEvaluation.careerAssessment,
            honorAssessment: player.paEvaluation.honorAssessment,
            comparisonAssessment: player.paEvaluation.comparisonAssessment,
            evaluationReason: player.paEvaluation.evaluationReason,
            sourceContext: player.paEvaluation.sourceContext
              ? parsePaSourceContext(player.paEvaluation.sourceContext)
              : null,
            createdAt: player.paEvaluation.createdAt.getTime(),
            updatedAt: player.paEvaluation.updatedAt.getTime()
          }
        : null
    };
  }

  private toPaAdjustmentRow(
    player: PlayerPaAdjustmentPlayer,
    batches: PlayerPaAdjustmentBatchRecord[]
  ) {
    const initialPa = player.paEvaluation?.initialPa ?? player.pa ?? null;
    const inputEntry = [...player.paAdjustmentEntries]
      .reverse()
      .find((entry) => entry.batch.label === '录入' && entry.pa !== null);
    const values = batches
      .filter((batch) => batch.label !== '录入')
      .reduce(
        (accumulator, batch) => {
          accumulator[batch.id] =
            player.paAdjustmentEntries.find((entry) => entry.batchId === batch.id)?.pa ?? null;
          return accumulator;
        },
        { input: inputEntry?.pa ?? initialPa } as Record<string, number | null>
      );

    return {
      id: player.id,
      uid: player.uid,
      chineseName: player.chineseName,
      englishName: player.englishName,
      birthDate: player.birthDate,
      primaryRole: player.primaryRole,
      positions: player.positions,
      country: player.country,
      club: player.club,
      initialPa,
      currentPa: player.pa ?? null,
      values
    };
  }

  private buildPaEvaluationData(body: PlayerPaEvaluationPayload) {
    const data: PlayerPaEvaluationData = {};

    if (Object.prototype.hasOwnProperty.call(body, 'suggestedPa')) {
      data.suggestedPa = this.optionalInteger(body.suggestedPa, '建议能力值', 0, 200);
    }
    if (Object.prototype.hasOwnProperty.call(body, 'evidenceStatus')) {
      if (!['UNREVIEWED', 'PARTIAL', 'VERIFIED'].includes(body.evidenceStatus ?? '')) {
        throw new BadRequestException('评定状态无效。');
      }
      data.evidenceStatus = body.evidenceStatus;
    }
    for (const key of [
      'careerAssessment',
      'honorAssessment',
      'comparisonAssessment',
      'evaluationReason'
    ] as const) {
      if (Object.prototype.hasOwnProperty.call(body, key)) {
        if (body[key] !== undefined && typeof body[key] !== 'string') {
          throw new BadRequestException('评定说明须为文字。');
        }
        if ((body[key]?.length ?? 0) > 12000) {
          throw new BadRequestException('单项评定说明不能超过12000字。');
        }
        data[key] = this.optionalText(body[key]);
      }
    }
    if (Object.prototype.hasOwnProperty.call(body, 'sourceContext')) {
      data.sourceContext = parsePaSourceContext(body.sourceContext);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'initialPa')) {
      data.initialPa = this.optionalInteger(body.initialPa, '初始PA', 0, 200);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'reincarnationPa')) {
      data.reincarnationPa = this.optionalText(body.reincarnationPa);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'superDiamondPa')) {
      data.superDiamondPa = this.optionalText(body.superDiamondPa);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'websitePa')) {
      data.websitePa = this.optionalText(body.websitePa);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'doubaoPa')) {
      data.doubaoPa = this.optionalText(body.doubaoPa);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'dpPa')) {
      data.dpPa = this.optionalText(body.dpPa);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'yuanbaoPa')) {
      data.yuanbaoPa = this.optionalText(body.yuanbaoPa);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'qianwenPa')) {
      data.qianwenPa = this.optionalText(body.qianwenPa);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'geminiPa')) {
      data.geminiPa = this.optionalText(body.geminiPa);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'codexPa')) {
      data.codexPa = this.optionalText(body.codexPa);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'coreEvaluation')) {
      data.coreEvaluation = this.optionalText(body.coreEvaluation);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'playerPositioning')) {
      data.playerPositioning = this.optionalText(body.playerPositioning);
    }

    if (Object.prototype.hasOwnProperty.call(body, 'teamContribution')) {
      data.teamContribution = this.optionalText(body.teamContribution);
    }

    return data;
  }

  private createPaAdjustmentBatchLabel() {
    return new Intl.DateTimeFormat('zh-CN', {
      year: '2-digit',
      month: '2-digit',
      day: '2-digit'
    })
      .format(new Date())
      .replaceAll('/', '.');
  }

  private createEmptyPlayerHonorListEntryMap() {
    return PLAYER_HONOR_LIST_COLUMNS.reduce(
      (map, column) => {
        map[column.key] = new Map<string, PlayerHonorListEntry>();
        return map;
      },
      {} as Record<PlayerHonorListColumnKey, Map<string, PlayerHonorListEntry>>
    );
  }

  private addPlayerHonorListEntry(
    entryMap: Record<PlayerHonorListColumnKey, Map<string, PlayerHonorListEntry>>,
    columnKey: PlayerHonorListColumnKey,
    entry: PlayerHonorListEntry
  ) {
    const key = `${entry.title}::${entry.subjectName ?? ''}`;
    const existing = entryMap[columnKey].get(key);

    if (existing) {
      existing.periods.push(...entry.periods);
      return;
    }

    entryMap[columnKey].set(key, entry);
  }

  private toPlayerHonorListCells(
    entryMap: Record<PlayerHonorListColumnKey, Map<string, PlayerHonorListEntry>>
  ): PlayerHonorListCellMap {
    return PLAYER_HONOR_LIST_COLUMNS.reduce((cells, column) => {
      const entries = [...entryMap[column.key].values()]
        .map((entry) => ({
          ...entry,
          periods: this.dedupeAndSortHonorPeriods(entry.periods)
        }))
        .sort(
          (left, right) =>
            (left.periods[0]?.sortYear ?? 0) - (right.periods[0]?.sortYear ?? 0) ||
            left.sortOrder - right.sortOrder ||
            left.title.localeCompare(right.title, 'zh-CN')
        );
      const items =
        column.sourceType === 'AWARD'
          ? this.formatAwardHonorListEntries(entries, column)
          : entries.map((entry) => this.formatHonorListEntry(entry, column));
      const numberedItems =
        column.key === 'achievement' ? items.map((item, index) => `${index + 1}. ${item}`) : items;

      cells[column.key] = {
        text: numberedItems.join(column.sourceType === 'AWARD' ? '，' : '；'),
        items: numberedItems
      };

      return cells;
    }, {} as PlayerHonorListCellMap);
  }

  private dedupeAndSortHonorPeriods(periods: PlayerHonorListEntry['periods']) {
    const uniquePeriods = new Map<string, (typeof periods)[number]>();

    for (const period of periods) {
      uniquePeriods.set(`${period.sourceId ?? period.label}::${period.placement ?? ''}`, period);
    }

    return [...uniquePeriods.values()].sort(
      (left, right) => left.sortYear - right.sortYear || left.label.localeCompare(right.label)
    );
  }

  private formatHonorListEntry(entry: PlayerHonorListEntry, column: PlayerHonorListColumn) {
    const placementGroups = new Map<string, PlayerHonorListEntry['periods']>();
    const title = this.formatHonorListTitle(entry.title, column);
    const periods = this.filterDomesticTrophyListPeriods(entry.periods, column);

    for (const period of periods) {
      const placement = this.resolveVisibleHonorPlacement(period.placement, entry.title);
      const group = placementGroups.get(placement ?? '') ?? [];
      group.push(period);
      placementGroups.set(placement ?? '', group);
    }

    const segments = [...placementGroups.entries()].map(([placement, periods]) => {
      const periodText = [...new Set(periods.map((period) => period.label))].join('、');
      const subjectText = this.formatHonorListSubject(entry.subjectName, periods.length);
      const placementText = placement ? ` ${placement}` : '';
      const honorText = `${subjectText}${title}`.trim();

      return `${periodText}${honorText ? ` ${honorText}` : ''}${placementText}`;
    });

    return segments.join('，');
  }

  private filterDomesticTrophyListPeriods(
    periods: PlayerHonorListEntry['periods'],
    column: PlayerHonorListColumn
  ) {
    if (!['domesticLeagueTrophy', 'domesticCupTrophy'].includes(column.key)) {
      return periods;
    }

    const rankedPeriods = periods
      .map((period) => ({
        period,
        sortValue: this.honorListPlacementSortValue(period.placement)
      }))
      .filter(
        (
          item
        ): item is {
          period: PlayerHonorListEntry['periods'][number];
          sortValue: number;
        } => item.sortValue !== null
      );

    if (!rankedPeriods.length) {
      return periods;
    }

    const bestSortValue = Math.min(...rankedPeriods.map((item) => item.sortValue));

    return rankedPeriods
      .filter((item) => item.sortValue === bestSortValue)
      .map((item) => item.period);
  }

  private honorListPlacementSortValue(placement: string | null) {
    const order: Record<string, number> = {
      冠军: 1,
      亚军: 2,
      季军: 3,
      殿军: 4,
      四强: 5
    };
    const normalizedPlacement = this.normalizeText(placement);

    return normalizedPlacement ? (order[normalizedPlacement] ?? null) : null;
  }

  private formatEntityDisplayName(entity: { name: string; shortName?: string | null }) {
    return entity.shortName?.trim() || entity.name;
  }

  /**
   * 荣誉清单展示压缩：同一球员已经有某国国内一级联赛冠军时，
   * 该国国内二级/以下联赛奖杯及其赛事绑定奖项不再展示，避免低级联赛把清单撑得过长。
   */
  private resolvePrimaryDomesticLeagueChampionCountryIds(player: PlayerHonorSummaryPlayer) {
    const countryIds = new Set<string>();

    for (const teamHonor of player.teamHonors) {
      if (!teamHonor.isScoring) continue;
      if (teamHonor.standing.placement !== CompetitionStandingPlacement.CHAMPION) {
        continue;
      }

      const competition = teamHonor.standing.edition.competition;

      if (
        this.resolveTeamHonorScoreBucket(competition) === 'domesticLeagueScore' &&
        competition.level === '一级' &&
        competition.countryId
      ) {
        countryIds.add(competition.countryId);
      }
    }

    return countryIds;
  }

  private shouldHideHonorListAward(
    award: PlayerAwardRecipientRecord['edition']['award'],
    primaryDomesticLeagueChampionCountryIds: Set<string>
  ) {
    if (!award.competition) {
      return false;
    }

    return this.shouldHideHonorListCompetition(
      award.competition,
      primaryDomesticLeagueChampionCountryIds
    );
  }

  private shouldHideHonorListCompetition(
    competition: PlayerAwardCompetition | PlayerHonorCompetition,
    primaryDomesticLeagueChampionCountryIds: Set<string>
  ) {
    return (
      this.resolveTeamHonorScoreBucket(competition) === 'domesticLeagueScore' &&
      competition.level !== '一级' &&
      Boolean(
        competition.countryId && primaryDomesticLeagueChampionCountryIds.has(competition.countryId)
      )
    );
  }

  /**
   * 荣誉清单只负责展示文本，不影响计分或原始记录。
   * 规则：
   * - 奖项/赛事名称优先使用 shortName，缺省回退 name。
   * - 列语境已表达“世界杯/洲际杯”等分组时，正文去掉重复前缀。
   * - 同一奖项多年份优先按奖项合并；剩余单年奖项再按年份合并。
   * - 只有多次时才显示“2次 / 3次”。
   * - 特殊奖项可在生成清单标题时转换名次，例如世界杯金球奖第二名展示为银球奖。
   */
  private formatAwardHonorListEntries(
    entries: PlayerHonorListEntry[],
    column: PlayerHonorListColumn
  ) {
    const units = entries.flatMap((entry) => this.toAwardHonorListUnits(entry, column));
    const titleGroups = new Map<string, PlayerHonorListUnit[]>();

    for (const unit of units) {
      const group = titleGroups.get(unit.title) ?? [];
      group.push(unit);
      titleGroups.set(unit.title, group);
    }

    const consumed = new Set<PlayerHonorListUnit>();
    const outputs: Array<{ text: string; sortYear: number; sortOrder: number; title: string }> = [];

    for (const [title, group] of titleGroups.entries()) {
      if (group.length <= 1) {
        continue;
      }

      group.forEach((unit) => consumed.add(unit));
      const sortedGroup = [...group].sort(
        (left, right) => left.sortYear - right.sortYear || left.label.localeCompare(right.label)
      );
      const periodText = sortedGroup.map((unit) => unit.label).join('、');
      const countText = sortedGroup.length > 1 ? `${sortedGroup.length}次` : '';

      outputs.push({
        text: `${periodText} ${countText}${title}`.trim(),
        sortYear: sortedGroup[0]?.sortYear ?? 0,
        sortOrder: Math.min(...sortedGroup.map((unit) => unit.sortOrder)),
        title
      });
    }

    const yearGroups = new Map<string, PlayerHonorListUnit[]>();
    for (const unit of units) {
      if (consumed.has(unit)) {
        continue;
      }

      const group = yearGroups.get(unit.label) ?? [];
      group.push(unit);
      yearGroups.set(unit.label, group);
    }

    for (const [label, group] of yearGroups.entries()) {
      group.forEach((unit) => consumed.add(unit));
      const sortedGroup = [...group].sort(
        (left, right) =>
          left.sortOrder - right.sortOrder ||
          left.sortYear - right.sortYear ||
          left.title.localeCompare(right.title, 'zh-CN')
      );

      outputs.push({
        text:
          group.length > 1
            ? `${label} ${this.combineHonorListTitles(sortedGroup.map((unit) => unit.title))}`
            : `${label} ${sortedGroup[0]?.title ?? ''}`.trim(),
        sortYear: sortedGroup[0]?.sortYear ?? 0,
        sortOrder: Math.min(...sortedGroup.map((unit) => unit.sortOrder)),
        title: sortedGroup[0]?.title ?? ''
      });
    }

    return outputs
      .sort(
        (left, right) =>
          left.sortYear - right.sortYear ||
          left.sortOrder - right.sortOrder ||
          left.title.localeCompare(right.title, 'zh-CN')
      )
      .map((item) => item.text);
  }

  private toAwardHonorListUnits(entry: PlayerHonorListEntry, column: PlayerHonorListColumn) {
    const title = this.formatHonorListTitle(entry.title, column);

    return entry.periods.map((period) => {
      const placement = this.resolveVisibleHonorPlacement(period.placement, entry.title);
      const placementText = placement ? ` ${placement}` : '';

      return {
        title: `${title}${placementText}`.trim(),
        label: period.label,
        sortYear: period.sortYear,
        sortOrder: entry.sortOrder
      };
    });
  }

  private formatHonorListTitle(title: string, column: PlayerHonorListColumn) {
    const group = column.group.trim();

    if (!group || group === '奖项' || group === '个人其他') {
      return title;
    }

    if (title === group) {
      return '';
    }

    return title.startsWith(group) ? title.slice(group.length).trim() : title;
  }

  private combineHonorListTitles(titles: string[]) {
    const uniqueTitles = [...new Set(titles.filter(Boolean))];

    if (uniqueTitles.length <= 1) {
      return uniqueTitles[0] ?? '';
    }

    const prefix = this.resolveHonorTitleMergePrefix(uniqueTitles);

    if (!prefix) {
      return uniqueTitles.join('、');
    }

    return `${prefix}${uniqueTitles.map((title) => title.slice(prefix.length)).join('、')}`;
  }

  private resolveHonorTitleMergePrefix(titles: string[]) {
    const bestAwardIndex = titles[0]?.indexOf('最佳') ?? -1;

    if (bestAwardIndex > 0 && titles.every((title) => title.indexOf('最佳') === bestAwardIndex)) {
      return titles[0].slice(0, bestAwardIndex);
    }

    let prefix = titles[0] ?? '';

    for (const title of titles.slice(1)) {
      while (prefix && !title.startsWith(prefix)) {
        prefix = prefix.slice(0, -1);
      }
    }

    return prefix.length >= 2 ? prefix : '';
  }

  private isMediaExtraAward(award: PlayerAwardRecipientRecord['edition']['award']) {
    return award.scopeType === AwardScopeType.MEDIA && award.category?.trim() === '附加分';
  }

  private isHonorListScoringAward(
    recipient: PlayerAwardRecipientRecord,
    sortedRules: PlayerAwardRule[],
    honorRules: PlayerHonorRule[]
  ) {
    const rule = this.findMatchingPlayerAwardRule(sortedRules, {
      scopeType: recipient.edition.award.scopeType,
      category: recipient.edition.award.category,
      placement: recipient.placement,
      rank: recipient.rank
    });
    if (!rule) return false;

    // Match the detail's scoring eligibility, before same-year award combinations and caps.
    const coefficient = this.resolveEventAwardCoefficient({
      competition: resolveAwardCompetition(
        recipient.edition.award,
        recipient.edition.competitionEdition
      ),
      competitionEdition: recipient.edition.competitionEdition,
      honorRules
    });
    return (
      rule.baseScore *
        rule.coefficient *
        coefficient.competitionCoefficient *
        coefficient.editionShareCoefficient >
      0
    );
  }

  private resolveHonorListAwardDisplayColumn(
    award: PlayerAwardRecipientRecord['edition']['award']
  ): PlayerHonorListColumnKey {
    if (this.isMediaExtraAward(award)) {
      if (['ONZE_TEAM_OF_THE_YEAR', 'ESM_TEAM_OF_THE_SEASON'].includes(award.code))
        return 'continentalAward';
      if (award.code === 'GUERIN_SPORTIVO_WORLD_TEAM_OF_THE_YEAR') return 'worldAward';
      if (
        [
          'GUERIN_SPORTIVO_SERIE_A_TEAM_OF_THE_YEAR',
          'CORRIERE_DELLO_SPORT_SERIE_A_TEAM_OF_THE_YEAR'
        ].includes(award.code)
      )
        return 'domesticLeagueAward';
    }

    const column = this.resolveHonorListAwardColumn(award);
    return column === 'mediaAward' ? 'otherClubAward' : column;
  }

  private resolveHonorListAwardColumn(
    award: PlayerAwardRecipientRecord['edition']['award']
  ): PlayerHonorSummaryScoreKey {
    if (award.competition) {
      const teamBucket = this.resolveTeamHonorScoreBucket(award.competition);

      if (teamBucket === 'worldCupScore') return 'worldCupAward';
      if (teamBucket === 'continentalCupScore') return 'continentalCupAward';
      if (teamBucket === 'continentalLeagueScore') return 'continentalLeagueAward';
      if (teamBucket === 'domesticLeagueScore') return 'domesticLeagueAward';
      if (teamBucket === 'domesticCupScore') return 'domesticCupAward';
      if (award.competition.targetType === CompetitionTargetType.COUNTRY) {
        return 'otherCountryAward';
      }

      return 'otherClubAward';
    }

    if (award.scopeType === AwardScopeType.WORLD) return 'worldAward';
    if (award.scopeType === AwardScopeType.CONFEDERATION) return 'continentalAward';
    if (award.scopeType === AwardScopeType.COUNTRY) return 'countryAward';

    return 'mediaAward';
  }

  private resolveHonorListTeamColumn(
    competition: PlayerAwardCompetition | PlayerHonorCompetition
  ): PlayerHonorSummaryScoreKey {
    const teamBucket = this.resolveTeamHonorScoreBucket(competition);

    if (teamBucket === 'worldCupScore') return 'worldCupTrophy';
    if (teamBucket === 'continentalCupScore') return 'continentalCupTrophy';
    if (teamBucket === 'continentalLeagueScore') return 'continentalLeagueTrophy';
    if (teamBucket === 'domesticLeagueScore') return 'domesticLeagueTrophy';
    if (teamBucket === 'domesticCupScore') return 'domesticCupTrophy';
    if (competition.targetType === CompetitionTargetType.COUNTRY) return 'otherCountryTrophy';

    return 'otherClubTrophy';
  }

  private formatAwardRecipientPlacement(recipient: PlayerAwardRecipientRecord) {
    const award = recipient.edition.award;
    if (
      award.category?.includes('阵容奖') ||
      [
        'ESM_TEAM_OF_THE_SEASON',
        'WORLD_SOCCER_WORLD_XI',
        'ONZE_TEAM_OF_THE_YEAR',
        'GUERIN_SPORTIVO_SERIE_A_TEAM_OF_THE_YEAR',
        'CORRIERE_DELLO_SPORT_SERIE_A_TEAM_OF_THE_YEAR',
        'GUERIN_SPORTIVO_WORLD_TEAM_OF_THE_YEAR',
        'SPAIN_MUNDO_DEPORTIVO_LA_LIGA_TEAM_OF_THE_YEAR'
      ].includes(award.code)
    ) {
      return '入选';
    }

    if (recipient.edition.award.code === FIFA_WORLD_CUP_GOLDEN_BALL_CODE) {
      return null;
    }

    const placement = recipient.placement?.trim();

    if (placement) {
      return placement;
    }

    return recipient.rank ? this.formatAwardRank(recipient.rank) : null;
  }

  private formatHonorListAwardTitle(recipient: PlayerAwardRecipientRecord) {
    const award = recipient.edition.award;

    if (award.code === FIFA_WORLD_CUP_GOLDEN_BALL_CODE) {
      const specialLabel = this.resolveWorldCupGoldenBallLabel(recipient);

      if (specialLabel) {
        return `世界杯${specialLabel}`;
      }
    }

    if (award.code === 'FIFA_WORLD_CUP_GOLDEN_BOOT') {
      const specialLabel = this.resolveWorldCupGoldenBootLabel(recipient);

      if (specialLabel) {
        return `世界杯${specialLabel}`;
      }
    }

    return this.formatEntityDisplayName(award);
  }

  private resolveWorldCupGoldenBallLabel(
    recipient: Pick<PlayerAwardRecipientRecord, 'rank' | 'placement'>
  ) {
    if (recipient.rank === 1) return '金球奖';
    if (recipient.rank === 2) return '银球奖';
    if (recipient.rank === 3) return '铜球奖';

    const normalizedPlacement = (recipient.placement ?? '').replace(/\s+/g, '').trim();

    if (['第一名', '第1名', '1', '金球奖'].includes(normalizedPlacement)) return '金球奖';
    if (['第二名', '第2名', '2', '银球奖'].includes(normalizedPlacement)) return '银球奖';
    if (['第三名', '第3名', '3', '铜球奖'].includes(normalizedPlacement)) return '铜球奖';

    return null;
  }

  private resolveWorldCupGoldenBootLabel(
    recipient: Pick<PlayerAwardRecipientRecord, 'rank' | 'placement'>
  ) {
    if (recipient.rank === 1) return '金靴奖';
    if (recipient.rank === 2) return '银靴奖';
    if (recipient.rank === 3) return '铜靴奖';

    const normalizedPlacement = (recipient.placement ?? '').replace(/\s+/g, '').trim();

    if (['第一名', '第1名', '1', '金靴奖'].includes(normalizedPlacement)) return '金靴奖';
    if (['第二名', '第2名', '2', '银靴奖'].includes(normalizedPlacement)) return '银靴奖';
    if (['第三名', '第3名', '3', '铜靴奖'].includes(normalizedPlacement)) return '铜靴奖';

    return null;
  }

  private formatAwardRank(rank: number) {
    const rankLabels: Record<number, string> = {
      1: '第一名',
      2: '第二名',
      3: '第三名',
      4: '第四名'
    };

    return rankLabels[rank] ?? `第${rank}名`;
  }

  private formatStandingPlacement(placement: CompetitionStandingPlacement) {
    if (placement === CompetitionStandingPlacement.CHAMPION) return '冠军';
    if (placement === CompetitionStandingPlacement.RUNNER_UP) return '亚军';
    if (placement === CompetitionStandingPlacement.THIRD_PLACE) return '季军';
    if (placement === CompetitionStandingPlacement.FOURTH_PLACE) return '殿军';
    if (placement === CompetitionStandingPlacement.SEMI_FINALIST) return '四强';

    return placement;
  }

  private resolveVisibleHonorPlacement(placement: string | null, title: string) {
    const normalizedPlacement = this.normalizeText(placement);

    if (
      !normalizedPlacement ||
      [
        '冠军',
        '第一名',
        '第1名',
        '1',
        '获奖',
        '优胜者',
        '金奖',
        '金球奖',
        '最佳球员',
        '入选'
      ].includes(normalizedPlacement)
    ) {
      return null;
    }

    const normalizedTitle = this.normalizeText(title);
    const dedupedPlacement = normalizedPlacement.replace(/^并列/, '');

    if (dedupedPlacement && normalizedTitle.includes(dedupedPlacement)) {
      return null;
    }

    return placement;
  }

  private formatHonorListSubject(subjectName: string | null, count: number) {
    if (!subjectName) {
      return '';
    }

    return count > 1 ? `${subjectName}${count}次` : subjectName;
  }

  private resolveTeamHonorListSubject(
    player: PlayerHonorSummaryPlayer,
    teamHonor: PlayerTeamHonorRecord
  ) {
    const standing = teamHonor.standing;

    if (standing.club?.name) {
      return this.formatEntityDisplayName(standing.club);
    }

    if (
      standing.country?.name &&
      !this.hasSingleRepresentativeCountry(
        player,
        teamHonor.career?.careerType === PlayerCareerType.COUNTRY
          ? (teamHonor.career.countryId ?? standing.country.id)
          : standing.country.id
      )
    ) {
      return standing.country.name;
    }

    return null;
  }

  private hasSingleRepresentativeCountry(player: PlayerHonorSummaryPlayer, countryId: string) {
    const countryIds = new Set(
      player.careers
        .filter((career) => career.careerType === PlayerCareerType.COUNTRY && career.countryId)
        .map((career) => career.countryId)
    );

    if (!countryIds.size && player.countryId) {
      countryIds.add(player.countryId);
    }

    return countryIds.size === 1 && countryIds.has(countryId);
  }

  private buildPlayerHonorListCountryTeams(player: PlayerHonorSummaryPlayer) {
    const countryCareers = player.careers
      .filter(
        (career) =>
          career.careerType === PlayerCareerType.COUNTRY &&
          (career.nationalTeamLevel ?? 'SENIOR') === 'SENIOR' &&
          career.country &&
          career.showInProfile
      )
      .map((career) => ({
        id: career.country?.id ?? null,
        name: career.country?.name ?? null,
        federationRef: career.country?.federationRef ?? null,
        period: this.formatCompactCareerPeriod(career)
      }));

    if (countryCareers.length) {
      return this.dedupeHonorTeamRefs(countryCareers);
    }

    return player.country
      ? [
          {
            id: player.country.id,
            name: player.country.name,
            federationRef: player.country.federationRef ?? null,
            period: null
          }
        ]
      : [];
  }

  private buildPlayerHonorListTrophyClubs(player: PlayerHonorSummaryPlayer) {
    const trophyClubIds = new Set(
      player.teamHonors
        .filter((honor) => honor.isScoring)
        .map((teamHonor) => teamHonor.standing.club?.id)
        .filter((id): id is string => Boolean(id))
    );
    const clubs = player.careers
      .filter(
        (career) =>
          career.careerType === PlayerCareerType.CLUB &&
          career.club &&
          trophyClubIds.has(career.club.id)
      )
      .map((career) => ({
        id: career.club?.id ?? null,
        name: career.club?.name ?? null,
        shortName: career.club?.shortName ?? null,
        federationRef: career.club?.federationRef ?? null,
        countryRef: career.club?.countryRef ?? null,
        period: this.formatCompactCareerPeriod(career)
      }));

    for (const teamHonor of player.teamHonors) {
      if (!teamHonor.isScoring) continue;
      const club = teamHonor.standing.club;

      if (!club || clubs.some((item) => item.id === club.id)) {
        continue;
      }

      clubs.push({
        id: club.id,
        name: club.name,
        shortName: club.shortName,
        federationRef: club.federationRef ?? null,
        countryRef: club.countryRef ?? null,
        period: teamHonor.career ? this.formatCompactCareerPeriod(teamHonor.career) : null
      });
    }

    return this.mergeHonorTeamRefs(clubs);
  }

  private dedupeHonorTeamRefs<
    T extends { id: string | null; name: string | null; period: string | null }
  >(refs: T[]) {
    const uniqueRefs = new Map<string, T>();

    for (const ref of refs) {
      const key = `${ref.id ?? ref.name ?? ''}::${ref.period ?? ''}`;

      if (ref.name && !uniqueRefs.has(key)) {
        uniqueRefs.set(key, ref);
      }
    }

    return [...uniqueRefs.values()];
  }

  private mergeHonorTeamRefs<
    T extends { id: string | null; name: string | null; period: string | null }
  >(refs: T[]) {
    const uniqueRefs = new Map<string, T & { periods: string[] }>();

    for (const ref of refs) {
      if (!ref.name) {
        continue;
      }

      const key = ref.id ?? ref.name;
      const existing = uniqueRefs.get(key);
      const period = ref.period?.trim();

      if (!existing) {
        uniqueRefs.set(key, {
          ...ref,
          periods: period ? [period] : []
        });
        continue;
      }

      if (period && !existing.periods.includes(period)) {
        existing.periods.push(period);
      }
    }

    return [...uniqueRefs.values()].map((ref) => ({
      ...ref,
      period: this.mergeHonorPeriods(ref.periods)
    }));
  }

  private mergeHonorPeriods(periods: string[]) {
    const uniquePeriods = [...new Set(periods.filter(Boolean))];

    return (
      uniquePeriods
        .sort(
          (left, right) =>
            this.resolveSortYear(left) - this.resolveSortYear(right) ||
            left.localeCompare(right, 'zh-CN')
        )
        .join('、') || null
    );
  }

  private formatCompactCareerPeriod(career: {
    startYear?: number | null;
    endYear?: number | null;
    startSeason?: string | null;
    endSeason?: string | null;
  }) {
    if (!career.startYear && !career.endYear) {
      return [career.startSeason, career.endSeason].filter(Boolean).join(' - ') || null;
    }

    if (career.startYear && career.endYear) {
      const endYearText =
        Math.floor(career.startYear / 100) === Math.floor(career.endYear / 100)
          ? String(career.endYear).slice(2)
          : String(career.endYear);

      return `${career.startYear}-${endYearText}`;
    }

    return career.startYear ? `${career.startYear}-` : `-${career.endYear}`;
  }

  private resolveSortYear(value?: string | null) {
    const match = value?.match(/\d{4}/);

    return match ? Number(match[0]) : 0;
  }

  private createEmptyPlayerHonorScores(): PlayerHonorSummaryScoreMap {
    return PLAYER_HONOR_SUMMARY_COLUMNS.reduce((scores, column) => {
      scores[column.key] = 0;
      return scores;
    }, {} as PlayerHonorSummaryScoreMap);
  }

  private createEmptyPlayerHonorScoreDetails(): PlayerHonorScoreDetailMap {
    return PLAYER_HONOR_SUMMARY_COLUMNS.reduce((details, column) => {
      details[column.key] = [];
      return details;
    }, {} as PlayerHonorScoreDetailMap);
  }

  private addPlayerAchievementScores(
    scores: PlayerHonorSummaryScoreMap,
    scoreDetails: PlayerHonorScoreDetailMap,
    honors: PlayerHonorSummaryPlayer['honors']
  ) {
    let total = 0;
    const sortedHonors = [...honors].sort(
      (left, right) =>
        left.sortOrder - right.sortOrder ||
        this.resolveSortYear(left.season) - this.resolveSortYear(right.season) ||
        left.name.localeCompare(right.name, 'zh-CN')
    );

    for (const honor of sortedHonors) {
      const baseScore = honor.score ?? 1;
      const remainingScore = Math.max(PLAYER_ACHIEVEMENT_SCORE_CAP - total, 0);
      const score = this.round(Math.min(baseScore, remainingScore));
      const capped = remainingScore <= 0 || score < baseScore;

      scores.achievement = this.round(scores.achievement + score);
      scoreDetails.achievement.push({
        label: honor.season || '-',
        competitionName: honor.name,
        placementLabel: null,
        score,
        placementScore: baseScore,
        qualityCoefficient: 1,
        conversionCoefficient: capped && score === 0 ? 0 : this.round(score / baseScore || 0),
        combinationCoefficient: 1,
        ruleName: capped ? `个人成就（最高${PLAYER_ACHIEVEMENT_SCORE_CAP}分封顶）` : '个人成就',
        externalUrl: honor.externalUrl ?? null,
        sourceName: null
      });
      total += score;
    }

    return this.round(total);
  }

  private addPlayerAwardScores(
    scores: PlayerHonorSummaryScoreMap,
    scoreDetails: PlayerHonorScoreDetailMap,
    recipients: PlayerAwardRecipientRecord[],
    awardRules: PlayerAwardRule[],
    honorRules: PlayerHonorRule[]
  ) {
    const sortedRules = this.sortPlayerAwardRulesBySpecificity(awardRules);
    const scoredAwards: ScoredPlayerAward[] = [];
    const lineupGroups = new Set<string>();

    for (const recipient of recipients) {
      const rule = this.findMatchingPlayerAwardRule(sortedRules, {
        scopeType: recipient.edition.award.scopeType,
        category: recipient.edition.award.category,
        placement: recipient.placement,
        rank: recipient.rank
      });

      if (!rule) {
        continue;
      }

      const competition = resolveAwardCompetition(
        recipient.edition.award,
        recipient.edition.competitionEdition
      );
      const eventCoefficient = this.resolveEventAwardCoefficient({
        competition,
        competitionEdition: recipient.edition.competitionEdition,
        honorRules
      });
      const period = this.resolveAwardEditionPeriod(recipient.edition);
      const displayPeriod = this.resolveAwardEditionDisplayPeriod(recipient.edition);
      const scoredAward = {
        recipientId: recipient.id,
        playerId: recipient.playerId ?? '',
        scoreKey: this.resolveHonorListAwardColumn(recipient.edition.award),
        groupKey: this.buildAwardCombinationGroupKey({
          playerId: recipient.playerId ?? '',
          period,
          scopeType: recipient.edition.award.scopeType,
          confederationId: recipient.edition.award.confederationId,
          countryId: recipient.edition.award.countryId,
          category: rule.category
        }),
        leagueComprehensiveGroupKey: buildLeagueComprehensiveAwardGroupKey({
          playerId: recipient.playerId ?? '',
          scopeType: recipient.edition.award.scopeType,
          category: rule.category,
          competitionId: competition?.id ?? recipient.edition.award.competitionId,
          competitionEditionId: recipient.edition.competitionEditionId,
          period
        }),
        monthlyAwardGroupKey: buildMonthlyAwardGroupKey({
          playerId: recipient.playerId ?? '',
          category: rule.category,
          competitionId: competition?.id ?? recipient.edition.award.competitionId,
          period,
          awardCode: recipient.edition.award.code
        }),
        rule,
        score:
          rule.baseScore *
          rule.coefficient *
          eventCoefficient.competitionCoefficient *
          eventCoefficient.editionShareCoefficient,
        scopeType: recipient.edition.award.scopeType,
        category: rule.category,
        competitionId: competition?.id ?? recipient.edition.award.competitionId,
        competitionEditionId: recipient.edition.competitionEditionId,
        period,
        awardSortOrder: recipient.edition.award.sortOrder,
        awardCode: recipient.edition.award.code,
        year: recipient.edition.year,
        confederationId: recipient.edition.award.confederationId,
        detail: {
          label: displayPeriod,
          competitionName: this.formatHonorListAwardTitle(recipient),
          placementLabel: this.formatAwardRecipientPlacement(recipient),
          score: 0,
          placementScore: rule.baseScore,
          qualityCoefficient: rule.coefficient,
          conversionCoefficient: eventCoefficient.competitionCoefficient,
          editionShareCoefficient: eventCoefficient.editionShareCoefficient,
          combinationCoefficient: 1,
          ruleName: rule.name,
          externalUrl:
            recipient.externalUrl ??
            recipient.edition.externalUrl ??
            recipient.edition.award.externalUrl ??
            null,
          sourceName: null
        }
      } satisfies ScoredPlayerAward;

      scoredAwards.push(scoredAward);

      if (this.isPlayerAwardLineupRule(rule)) {
        lineupGroups.add(scoredAward.groupKey);
      }
    }

    let total = 0;
    const highestLeagueComprehensiveAwardRecipientIds =
      selectHighestLeagueComprehensiveAwardRecipientIds(scoredAwards);
    const scoringMonthlyAwardRecipientIds = selectScoringMonthlyAwardRecipientIds(scoredAwards);
    const nonScoringOnzeRecipientIds = selectNonScoringOnzeRecipientIds(scoredAwards);
    const halfScoringAnnualLineupRecipientIds =
      selectHalfScoringAnnualLineupRecipientIds(scoredAwards);

    for (const award of scoredAwards) {
      const isLowerScoringLeagueComprehensiveAward =
        award.leagueComprehensiveGroupKey !== null &&
        !highestLeagueComprehensiveAwardRecipientIds.has(award.recipientId);
      const isRepeatedMonthlyAward =
        award.monthlyAwardGroupKey !== null &&
        !scoringMonthlyAwardRecipientIds.has(award.recipientId);
      const combinationCoefficient =
        isLowerScoringLeagueComprehensiveAward ||
        isRepeatedMonthlyAward ||
        nonScoringOnzeRecipientIds.has(award.recipientId)
          ? 0
          : halfScoringAnnualLineupRecipientIds.has(award.recipientId) ||
              (this.isPlayerAwardSpecialtyRule(award.rule) && lineupGroups.has(award.groupKey))
            ? 0.5
            : 1;
      const score = award.score * combinationCoefficient;

      scores[award.scoreKey] = this.round(scores[award.scoreKey] + score);
      scoreDetails[award.scoreKey].push({
        ...award.detail,
        score: this.round(score),
        combinationCoefficient,
        ruleName: isLowerScoringLeagueComprehensiveAward
          ? `${award.detail.ruleName}（同届国联一级综合奖仅最高项计分）`
          : isRepeatedMonthlyAward
            ? `${award.detail.ruleName}（同赛季月度奖仅计一次）`
            : nonScoringOnzeRecipientIds.has(award.recipientId)
              ? `${award.detail.ruleName}（同年Onze奖项仅最高项计分）`
              : halfScoringAnnualLineupRecipientIds.has(award.recipientId)
                ? `${award.detail.ruleName}（同年同范围年度阵容最高项全分，其余半分）`
                : award.detail.ruleName
      });
      total += score;
    }

    return this.round(total);
  }

  private addPlayerTeamHonorScores(
    scores: PlayerHonorSummaryScoreMap,
    scoreDetails: PlayerHonorScoreDetailMap,
    teamHonors: PlayerTeamHonorRecord[],
    honorRules: PlayerHonorRule[]
  ) {
    let total = 0;

    for (const teamHonor of teamHonors) {
      if (!teamHonor.isScoring) continue;
      const standing = teamHonor.standing;
      const scoreDetail = this.resolveCompetitionStandingScoreDetail(
        honorRules,
        standing.edition.competition,
        standing.placement,
        standing.edition.year,
        standing.edition.quantity,
        standing.edition.championShare,
        standing.edition.standingMode,
        standing.edition.includeInStats
      );

      if (!scoreDetail) {
        continue;
      }

      const scoreKey = this.resolveHonorListTeamColumn(standing.edition.competition);
      scores[scoreKey] = this.round(scores[scoreKey] + scoreDetail.score);
      scoreDetails[scoreKey].push({
        label: standing.edition.season || String(standing.edition.year ?? standing.edition.name),
        competitionName: this.formatEntityDisplayName(standing.edition.competition),
        placementLabel: this.formatStandingPlacement(standing.placement),
        score: scoreDetail.score,
        placementScore: scoreDetail.placementScore,
        qualityCoefficient: scoreDetail.qualityCoefficient,
        conversionCoefficient: scoreDetail.conversionCoefficient,
        combinationCoefficient: 1,
        ruleName: scoreDetail.ruleName,
        externalUrl: standing.edition.externalUrl ?? null,
        sourceName: standing.club?.name ?? standing.country?.name ?? null
      });
      total += scoreDetail.score;
    }

    return this.round(total);
  }

  private resolveTeamHonorScoreBucket(
    competition: PlayerAwardCompetition | PlayerHonorCompetition
  ): PlayerHonorScoreBucketKey {
    if (
      competition.targetType === CompetitionTargetType.COUNTRY &&
      competition.scopeType === CompetitionScopeType.GLOBAL &&
      competition.category === '国际' &&
      competition.level === '一级'
    ) {
      return 'worldCupScore';
    }

    if (
      competition.targetType === CompetitionTargetType.COUNTRY &&
      competition.category === '洲际'
    ) {
      return 'continentalCupScore';
    }

    if (competition.targetType === CompetitionTargetType.COUNTRY) {
      return 'countryCupScore';
    }

    if (competition.category === '国际') {
      return 'internationalClubScore';
    }

    if (competition.category === '洲际') {
      return 'continentalLeagueScore';
    }

    if (competition.category === '国内' && competition.format === '联赛') {
      return 'domesticLeagueScore';
    }

    if (competition.category === '国内' && competition.format === '杯赛') {
      return 'domesticCupScore';
    }

    return 'otherTeamHonorScore';
  }

  private sortPlayerAwardRulesBySpecificity(rules: PlayerAwardRule[]) {
    return [...rules].sort((left, right) => {
      const specificity =
        this.playerAwardRuleSpecificity(right) - this.playerAwardRuleSpecificity(left);

      if (specificity !== 0) {
        return specificity;
      }

      return left.sortOrder - right.sortOrder || left.name.localeCompare(right.name, 'zh-CN');
    });
  }

  private findMatchingPlayerAwardRule(
    rules: PlayerAwardRule[],
    recipient: {
      scopeType: AwardScopeType;
      category: string | null;
      placement: string | null;
      rank: number | null;
    }
  ) {
    return rules.find((rule) => {
      if (rule.scopeType && rule.scopeType !== recipient.scopeType) {
        return false;
      }

      if (
        rule.category &&
        this.normalizeText(rule.category) !== this.normalizeText(recipient.category)
      ) {
        return false;
      }

      if (rule.rank !== null && rule.rank !== recipient.rank) {
        return false;
      }

      if (rule.placement) {
        const placement = this.normalizeText(recipient.placement);
        const rulePlacement = this.normalizeText(rule.placement);

        if (!placement || !placement.includes(rulePlacement)) {
          return false;
        }
      }

      return true;
    });
  }

  private playerAwardRuleSpecificity(rule: PlayerAwardRule) {
    return [rule.scopeType, rule.category, rule.placement, rule.rank].filter(
      (item) => item !== null && item !== undefined && item !== ''
    ).length;
  }

  private resolveEventAwardCoefficient({
    competition,
    competitionEdition,
    honorRules
  }: {
    competition: PlayerAwardCompetition | null;
    competitionEdition: {
      year: number | null;
      quantity: number | null;
      championShare: number | null;
    } | null;
    honorRules: PlayerHonorRule[];
  }) {
    if (!competition) {
      return {
        competitionCoefficient: 1,
        editionShareCoefficient: 1
      };
    }

    const rule = this.findMatchingCompetitionHonorRule(honorRules, competition);

    if (!rule) {
      return {
        competitionCoefficient: 1,
        editionShareCoefficient: 1
      };
    }

    return {
      competitionCoefficient:
        this.resolveCompetitionQualityCoefficient(rule, competition) *
        this.resolveCompetitionConversionCoefficient(
          rule,
          competition,
          competitionEdition?.year ?? null,
          competitionEdition?.quantity ?? null
        ),
      editionShareCoefficient: this.editionShareCoefficient(
        competitionEdition?.championShare ?? null
      )
    };
  }

  private editionShareCoefficient(championShare: number | null) {
    if (!championShare || championShare <= 1) return 1;
    return 1 / championShare;
  }

  private normalizeHonorEditionPeriod(value: string) {
    return value.replace(/\s*年$/, '').replace(/^(\d{4})\s+\(([^)]+)\)$/, '$1 $2');
  }

  private resolveCompetitionStandingScoreDetail(
    rules: PlayerHonorRule[],
    competition: PlayerHonorCompetition,
    placement: CompetitionStandingPlacement,
    year: number | null,
    quantity: number | null,
    championShare: number | null,
    standingMode: CompetitionEditionStandingMode,
    includeInStats = true
  ) {
    if (!includeInStats) return null;
    const rule = this.findMatchingCompetitionHonorRule(rules, competition, placement);

    if (!rule) {
      return null;
    }

    const placementScore = this.resolvePlacementScore(rule, placement);

    if (placementScore === null || placementScore <= 0) {
      return null;
    }

    const qualityCoefficient = this.resolveCompetitionQualityCoefficient(rule, competition);
    const conversionCoefficient =
      this.resolveCompetitionConversionCoefficient(
        rule,
        competition,
        year,
        quantity,
        placement,
        championShare
      ) *
      leagueThirdPlaceShareCoefficient(competition, placement, standingMode) *
      regionalChampionCoefficient(competition.code, year, placement);

    return {
      score: this.round(placementScore * qualityCoefficient * conversionCoefficient),
      placementScore,
      qualityCoefficient: this.round(qualityCoefficient),
      conversionCoefficient: this.round(conversionCoefficient),
      ruleName:
        regionalChampionCoefficient(competition.code, year, placement) === 0
          ? `${rule.name}（${REGIONAL_CHAMPION_SCORE_NOTE}）`
          : rule.name
    };
  }

  private findMatchingCompetitionHonorRule(
    rules: PlayerHonorRule[],
    competition: PlayerAwardCompetition | PlayerHonorCompetition,
    placement?: CompetitionStandingPlacement
  ) {
    return rules
      .filter((rule) => {
        if (!this.competitionHonorRuleMatches(rule, competition)) {
          return false;
        }

        return placement ? this.competitionHonorRuleAllowsPlacement(rule, placement) : true;
      })
      .sort(
        (left, right) =>
          this.competitionHonorRuleSpecificity(right) - this.competitionHonorRuleSpecificity(left)
      )[0];
  }

  private competitionHonorRuleMatches(
    rule: PlayerHonorRule,
    competition: PlayerAwardCompetition | PlayerHonorCompetition
  ) {
    return (
      rule.targetType === competition.targetType &&
      this.sameText(rule.category, competition.category) &&
      this.sameText(rule.level, competition.level) &&
      this.competitionFormatMatches(rule.format, competition) &&
      (!rule.scopeType || rule.scopeType === competition.scopeType) &&
      (!rule.confederationId ||
        this.competitionConfederationIds(competition).includes(rule.confederationId)) &&
      (!rule.countryId || this.competitionCountryIds(competition).includes(rule.countryId))
    );
  }

  private competitionFormatMatches(
    ruleFormat: string | null,
    competition: PlayerAwardCompetition | PlayerHonorCompetition
  ) {
    if (this.sameText(ruleFormat, competition.format)) {
      return true;
    }

    return (
      competition.format === '其他' && ruleFormat === '杯赛' && competition.category !== '国内'
    );
  }

  private competitionHonorRuleSpecificity(rule: PlayerHonorRule) {
    return [
      rule.confederationId,
      rule.countryId,
      rule.scopeType,
      rule.format,
      rule.level,
      rule.category
    ].filter(Boolean).length;
  }

  private resolvePlacementScore(rule: PlayerHonorRule, placement: CompetitionStandingPlacement) {
    if (!this.competitionHonorRuleAllowsPlacement(rule, placement)) {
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

  private competitionHonorRuleAllowsPlacement(
    rule: PlayerHonorRule,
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

  private resolveCompetitionQualityCoefficient(
    rule: PlayerHonorRule,
    competition: PlayerAwardCompetition | PlayerHonorCompetition
  ) {
    const confederationIds = this.competitionConfederationIds(competition);
    const countryIds = this.competitionCountryIds(competition);
    const coefficient = rule.coefficients.find(
      (item) =>
        (item.confederationId && confederationIds.includes(item.confederationId)) ||
        (item.countryId && countryIds.includes(item.countryId))
    );

    return coefficient?.coefficient ?? rule.qualityCoefficient;
  }

  private resolveCompetitionConversionCoefficient(
    rule: PlayerHonorRule,
    competition: PlayerAwardCompetition | PlayerHonorCompetition,
    year: number | null,
    quantity: number | null,
    placement?: CompetitionStandingPlacement,
    championShare?: number | null
  ) {
    const championShareCoefficient =
      placement === undefined ? 1 : this.championShareCoefficient(placement, championShare ?? null);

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

    if (rule.conversionType === HonorRuleConversionType.CLUB_WORLD_CUP_STAGE) {
      if (!year) return championShareCoefficient;
      return (year < 2025 ? 0.5 : 1) * championShareCoefficient;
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

  private frequencyCoefficient(competition: PlayerAwardCompetition | PlayerHonorCompetition) {
    const years = competition.editions.map((edition) => edition.year).filter(this.isNumber);

    if (years.length < 2) {
      return 1;
    }

    const firstYear = Math.min(...years);
    const lastYear = Math.max(...years);
    const averageGap = (lastYear - firstYear) / (years.length - 1);

    return Math.min(averageGap / 4, 1);
  }

  private scaleCoefficient(
    competition: PlayerAwardCompetition | PlayerHonorCompetition,
    quantity: number | null
  ) {
    const resolvedQuantity =
      quantity ?? this.median(competition.editions.map((edition) => edition.quantity));

    return competitionScaleCoefficient(competition.code, resolvedQuantity);
  }

  private median(values: Array<number | null>) {
    const numbers = values.filter(this.isNumber).sort((left, right) => left - right);

    if (!numbers.length) return null;

    return numbers[Math.floor(numbers.length / 2)];
  }

  private competitionConfederationIds(
    competition: PlayerAwardCompetition | PlayerHonorCompetition
  ) {
    return [
      competition.confederationId,
      ...competition.scopeConfederations.map((item) => item.confederationId)
    ].filter(this.isString);
  }

  private competitionCountryIds(competition: PlayerAwardCompetition | PlayerHonorCompetition) {
    return [
      competition.countryId,
      ...competition.scopeCountries.map((item) => item.countryId)
    ].filter(this.isString);
  }

  private buildAwardCombinationGroupKey({
    playerId,
    period,
    scopeType,
    confederationId,
    countryId,
    category
  }: {
    playerId: string;
    period: string;
    scopeType: AwardScopeType;
    confederationId: string | null;
    countryId: string | null;
    category: string | null;
  }) {
    return [
      playerId,
      period,
      scopeType,
      confederationId ?? '',
      countryId ?? '',
      this.awardCategoryFamily(category)
    ].join('|');
  }

  private resolveAwardEditionPeriod(edition: {
    year: number | null;
    season: string | null;
    name: string;
  }) {
    return this.normalizeHonorEditionPeriod(
      edition.season ?? edition.name ?? edition.year?.toString() ?? '-'
    );
  }

  private resolveAwardEditionDisplayPeriod(edition: {
    year: number | null;
    season: string | null;
    month: number | null;
    name: string;
  }) {
    const period = this.resolveAwardEditionPeriod(edition);

    return edition.month ? `${period}（${edition.month}月）` : period;
  }

  private awardCategoryFamily(category: string | null) {
    return this.normalizeText(category)
      .replace(/一级综合奖|二级阵容奖|二级门将专项奖|二级专项奖|三级补充奖|一级奖/g, '')
      .replace(/\s+/g, '');
  }

  private isPlayerAwardLineupRule(rule: PlayerAwardRule) {
    return this.normalizeText(rule.category).includes('阵容奖');
  }

  private isPlayerAwardSpecialtyRule(rule: PlayerAwardRule) {
    const category = this.normalizeText(rule.category);

    return category.includes('专项奖') || category.includes('门将专项奖');
  }

  private sameText(left?: string | null, right?: string | null) {
    return (left?.trim() ?? '') === (right?.trim() ?? '');
  }

  private normalizeText(value?: string | null) {
    return value?.trim().toLocaleLowerCase('zh-CN') ?? '';
  }

  private isNumber(value: number | null): value is number {
    return typeof value === 'number' && Number.isFinite(value);
  }

  private isString(value: string | null): value is string {
    return typeof value === 'string' && Boolean(value);
  }

  private round(value: number) {
    return Math.round(value * 100) / 100;
  }

  private async buildPlayerData(body: PlayerPayload): Promise<{
    data: Pick<
      Prisma.PlayerUncheckedCreateInput,
      | 'uid'
      | 'chineseName'
      | 'englishName'
      | 'birthDate'
      | 'deathDate'
      | 'retirementDate'
      | 'retirementYear'
      | 'countryId'
      | 'countryUid'
      | 'representedCountry'
      | 'nationality'
      | 'birthCityUid'
      | 'birthCity'
      | 'birthCountryId'
      | 'birthCityId'
      | 'clubId'
      | 'clubUid'
      | 'primaryClub'
      | 'initialClubId'
      | 'initialClub'
      | 'clubs'
      | 'confederationId'
      | 'confederation'
      | 'positions'
      | 'primaryRole'
      | 'playerTypeId'
      | 'playerType'
      | 'ethnicityId'
      | 'ethnicity'
      | 'hairColorId'
      | 'hairColor'
      | 'preferredFootId'
      | 'foot'
      | 'pa'
      | 'ca'
      | 'height'
      | 'weight'
      | 'shirtNumber'
      | 'skinTone'
      | 'marketValue'
      | 'retired'
      | 'deceased'
      | 'databaseSource'
      | 'staffRoles'
      | 'achievement'
      | 'externalUrl'
      | 'remark'
    >;
    nationalityIds: string[];
    careers?: Prisma.PlayerCareerUncheckedCreateWithoutPlayerInput[];
  }> {
    const uid = this.requiredText(body.uid, 'UID');
    const chineseName = this.requiredText(body.chineseName, '球员中文名');
    const country = await this.findCountry(body.countryId);
    const birthCountry = await this.findCountry(body.birthCountryId);
    const birthCity = await this.findCity(body.birthCityId);
    const club = await this.findClub(body.clubId);
    const initialClub = await this.findClub(body.initialClubId);
    const playerType = await this.findPlayerType(body.playerTypeId);
    const ethnicity = await this.findEthnicity(body.ethnicityId);
    const hairColor = await this.findHairColor(body.hairColorId);
    const preferredFootValue = resolvePreferredFootValue(body.foot);
    if (preferredFootValue === undefined) {
      throw new BadRequestException(
        '惯用脚数值须按左脚/右脚填写，范围0–20；双脚均低于16且相等时无法判定强侧。'
      );
    }
    const preferredFoot = preferredFootValue
      ? await this.prisma.preferredFoot.findUnique({ where: { code: preferredFootValue.code } })
      : await this.findPreferredFoot(body.preferredFootId);
    if (preferredFootValue && !preferredFoot) {
      throw new BadRequestException(`缺少惯用脚字典编码${preferredFootValue.code}。`);
    }
    const nationalityIds = await this.resolveNationalityIds(body.nationalityIds, country?.id);
    const primaryRole = this.optionalText(body.primaryRole ?? body.position);
    const positions = this.optionalText(body.positions ?? body.position ?? body.primaryRole);
    const clubHistory = await this.resolveClubHistoryText(body.clubHistoryIds, body.clubs);
    const nationality = await this.resolveNationalityText(nationalityIds);
    const finalBirthCountryId = birthCountry?.id ?? birthCity?.countryId ?? null;
    const deathDate = this.optionalDate(body.deathDate, '过世日期');
    const retirementDate = this.optionalDate(body.retirementDate, '退役日期');
    const retirementYear = this.optionalInteger(body.retirementYear, '退役年份', 1800, 2200);
    if (retirementDate !== null && retirementYear !== null) {
      throw new BadRequestException('退役时间只能填写年份或完整日期中的一种。');
    }
    if (
      retirementDate !== null &&
      (!Number.isFinite(new Date(retirementDate).getTime()) ||
        (typeof body.retirementDate === 'string' &&
          new Date(retirementDate).toISOString().slice(0, 10) !== body.retirementDate.trim()))
    ) {
      throw new BadRequestException('退役日期须为有效的YYYY-MM-DD日期。');
    }
    const federationId = country?.federationId ?? club?.federationId ?? null;
    const federationName = country?.federation ?? club?.federation ?? null;

    return {
      data: {
        uid,
        chineseName,
        englishName: this.optionalText(body.englishName),
        birthDate: this.optionalDate(body.birthDate, '生日'),
        deathDate,
        retirementDate,
        retirementYear,
        countryId: country?.id ?? null,
        countryUid: country?.uid ?? null,
        representedCountry: country?.name ?? null,
        nationality,
        birthCountryId: finalBirthCountryId,
        birthCityId: birthCity?.id ?? null,
        birthCityUid: birthCity?.uid ?? null,
        birthCity: birthCity?.name ?? null,
        clubId: club?.id ?? null,
        clubUid: club?.uid ?? null,
        primaryClub: club?.name ?? null,
        initialClubId: initialClub?.id ?? null,
        initialClub: initialClub?.name ?? this.optionalText(body.initialClub),
        clubs: clubHistory,
        confederationId: federationId,
        confederation: federationName,
        positions,
        primaryRole,
        playerTypeId: playerType?.id ?? null,
        playerType: playerType?.name ?? null,
        ethnicityId: ethnicity?.id ?? null,
        ethnicity: ethnicity?.name ?? null,
        hairColorId: hairColor?.id ?? null,
        hairColor: hairColor?.name ?? null,
        preferredFootId: preferredFoot?.id ?? null,
        foot: preferredFootValue?.ratings ?? null,
        ca: this.optionalInteger(body.ca, 'CA', 0, 250),
        height: this.optionalInteger(body.height, '身高', 0, 300),
        weight: this.optionalInteger(body.weight, '体重', 0, 300),
        shirtNumber: this.optionalText(body.shirtNumber),
        skinTone: this.optionalText(body.skinTone),
        marketValue: this.optionalFloat(body.marketValue, '市场价值', 0),
        retired:
          retirementDate !== null || retirementYear !== null
            ? true
            : this.optionalBoolean(body.retired),
        deceased: Boolean(deathDate) || (this.optionalBoolean(body.deceased) ?? false),
        databaseSource: this.optionalText(body.databaseSource),
        staffRoles: this.optionalText(body.staffRoles),
        achievement: this.optionalText(body.achievement),
        externalUrl: this.optionalText(body.externalUrl),
        remark: this.optionalText(body.remark)
      },
      nationalityIds,
      careers: body.careers ? await this.buildCareerData(body.careers) : undefined
    };
  }

  private async buildCareerData(
    careers: PlayerCareerPayload[]
  ): Promise<Prisma.PlayerCareerUncheckedCreateWithoutPlayerInput[]> {
    const rows: Prisma.PlayerCareerUncheckedCreateWithoutPlayerInput[] = [];
    let representativeClubCount = 0;

    for (const [index, career] of careers.entries()) {
      const careerType = this.parseCareerType(career.careerType);
      const nationalTeamLevel = career.nationalTeamLevel ?? 'SENIOR';
      if (!['SENIOR', 'OLYMPIC'].includes(nationalTeamLevel)) {
        throw new BadRequestException('国家队层级不正确。');
      }
      const club =
        careerType === PlayerCareerType.CLUB ? await this.findClub(career.clubId ?? '') : null;
      const country =
        careerType === PlayerCareerType.COUNTRY
          ? await this.findCountry(career.countryId ?? '')
          : null;
      const showInProfile = this.optionalBoolean(career.showInProfile) ?? true;
      const startSeason = this.optionalCareerSeason(career.startSeason, '开始赛季');
      const endSeason = this.optionalCareerSeason(career.endSeason, '结束赛季');
      if (
        startSeason &&
        endSeason &&
        Number(startSeason.slice(0, 4)) > Number(endSeason.slice(0, 4))
      ) {
        throw new BadRequestException('结束赛季不能早于开始赛季。');
      }
      const isRepresentative =
        careerType === PlayerCareerType.CLUB
          ? (this.optionalBoolean(career.isRepresentative) ?? false)
          : false;
      const isLegend =
        careerType === PlayerCareerType.CLUB
          ? (this.optionalBoolean(career.isLegend) ?? false)
          : false;

      if (isRepresentative) {
        representativeClubCount += 1;
      }

      rows.push({
        id: this.optionalText(career.id) ?? undefined,
        careerType,
        nationalTeamLevel: careerType === PlayerCareerType.COUNTRY ? nationalTeamLevel : 'SENIOR',
        clubId: club?.id ?? null,
        countryId: country?.id ?? null,
        startYear: this.optionalInteger(career.startYear, '开始年份', 1800, 2200),
        endYear: this.optionalInteger(career.endYear, '结束年份', 1800, 2200),
        startSeason,
        endSeason,
        appearances: this.optionalInteger(career.appearances, '场次', 0, 10000),
        goals: this.optionalInteger(career.goals, '进球', 0, 10000),
        assists: this.optionalInteger(career.assists, '助攻', 0, 10000),
        cleanSheets: this.optionalInteger(career.cleanSheets, '零封', 0, 10000),
        goalsConceded: this.optionalInteger(career.goalsConceded, '失球', 0, 10000),
        position: this.optionalText(career.position),
        ...(career.positionGroup === undefined
          ? {}
          : { positionGroup: this.optionalText(career.positionGroup) }),
        showInProfile,
        showInClubProfile:
          career.showInClubProfile === undefined
            ? undefined
            : (this.optionalBoolean(career.showInClubProfile) ?? true),
        isLoan:
          careerType === PlayerCareerType.CLUB
            ? (this.optionalBoolean(career.isLoan) ?? false)
            : false,
        isRepresentative,
        isLegend,
        sortOrder: this.optionalInteger(career.sortOrder, '排序', 0, 9999) ?? index,
        remark: this.optionalText(career.remark)
      });
    }

    if (representativeClubCount > 1) {
      throw new BadRequestException('同一球员只能设置一个代表俱乐部。');
    }

    return rows;
  }

  private async findCountry(id?: string) {
    const cleanId = this.optionalText(id);

    if (!cleanId) {
      return null;
    }

    const country = await this.prisma.country.findUnique({
      where: { id: cleanId },
      select: { id: true, uid: true, name: true, federation: true, federationId: true }
    });

    if (!country) {
      throw new BadRequestException('国家不存在。');
    }

    return country;
  }

  private async findClub(id?: string) {
    const cleanId = this.optionalText(id);

    if (!cleanId) {
      return null;
    }

    const club = await this.prisma.club.findUnique({
      where: { id: cleanId },
      select: { id: true, uid: true, name: true, federation: true, federationId: true }
    });

    if (!club) {
      throw new BadRequestException('俱乐部不存在。');
    }

    return club;
  }

  private async findCity(id?: string) {
    const cleanId = this.optionalText(id);

    if (!cleanId) {
      return null;
    }

    const city = await this.prisma.city.findUnique({
      where: { id: cleanId },
      select: {
        id: true,
        uid: true,
        name: true,
        countryId: true
      }
    });

    if (!city) {
      throw new BadRequestException('出生城市不存在。');
    }

    return city;
  }

  private async resolveClubHistoryText(values?: string[], fallback?: string) {
    const ids = [
      ...new Set(
        (values ?? []).flatMap((value) => {
          const id = this.optionalText(value);

          return id ? [id] : [];
        })
      )
    ];

    if (Array.isArray(values) && ids.length === 0) {
      return null;
    }

    if (ids.length === 0) {
      return this.optionalText(fallback);
    }

    const clubs = await this.prisma.club.findMany({
      where: {
        id: {
          in: ids
        }
      },
      select: {
        id: true,
        name: true
      }
    });
    const nameById = new Map(clubs.map((club) => [club.id, club.name]));
    const missing = ids.find((id) => !nameById.has(id));

    if (missing) {
      throw new BadRequestException('球队经历中存在不存在的俱乐部。');
    }

    return ids.map((id) => nameById.get(id)).join('、') || null;
  }

  private async resolveNationalityIds(values?: string[], fallbackCountryId?: string) {
    const ids = [
      ...new Set(
        (values ?? []).flatMap((value) => {
          const id = this.optionalText(value);

          return id ? [id] : [];
        })
      )
    ];

    if (ids.length === 0 && fallbackCountryId) {
      return [fallbackCountryId];
    }

    if (ids.length === 0) {
      return [];
    }

    const countries = await this.prisma.country.findMany({
      where: {
        id: {
          in: ids
        }
      },
      select: {
        id: true
      }
    });
    const foundIds = new Set(countries.map((country) => country.id));
    const missing = ids.find((id) => !foundIds.has(id));

    if (missing) {
      throw new BadRequestException('国籍国家不存在。');
    }

    return ids;
  }

  private async resolveNationalityText(countryIds: string[]) {
    if (countryIds.length === 0) {
      return null;
    }

    const countries = await this.prisma.country.findMany({
      where: {
        id: {
          in: countryIds
        }
      },
      select: {
        id: true,
        name: true
      }
    });
    const nameById = new Map(countries.map((country) => [country.id, country.name]));

    return (
      countryIds
        .map((id) => nameById.get(id))
        .filter(Boolean)
        .join('、') || null
    );
  }

  private async replaceNationalities(
    tx: Prisma.TransactionClient,
    playerId: string,
    countryIds: string[]
  ) {
    await tx.playerNationality.deleteMany({
      where: {
        playerId
      }
    });

    if (countryIds.length === 0) {
      return;
    }

    await tx.playerNationality.createMany({
      data: countryIds.map((countryId) => ({
        playerId,
        countryId
      })),
      skipDuplicates: true
    });
  }

  private async replaceCareers(
    tx: Prisma.TransactionClient,
    playerId: string,
    careers: Prisma.PlayerCareerUncheckedCreateWithoutPlayerInput[]
  ) {
    const existing = await tx.playerCareer.findMany({
      where: { playerId },
      include: { _count: { select: { teamHonors: true } } }
    });
    const retained = new Set<string>();
    const explicitIds = new Set(careers.map((career) => career.id).filter(Boolean));
    const resolved = careers.map((career) => {
      const sameTeam = (row: (typeof existing)[number]) =>
        row.careerType === career.careerType &&
        row.clubId === (career.clubId ?? null) &&
        row.countryId === (career.countryId ?? null) &&
        row.nationalTeamLevel === (career.nationalTeamLevel ?? 'SENIOR');
      let previous = career.id ? existing.find((row) => row.id === career.id) : undefined;
      if (career.id && (!previous || retained.has(career.id))) {
        throw new BadRequestException('经历编号不存在、重复或不属于当前球员，请刷新后重试。');
      }
      // Older clients omit IDs. Match only an unambiguous spell, never recreate it blindly.
      if (!career.id) {
        const candidates = existing.filter(
          (row) => !retained.has(row.id) && !explicitIds.has(row.id) && sameTeam(row)
        );
        const exact = candidates.filter(
          (row) =>
            row.startYear === (career.startYear ?? null) &&
            row.endYear === (career.endYear ?? null) &&
            row.startSeason === (career.startSeason ?? null) &&
            row.endSeason === (career.endSeason ?? null)
        );
        if (exact.length > 1 || (exact.length === 0 && candidates.length > 1)) {
          throw new BadRequestException('同队存在多段经历，无法确定关联，请刷新后重试。');
        }
        previous = exact[0] ?? candidates[0];
      }
      if (previous) {
        if (previous._count.teamHonors && !sameTeam(previous)) {
          throw new BadRequestException(
            '这段经历已关联荣誉，请先移除荣誉关联再更换球队或国家队层级。'
          );
        }
        retained.add(previous.id);
      }
      return { career, previous };
    });
    const removed = existing.filter((row) => !retained.has(row.id));
    if (removed.some((row) => row._count.teamHonors > 0)) {
      throw new BadRequestException('待删除的经历已关联荣誉，请先移除对应荣誉再删除经历。');
    }
    if (removed.length) {
      await tx.playerCareer.deleteMany({
        where: { playerId, id: { in: removed.map((row) => row.id) } }
      });
    }
    for (const { career, previous } of resolved) {
      if (previous) {
        const data = { ...career };
        delete data.id;
        await tx.playerCareer.update({ where: { id: previous.id }, data });
      }
    }
    const added = resolved.filter((row) => !row.previous);
    if (added.length) {
      await tx.playerCareer.createMany({
        data: added.map(({ career }) => ({
          ...career,
          playerId,
          showInClubProfile: career.showInClubProfile ?? career.showInProfile ?? true
        }))
      });
    }

    await this.syncInitialClub(tx, playerId);
  }

  private async syncInitialClub(tx: Prisma.TransactionClient, playerId: string) {
    const careers = await tx.playerCareer.findMany({
      where: { playerId, careerType: PlayerCareerType.CLUB },
      include: { club: { select: { id: true, uid: true, name: true } } }
    });
    const initialCareer = findInitialClubCareer(careers);
    const representative = careers.find((career) => career.isRepresentative)?.club;
    if (careers.length) {
      await tx.player.update({
        where: { id: playerId },
        data: {
          initialClubId: initialCareer?.club?.id ?? null,
          initialClub: initialCareer?.club?.name ?? null,
          clubId: representative?.id ?? null,
          clubUid: representative?.uid ?? null,
          primaryClub: representative?.name ?? null
        }
      });
    }
  }

  private attachCareerSummaries<
    T extends {
      careers?: Array<Prisma.PlayerCareerGetPayload<{ include: typeof PLAYER_CAREER_INCLUDE }>>;
      primaryClub?: string | null;
      clubs?: string | null;
    }
  >(player: T) {
    const careers = player.careers ?? [];
    const initialClub = findInitialClubCareer(careers)?.club;
    const hasClubCareers = careers.some((career) => career.careerType === PlayerCareerType.CLUB);
    const representativeClubCareer =
      careers.find(
        (career) => career.careerType === PlayerCareerType.CLUB && career.isRepresentative
      ) ?? null;
    const profileClubCareers = careers.filter(
      (career) => career.careerType === PlayerCareerType.CLUB && career.showInProfile
    );
    const countryCareers = careers.filter(
      (career) => career.careerType === PlayerCareerType.COUNTRY && career.showInProfile
    );
    const clubHistoryCareers = careers
      .filter(
        (career) =>
          career.careerType === PlayerCareerType.CLUB &&
          (career.showInClubProfile ?? career.showInProfile)
      )
      .sort((left, right) => {
        const startYear = (career: (typeof careers)[number]) => {
          const year = career.startYear ?? Number(career.startSeason?.match(/^\s*(\d{4})/)?.[1]);
          return Number.isFinite(year) ? year : Number.POSITIVE_INFINITY;
        };
        const leftYear = startYear(left);
        const rightYear = startYear(right);
        return leftYear === rightYear ? left.sortOrder - right.sortOrder : leftYear - rightYear;
      });
    const profileClubNames = [] as string[];
    const seenClubNames = new Set<string>();

    for (const career of clubHistoryCareers) {
      const clubName = career.club?.name;

      if (!clubName) {
        continue;
      }

      const clubKey = career.club?.id ?? clubName;

      if (seenClubNames.has(clubKey)) {
        continue;
      }

      seenClubNames.add(clubKey);
      profileClubNames.push(clubName);
    }

    return {
      ...player,
      ...(hasClubCareers
        ? {
            initialClubId: initialClub?.id ?? null,
            initialClub: initialClub?.name ?? null,
            initialClubRef: initialClub ?? null
          }
        : {}),
      representativeClubCareer,
      profileClubCareers,
      countryCareers,
      ...(hasClubCareers
        ? {
            club: representativeClubCareer?.club ?? null,
            clubId: representativeClubCareer?.club?.id ?? null,
            clubUid: representativeClubCareer?.club?.uid ?? null,
            primaryClub: representativeClubCareer?.club?.name ?? null
          }
        : {}),
      representativeClubName:
        representativeClubCareer?.club?.name ??
        (hasClubCareers ? null : (player.primaryClub ?? null)),
      profileClubNames: careers.length ? profileClubNames : player.clubs ? [player.clubs] : []
    };
  }

  private async attachInitialClubRefs<
    T extends {
      initialClub?: string | null;
      initialClubRef?: Prisma.ClubGetPayload<{ select: typeof CLUB_NAME_REF_SELECT }> | null;
    }
  >(players: T[]) {
    const initialClubNames = Array.from(
      new Set(
        players
          .filter((player) => !player.initialClubRef)
          .map((player) => player.initialClub?.trim())
          .filter((name): name is string => Boolean(name))
      )
    );

    if (initialClubNames.length === 0) {
      return players.map((player) => ({
        ...player,
        initialClubRef: player.initialClubRef ?? null
      }));
    }

    const clubs = await this.prisma.club.findMany({
      where: {
        name: {
          in: initialClubNames
        },
        exists: true
      },
      select: CLUB_NAME_REF_SELECT,
      orderBy: [{ name: 'asc' }, { uid: 'asc' }]
    });
    const clubByName = new Map(clubs.map((club) => [club.name, club]));

    return players.map((player) => ({
      ...player,
      initialClubRef: player.initialClubRef
        ? player.initialClubRef
        : player.initialClub
          ? (clubByName.get(player.initialClub.trim()) ?? null)
          : null
    }));
  }

  private attachPlayerRelations<
    T extends {
      awardRecipients?: Array<
        Prisma.AwardRecipientGetPayload<{ include: typeof PLAYER_AWARD_RECIPIENT_INCLUDE }>
      >;
      teamHonors?: Array<
        Prisma.PlayerTeamHonorGetPayload<{ include: typeof PLAYER_TEAM_HONOR_INCLUDE }>
      >;
    }
  >(player: T) {
    return {
      ...player,
      personalHonors: player.awardRecipients ?? [],
      teamHonors: player.teamHonors ?? []
    };
  }

  private parseCareerType(value: PlayerCareerPayload['careerType']) {
    if (!value || !Object.values(PlayerCareerType).includes(value)) {
      throw new BadRequestException('经历类型不合法。');
    }

    return value;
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

  private async findPlayerType(id?: string) {
    const cleanId = this.optionalText(id);

    if (!cleanId) {
      return null;
    }

    const item = await this.prisma.playerType.findUnique({
      where: { id: cleanId },
      select: { id: true, name: true }
    });

    if (!item) {
      throw new BadRequestException('球员类型不存在。');
    }

    return item;
  }

  private async findEthnicity(id?: string) {
    const cleanId = this.optionalText(id);

    if (!cleanId) {
      return null;
    }

    const item = await this.prisma.ethnicity.findUnique({
      where: { id: cleanId },
      select: { id: true, name: true }
    });

    if (!item) {
      throw new BadRequestException('种族不存在。');
    }

    return item;
  }

  private async findHairColor(id?: string) {
    const cleanId = this.optionalText(id);

    if (!cleanId) {
      return null;
    }

    const item = await this.prisma.hairColor.findUnique({
      where: { id: cleanId },
      select: { id: true, name: true }
    });

    if (!item) {
      throw new BadRequestException('发色不存在。');
    }

    return item;
  }

  private async findPreferredFoot(id?: string) {
    const cleanId = this.optionalText(id);

    if (!cleanId) {
      return null;
    }

    const item = await this.prisma.preferredFoot.findUnique({
      where: { id: cleanId },
      select: { id: true, name: true }
    });

    if (!item) {
      throw new BadRequestException('惯用脚不存在。');
    }

    return item;
  }

  private async assertUniqueUid(uid: string, id?: string) {
    if (uid === '-') {
      return;
    }

    const duplicate = await this.prisma.player.findFirst({
      where: {
        uid,
        ...(id ? { id: { not: id } } : {})
      },
      select: { id: true }
    });

    if (duplicate) {
      throw new BadRequestException('球员 UID 已存在。');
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

  private optionalInteger(value: unknown, label: string, min: number, max: number) {
    if (value === null || value === undefined || value === '') {
      return null;
    }

    const numberValue = Number(value);

    if (!Number.isInteger(numberValue) || numberValue < min || numberValue > max) {
      throw new BadRequestException(`${label}必须是 ${min}-${max} 之间的整数。`);
    }

    return numberValue;
  }

  private optionalFloat(value: unknown, label: string, min?: number, max?: number) {
    if (value === null || value === undefined || value === '') {
      return null;
    }

    const numberValue = Number(value);

    if (
      !Number.isFinite(numberValue) ||
      (min !== undefined && numberValue < min) ||
      (max !== undefined && numberValue > max)
    ) {
      throw new BadRequestException(
        max === undefined
          ? `${label}必须是不小于 ${min} 的数字。`
          : `${label}必须是 ${min}-${max} 之间的数字。`
      );
    }

    return numberValue;
  }

  private optionalBoolean(value: unknown) {
    if (value === null || value === undefined || value === '') {
      return null;
    }

    if (typeof value === 'boolean') {
      return value;
    }

    if (value === 'true') {
      return true;
    }

    if (value === 'false') {
      return false;
    }

    throw new BadRequestException('布尔字段格式不正确。');
  }

  private optionalCareerSeason(value: unknown, label: string) {
    const text = this.optionalText(value);
    if (!text) return null;
    const match = /^(\d{4})(?:[-\u2013/](\d{2}|\d{4}))?$/.exec(text);
    if (match) {
      const start = Number(match[1]);
      let end = match[2]
        ? match[2].length === 2
          ? Math.floor(start / 100) * 100 + Number(match[2])
          : Number(match[2])
        : start;
      if (match[2]?.length === 2 && end < start) end += 100;
      if (start >= 1800 && end <= 2200 && (!match[2] || end === start + 1)) {
        return match[2] ? `${match[1]}-${String(end).slice(-2)}` : match[1];
      }
    }
    throw new BadRequestException(`${label}须填写自然年或连续跨年赛季，例如1994或1994-95。`);
  }

  private optionalDate(value: unknown, label: string) {
    if (typeof value === 'number' && Number.isFinite(value)) {
      return value;
    }

    const text = this.optionalText(value);

    if (!text) {
      return null;
    }

    const date = new Date(text);

    if (Number.isNaN(date.getTime())) {
      throw new BadRequestException(`${label}格式不正确。`);
    }

    return date.getTime();
  }

  private createManualImportKey(entity: string, uid: string) {
    return uid === '-' ? `manual:${entity}:${randomUUID()}` : `manual:${entity}:${uid}`;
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

  private buildOrderBy(query: PlayerListQuery): Prisma.PlayerOrderByWithRelationInput[] {
    const sortOrder = query.sortOrder === 'asc' ? 'asc' : 'desc';
    const sortBy = query.sortBy ?? 'pa';
    const allowedSorts = new Set([
      'pa',
      'ca',
      'chineseName',
      'birthDate',
      'height',
      'weight',
      'age',
      'marketValue',
      'createdAt'
    ]);

    if (!allowedSorts.has(sortBy)) {
      return [{ pa: 'desc' }, { chineseName: 'asc' }];
    }

    return [{ [sortBy]: sortOrder }, { chineseName: 'asc' }];
  }
}
