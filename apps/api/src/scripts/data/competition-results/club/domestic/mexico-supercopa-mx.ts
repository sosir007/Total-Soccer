import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const MEXICO_SUPERCOPA_MX_CODE = 'MEXICO_SUPERCOPA_MX';
export const MEXICO_SUPERCOPA_MX_URL = 'https://en.wikipedia.org/wiki/Supercopa_MX';

export const MEXICO_SUPERCOPA_MX_METADATA: CompetitionDataMetadata = {
  competitionCode: MEXICO_SUPERCOPA_MX_CODE,
  name: '墨西哥超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-02',
  sources: [
    { label: 'Supercopa MX：沿革与六届决赛', url: MEXICO_SUPERCOPA_MX_URL },
    {
      label: 'RSSSF：墨西哥各项超级杯逐场赛果',
      url: 'https://www.rsssf.org/tablesm/mexsupcup.html'
    },
    {
      label: '2017年参赛资格与美洲替补原因',
      url: 'https://en.wikipedia.org/wiki/2017_Supercopa_MX'
    }
  ],
  notes: [
    '2014至2019共六届，原由两届墨西哥杯冠军争夺。2014两回合，其后单场；杯赛改制后停办。与墨西哥冠军杯和墨西哥联赛超级杯独立。',
    '只关联库内八队五冠五亚共十条；2016亚军韦拉克鲁斯、2017冠军克雷塔罗尚未入库，对应名次留空。不自动关联球员。',
    '2015莫雷利亚、2019内卡萨作为卫冕冠军替补；2017美洲按两届杯赛累计积分替补瓜达拉哈拉。不得由参赛资格反推杯赛冠军。',
    '按项目国内三级杯赛计分，非官方等级。墨西哥系数0.5后冠军0.5分、亚军0.25分；每届单冠，不因两个短赛季提供资格而折半。'
  ]
};

export const MEXICO_SUPERCOPA_MX_CLUBS: SeedClub[] = [
  { uid: '106028', name: '莫雷利亚' },
  { uid: '104360', name: '新莱昂自治大学老虎' },
  { uid: '136007', name: '普埃布拉' },
  { uid: '1255', name: '瓜达拉哈拉' },
  { uid: '1253', name: '墨西哥美洲' },
  { uid: '1258', name: '内卡萨' },
  { uid: '1257', name: '蒙特雷' },
  { uid: '1254', name: '蓝十字' }
];

const FINAL_ROWS: Array<[year: number, champion: string, runnerUp: string, note: string]> = [
  [
    2014,
    '莫雷利亚',
    '新莱昂自治大学老虎',
    '莫雷利亚当时名Monarcas Morelia，两回合4-1、1-3，总比分5-4。'
  ],
  [2015, '普埃布拉', '莫雷利亚', '比分1-0；莫雷利亚作为卫冕冠军替补转战冠军杯的桑托斯拉古纳。'],
  [2016, '瓜达拉哈拉', '韦拉克鲁斯', '比分2-0。'],
  [
    2017,
    '克雷塔罗',
    '墨西哥美洲',
    '比分2-0；瓜达拉哈拉转战冠军杯，美洲依据两届墨西哥杯累计积分替补。'
  ],
  [2018, '内卡萨', '蒙特雷', '比分1-0，按最终赛果而非来源左右列顺序确定名次。'],
  [2019, '蓝十字', '内卡萨', '比分4-0；美洲转战冠军杯，内卡萨作为卫冕冠军替补。']
];

const clubNames = new Set(MEXICO_SUPERCOPA_MX_CLUBS.map((club) => club.name));

export const MEXICO_SUPERCOPA_MX_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([year, champion, runnerUp, note]) => {
    const standings = [
      { placement: CompetitionStandingPlacement.CHAMPION, clubName: champion },
      { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: runnerUp }
    ];
    const missing = standings.filter((standing) => !clubNames.has(standing.clubName));
    return {
      competitionCode: MEXICO_SUPERCOPA_MX_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: 1,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      externalUrl: `https://en.wikipedia.org/wiki/${year}_Supercopa_MX`,
      remark: [
        `冠军${champion}，亚军${runnerUp}。${note}`,
        missing.length
          ? `未入库球队对应名次不关联：${missing.map((s) => s.clubName).join('、')}。`
          : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: standings.filter((standing) => clubNames.has(standing.clubName))
    };
  }
);
