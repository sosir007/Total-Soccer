import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const PARAGUAY_MILLINGTON_DRAKE_CUP_CODE = 'PARAGUAY_MILLINGTON_DRAKE_CUP';
export const PARAGUAY_MILLINGTON_DRAKE_CUP_URL =
  'https://en.wikipedia.org/wiki/Plaqueta_Millington_Drake';
export const PARAGUAY_MILLINGTON_DRAKE_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: PARAGUAY_MILLINGTON_DRAKE_CUP_CODE,
  name: '米林顿·德雷克杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '用户提供的赛事沿革及冠军主表', url: PARAGUAY_MILLINGTON_DRAKE_CUP_URL },
    {
      label: '西语赛事说明及1945、1951、1952、1953文献分歧，所引纸本原件未直接读取',
      url: 'https://es.wikipedia.org/wiki/Plaqueta_Millington_Drake'
    },
    {
      label: 'RSSSF1942至1952逐年冠军及历史分歧注释',
      url: 'https://www.rsssf.org/tablesp/parahist.html'
    }
  ],
  notes: [
    '由LPF授予的巴拉圭历史季前赛事，以Sir Eugen Millington-Drake捐赠的银质奖牌命名，单循环累计积分。按用户确认作为独立国内二级杯赛，不并入巴拉甲、共和国锦标赛、现代巴拉圭杯或超级杯。',
    '只建1942至1952连续11个届次，其中1945冠军因来源冲突留空；1953先不并入。维基列1953卢克尼奥体育冠军，RSSSF记1952为末届，西语维基注明卢克尼奥文件称1953为Torneo Preparación，连续性待核。',
    '1945维基及RSSSF采用国民，RSSSF指出1965年足协出版物列波特诺山丘，西语维基亦列书目分歧。本批不关联国民或波特诺的1945冠军，也不记共同冠军；只保留争议说明。',
    '1951、1952主表及RSSSF分别列Olimpia、Libertad。RSSSF提到1965年足协出版物未列这两年，属于缺载，不等于已有另一个冠军或已证实未举办；按确认保留名单并注明。所引原始纸本未直接读取。',
    '沿用CLUB_DOMESTIC_LEVEL_2_CUP原分2/1乘默认质量系数0.5，实际冠军1分。本批只录冠军，亚季军资料不足留空，不按同年联赛名次补造；不加额外国家、足联、规模、频率或冠军分摊。',
    '只关联现有巴拉圭国民5280337的1942、1944、1946三冠3分；亚松森奥林匹亚102924的1943、1947、1948、1951四冠4分；波特诺山丘1445的1949、1950两冠2分。共9条冠军9分，不新增球队、不自动关联球员。',
    '1952冠军Libertad（亚松森自由）尚未在库，仅在届次说明保留来源，不创建无主名次或近名映射。1945争议、库外1952冠军和其他未核名次使dataComplete=false。',
    '参赛数量与逐场赛果未完整核实，quantity留空。已停办，只加入停办历史登记，不进入1月或7月固定更新批次，不将奖牌最终归属另记为一项比赛冠军。'
  ]
};

export const PARAGUAY_MILLINGTON_DRAKE_CUP_PROFILE = {
  name: '米林顿·德雷克杯',
  englishName: 'Plaqueta Millington Drake',
  shortName: '米林顿·德雷克杯',
  alias:
    '普拉奎塔·米林顿·德雷克、Plaqueta Eugen Millington Drake、Plaqueta Artur Millington Drake、Torneo de Honor',
  externalUrl: PARAGUAY_MILLINGTON_DRAKE_CUP_URL,
  targetType: 'CLUB',
  scopeType: 'COUNTRY',
  category: '国内',
  level: '二级',
  format: '杯赛',
  lifecycleStatus: 'DISCONTINUED',
  description:
    '巴拉圭LPF授予的历史季前赛事，以捐赠者米林顿·德雷克命名，采用单循环积分制。本库先收录1942至1952届次，1945冠军归属待核留空，1953沿革待核暂不并入。与其他巴拉圭联赛和杯赛分别统计。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${PARAGUAY_MILLINGTON_DRAKE_CUP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: PARAGUAY_MILLINGTON_DRAKE_CUP_METADATA.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 285
} as const;

// 仅预检现有实体，不传给通用seed创建或改写俱乐部。
export const PARAGUAY_MILLINGTON_DRAKE_CUP_CLUBS: Array<SeedClub & { uid: string }> = [
  { uid: '5280337', name: '巴拉圭国民', countryName: '巴拉圭', confederationCode: 'CONMEBOL' },
  { uid: '102924', name: '亚松森奥林匹亚', countryName: '巴拉圭', confederationCode: 'CONMEBOL' },
  { uid: '1445', name: '波特诺山丘', countryName: '巴拉圭', confederationCode: 'CONMEBOL' }
];
export const PARAGUAY_MILLINGTON_DRAKE_CUP_EXPECTED = { editions: 11, standings: 9 };
export const PARAGUAY_MILLINGTON_DRAKE_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  巴拉圭国民: [3, 0],
  亚松森奥林匹亚: [4, 0],
  波特诺山丘: [2, 0]
};
export const PARAGUAY_MILLINGTON_DRAKE_CUP_EXPECTED_SCORES: Record<string, number> = {
  巴拉圭国民: 3,
  亚松森奥林匹亚: 4,
  波特诺山丘: 2
};

type DrakeEdition = { year: number; champion: string | null; note?: string };
export const PARAGUAY_MILLINGTON_DRAKE_CUP_EDITIONS: DrakeEdition[] = [
  { year: 1942, champion: 'Nacional' },
  { year: 1943, champion: 'Olimpia' },
  { year: 1944, champion: 'Nacional' },
  {
    year: 1945,
    champion: null,
    note: '冠军暂留空：维基与RSSSF采用Nacional，但RSSSF援引的1965年足协出版物列Cerro Porteño。未读纸本原件，不判断任一方为已确定冠军，也不记并列冠军。'
  },
  { year: 1946, champion: 'Nacional' },
  { year: 1947, champion: 'Olimpia' },
  { year: 1948, champion: 'Olimpia' },
  { year: 1949, champion: 'Cerro Porteño' },
  { year: 1950, champion: 'Cerro Porteño' },
  {
    year: 1951,
    champion: 'Olimpia',
    note: '维基及RSSSF列Olimpia冠军；RSSSF注明1965年足协出版物未列1951、1952冠军，保留缺载说明，不据此认定赛事未举办。'
  },
  {
    year: 1952,
    champion: 'Libertad',
    note: '维基及RSSSF列Libertad（亚松森自由）冠军，RSSSF注明该队不败并记本届为末届；1965年足协出版物未列1951、1952冠军，保留缺载说明。1953沿革待核不并入。'
  }
];
const sourceClubs: Record<string, string> = {
  Nacional: '巴拉圭国民',
  Olimpia: '亚松森奥林匹亚',
  'Cerro Porteño': '波特诺山丘'
};

export const PARAGUAY_MILLINGTON_DRAKE_CUP_PATCHES: SeedCompetitionPatch[] =
  PARAGUAY_MILLINGTON_DRAKE_CUP_EDITIONS.map((row) => ({
    competitionCode: PARAGUAY_MILLINGTON_DRAKE_CUP_CODE,
    name: String(row.year),
    season: String(row.year),
    year: row.year,
    quantity: null,
    host: '巴拉圭',
    externalUrl: `https://www.rsssf.org/tablesp/parahist.html#${String(row.year).slice(-2)}`,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    includeInStats: true,
    championShare: null,
    championGroupKey: null,
    remark: [
      row.champion
        ? `米林顿·德雷克杯冠军${row.champion}。`
        : '本届冠军归属存在争议，暂不关联任何俱乐部。',
      row.note,
      row.champion && !sourceClubs[row.champion]
        ? `库外冠军${row.champion}仅保留来源，不新建俱乐部或无主名次。`
        : null,
      '国内二级杯赛冠军1分，无冠军分摊；亚军及其余名次未核留空，不按同年联赛名次补造，不自动关联球员。'
    ]
      .filter(Boolean)
      .join(' '),
    standings:
      row.champion && sourceClubs[row.champion]
        ? [
            {
              placement: CompetitionStandingPlacement.CHAMPION,
              clubName: sourceClubs[row.champion],
              remark: `${row.year}米林顿·德雷克杯冠军；来源名${row.champion}。${row.note ?? ''}`
            }
          ]
        : []
  }));
