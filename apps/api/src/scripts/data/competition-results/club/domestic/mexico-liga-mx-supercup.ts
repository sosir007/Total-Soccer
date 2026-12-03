import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const MEXICO_LIGA_MX_SUPERCUP_CODE = 'MEXICO_LIGA_MX_SUPERCUP';
export const MEXICO_LIGA_MX_SUPERCUP_URL =
  'https://en.wikipedia.org/wiki/Supercopa_MX#Supercopa_de_la_Liga_MX';

export const MEXICO_LIGA_MX_SUPERCUP_METADATA: CompetitionDataMetadata = {
  competitionCode: MEXICO_LIGA_MX_SUPERCUP_CODE,
  name: '墨西哥联赛超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-02',
  sources: [
    { label: '联赛超级杯：举办条件与历届结果', url: MEXICO_LIGA_MX_SUPERCUP_URL },
    { label: 'RSSSF：两项Supercopa独立赛果', url: 'https://www.rsssf.org/tablesm/mexsupcup.html' },
    {
      label: '2024美洲2-1老虎及与直接授冠军杯的区别',
      url: 'https://en.wikipedia.org/wiki/2024_Supercopa_de_la_Liga_MX'
    },
    { label: 'Liga MX：2024官方比赛报道', url: 'https://ligamx.net/cancha/detallenoticia/41109' }
  ],
  notes: [
    '2022创办，球队包揽同周期联赛两冠、直接获墨西哥冠军杯时另办联赛超级杯；目前只录已举办的2022、2024两届，不为未举办年份建荣誉。',
    '库内四队两冠两亚全部关联。不与Supercopa MX或墨西哥冠军杯合并；2022阿特拉斯和2024美洲的直接授冠军杯保留，本赛事实际比赛头衔另记。',
    '按项目国内三级杯赛计分，非官方等级。墨西哥系数0.5后冠军0.5分、亚军0.25分；每届单冠，不作短赛季折半，也不自动关联球员。'
  ]
};

export const MEXICO_LIGA_MX_SUPERCUP_CLUBS: SeedClub[] = [
  { uid: '1254', name: '蓝十字' },
  { uid: '1256', name: '阿特拉斯' },
  { uid: '1253', name: '墨西哥美洲' },
  { uid: '104360', name: '新莱昂自治大学老虎' }
];

const FINAL_ROWS: Array<[year: number, champion: string, runnerUp: string, note: string]> = [
  [2022, '蓝十字', '阿特拉斯', '2-2，点球4-3；阿特拉斯已直接获得同年墨西哥冠军杯。'],
  [
    2024,
    '墨西哥美洲',
    '新莱昂自治大学老虎',
    '比分2-1；美洲已直接获得同年墨西哥冠军杯，联赛超级杯为另一个实际比赛头衔。'
  ]
];

export const MEXICO_LIGA_MX_SUPERCUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([year, champion, runnerUp, note]) => ({
    competitionCode: MEXICO_LIGA_MX_SUPERCUP_CODE,
    name: String(year),
    season: String(year),
    year,
    quantity: 1,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: `https://en.wikipedia.org/wiki/${year}_Supercopa_de_la_Liga_MX`,
    remark: `冠军${champion}，亚军${runnerUp}。${note}`,
    standings: [
      { placement: CompetitionStandingPlacement.CHAMPION, clubName: champion },
      { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: runnerUp }
    ]
  })
);
