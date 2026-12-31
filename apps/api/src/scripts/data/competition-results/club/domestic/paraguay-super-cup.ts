import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const PARAGUAY_SUPER_CUP_CODE = 'PARAGUAY_SUPER_CUP';
export const PARAGUAY_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Supercopa_Paraguay';
export const PARAGUAY_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: PARAGUAY_SUPER_CUP_CODE,
  name: '巴拉圭超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '用户提供的超级杯沿革、资格、规则及历届结果', url: PARAGUAY_SUPER_CUP_URL },
    ...[2021, 2022, 2023, 2024, 2025].map((year) => ({
      label: `${year}所属届次`,
      url: `https://en.wikipedia.org/wiki/${year}_Supercopa_Paraguay`
    })),
    {
      label: '2023-12-02自由队包揽三冠后自动取得超级杯的独立报道',
      url: 'https://d10.ultimahora.com/libertad-logra-un-historico-triplete'
    },
    {
      label: '2026-12-09足协宣布2026届延期至2027，尚无赛果',
      url: 'https://d10.ultimahora.com/se-posterga-la-supercopa-paraguay-para-el-2027'
    }
  ],
  notes: [
    '巴拉圭足协2019年设立的正式超级杯，2020因疫情及杯赛停办未举行，首届为2021。通常由巴拉圭杯冠军对阵全年累计成绩更好的联赛冠军，单场90分钟，平局直接点球。',
    '2021至2025共5个已授冠届次，4届实际比赛、2023一届官方直接授冠；2019不因设立建比赛，2020不因原计划建比赛。2026原定12月11日，足协12月9日宣布因严重风暴延期至2027，未完赛不建荣誉届次；未来完赛仍归2026。',
    '2022所属届次实际于2023-01-25举行，2024所属届次于2025-01-22举行；按官方届次2022、2024归档，不改成比赛自然年或重复建档。',
    '2023自由队包揽开幕联赛、闭幕联赛与巴拉圭杯，按规定直接获超级杯冠军。保留正式授冠届次，比分、参赛数、亚军留空，不虚构比赛或把杯赛亚军递补为超级杯亚军。',
    '按用户确认分类为俱乐部国内三级杯赛，沿用CLUB_DOMESTIC_LEVEL_3_CUP原分1/0.5乘默认质量系数0.5，冠军0.5分、亚军0.25分；无额外国家、足联、规模、频率或冠军分摊。',
    '仅关联现有亚松森奥林匹亚102924的2021冠军及2022、2024亚军，3条1分；波特诺山丘1445的2025冠军及2021亚军，2条0.75分。共2冠3亚5条1.75分，不新增俱乐部、不自动关联球员。',
    '库外自由队2023和2024冠军、阿梅利亚诺体育2022冠军、卡瓦列罗将军JLM2025亚军共4个名次仅保留来源，不创建无主名次或映射近名球队。2023不存在亚军，dataComplete=false。',
    '与巴拉甲、巴拉圭杯及历史其他赛事独立；只录明确冠亚军，不授季殿军。每届实际单场比赛2队，直接授冠的2023参赛数留空。登记1月更新批次，并追踪2026延期场次。'
  ]
};

export const PARAGUAY_SUPER_CUP_PROFILE = {
  name: '巴拉圭超级杯',
  englishName: 'Supercopa Paraguay',
  shortName: '巴拉超杯',
  alias: null,
  externalUrl: PARAGUAY_SUPER_CUP_URL,
  targetType: 'CLUB',
  scopeType: 'COUNTRY',
  category: '国内',
  level: '三级',
  format: '杯赛',
  lifecycleStatus: 'CURRENT',
  description:
    '巴拉圭足协主办的正式超级杯，2019年设立、2021年首办。通常由巴拉圭杯冠军与全年累计成绩更好的联赛冠军单场争夺；符合包揽三冠条件时可直接授冠。按官方所属届次归档，延期比赛不重复计奖。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${PARAGUAY_SUPER_CUP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: PARAGUAY_SUPER_CUP_METADATA.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 283
} as const;

// 仅预检现有实体，不传给通用seed创建或改写球队。
export const PARAGUAY_SUPER_CUP_CLUBS: Array<SeedClub & { uid: string }> = [
  { uid: '102924', name: '亚松森奥林匹亚', countryName: '巴拉圭', confederationCode: 'CONMEBOL' },
  { uid: '1445', name: '波特诺山丘', countryName: '巴拉圭', confederationCode: 'CONMEBOL' }
];
export const PARAGUAY_SUPER_CUP_EXPECTED = { editions: 5, standings: 5 };
export const PARAGUAY_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  亚松森奥林匹亚: [1, 2],
  波特诺山丘: [1, 1]
};
export const PARAGUAY_SUPER_CUP_EXPECTED_SCORES: Record<string, number> = {
  亚松森奥林匹亚: 1,
  波特诺山丘: 0.75
};

type SuperCupEdition = {
  year: number;
  champion: string;
  runnerUp: string | null;
  score: string | null;
  playedAt: string | null;
  note?: string;
};
export const PARAGUAY_SUPER_CUP_EDITIONS: SuperCupEdition[] = [
  {
    year: 2021,
    champion: 'Olimpia',
    runnerUp: 'Cerro Porteño',
    score: '3-1',
    playedAt: '2021-12-12'
  },
  {
    year: 2022,
    champion: 'Sportivo Ameliano',
    runnerUp: 'Olimpia',
    score: '1-0',
    playedAt: '2023-01-25',
    note: '延期至2023年1月25日举行，仍归2022届，不另建2023同一场荣誉。'
  },
  {
    year: 2023,
    champion: 'Libertad',
    runnerUp: null,
    score: null,
    playedAt: null,
    note: '自由队包揽两项联赛及巴拉圭杯，依官方规则直接授冠；没有实际比赛、比分或亚军，不递补杯赛亚军。'
  },
  {
    year: 2024,
    champion: 'Libertad',
    runnerUp: 'Olimpia',
    score: '2-1',
    playedAt: '2025-01-22',
    note: '延期至2025年1月22日举行，仍归2024届，不与2025届合并或重复计奖。'
  },
  {
    year: 2025,
    champion: 'Cerro Porteño',
    runnerUp: 'General Caballero (JLM)',
    score: '5-2',
    playedAt: '2025-12-06'
  }
];

const sourceClubs: Record<string, string> = {
  Olimpia: '亚松森奥林匹亚',
  'Cerro Porteño': '波特诺山丘'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const PARAGUAY_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = PARAGUAY_SUPER_CUP_EDITIONS.map(
  (row) => {
    const names = [row.champion, row.runnerUp];
    const missing = names.flatMap((name, i) =>
      name && !sourceClubs[name] ? [`${labels[i]}${name}`] : []
    );
    return {
      competitionCode: PARAGUAY_SUPER_CUP_CODE,
      name: String(row.year),
      season: String(row.year),
      year: row.year,
      quantity: row.playedAt ? 2 : null,
      host: '巴拉圭',
      externalUrl: `https://en.wikipedia.org/wiki/${row.year}_Supercopa_Paraguay`,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      includeInStats: true,
      championShare: null,
      championGroupKey: null,
      remark: [
        `冠军${row.champion}；${row.runnerUp ? `亚军${row.runnerUp}` : '官方直接授冠，无亚军'}。`,
        row.playedAt
          ? `实际比赛日期${row.playedAt}，比分${row.score}。`
          : '本届未进行比赛，比分与参赛数留空。',
        row.note,
        missing.length
          ? `库外已核名次留空：${missing.join('、')}，不新增俱乐部或映射近名球队。`
          : null,
        '国内三级杯赛冠军0.5分、亚军0.25分，无冠军分摊；不自动关联球员。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((sourceName, i) =>
        sourceName && sourceClubs[sourceName]
          ? [
              {
                placement: placements[i],
                clubName: sourceClubs[sourceName],
                remark: `${row.year}巴拉圭超级杯${labels[i]}；来源名${sourceName}。${row.playedAt ? `比赛日期${row.playedAt}，比分${row.score}。` : '官方直接授冠，无比赛或亚军。'}`
              }
            ]
          : []
      )
    };
  }
);
