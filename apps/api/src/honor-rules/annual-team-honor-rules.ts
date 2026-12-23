import { AwardScopeType, AwardTargetType, type Prisma } from '@prisma/client';

export const FIFA_BEST_MOVER_CATEGORY = '年度国家队进步奖';
export const FIFA_BEST_MOVER_HONOR_RULES = [1, 2, 3].map((rank) => ({
  code: `COUNTRY_WORLD_BEST_MOVER_${rank}`,
  name: `国家队年度最佳进步第${rank}名`,
  targetType: AwardTargetType.COUNTRY,
  scopeType: AwardScopeType.WORLD,
  category: FIFA_BEST_MOVER_CATEGORY,
  placement: null,
  rank,
  baseScore: 1,
  coefficient: rank === 1 ? 1 : rank === 2 ? 0.5 : 0.3,
  enabled: true,
  sortOrder: 20400 + rank * 10,
  remark:
    'FIFA年度最佳进步榜年度最终前三按1/0.5/0.3分；并列按原榜名次，不补空缺第二名，不计月度涨幅，不自动关联球员。'
})) satisfies Prisma.TeamHonorRuleUncheckedCreateInput[];

// Keep runtime defaults and both seed entry points on the same scoring definitions.
export const ANNUAL_TEAM_HONOR_RULES = [
  ...FIFA_BEST_MOVER_HONOR_RULES,
  ...[
    { prefix: 'CLUB', name: '俱乐部', targetType: AwardTargetType.CLUB, sortOrder: 10120 },
    {
      prefix: 'COUNTRY',
      name: '国家队',
      targetType: AwardTargetType.COUNTRY,
      sortOrder: 20120
    }
  ].map((target) => ({
    code: `${target.prefix}_MEDIA_TEAM_OF_THE_YEAR`,
    name: `${target.name}媒体年度团队`,
    targetType: target.targetType,
    scopeType: AwardScopeType.MEDIA,
    category: '年度最佳团队',
    placement: null,
    rank: null,
    baseScore: 2,
    coefficient: 1,
    enabled: true,
    sortOrder: target.sortOrder,
    remark: 'World Soccer 年度最佳球队、《米兰体育报》年度世界最佳球队；全球年度团队奖获奖2分。'
  })),
  {
    code: 'COUNTRY_CONFEDERATION_TEAM_OF_THE_YEAR_DISPLAY_ONLY',
    name: '洲际年度最佳国家队（仅展示）',
    targetType: AwardTargetType.COUNTRY,
    scopeType: AwardScopeType.CONFEDERATION,
    category: '年度最佳团队',
    placement: '仅展示',
    rank: null,
    baseScore: 0,
    coefficient: 1,
    enabled: true,
    sortOrder: 20130,
    remark:
      '青年队、国奥队等获奖必须在获奖记录的名次中明确标注“仅展示”，不计成年国家队附加分；优先于成年队规则。'
  },
  {
    code: 'COUNTRY_CONFEDERATION_TEAM_OF_THE_YEAR',
    name: '洲际年度最佳国家队',
    targetType: AwardTargetType.COUNTRY,
    scopeType: AwardScopeType.CONFEDERATION,
    category: '年度最佳团队',
    placement: '获奖',
    rank: null,
    baseScore: 1,
    coefficient: 1,
    enabled: true,
    sortOrder: 20140,
    remark: 'CAF年度最佳国家队等白名单官方洲际奖，成年队最终获奖1分，不录提名和虚构的亚季军。'
  }
] satisfies Prisma.TeamHonorRuleUncheckedCreateInput[];
