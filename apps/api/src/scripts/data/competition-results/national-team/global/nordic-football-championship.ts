import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import {
  buildCompetitionResultStandings,
  type CompetitionResult
} from '../../../../helpers/competition-results.js';
import type { SeedCountry } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const NORDIC_FOOTBALL_CHAMPIONSHIP_CODE = 'NORDIC_FOOTBALL_CHAMPIONSHIP';
export const NORDIC_FOOTBALL_CHAMPIONSHIP_URL =
  'https://en.wikipedia.org/wiki/Nordic_Football_Championship';
const RSSSF_BASE = 'https://www.rsssf.org/tablesn/';

export const NORDIC_FOOTBALL_CHAMPIONSHIP_METADATA: CompetitionDataMetadata = {
  competitionCode: NORDIC_FOOTBALL_CHAMPIONSHIP_CODE,
  name: '北欧足球锦标赛',
  dataKind: 'competition-results',
  target: 'national-team',
  scope: 'custom',
  lastVerifiedAt: '2026-12-17',
  sources: [
    { label: '维基：赛事沿革、14届结果及逐届入口', url: NORDIC_FOOTBALL_CHAMPIONSHIP_URL },
    {
      label: 'RSSSF：总览、各届冠军、年度非正式冠军及末届季军未确定',
      url: `${RSSSF_BASE}nordic.html`
    },
    { label: 'RSSSF：1981-83未补最后一场的结果', url: `${RSSSF_BASE}nord8183.html` },
    {
      label: '维基：1981-85届、1985-05-22瑞典1-0挪威补赛及最终榜',
      url: 'https://en.wikipedia.org/wiki/1981%E2%80%9385_Nordic_Football_Championship'
    },
    { label: 'RSSSF：2000-01未赛场次、最终积分及联赛选拔阵容', url: `${RSSSF_BASE}nord2001.html` }
  ],
  notes: [
    '已停办的北欧男子国家队区域赛事，1924-28至2000-01共14届，53条明确名次（14冠14亚13季12殿）。其他/二级/杯赛，CUSTOM关联瑞典、丹麦、挪威、芬兰、冰岛、法罗群岛；与英国本土锦标赛同为仅展示，includeInStats=false，不增加国家队荣誉统计或积分。',
    '冠军瑞典9、丹麦3、挪威1、芬兰1；只录跨年整体届次，RSSSF所列Annual champions为非正式年度排名，不另建冠军。1937-47受二战中断，1945和1946比赛不计该届，仍只算一届。',
    '1924-28为三队，1929-32至1981-85为四队，2000-01为六队；前三/前四来自循环赛最终榜，存储名次模式不表示实际举行决赛或季军赛。',
    '1981-85沿用维基通行届次名及名义结束年1985，维基列1985-05-22瑞典1-0挪威为补赛；RSSSF仍记1981-83且称未补赛，保留年份及赛程分歧。两者均为丹麦、瑞典、挪威、芬兰顺序，只建一届，不另建1981-83或1985冠军。',
    '2000-01仅录芬兰冠军和冰岛亚军。RSSSF总览明确季军未确定，挪威对法罗群岛取消；维基总表列丹麦第三、挪威第四，按已确认方案季殿军暂留空，原积分榜及分歧写入届次备注，dataComplete=false。',
    '2000-01丹麦前三场派国内联赛选拔队，瑞典2001两场仅用本土球员，芬兰除对挪威外仅用本国及其他北欧联赛球员；国家实体只归档代表队成绩，不认定所有场次为成年A队完整阵容，不自动关联球员奖杯。'
  ]
};

export const NORDIC_FOOTBALL_CHAMPIONSHIP_COUNTRIES: SeedCountry[] = [
  { uid: '797', name: '瑞典', confederationCode: 'UEFA' },
  { uid: '764', name: '丹麦', confederationCode: 'UEFA' },
  { uid: '786', name: '挪威', confederationCode: 'UEFA' },
  { uid: '768', name: '芬兰', confederationCode: 'UEFA' },
  { uid: '774', name: '冰岛', confederationCode: 'UEFA' },
  { uid: '767', name: '法罗群岛', confederationCode: 'UEFA' }
];

export const NORDIC_FOOTBALL_CHAMPIONSHIP_EXPECTED_COUNTS: Record<
  string,
  [number, number, number, number]
> = {
  瑞典: [9, 4, 0, 0],
  丹麦: [3, 7, 3, 0],
  挪威: [1, 2, 9, 1],
  芬兰: [1, 0, 1, 11],
  冰岛: [0, 1, 0, 0],
  法罗群岛: [0, 0, 0, 0]
};

type NordicRow = readonly [
  season: string,
  year: number,
  quantity: number,
  champion: string,
  runnerUp: string,
  thirdPlace: string | null,
  fourthPlace: string | null,
  sourceFile: string,
  remark?: string
];

const ROWS: NordicRow[] = [
  ['1924-28', 1928, 3, '丹麦', '瑞典', '挪威', null, 'nord2428.html', '首届只有三队，无殿军。'],
  [
    '1929-32',
    1932,
    4,
    '挪威',
    '瑞典',
    '丹麦',
    '芬兰',
    'nord2932.html',
    '芬兰加入，四队跨年累计积分。'
  ],
  ['1933-36', 1936, 4, '瑞典', '丹麦', '挪威', '芬兰', 'nord3336.html'],
  [
    '1937-47',
    1947,
    4,
    '瑞典',
    '丹麦',
    '挪威',
    '芬兰',
    'nord3747.html',
    '二战中断，四足协约定1945及1946比赛不计入，1947结束；11年仍只录一届。'
  ],
  ['1948-51', 1951, 4, '瑞典', '丹麦', '挪威', '芬兰', 'nord4851.html'],
  ['1952-55', 1955, 4, '瑞典', '挪威', '丹麦', '芬兰', 'nord5255.html'],
  ['1956-59', 1959, 4, '瑞典', '挪威', '丹麦', '芬兰', 'nord5659.html'],
  ['1960-63', 1963, 4, '瑞典', '丹麦', '挪威', '芬兰', 'nord6063.html'],
  ['1964-67', 1967, 4, '瑞典', '丹麦', '芬兰', '挪威', 'nord6467.html'],
  ['1968-71', 1971, 4, '瑞典', '丹麦', '挪威', '芬兰', 'nord6871.html'],
  [
    '1972-77',
    1977,
    4,
    '瑞典',
    '丹麦',
    '挪威',
    '芬兰',
    'nord7277.html',
    '六年整体赛期，只记一次冠军。'
  ],
  ['1978-80', 1980, 4, '丹麦', '瑞典', '挪威', '芬兰', 'nord7880.html'],
  [
    '1981-85',
    1985,
    4,
    '丹麦',
    '瑞典',
    '挪威',
    '芬兰',
    'nord8183.html',
    '沿用1981-85届次名及结束年1985。维基单届列1985-05-22瑞典1-0挪威为补赛，最终积分丹麦9、瑞典7、挪威5、芬兰3；RSSSF以1981-83归档，称原定1983的瑞典对挪威未举行，积分为9、5、5、3。两者名次一致，保留分歧，只建一届。'
  ],
  [
    '2000-01',
    2001,
    6,
    '芬兰',
    '冰岛',
    null,
    null,
    'nord2001.html',
    '一次性复办，增加冰岛和法罗群岛，部分场次在西班牙La Manga训练营及瑞典室内举行。挪威对法罗群岛取消，RSSSF总览明确季军未确定；维基总表列丹麦第三、挪威第四，本批不建立季殿军。已赛积分芬兰12、冰岛10、丹麦6、挪威5（4场）、瑞典5（5场）、法罗群岛1（4场）；不由未完成积分榜推定最终季殿军。丹麦前三场League XI，瑞典2001两场用本土球员，芬兰除对挪威外仅用本国及其他北欧联赛球员。'
  ]
];

export const NORDIC_FOOTBALL_CHAMPIONSHIP_RESULTS: CompetitionResult[] = ROWS.map(
  ([season, year, quantity, champion, runnerUp, thirdPlace, fourthPlace, sourceFile, remark]) => {
    const base = {
      name: season,
      season,
      year,
      quantity,
      host:
        season === '1924-28'
          ? '丹麦、挪威、瑞典，主客场'
          : season === '2000-01'
            ? '北欧各参赛地及西班牙La Manga，含室内比赛'
            : '丹麦、芬兰、挪威、瑞典，主客场',
      externalUrl:
        season === '1981-85'
          ? 'https://en.wikipedia.org/wiki/1981%E2%80%9385_Nordic_Football_Championship'
          : `${RSSSF_BASE}${sourceFile}`,
      championGroupKey: null,
      championShare: null,
      remark: [
        `整体届次冠军${champion}、亚军${runnerUp}${thirdPlace ? `、季军${thirdPlace}` : ''}${fourthPlace ? `、殿军${fourthPlace}` : ''}。`,
        remark,
        '循环赛累计成绩，非实际决赛或季军赛；仅展示，不计国家队荣誉统计或积分，不自动关联球员。'
      ]
        .filter(Boolean)
        .join(' '),
      champion,
      runnerUp
    };
    if (thirdPlace && fourthPlace) {
      return {
        ...base,
        mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
        thirdPlace,
        fourthPlace
      };
    }
    if (thirdPlace) {
      return { ...base, mode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE, thirdPlace };
    }
    return { ...base, mode: CompetitionEditionStandingMode.FINAL_ONLY };
  }
);

export function buildNordicFootballChampionshipStandings(result: CompetitionResult) {
  return buildCompetitionResultStandings(result).map((standing) => ({
    ...standing,
    remark: [
      '北欧足球锦标赛整体届次名次，仅展示、不计分，不自动关联球员。',
      result.season === '2000-01'
        ? standing.placement === CompetitionStandingPlacement.CHAMPION
          ? '芬兰除对挪威外仅用本国及其他北欧联赛球员。'
          : '冰岛亚军；本届季殿军暂不建立记录。'
        : null
    ]
      .filter(Boolean)
      .join(' ')
  }));
}
