import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const NETHERLANDS_KNVB_CUP_CODE = 'NETHERLANDS_KNVB_CUP';
export const NETHERLANDS_KNVB_CUP_URL = 'https://en.wikipedia.org/wiki/KNVB_Cup';

export const NETHERLANDS_KNVB_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: NETHERLANDS_KNVB_CUP_CODE,
  name: '荷兰杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-11-26',
  sources: [
    { label: '荷兰杯历届决赛', url: NETHERLANDS_KNVB_CUP_URL },
    {
      label: 'RSSSF 荷兰杯历届决赛与冠亚军累计',
      url: 'https://www.rsssf.org/tablesn/nedcuphist.html'
    },
    {
      label: '1997-98 荷兰杯季军赛及欧战资格说明',
      url: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_KNVB_Cup'
    }
  ],
  notes: [
    '1898-99 首次举办；历史名称及 Amstel Cup、Gatorade Cup、TOTO KNVB Beker、Eurojackpot KNVB Beker 等冠名归入同一赛事。',
    '截至 2025-26，仅补库内七家俱乐部的 57 条冠军、34 条亚军，共 67 届 / 91 条；库外球队名次留空，不新建球队。',
    '2019-20 决赛因疫情取消，无冠军或亚军，不建正常荣誉；其他未举办或中止且未授杯的赛季亦不建荣誉。',
    '1997-98 季军赛海伦芬 3-1 特温特，用于确定优胜者杯资格；本批仅录冠亚军，不录季军或四强。',
    '1916-17 Ajax 后的第二级标记表示联赛级别，冠军属于阿贾克斯一线队；Ajax Leiden 不是阿贾克斯，FC Eindhoven 不是 PSV，二队及合并前俱乐部荣誉不自动转入现有球队。',
    '重赛与两回合决赛均按最终胜者只记一届；1990-91 决赛中断但官方授杯费耶诺德，正常录入冠军。',
    '使用国内一级杯赛规则：冠军基础 3 分、亚军基础 1.5 分，荷兰系数 0.65；无规模或频率换算。'
  ]
};

export const NETHERLANDS_KNVB_CUP_CLUBS: SeedClub[] = [
  { uid: '992', name: '阿贾克斯' },
  { uid: '1013', name: '费耶诺德' },
  { uid: '1028', name: '埃因霍温' },
  { uid: '991', name: '阿尔克马尔' },
  { uid: '1009', name: '特温特' },
  { uid: '1010', name: '乌德勒支' },
  { uid: '1024', name: '布雷达' }
];

// 空名次表示库外俱乐部；只为非空项生成 standings。
const FINAL_ROWS: Array<[season: string, champion: string, runnerUp: string]> = [
  ['1916-17', '阿贾克斯', ''],
  ['1929-30', '费耶诺德', ''],
  ['1931-32', '', '埃因霍温'],
  ['1933-34', '', '费耶诺德'],
  ['1934-35', '费耶诺德', ''],
  ['1938-39', '', '埃因霍温'],
  ['1942-43', '阿贾克斯', ''],
  ['1949-50', '埃因霍温', ''],
  ['1956-57', '', '费耶诺德'],
  ['1960-61', '阿贾克斯', '布雷达'],
  ['1964-65', '费耶诺德', ''],
  ['1966-67', '阿贾克斯', '布雷达'],
  ['1967-68', '', '阿贾克斯'],
  ['1968-69', '费耶诺德', '埃因霍温'],
  ['1969-70', '阿贾克斯', '埃因霍温'],
  ['1970-71', '阿贾克斯', ''],
  ['1971-72', '阿贾克斯', ''],
  ['1972-73', '布雷达', ''],
  ['1973-74', '埃因霍温', '布雷达'],
  ['1974-75', '', '特温特'],
  ['1975-76', '埃因霍温', ''],
  ['1976-77', '特温特', ''],
  ['1977-78', '阿尔克马尔', '阿贾克斯'],
  ['1978-79', '阿贾克斯', '特温特'],
  ['1979-80', '费耶诺德', '阿贾克斯'],
  ['1980-81', '阿尔克马尔', '阿贾克斯'],
  ['1981-82', '阿尔克马尔', '乌德勒支'],
  ['1982-83', '阿贾克斯', ''],
  ['1983-84', '费耶诺德', ''],
  ['1984-85', '乌德勒支', ''],
  ['1985-86', '阿贾克斯', ''],
  ['1986-87', '阿贾克斯', ''],
  ['1987-88', '埃因霍温', ''],
  ['1988-89', '埃因霍温', ''],
  ['1989-90', '埃因霍温', ''],
  ['1990-91', '费耶诺德', ''],
  ['1991-92', '费耶诺德', ''],
  ['1992-93', '阿贾克斯', ''],
  ['1993-94', '费耶诺德', ''],
  ['1994-95', '费耶诺德', ''],
  ['1995-96', '埃因霍温', ''],
  ['1997-98', '阿贾克斯', '埃因霍温'],
  ['1998-99', '阿贾克斯', ''],
  ['2000-01', '特温特', '埃因霍温'],
  ['2001-02', '阿贾克斯', '乌德勒支'],
  ['2002-03', '乌德勒支', '费耶诺德'],
  ['2003-04', '乌德勒支', '特温特'],
  ['2004-05', '埃因霍温', ''],
  ['2005-06', '阿贾克斯', '埃因霍温'],
  ['2006-07', '阿贾克斯', '阿尔克马尔'],
  ['2007-08', '费耶诺德', ''],
  ['2008-09', '', '特温特'],
  ['2009-10', '阿贾克斯', '费耶诺德'],
  ['2010-11', '特温特', '阿贾克斯'],
  ['2011-12', '埃因霍温', ''],
  ['2012-13', '阿尔克马尔', '埃因霍温'],
  ['2013-14', '', '阿贾克斯'],
  ['2015-16', '费耶诺德', '乌德勒支'],
  ['2016-17', '', '阿尔克马尔'],
  ['2017-18', '费耶诺德', '阿尔克马尔'],
  ['2018-19', '阿贾克斯', ''],
  ['2020-21', '阿贾克斯', ''],
  ['2021-22', '埃因霍温', '阿贾克斯'],
  ['2022-23', '埃因霍温', '阿贾克斯'],
  ['2023-24', '费耶诺德', ''],
  ['2024-25', '', '阿尔克马尔'],
  ['2025-26', '阿尔克马尔', '']
];

const EDITION_REMARKS: Record<string, string> = {
  '1916-17': '阿贾克斯当时位于第二级联赛，冠军属于一线队；不是二队荣誉。',
  '1968-69': '首战 1-1，重赛费耶诺德 2-0 埃因霍温；只记一届冠亚军。',
  '1970-71': '首战 2-2，重赛阿贾克斯 2-1 鹿特丹斯巴达；只记一届冠军。',
  '1978-79': '首战 1-1，重赛阿贾克斯 3-0 特温特；只记一届冠亚军。',
  '1981-82': '两回合决赛，阿尔克马尔总比分 5-2 乌德勒支；只记一届冠亚军。',
  '1982-83': '两回合决赛，阿贾克斯总比分 6-2 奈梅亨；只记一届冠军。',
  '1990-91': '决赛在费耶诺德 1-0 领先时因观众入场中断，官方授杯费耶诺德。',
  '1997-98': '决赛阿贾克斯 5-0 埃因霍温；另有海伦芬 3-1 特温特的欧战资格季军赛，本批仅录冠亚军。',
  '2009-10': '两回合决赛，阿贾克斯总比分 6-1 费耶诺德；只记一届冠亚军。',
  '2024-25': '前进之鹰与阿尔克马尔加时后 1-1，前进之鹰点球 4-2 获冠；冠军球队未入库。',
  '2025-26': '决赛阿尔克马尔 5-1 奈梅亨，第五次夺冠；亚军球队未入库。'
};

export const NETHERLANDS_KNVB_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp]) => ({
    competitionCode: NETHERLANDS_KNVB_CUP_CODE,
    name: season,
    season,
    year: Number(season.slice(0, 4)) + 1,
    externalUrl: `${NETHERLANDS_KNVB_CUP_URL}#Past_finals`,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    remark: ['只录库内俱乐部冠亚军，库外球队名次留空。', EDITION_REMARKS[season]]
      .filter(Boolean)
      .join(''),
    standings: [
      { placement: CompetitionStandingPlacement.CHAMPION, clubName: champion },
      { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: runnerUp }
    ].filter((standing) => Boolean(standing.clubName))
  })
);
