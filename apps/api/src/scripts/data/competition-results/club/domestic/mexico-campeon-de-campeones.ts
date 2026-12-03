import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const MEXICO_CAMPEON_DE_CAMPEONES_CODE = 'MEXICO_CAMPEON_DE_CAMPEONES';
export const MEXICO_CAMPEON_DE_CAMPEONES_URL =
  'https://en.wikipedia.org/wiki/Campe%C3%B3n_de_Campeones';
const HISTORY_URL = 'https://www.rsssf.org/tablesm/mexsupcup.html';

export const MEXICO_CAMPEON_DE_CAMPEONES_METADATA: CompetitionDataMetadata = {
  competitionCode: MEXICO_CAMPEON_DE_CAMPEONES_CODE,
  name: '墨西哥冠军杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-02',
  sources: [
    { label: '墨西哥冠军杯：沿革、逐届比赛结果与直接授杯', url: MEXICO_CAMPEON_DE_CAMPEONES_URL },
    { label: 'RSSSF：墨西哥超级杯逐届结果与赛事区分（更新至2025）', url: HISTORY_URL },
    {
      label: 'ESPN：2026蓝十字3-1托卢卡体育夺冠',
      url: 'https://www.espn.com.mx/futbol/mexico/nota/_/id/17046876/cruz-azul-campeon-de-campeones-2026-apertura-2026-liga-mx'
    }
  ],
  notes: [
    '先录1943至2026职业时代52届。1942业余时代不混入；停办年份与2020取消届次不建荣誉，1992、2012非官方比赛及未获承认的2014头衔不录。',
    '只关联库内14队44冠、36亚共80条荣誉。8家库外球队名次留空并保留史实备注，不新建俱乐部、不自动关联球员。',
    '1949莱昂、1969蓝十字、1970瓜达拉哈拉、1990普埃布拉、1995内卡萨为联赛和杯赛双冠直接授杯；2022阿特拉斯、2024墨西哥美洲为联赛开幕赛和闭幕赛双冠直接授杯。七届只录冠军，无亚军，不把另一项Supercopa的结果并入。',
    '早期联赛冠军对杯赛冠军，2003起改为开幕赛冠军对闭幕赛冠军。来源表格的左右列是参赛资格，非最终冠亚军顺序，名次依据逐届赛果确定。',
    '国内三级杯赛是项目超级杯计分档位，非官方等级；沿用墨西哥默认系数0.5，冠军0.5分、亚军0.25分。每年度一个冠军，不因参赛资格来自两个短赛季而折半；正式直接授杯计完整冠军。',
    '与Copa MX、Supercopa MX、Supercopa de la Liga MX、库内CAMPEONES_CUP均独立，不混录或重复统计。历史坦皮科、莫克特苏马等不映射至同城其他实体。',
    'RSSSF部分汇总次数及2025比分与逐场记录不一致，采用逐届结果；2025最终比分1-3，2026蓝十字冠军另经ESPN交叉核对。所有届次保留来源外链。'
  ]
};

export const MEXICO_CAMPEON_DE_CAMPEONES_CLUBS: SeedClub[] = [
  { uid: '1253', name: '墨西哥美洲' },
  { uid: '1255', name: '瓜达拉哈拉' },
  { uid: '1259', name: '莱昂' },
  { uid: '102355', name: '托卢卡体育' },
  { uid: '1256', name: '阿特拉斯' },
  { uid: '104360', name: '新莱昂自治大学老虎' },
  { uid: '1254', name: '蓝十字' },
  { uid: '1258', name: '内卡萨' },
  { uid: '1260', name: '墨西哥美洲狮' },
  { uid: '136007', name: '普埃布拉' },
  { uid: '102356', name: '亚特兰特' },
  { uid: '106029', name: '桑托斯拉古纳' },
  { uid: '116204', name: '帕丘卡' },
  { uid: '1257', name: '蒙特雷' }
];

const FINAL_ROWS: Array<[year: number, champion: string, runnerUp?: string]> = [
  [1943, '马尔特', '莫克特苏马'],
  [1944, '皇家西班牙', '阿斯图里亚斯'],
  [1945, '皇家西班牙', '普埃布拉'],
  [1946, '阿特拉斯', '韦拉克鲁斯'],
  [1947, '莫克特苏马', '亚特兰特'],
  [1948, '莱昂', '韦拉克鲁斯'],
  [1949, '莱昂'],
  [1950, '阿特拉斯', '韦拉克鲁斯'],
  [1951, '阿特拉斯', '亚特兰特'],
  [1952, '亚特兰特', '莱昂'],
  [1953, '坦皮科', '普埃布拉'],
  [1954, '马尔特', '墨西哥美洲'],
  [1955, '墨西哥美洲', '萨卡特佩克'],
  [1956, '莱昂', '托卢卡体育'],
  [1957, '瓜达拉哈拉', '萨卡特佩克'],
  [1958, '萨卡特佩克', '莱昂'],
  [1959, '瓜达拉哈拉', '萨卡特佩克'],
  [1960, '瓜达拉哈拉', '内卡萨'],
  [1961, '瓜达拉哈拉', '坦皮科'],
  [1962, '阿特拉斯', '瓜达拉哈拉'],
  [1963, '奥罗', '瓜达拉哈拉'],
  [1964, '瓜达拉哈拉', '墨西哥美洲'],
  [1965, '瓜达拉哈拉', '墨西哥美洲'],
  [1966, '内卡萨', '墨西哥美洲'],
  [1967, '托卢卡体育', '莱昂'],
  [1968, '托卢卡体育', '阿特拉斯'],
  [1969, '蓝十字'],
  [1970, '瓜达拉哈拉'],
  [1971, '莱昂', '墨西哥美洲'],
  [1972, '莱昂', '蓝十字'],
  [1974, '蓝十字', '墨西哥美洲'],
  [1975, '墨西哥美洲狮', '托卢卡体育'],
  [1976, '墨西哥美洲', '新莱昂自治大学老虎'],
  [1988, '墨西哥美洲', '普埃布拉'],
  [1989, '墨西哥美洲', '托卢卡体育'],
  [1990, '普埃布拉'],
  [1995, '内卡萨'],
  [2003, '托卢卡体育', '蒙特雷'],
  [2004, '墨西哥美洲狮', '帕丘卡'],
  [2005, '墨西哥美洲', '墨西哥美洲狮'],
  [2006, '托卢卡体育', '帕丘卡'],
  [2015, '桑托斯拉古纳', '墨西哥美洲'],
  [2016, '新莱昂自治大学老虎', '帕丘卡'],
  [2017, '新莱昂自治大学老虎', '瓜达拉哈拉'],
  [2018, '新莱昂自治大学老虎', '桑托斯拉古纳'],
  [2019, '墨西哥美洲', '新莱昂自治大学老虎'],
  [2021, '蓝十字', '莱昂'],
  [2022, '阿特拉斯'],
  [2023, '新莱昂自治大学老虎', '帕丘卡'],
  [2024, '墨西哥美洲'],
  [2025, '托卢卡体育', '墨西哥美洲'],
  [2026, '蓝十字', '托卢卡体育']
];

function editionUrl(year: number) {
  if (year === 2026) {
    return 'https://en.wikipedia.org/wiki/2026_Campe%C3%B3n_de_Campeones';
  }
  if (year >= 2015) return `https://www.rsssf.org/tablesm/mex${year}.html#campcamp`;
  return HISTORY_URL;
}

const clubNames = new Set(MEXICO_CAMPEON_DE_CAMPEONES_CLUBS.map((club) => club.name));

export const MEXICO_CAMPEON_DE_CAMPEONES_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([year, champion, runnerUp]) => {
    const standings = [
      { placement: CompetitionStandingPlacement.CHAMPION, clubName: champion },
      ...(runnerUp
        ? [{ placement: CompetitionStandingPlacement.RUNNER_UP, clubName: runnerUp }]
        : [])
    ];
    const missing = standings.filter((standing) => !clubNames.has(standing.clubName));
    return {
      competitionCode: MEXICO_CAMPEON_DE_CAMPEONES_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: 1,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      externalUrl: editionUrl(year),
      remark: [
        runnerUp ? `冠军${champion}，亚军${runnerUp}。` : `冠军${champion}。`,
        runnerUp
          ? '按比赛最终结果录入，非参赛资格列的左右顺序。'
          : `${year < 2000 ? '联赛和墨西哥杯双冠' : '联赛开幕赛和闭幕赛双冠'}直接授杯，无比赛、无亚军；完整计冠军，不作分摊。`,
        missing.length
          ? `未入库球队对应名次不关联：${missing.map((standing) => standing.clubName).join('、')}。`
          : null,
        year === 2022 || year === 2024
          ? '同年另行举行的Supercopa de la Liga MX不并入本届荣誉。'
          : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: standings.filter((standing) => clubNames.has(standing.clubName))
    };
  }
);
