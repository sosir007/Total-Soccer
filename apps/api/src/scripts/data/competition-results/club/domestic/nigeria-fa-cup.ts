import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const NIGERIA_FA_CUP_CODE = 'NIGERIA_FA_CUP';
export const NIGERIA_FA_CUP_URL = 'https://en.wikipedia.org/wiki/Nigerian_FA_Cup';
const historyUrl = 'https://www.rsssf.org/tablesn/nigcuphist.html';
export const NIGERIA_FA_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: NIGERIA_FA_CUP_CODE,
  name: '尼日利亚足协杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    {
      label: '用户提供赛事链接，现称Nigeria Federation Cup，历次更名与决赛',
      url: NIGERIA_FA_CUP_URL
    },
    { label: 'RSSSF1945至2026全国杯赛历届决赛及比分', url: historyUrl },
    {
      label: '2018决赛点球4-2及全国杯与州杯区分',
      url: 'https://www.rsssf.org/tablesn/nig2018.html'
    },
    {
      label: '2023决赛Bendel Insurance1-0Enugu Rangers',
      url: 'https://www.rsssf.org/tablesn/nig2023.html'
    },
    {
      label: '2026届决赛及全国阶段70队',
      url: 'https://en.wikipedia.org/wiki/2026_Nigeria_Federation_Cup'
    }
  ],
  notes: [
    '按用户确认从1945 Governor’s Cup统计至2026，共79个授冠届次。Nigeria FA Cup、Challenge Cup、Coca-Cola FA Cup、Federation Cup、AITEO Cup及President Federation Cup为同一全国杯赛沿革，不重复建赛事。',
    '1942至1945拉各斯War Memorial Challenge Cup为地区前身，只作历史备注；1945同年另有Governor’s Cup，不把两项冠军并入同一届。1973未办，2020取消，2022在八强阶段中止，均不授冠亚军；2027未赛不录。',
    '仅关联现有埃努古流浪者5340761的6冠8亚、安耶巴国际5340749的4冠2亚、布里奇9000000005的2冠1亚，共12冠11亚23条、26.25分。其余135个库外冠亚名次保留原名和来源，不创建球队、不自动关联球员。',
    '国内一级杯赛CLUB_DOMESTIC_LEVEL_1_CUP原分3/1.5乘默认质量系数0.5，冠军1.5、亚军0.75分，无额外国家或足联系数、频率规模换算或冠军分摊。FINAL_ONLY只录最终冠亚军，州杯预选、四强及联赛成绩独立。',
    '流浪者八次亚军为1971、1978、1987、1990、2000、2004、2007、2023；维基球队汇总表仍列七次，采用两来源逐年决赛表补齐2023。布里奇保留Julius Berger历史名称，1994亚军、1996及2002冠军连续归入同一实体。',
    '2018流浪者3-3Kano Pillars，点球依RSSSF总表及逐年表记4-2，维基主表4-3差异写入届次。1972重赛只计一冠，1977判胜亦按最终授杯结果；1960年代库外亚军Plateau United与Mighty Jets沿革分歧不擅自关联。',
    '参赛数未逐届核准均留空，2026全国阶段明确70队，不把一般赛制的74队套用每届。dataComplete=false；自然年杯赛于次年1月核验完赛届次。'
  ]
};

export const NIGERIA_FA_CUP_PROFILE = {
  name: '尼日利亚足协杯',
  englishName: 'Nigeria Federation Cup',
  shortName: '尼日杯',
  alias:
    '尼日利亚联邦杯、Nigeria FA Cup、Nigerian FA Cup、Nigeria Challenge Cup、Governor’s Cup、Coca-Cola FA Cup、AITEO Cup、President Federation Cup',
  externalUrl: NIGERIA_FA_CUP_URL,
  targetType: 'CLUB',
  scopeType: 'COUNTRY',
  category: '国内',
  level: '一级',
  format: '杯赛',
  lifecycleStatus: 'CURRENT',
  description:
    '尼日利亚主要全国淘汰杯赛，1945年Governor’s Cup起历次更名连续统计。各州及联邦首都区通过资格赛产生全国参赛队，冠军可获非洲足联联合会杯参赛资格。只计全国最终冠亚军。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${NIGERIA_FA_CUP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: NIGERIA_FA_CUP_METADATA.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 287
} as const;

// 只做现有实体预检，不向通用seed传clubs参数，不创建或改写俱乐部。
export const NIGERIA_FA_CUP_CLUBS: Array<SeedClub & { uid: string }> = [
  { uid: '5340761', name: '埃努古流浪者', countryName: '尼日利亚', confederationCode: 'CAF' },
  { uid: '5340749', name: '安耶巴国际', countryName: '尼日利亚', confederationCode: 'CAF' },
  { uid: '9000000005', name: '布里奇', countryName: '尼日利亚', confederationCode: 'CAF' }
];
export const NIGERIA_FA_CUP_EXPECTED = { editions: 79, standings: 23 };
export const NIGERIA_FA_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  埃努古流浪者: [6, 8],
  安耶巴国际: [4, 2],
  布里奇: [2, 1]
};
export const NIGERIA_FA_CUP_EXPECTED_SCORES: Record<string, number> = {
  埃努古流浪者: 15,
  安耶巴国际: 7.5,
  布里奇: 3.75
};

// [年份，冠军原名，亚军原名，决赛赛果]，不由总表累计数字反推年份。
export const NIGERIA_FA_CUP_FINALS: Array<[number, string, string, string]> = [
  [1945, 'Marine', 'Corinthians', '1-0'],
  [1946, 'Lagos Railways', 'Port Harcourt', '3-1'],
  [1947, 'Marine', 'Lagos Railways', '3-1'],
  [1948, 'Lagos Railways', 'Warri', '1-0'],
  [1949, 'Lagos Railways', 'Port Harcourt', '3-0'],
  [1950, 'Lagos UAC', 'Port Harcourt', '3-2 [*1]'],
  [1951, 'Lagos Railways', 'Plateau United (Mid-West)', '3-2'],
  [1952, 'Lagos PAN Bank', 'Warri (Mid-West)', '6-0'],
  [1953, 'Kano Pillars', 'Lagos Dynamos', '2-1'],
  [1954, "St.Patrick's College Calabar", 'Kano Pillars', '3-0'],
  [1955, 'Port Harcourt FC', 'Warri', '4-1'],
  [1956, 'Lagos Railways', 'Warri', '3-1'],
  [1957, 'Lagos Railways', 'Zaria', '5-1 [*2]'],
  [1958, 'Port Harcourt FC', 'Federal United', '6-0'],
  [1959, 'Ibadan Lions', 'Lagos Police', '1-0'],
  [1960, 'Lagos ECN', 'Ibadan Lions', '5-2'],
  [1961, 'Ibadan Lions', 'Lagos UAC', '1-0 [*3]'],
  [1962, 'Police', 'Plateau United', '1-0 [+]'],
  [1963, 'Port Harcourt FC', 'Plateau United', '1-0 [+]'],
  [1964, 'Lagos Railways', 'Plateau United', '3-1 [+]'],
  [1965, 'Lagos ECN', 'Plateau United', '3-1 [+]'],
  [1966, 'Ibadan Lions', 'Plateau United', '不战而胜，具体比分未载。'],
  [1967, 'Stationery Stores', 'Plateau United', '3-1 [+]'],
  [1968, 'Stationery Stores', 'Warri', '3-1 [+] [in replay]'],
  [1969, 'Ibadan Lions', 'Warri', '5-1'],
  [1970, 'Lagos ECN', 'Plateau United', '3-1'],
  [1971, 'WNDC Ibadan', 'Enugu Rangers', '2-1'],
  [1972, 'Bendel Insurance', 'Mighty Jets', '首场2-2，重赛3-2；同一届只计一次。'],
  [1974, 'Enugu Rangers', 'Mighty Jets', '2-0'],
  [1975, 'Enugu Rangers', 'IICC Shooting Stars', '1-0'],
  [1976, 'Enugu Rangers', 'Alyufsalam Rocks (Ilorin)', '2-0'],
  [1977, 'IICC Shooting Stars', 'Racca Rovers', '判定2-0获胜；Racca Rovers在0-1落后时退场。'],
  [1978, 'Bendel Insurance', 'Enugu Rangers', '3-0'],
  [1979, 'IICC Shooting Stars', 'Sharks', '2-0'],
  [1980, 'Bendel Insurance', 'Stationery Stores', '1-0'],
  [1981, 'Enugu Rangers', 'Bendel Insurance', '2-0'],
  [1982, 'Stationery Stores', 'Niger Tornadoes', '4-1'],
  [1983, 'Enugu Rangers', 'DIC Bees', '0-0 [5-4 pen]'],
  [1984, 'Leventis United', 'Abiola Babes', '1-0'],
  [1985, 'Abiola Babes', 'BCC Lions', '0-0 [6-5 pen]'],
  [1986, 'Leventis United', 'Abiola Babes', '1-0'],
  [1987, 'Abiola Babes', 'Enugu Rangers', '1-1 [7-6 pen]'],
  [1988, 'Iwuanyanwu Nationale', 'Flash Flamingoes', '3-0'],
  [1989, 'BCC Lions', 'Iwuanyanwu Nationale', '1-0'],
  [1990, 'Stationery Stores', 'Enugu Rangers', '0-0 [5-4 pen]'],
  [1991, 'El-Kanemi Warriors', 'Kano Pillars', '3-2'],
  [1992, 'El-Kanemi Warriors', 'Stationery Stores', '1-0'],
  [1993, 'BCC Lions', 'Plateau United', '1-0'],
  [1994, 'BCC Lions', 'Julius Berger', '1-0'],
  [1995, 'Shooting Stars SC', 'Katsina United', '2-0'],
  [1996, 'Julius Berger', 'Katsina United', '1-0 [aet]'],
  [1997, 'BCC Lions', 'Katsina United', '1-0'],
  [1998, 'Wikki Tourists', 'Plateau United', '0-0 [3-2 pen]'],
  [1999, 'Plateau United', 'Iwuanyanwu Nationale', '1-0'],
  [2000, 'Niger Tornadoes', 'Enugu Rangers', '1-0'],
  [2001, 'Dolphin FC', 'El-Kanemi Warriors', '2-0'],
  [2002, 'Julius Berger', 'Yobe Stars', '3-0'],
  [2003, 'Lobi Stars', 'Port Harcourt Sharks', '2-0'],
  [2004, 'Dolphin FC', 'Enugu Rangers', '1-0'],
  [2005, 'Enyimba', 'Lobi Stars', '1-1 [aet, 6-5 pen]'],
  [2006, 'Dolphin FC', 'Bendel Insurance', '2-2 [aet, 5-3 pen]'],
  [2007, 'Dolphin FC', 'Enugu Rangers', '1-1 [aet, 3-2 pen]'],
  [2008, 'Ocean Boys', 'Gombe United', '2-2 [aet, 7-6 pen]'],
  [2009, 'Enyimba', 'Sharks', '1-0'],
  [2010, 'Kaduna United', 'Enyimba', '3-3 [aet, 3-2 pen]'],
  [2011, 'Heartland', 'Enyimba', '1-0'],
  [2012, 'Heartland', 'Lobi Stars', '2-1'],
  [2013, 'Enyimba', 'Warri Wolves', '2-2 [aet, 5-4 pen]'],
  [2014, 'Enyimba', 'Dolphin FC', '2-1'],
  [2015, 'Akwa United', 'Lobi Stars', '2-1'],
  [2016, 'Ifeanyi Ubah', 'Nasarawa United', '0-0 [aet, 5-4 pen]'],
  [2017, 'Akwa United', 'Niger Tornadoes', '0-0 [3-2 pen]'],
  [
    2018,
    'Enugu Rangers',
    'Kano Pillars',
    '3-3，点球4-2；RSSSF逐年表及决赛报道为4-2，维基主表写4-3，采用逐场记录。'
  ],
  [2019, 'Kano Pillars', 'Niger Tornadoes', '0-0 [4-3 pen]'],
  [2021, 'Bayelsa United', 'Nasarawa United', '2-2 [4-3 pen]'],
  [2023, 'Bendel Insurance', 'Enugu Rangers', '1-0'],
  [2024, 'El-Kanemi Warriors', 'Abia Warriors', '2-0'],
  [2025, 'Kwara United', 'Abakiliki', '0-0 [4-3 pen]'],
  [2026, 'El-Kanemi Warriors', 'Ikorodu City', '1-0']
];
const clubsBySource: Record<string, string> = {
  'Enugu Rangers': '埃努古流浪者',
  Enyimba: '安耶巴国际',
  'Julius Berger': '布里奇'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];
export const NIGERIA_FA_CUP_PATCHES: SeedCompetitionPatch[] = NIGERIA_FA_CUP_FINALS.map(
  ([year, champion, runnerUp, result]) => {
    const names = [champion, runnerUp];
    const missing = names.flatMap((name, i) =>
      clubsBySource[name] ? [] : [`${labels[i]}${name}`]
    );
    return {
      competitionCode: NIGERIA_FA_CUP_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: year === 2026 ? 70 : null,
      host: '尼日利亚',
      externalUrl:
        year === 2026 ? 'https://en.wikipedia.org/wiki/2026_Nigeria_Federation_Cup' : historyUrl,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      includeInStats: true,
      championShare: null,
      championGroupKey: null,
      remark: [
        `全国冠军${champion}，亚军${runnerUp}；决赛${result}。`,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        year === 1945
          ? '仅计Governor’s Cup，拉各斯War Memorial Challenge Cup同年冠军不合并。'
          : null,
        year >= 1962 && year <= 1968
          ? '库外亚军历史名称及Plateau United/Mighty Jets归属存在分歧，仅保留RSSSF原名。'
          : null,
        year === 2023
          ? '埃努古流浪者第八次全国杯赛亚军；维基球队汇总仍列七亚，采用逐年决赛记录。'
          : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, i) =>
        clubsBySource[name]
          ? [
              {
                placement: placements[i],
                clubName: clubsBySource[name],
                standingOrder: 0,
                remark: `来源队名${name}；${year}全国足协杯${labels[i]}。${name === 'Julius Berger' ? '原Julius Berger于2010年更名布里奇，按同一实体连续统计。' : ''}`
              }
            ]
          : []
      )
    };
  }
);
