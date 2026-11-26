import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const NETHERLANDS_SUPER_CUP_CODE = 'NETHERLANDS_SUPER_CUP';
export const NETHERLANDS_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Johan_Cruyff_Shield';

export const NETHERLANDS_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: NETHERLANDS_SUPER_CUP_CODE,
  name: '荷兰超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-11-26',
  sources: [
    {
      label: '荷兰足协：历史名称、1949 年首届、2020 年取消及历届冠军',
      url: 'https://www.knvb.nl/competities/overige-competities/johan-cruijff-schaal'
    },
    {
      label: 'RSSSF：历届荷兰超级杯决赛及累计冠亚军',
      url: 'https://www.rsssf.org/tablesn/nedsupcuphist.html'
    },
    { label: '克鲁伊夫盾：历届决赛及球队成绩', url: NETHERLANDS_SUPER_CUP_URL }
  ],
  notes: [
    '1949 年首次举办，SVV 2-0 Quick Nijmegen；两队均未入库，本批不建该届荣誉。1950-1990 年未举办。',
    '1991 年恢复，1991-1993 称 PTT Telecom Cup，1994-1995 称 Super Cup，1996 年起称 Johan Cruyff Shield；合并为同一赛事。',
    '采用比赛自然年，不按上一赛季或新赛季重复建届；2020 年因疫情取消，没有冠亚军。',
    '截至 2026 年，只补库内六家俱乐部的 34 条冠军、29 条亚军，共 35 届 / 63 条；不新建库外球队。',
    '2014 年冠军 PEC Zwolle 未入库，仅录阿贾克斯亚军；罗达、海伦芬、格罗宁根、维特斯和前进之鹰的亚军留空。',
    '联赛冠军与杯赛冠军单场争冠，双冠时由联赛亚军递补；点球胜者记冠军，不记并列冠军。',
    '使用国内三级杯赛规则：冠军基础 1 分、亚军基础 0.5 分，荷兰系数 0.65；无规模或频率换算。'
  ]
};

export const NETHERLANDS_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '1028', name: '埃因霍温' },
  { uid: '992', name: '阿贾克斯' },
  { uid: '1013', name: '费耶诺德' },
  { uid: '991', name: '阿尔克马尔' },
  { uid: '1009', name: '特温特' },
  { uid: '1010', name: '乌德勒支' }
];

// 空名次表示库外俱乐部；保留决赛说明，但只为非空项生成 standings。
const FINAL_ROWS: Array<[year: number, champion: string, runnerUp: string, result: string]> = [
  [1991, '费耶诺德', '埃因霍温', '费耶诺德 1-0 埃因霍温。'],
  [1992, '埃因霍温', '费耶诺德', '埃因霍温 1-0 费耶诺德。'],
  [1993, '阿贾克斯', '费耶诺德', '阿贾克斯 4-0 费耶诺德。'],
  [1994, '阿贾克斯', '费耶诺德', '阿贾克斯 3-0 费耶诺德。'],
  [1995, '阿贾克斯', '费耶诺德', '阿贾克斯加时 2-1 费耶诺德。'],
  [1996, '埃因霍温', '阿贾克斯', '埃因霍温 3-0 阿贾克斯。'],
  [1997, '埃因霍温', '', '埃因霍温 3-1 罗达；亚军球队未入库。'],
  [1998, '埃因霍温', '阿贾克斯', '埃因霍温 2-0 阿贾克斯。'],
  [1999, '费耶诺德', '阿贾克斯', '费耶诺德 3-2 阿贾克斯。'],
  [2000, '埃因霍温', '', '埃因霍温 2-0 罗达；亚军球队未入库。'],
  [2001, '埃因霍温', '特温特', '埃因霍温 3-2 特温特。'],
  [2002, '阿贾克斯', '埃因霍温', '阿贾克斯 3-1 埃因霍温。'],
  [2003, '埃因霍温', '乌德勒支', '埃因霍温 3-1 乌德勒支。'],
  [2004, '乌德勒支', '阿贾克斯', '乌德勒支 4-2 阿贾克斯。'],
  [2005, '阿贾克斯', '埃因霍温', '阿贾克斯 2-1 埃因霍温。'],
  [2006, '阿贾克斯', '埃因霍温', '阿贾克斯 3-1 埃因霍温。'],
  [2007, '阿贾克斯', '埃因霍温', '阿贾克斯 1-0 埃因霍温。'],
  [2008, '埃因霍温', '费耶诺德', '埃因霍温 2-0 费耶诺德。'],
  [2009, '阿尔克马尔', '', '阿尔克马尔 5-1 海伦芬；亚军球队未入库。'],
  [2010, '特温特', '阿贾克斯', '特温特 1-0 阿贾克斯。'],
  [2011, '特温特', '阿贾克斯', '特温特 2-1 阿贾克斯。'],
  [2012, '埃因霍温', '阿贾克斯', '埃因霍温 4-2 阿贾克斯。'],
  [2013, '阿贾克斯', '阿尔克马尔', '阿贾克斯加时 3-2 阿尔克马尔。'],
  [2014, '', '阿贾克斯', 'PEC Zwolle 1-0 阿贾克斯；冠军球队未入库。'],
  [2015, '埃因霍温', '', '埃因霍温 3-0 格罗宁根；亚军球队未入库。'],
  [2016, '埃因霍温', '费耶诺德', '埃因霍温 1-0 费耶诺德。'],
  [2017, '费耶诺德', '', '费耶诺德与维特斯 1-1，点球 4-2；亚军球队未入库。'],
  [2018, '费耶诺德', '埃因霍温', '费耶诺德与埃因霍温 0-0，费耶诺德点球 6-5 获冠。'],
  [2019, '阿贾克斯', '埃因霍温', '阿贾克斯 2-0 埃因霍温。'],
  [2021, '埃因霍温', '阿贾克斯', '埃因霍温 4-0 阿贾克斯。'],
  [2022, '埃因霍温', '阿贾克斯', '埃因霍温 5-3 阿贾克斯。'],
  [2023, '埃因霍温', '费耶诺德', '埃因霍温 1-0 费耶诺德。'],
  [2024, '费耶诺德', '埃因霍温', '费耶诺德与埃因霍温 4-4，费耶诺德点球 4-2 获冠。'],
  [2025, '埃因霍温', '', '埃因霍温 2-1 前进之鹰；亚军球队未入库。'],
  [2026, '阿尔克马尔', '埃因霍温', '阿尔克马尔 4-0 埃因霍温，第二次夺冠。']
];

export const NETHERLANDS_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([year, champion, runnerUp, result]) => ({
    competitionCode: NETHERLANDS_SUPER_CUP_CODE,
    name: `${year}年`,
    year,
    quantity: 2,
    externalUrl: `${NETHERLANDS_SUPER_CUP_URL}#Results`,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    remark: `${year <= 1993 ? 'PTT Telecom Cup' : year <= 1995 ? 'Super Cup' : 'Johan Cruyff Shield'}；按比赛自然年记录。${result}`,
    standings: [
      { placement: CompetitionStandingPlacement.CHAMPION, clubName: champion },
      { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: runnerUp }
    ].filter((standing) => Boolean(standing.clubName))
  })
);
