import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const PARAGUAY_REPUBLIC_CUP_CODE = 'PARAGUAY_REPUBLIC_CUP';
export const PARAGUAY_REPUBLIC_CUP_URL = 'https://en.wikipedia.org/wiki/Torneo_Rep%C3%BAblica';
export const PARAGUAY_REPUBLIC_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: PARAGUAY_REPUBLIC_CUP_CODE,
  name: '巴拉圭共和国锦标赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    {
      label: '用户提供的历史赛事性质及五届冠亚军主表，1990沿用此表',
      url: PARAGUAY_REPUBLIC_CUP_URL
    },
    ...[1991, 1992, 1993, 1995].map((year) => ({
      label: `${year}RSSSF逐年档案，区分全国杯赛与甲级联赛及资格附加赛`,
      url: `https://www.rsssf.org/tablesp/para${String(year).slice(-2)}.html`
    }))
  ],
  notes: [
    '历史正式全国赛事Torneo República，亦称Copa República、Campeonato Nacional de Clubes、Torneo Nacional；年初组织亚松森地区及外省球队参赛，并涉及洲际参赛资格。按用户确认以独立杯赛建档，不并入巴拉甲、现代巴拉圭杯或超级杯。',
    '现有历届表列1990、1991、1992、1993、1995五届；不因年份连续性补造1994或其他年份。已停办，只维护历史缺项，不加入1月或7月固定更新批次。',
    '按用户确认采用国内二级杯赛，二级为项目荣誉权重，参赛包含顶级球队。CLUB_DOMESTIC_LEVEL_2_CUP原分2/1乘默认质量系数0.5，冠军1分、亚军0.5分，无额外国家、足联、频率规模或冠军分摊。',
    '只关联现有亚松森奥林匹亚102924的1992冠军1条1分；波特诺山丘1445的1991和1995冠军、1992亚军3条2.5分。合计3冠1亚4条3.5分，不新增俱乐部、不自动关联球员。',
    '库外Atlético Colegiales、Sportivo Luqueño、Cerro Corá、Guaraní de Coronel Oviedo和Libertad五队涉及2冠4亚六个名次留空并保留来源；奥维耶多瓜拉尼不并亚松森瓜拉尼或巴西瓜拉尼，Cerro Corá不并Cerro Porteño。dataComplete=false。',
    '1991两回合Cerro Porteño2-0、0-0Sportivo Luqueño；1992两回合Cerro Porteño1-1、0-1Olimpia，冠军Olimpia；1995Cerro Porteño2-0、5-2Libertad，总比分7-2。每届只记一次冠亚军，两回合不拆届。',
    '1993Cerro Corá0-0Guaraní de Coronel Oviedo、点球5-4夺冠；Olimpia和Cerro Porteño仅为半决赛负者，没有明确季军赛依据，不记季殿军。随后Cerro Porteño3-1Cerro Corá为解放者杯资格附加赛，不覆盖共和国杯冠亚军。',
    '1991RSSSF确认24队，1993确认16队；其余参赛总数未核实留空，不将赛事简介的24队套用每届。1990仅核到维基历届冠亚军主表，独立逐届赛果及比分待补证，比分留空不推测。'
  ]
};

export const PARAGUAY_REPUBLIC_CUP_PROFILE = {
  name: '巴拉圭共和国锦标赛',
  englishName: 'Torneo República',
  shortName: '巴拉共和国杯',
  alias: '巴拉圭共和国杯、Copa República、Campeonato Nacional de Clubes、Torneo Nacional',
  externalUrl: PARAGUAY_REPUBLIC_CUP_URL,
  targetType: 'CLUB',
  scopeType: 'COUNTRY',
  category: '国内',
  level: '二级',
  format: '杯赛',
  lifecycleStatus: 'DISCONTINUED',
  description:
    '巴拉圭历史上的正式全国赛事，在年初组织亚松森地区和其他省份俱乐部参赛，并涉及洲际赛事资格。历届记录包括1990、1991、1992、1993和1995五届。与甲级联赛、现代巴拉圭杯分别统计。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${PARAGUAY_REPUBLIC_CUP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: PARAGUAY_REPUBLIC_CUP_METADATA.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 284
} as const;

// 仅预检现有俱乐部，不向通用seed传clubs参数，不新建或改写球队。
export const PARAGUAY_REPUBLIC_CUP_CLUBS: Array<SeedClub & { uid: string }> = [
  { uid: '102924', name: '亚松森奥林匹亚', countryName: '巴拉圭', confederationCode: 'CONMEBOL' },
  { uid: '1445', name: '波特诺山丘', countryName: '巴拉圭', confederationCode: 'CONMEBOL' }
];
export const PARAGUAY_REPUBLIC_CUP_EXPECTED = { editions: 5, standings: 4 };
export const PARAGUAY_REPUBLIC_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  亚松森奥林匹亚: [1, 0],
  波特诺山丘: [2, 1]
};
export const PARAGUAY_REPUBLIC_CUP_EXPECTED_SCORES: Record<string, number> = {
  亚松森奥林匹亚: 1,
  波特诺山丘: 2.5
};

type RepublicCupEdition = {
  year: number;
  champion: string;
  runnerUp: string;
  score: string | null;
  quantity: number | null;
  note?: string;
};
export const PARAGUAY_REPUBLIC_CUP_EDITIONS: RepublicCupEdition[] = [
  {
    year: 1990,
    champion: 'Atlético Colegiales',
    runnerUp: 'Sportivo Luqueño',
    score: null,
    quantity: null,
    note: '冠亚军依维基历届主表；1990逐届比分未独立确认，留空不补造。'
  },
  {
    year: 1991,
    champion: 'Cerro Porteño',
    runnerUp: 'Sportivo Luqueño',
    score: '两回合2-0、0-0，总比分2-0',
    quantity: 24,
    note: '12支甲级球队与12支全国其他球队参赛；独立于当年由Sol de América夺冠的甲级联赛。'
  },
  {
    year: 1992,
    champion: 'Olimpia',
    runnerUp: 'Cerro Porteño',
    score: '两回合1-1、1-0，总比分2-1',
    quantity: null,
    note: 'RSSSF以Cerro Porteño视角记1-1、0-1；据此冠军Olimpia，独立于当年甲级联赛冠军Cerro Porteño。'
  },
  {
    year: 1993,
    champion: 'Cerro Corá',
    runnerUp: 'Guaraní (Coronel Oviedo)',
    score: '0-0，加时后点球5-4',
    quantity: 16,
    note: '10支亚松森甲级球队及6支外省队参赛；半决赛负者Olimpia、Cerro Porteño不推定季殿军。后续解放者杯资格赛Cerro Porteño3-1Cerro Corá不改写本杯名次。'
  },
  {
    year: 1995,
    champion: 'Cerro Porteño',
    runnerUp: 'Libertad',
    score: '两回合2-0、5-2，总比分7-2',
    quantity: null,
    note: 'RSSSF称Torneo Nacional，包含外省球队。Olimpia因队内分歧未参加；该队是当年另一项甲级联赛冠军，不据此改变本杯归属。'
  }
];

const sourceClubs: Record<string, string> = {
  Olimpia: '亚松森奥林匹亚',
  'Cerro Porteño': '波特诺山丘'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const PARAGUAY_REPUBLIC_CUP_PATCHES: SeedCompetitionPatch[] =
  PARAGUAY_REPUBLIC_CUP_EDITIONS.map((row) => {
    const names = [row.champion, row.runnerUp];
    const missing = names.flatMap((name, i) => (sourceClubs[name] ? [] : [`${labels[i]}${name}`]));
    return {
      competitionCode: PARAGUAY_REPUBLIC_CUP_CODE,
      name: String(row.year),
      season: String(row.year),
      year: row.year,
      quantity: row.quantity,
      host: '巴拉圭',
      externalUrl:
        row.year === 1990
          ? PARAGUAY_REPUBLIC_CUP_URL
          : `https://www.rsssf.org/tablesp/para${String(row.year).slice(-2)}.html`,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      includeInStats: true,
      championShare: null,
      championGroupKey: null,
      remark: [
        `共和国锦标赛冠军${row.champion}，亚军${row.runnerUp}。`,
        row.score ? `决赛${row.score}。` : '决赛比分未确认，留空。',
        row.note,
        missing.length
          ? `库外已核名次留空：${missing.join('、')}，不新增俱乐部或映射近名球队。`
          : null,
        '国内二级杯赛冠军1分、亚军0.5分，无冠军分摊；只录明确冠亚军，不自动关联球员。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((sourceName, i) =>
        sourceClubs[sourceName]
          ? [
              {
                placement: placements[i],
                clubName: sourceClubs[sourceName],
                remark: `${row.year}巴拉圭共和国锦标赛${labels[i]}；来源名${sourceName}。${row.score ? `决赛${row.score}。` : '比分未核实。'}`
              }
            ]
          : []
      )
    };
  });
