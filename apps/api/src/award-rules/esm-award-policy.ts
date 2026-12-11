export const ESM_SCORING_NOTE =
  '2026-12-11起按用户确认的新口径：ESM年度最佳阵容纳入媒体附加奖，每次入选1分，不计顶级奖项数；旧备注中的不计分说明已被本口径替代，不另计月度阵容。';

export function withEsmScoringNote(remark: string | null) {
  return remark?.includes(ESM_SCORING_NOTE)
    ? remark
    : [remark, ESM_SCORING_NOTE].filter(Boolean).join(' ');
}
