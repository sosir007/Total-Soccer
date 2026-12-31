import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const PARAGUAY_CUP_CODE = 'PARAGUAY_CUP';
export const PARAGUAY_CUP_URL = 'https://en.wikipedia.org/wiki/Copa_Paraguay';
export const PARAGUAY_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: PARAGUAY_CUP_CODE,
  name: '巴拉圭杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '用户提供的赛事沿革、赛制及2018至2026历届名次', url: PARAGUAY_CUP_URL },
    {
      label: 'RSSSF历届决赛及比分，更新至2025',
      url: 'https://www.rsssf.org/tablesp/paracuphist.html'
    },
    {
      label: '2026届已完赛决赛及季军赛，12月6日Sol de América3-1Recoleta',
      url: 'https://en.wikipedia.org/wiki/2026_Copa_Paraguay'
    },
    {
      label: 'APF官网2026-12-06决赛相册，佐证届次及对阵',
      url: 'https://www.apf.org.py/galerias/copa-paraguay-2026-final-sol-de-america-vs-recoleta-fc-72177720337344807'
    }
  ],
  notes: [
    '巴拉圭足协主办的全国主要杯赛，2018创办，跨各级职业及业余俱乐部；与旧Torneo República、巴拉甲和超级杯独立，不合并奖杯。',
    '2018至2026共8个实际完赛届次，2020因疫情未举办，不建空届次；2027未来赛季不预录。全部使用自然年，点球胜者为唯一冠军，不将点球数记为进球。',
    '按用户确认采用国内一级杯赛，仅关联现有俱乐部的最终冠亚军。CLUB_DOMESTIC_LEVEL_1_CUP原分3/1.5乘默认质量系数0.5，实际冠军1.5、亚军0.75分；无额外系数、频率规模换算或冠军分摊。',
    '现有亚松森奥林匹亚102924：2021冠军、2018亚军，2条2.25分；巴拉圭国民5280337：2022及2024亚军，2条1.5分。合计1冠3亚4条、3.75分。波特诺山丘无冠亚军，不修改该队。',
    '8家库外俱乐部涉及7冠5亚共12个最终名次，仅保留来源，不新建球队或无主名次。Guaraní为巴拉圭俱乐部，不映射巴西瓜拉尼UID325；General Caballero为Juan León Mallorquín实体，不并其他同名球队。dataComplete=false。',
    '赛事实际设季军赛，但按本批确认范围仅录冠亚军。Nacional的2023、2025季军及Cerro Porteño的2026第四名保留来源，不作为计分名次；不自动关联球员荣誉，不变更现有杯赛规则。',
    '2026决赛Sol de América3-1Recoleta，比赛日期12月6日；RSSSF杯赛索引仅至2025，2026采用赛事主表及当届页面，APF官网有当日决赛对阵相册，不宣称RSSSF已核2026。',
    '2018首届先预选再全国阶段，之后扩大参赛范围；参赛总数未逐届完整核实统一留空，不把某轮球队数当总参赛数。自然年赛事加入1月更新批次。'
  ]
};

export const PARAGUAY_CUP_PROFILE = {
  name: '巴拉圭杯',
  englishName: 'Copa Paraguay',
  shortName: '巴拉杯',
  alias: null,
  externalUrl: PARAGUAY_CUP_URL,
  targetType: 'CLUB',
  scopeType: 'COUNTRY',
  category: '国内',
  level: '一级',
  format: '杯赛',
  lifecycleStatus: 'CURRENT',
  description:
    '巴拉圭足协于2018年创办的全国杯赛，由各级职业及业余俱乐部参加。采用淘汰赛，冠军可取得洲际赛事及巴拉圭超级杯资格。与历史共和国锦标赛及全国甲级联赛分别统计。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${PARAGUAY_CUP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: PARAGUAY_CUP_METADATA.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 282
} as const;

// 仅预检已有俱乐部，不向通用seed传clubs参数，不创建或改写球队。
export const PARAGUAY_CUP_CLUBS: Array<SeedClub & { uid: string }> = [
  { uid: '102924', name: '亚松森奥林匹亚', countryName: '巴拉圭', confederationCode: 'CONMEBOL' },
  { uid: '5280337', name: '巴拉圭国民', countryName: '巴拉圭', confederationCode: 'CONMEBOL' }
];
export const PARAGUAY_CUP_EXPECTED = { editions: 8, standings: 4 };
export const PARAGUAY_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  亚松森奥林匹亚: [1, 1],
  巴拉圭国民: [0, 2]
};
export const PARAGUAY_CUP_EXPECTED_SCORES: Record<string, number> = {
  亚松森奥林匹亚: 2.25,
  巴拉圭国民: 1.5
};
export const PARAGUAY_CUP_FINALS = [
  {
    year: 2018,
    champion: 'Guaraní',
    runnerUp: 'Olimpia',
    score: '2-2，点球5-3',
    third: 'Sportivo Luqueño',
    fourth: 'Resistencia'
  },
  {
    year: 2019,
    champion: 'Libertad',
    runnerUp: 'Guaraní',
    score: '3-0',
    third: 'Deportivo Capiatá',
    fourth: 'Sol de América'
  },
  {
    year: 2021,
    champion: 'Olimpia',
    runnerUp: 'Sol de América',
    score: '2-2，点球3-1',
    third: 'Libertad',
    fourth: 'Tembetary'
  },
  {
    year: 2022,
    champion: 'Sportivo Ameliano',
    runnerUp: 'Nacional',
    score: '1-1，点球4-3',
    third: 'Guaraní',
    fourth: 'Tembetary'
  },
  {
    year: 2023,
    champion: 'Libertad',
    runnerUp: 'Sportivo Trinidense',
    score: '1-1，点球4-1',
    third: 'Nacional',
    fourth: 'Guaraní'
  },
  {
    year: 2024,
    champion: 'Libertad',
    runnerUp: 'Nacional',
    score: '1-0',
    third: 'Sportivo Luqueño',
    fourth: 'Guaraní'
  },
  {
    year: 2025,
    champion: 'General Caballero (JLM)',
    runnerUp: '2 de Mayo',
    score: '1-0',
    third: 'Nacional',
    fourth: 'Guaraní'
  },
  {
    year: 2026,
    champion: 'Sol de América',
    runnerUp: 'Recoleta',
    score: '3-1',
    third: 'Libertad',
    fourth: 'Cerro Porteño'
  }
] as const;

const sourceClubs: Record<string, string> = { Olimpia: '亚松森奥林匹亚', Nacional: '巴拉圭国民' };
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];
export const PARAGUAY_CUP_PATCHES: SeedCompetitionPatch[] = PARAGUAY_CUP_FINALS.map((row) => {
  const names = [row.champion, row.runnerUp];
  const missing = names.flatMap((name, i) => (sourceClubs[name] ? [] : [`${labels[i]}${name}`]));
  return {
    competitionCode: PARAGUAY_CUP_CODE,
    name: String(row.year),
    season: String(row.year),
    year: row.year,
    quantity: null,
    host: '巴拉圭',
    externalUrl: `https://en.wikipedia.org/wiki/${row.year}_Copa_Paraguay`,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    includeInStats: true,
    championShare: null,
    championGroupKey: null,
    remark: [
      `全国杯赛冠军${row.champion}，亚军${row.runnerUp}；决赛${row.score}。`,
      `实际季军${row.third}、第四名${row.fourth}；本批仅录冠亚军，其余名次保留来源不关联。`,
      missing.length ? `库外已核名次留空：${missing.join('、')}，不新增或映射近名球队。` : null,
      row.year === 2026
        ? '决赛于2026-12-06结束；采用维基主表及当届决赛页，APF官网同日决赛对阵相册佐证。'
        : null,
      '国内一级杯赛冠军1.5、亚军0.75分，无冠军分摊；不自动关联球员。'
    ]
      .filter(Boolean)
      .join(' '),
    standings: names.flatMap((sourceName, i) =>
      sourceClubs[sourceName]
        ? [
            {
              placement: placements[i],
              clubName: sourceClubs[sourceName],
              remark: `${row.year}巴拉圭杯${labels[i]}；来源名${sourceName}，决赛${row.score}。`
            }
          ]
        : []
    )
  };
});
