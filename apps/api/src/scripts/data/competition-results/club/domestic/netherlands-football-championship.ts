import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const NETHERLANDS_FOOTBALL_CHAMPIONSHIP_CODE = 'NETHERLANDS_FOOTBALL_CHAMPIONSHIP';
export const NETHERLANDS_FOOTBALL_CHAMPIONSHIP_URL =
  'https://en.wikipedia.org/wiki/List_of_Dutch_football_champions';

export const NETHERLANDS_FOOTBALL_CHAMPIONSHIP_METADATA: CompetitionDataMetadata = {
  competitionCode: NETHERLANDS_FOOTBALL_CHAMPIONSHIP_CODE,
  name: '荷兰足球锦标赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-11-26',
  sources: [
    { label: 'RSSSF 荷兰全国冠军及历史沿革', url: 'https://www.rsssf.org/tablesn/nedchamp.html' },
    {
      label: 'RSSSF 全国冠军赛最终排名 1898-1954',
      url: 'https://www.rsssf.org/tablesn/nedamahist.html'
    },
    { label: 'RSSSF 1954-55 全国冠军决赛组', url: 'https://www.rsssf.org/tablesn/ned55.html' },
    { label: 'RSSSF 1955-56 全国冠军决赛组', url: 'https://www.rsssf.org/tablesn/ned56.html' }
  ],
  notes: [
    '只录全国冠军赛最终前三名，地区联赛或分组名次不作为全国冠亚季军。',
    '1939-40 为战时紧急赛事冠军，按通行历史冠军累计口径计入费耶诺德，并保留届次说明。',
    '1944-45 停赛，无全国荣誉；1954-55 仅取合并重启后的全国决赛组，不录已中止的 KNVB / NBVB 原赛事。',
    '1955-56 是前身最后一届；1956-57 起单独归入荷兰足球甲级联赛。',
    '仅补已有俱乐部，库外球队名次留空；按用户确认将 DOS 的 1953-54 全国亚军计入乌德勒支，前身归属保留在球队备注；SC Enschede 的荣誉不转入特温特。',
    '使用俱乐部国内一级联赛规则：基础冠亚季军 8 / 3.2 / 2，荷兰系数 0.65，实际 5.20 / 2.08 / 1.30；无规模或频率换算。'
  ]
};

export const NETHERLANDS_FOOTBALL_CHAMPIONSHIP_CLUBS: SeedClub[] = [
  { uid: '992', name: '阿贾克斯' },
  { uid: '1028', name: '埃因霍温' },
  { uid: '1013', name: '费耶诺德' },
  { uid: '1024', name: '布雷达' },
  { uid: '1010', name: '乌德勒支' }
];

// 空名次表示库外俱乐部；只为非空项生成 standings。
const PODIUM_ROWS: Array<[season: string, champion: string, runnerUp: string, thirdPlace: string]> =
  [
    ['1917-18', '阿贾克斯', '', ''],
    ['1918-19', '阿贾克斯', '', ''],
    ['1920-21', '布雷达', '', '阿贾克斯'],
    ['1921-22', '', '', '布雷达'],
    ['1923-24', '费耶诺德', '', '布雷达'],
    ['1924-25', '', '布雷达', ''],
    ['1925-26', '', '', '费耶诺德'],
    ['1926-27', '', '布雷达', '阿贾克斯'],
    ['1927-28', '费耶诺德', '阿贾克斯', ''],
    ['1928-29', '埃因霍温', '', '费耶诺德'],
    ['1929-30', '', '阿贾克斯', ''],
    ['1930-31', '阿贾克斯', '费耶诺德', '埃因霍温'],
    ['1931-32', '阿贾克斯', '费耶诺德', ''],
    ['1932-33', '', '费耶诺德', ''],
    ['1933-34', '阿贾克斯', '', ''],
    ['1934-35', '埃因霍温', '', '阿贾克斯'],
    ['1935-36', '费耶诺德', '阿贾克斯', ''],
    ['1936-37', '阿贾克斯', '费耶诺德', '埃因霍温'],
    ['1937-38', '费耶诺德', '', ''],
    ['1938-39', '阿贾克斯', '', ''],
    ['1939-40', '费耶诺德', '', ''],
    ['1940-41', '', '埃因霍温', ''],
    ['1942-43', '', '费耶诺德', ''],
    ['1945-46', '', '阿贾克斯', ''],
    ['1946-47', '阿贾克斯', '', ''],
    ['1950-51', '埃因霍温', '', ''],
    ['1953-54', '', '乌德勒支', '埃因霍温'],
    ['1954-55', '', '布雷达', '埃因霍温'],
    ['1955-56', '', '布雷达', '']
  ];

export const NETHERLANDS_FOOTBALL_CHAMPIONSHIP_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, champion, runnerUp, thirdPlace]) => {
    const year = Number(season.slice(0, 4)) + 1;
    const externalUrl =
      year >= 1955
        ? `https://www.rsssf.org/tablesn/ned${String(year).slice(2)}.html`
        : `https://www.rsssf.org/tablesn/ned${year}.html`;
    return {
      competitionCode: NETHERLANDS_FOOTBALL_CHAMPIONSHIP_CODE,
      name: season,
      season,
      year,
      externalUrl,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      remark:
        season === '1939-40'
          ? '战时紧急赛事；当时称非正式冠军，通行历史累计计入费耶诺德全国冠军。只录库内俱乐部全国名次。'
          : '全国冠军决赛阶段最终前三名；只录库内俱乐部，地区名次及库外球队留空。',
      standings: [
        { placement: CompetitionStandingPlacement.CHAMPION, clubName: champion },
        { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: runnerUp },
        { placement: CompetitionStandingPlacement.THIRD_PLACE, clubName: thirdPlace }
      ].filter((standing) => Boolean(standing.clubName))
    };
  }
);
