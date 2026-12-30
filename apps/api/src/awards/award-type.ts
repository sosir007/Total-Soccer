export const PLAYER_AWARD_TYPES = ['综合奖项', '专项奖项', '阵容奖项', '补充奖项'] as const;
export const TEAM_AWARD_TYPE = '团队附加分';

export type AwardType = (typeof PLAYER_AWARD_TYPES)[number] | typeof TEAM_AWARD_TYPE;
export type AwardTypeInput = {
  name?: string | null;
  category?: string | null;
  targetType?: string | null;
  level?: string | null;
};

// Type describes the award's subject; category continues to select its scoring rule.
export function inferAwardType(input: AwardTypeInput): AwardType | null {
  if (input.targetType === 'COUNTRY' || input.targetType === 'CLUB') return TEAM_AWARD_TYPE;
  const name = input.name?.trim() ?? '';
  const category = input.category?.trim() ?? '';
  if (category.includes('阵容') || /阵容|全明星/.test(name)) return '阵容奖项';
  if (category.includes('补充') || /最受欢迎/.test(name)) return '补充奖项';
  if (category.includes('专项') || category.includes('门将') || category === '国杯一级奖')
    return '专项奖项';
  if (/最佳射手|金靴|助攻王|最佳门将|最佳边锋/.test(name)) return '专项奖项';
  if (category.includes('综合') || category === '国联月度奖') return '综合奖项';
  if (/足球先生|最佳外籍球员|最佳伊比利亚美洲球员/.test(name)) return '综合奖项';
  if (category === '附加分') return '补充奖项';
  return null;
}

export function normalizeAwardType(input: AwardTypeInput): AwardType | null {
  if (input.targetType === 'COUNTRY' || input.targetType === 'CLUB') return TEAM_AWARD_TYPE;
  const level = input.level?.trim();
  if (PLAYER_AWARD_TYPES.some((type) => type === level)) return level as AwardType;
  return inferAwardType(input);
}
