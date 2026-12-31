import { expansionAliases, syncExpansionSources } from '../../../club-expansion-sources.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SCOTLAND_LEAGUE_CUP_CODE = 'SCOTLAND_LEAGUE_CUP';
export const SCOTLAND_LEAGUE_CUP_URL = 'https://en.wikipedia.org/wiki/Scottish_League_Cup';
const HISTORY_URL = 'https://www.rsssf.org/tabless/scotleagcuphist.html';

export const SCOTLAND_LEAGUE_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: SCOTLAND_LEAGUE_CUP_CODE,
  name: '苏格兰联赛杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-11',
  sources: [
    {
      label: '苏格兰联赛杯基本资料参考',
      url: SCOTLAND_LEAGUE_CUP_URL,
      remark: '整理时该页连接超时，逐届结果采用已读取的RSSSF决赛档案。'
    },
    { label: 'RSSSF：1946-47至2025-26共80届决赛、球队汇总及历史冠名', url: HISTORY_URL },
    {
      label: 'SPFL官方：Premier Sports Cup历届档案',
      url: 'https://spfl.co.uk/league/league-cup/archive'
    },
    {
      label: '2025-26联赛杯决赛：圣米伦3-1凯尔特人',
      url: 'https://www.rsssf.org/tabless/scot2026.html#leaguecup'
    }
  ],
  notes: [
    '1946-47至2025-26连续80届正式赛事，只关联库内11队71冠65亚共136条荣誉，不新增俱乐部、不自动关联球员。女王公园和汉密尔顿学院无本赛事冠亚军，不推定荣誉。',
    '现由苏格兰职业足球联赛SPFL主办，2013年以前由SFL主办。Scottish League Cup、Skol Cup、CIS Insurance Cup、Betfred Cup、Premier Sports Cup等历史名称及商业冠名统一建档，与苏格兰杯、苏格兰挑战杯分别统计。',
    '1940年代南部联赛杯等战时前身不并入本赛事。2026-27未完赛不预录，所有届次按所属赛季建档，year采用赛季结束年，不按秋季决赛所在自然年改写赛季。',
    '库外9冠15亚留空并在对应届次保留真实赛果；1949-50、1953-54、2020-21双方均在库外，保留届次及说明，不建虚构球队或名次。2025-26冠军圣米伦未入库，仅关联凯尔特人亚军。',
    '决赛重赛、加时及点球大战不重复计届、不分摊冠军。流浪者2012年前后沿同一俱乐部连续统计，邓迪FC与邓迪联分别关联。',
    '沿用CLUB_DOMESTIC_LEVEL_2_CUP，仅冠亚军FINAL_ONLY；基础2/1乘苏格兰默认国家系数0.5后为1/0.5分，不作频率、规模或冠军分摊，不推定季殿军或半决赛出局荣誉。',
    '各届总参赛数未逐届可靠核实，暂留空；来源总表有具体赛季链接的沿用原链接，其余采用决赛总表锚点。'
  ]
};

export const SCOTLAND_LEAGUE_CUP_CLUBS: SeedClub[] = [
  { uid: '1570', name: '格拉斯哥流浪者' },
  { uid: '1569', name: '凯尔特人' },
  { uid: '1536', name: '阿伯丁' },
  { uid: '1573', name: '哈茨' },
  { uid: '1555', name: '邓迪FC' },
  { uid: '1575', name: '希伯尼安' },
  { uid: '1556', name: '邓迪联' },
  { uid: '1584', name: '马瑟韦尔' },
  { uid: '1580', name: '基尔马诺克' },
  { uid: '1592', name: '拉茨流浪者' },
  { uid: '1563', name: '福尔柯克' },
  { uid: '1591', name: '女王公园' },
  { uid: '1572', name: '汉密尔顿学院' }
];

// 独立保留已核冠/亚汇总，用于静态预检及落库回读。
export const SCOTLAND_LEAGUE_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  格拉斯哥流浪者: [28, 10],
  凯尔特人: [22, 16],
  阿伯丁: [6, 10],
  哈茨: [4, 3],
  邓迪FC: [3, 3],
  希伯尼安: [3, 8],
  邓迪联: [2, 5],
  马瑟韦尔: [1, 3],
  基尔马诺克: [1, 5],
  拉茨流浪者: [1, 1],
  福尔柯克: [0, 1],
  女王公园: [0, 0],
  汉密尔顿学院: [0, 0]
};

// 保留原始时名；库外名次仅写入届次备注，避免归入不同球队。
const FINAL_ROWS: Array<[season: string, champion: string, runnerUp: string]> = [
  ['1946-47', 'Rangers', 'Aberdeen'],
  ['1947-48', 'East Fife', 'Falkirk'],
  ['1948-49', 'Rangers', 'Raith Rovers'],
  ['1949-50', 'East Fife', 'Dunfermline Athletic'],
  ['1950-51', 'Motherwell', 'Hibernian'],
  ['1951-52', 'Dundee', 'Rangers'],
  ['1952-53', 'Dundee', 'Kilmarnock'],
  ['1953-54', 'East Fife', 'Partick Thistle'],
  ['1954-55', 'Heart Of Midlothian', 'Motherwell'],
  ['1955-56', 'Aberdeen', 'St. Mirren'],
  ['1956-57', 'Celtic', 'Partick Thistle'],
  ['1957-58', 'Celtic', 'Rangers'],
  ['1958-59', 'Heart Of Midlothian', 'Partick Thistle'],
  ['1959-60', 'Heart Of Midlothian', 'Third Lanark'],
  ['1960-61', 'Rangers', 'Kilmarnock'],
  ['1961-62', 'Rangers', 'Heart Of Midlothian'],
  ['1962-63', 'Heart Of Midlothian', 'Kilmarnock'],
  ['1963-64', 'Rangers', 'Morton'],
  ['1964-65', 'Rangers', 'Celtic'],
  ['1965-66', 'Celtic', 'Rangers'],
  ['1966-67', 'Celtic', 'Rangers'],
  ['1967-68', 'Celtic', 'Dundee'],
  ['1968-69', 'Celtic', 'Hibernian'],
  ['1969-70', 'Celtic', 'St. Johnstone'],
  ['1970-71', 'Rangers', 'Celtic'],
  ['1971-72', 'Partick Thistle', 'Celtic'],
  ['1972-73', 'Hibernian', 'Celtic'],
  ['1973-74', 'Dundee', 'Celtic'],
  ['1974-75', 'Celtic', 'Hibernian'],
  ['1975-76', 'Rangers', 'Celtic'],
  ['1976-77', 'Aberdeen', 'Celtic'],
  ['1977-78', 'Rangers', 'Celtic'],
  ['1978-79', 'Rangers', 'Aberdeen'],
  ['1979-80', 'Dundee United', 'Aberdeen'],
  ['1980-81', 'Dundee United', 'Dundee'],
  ['1981-82', 'Rangers', 'Dundee United'],
  ['1982-83', 'Celtic', 'Rangers'],
  ['1983-84', 'Rangers', 'Celtic'],
  ['1984-85', 'Rangers', 'Dundee United'],
  ['1985-86', 'Aberdeen', 'Hibernian'],
  ['1986-87', 'Rangers', 'Celtic'],
  ['1987-88', 'Rangers', 'Aberdeen'],
  ['1988-89', 'Rangers', 'Aberdeen'],
  ['1989-90', 'Aberdeen', 'Rangers'],
  ['1990-91', 'Rangers', 'Celtic'],
  ['1991-92', 'Hibernian', 'Dunfermline Athletic'],
  ['1992-93', 'Rangers', 'Aberdeen'],
  ['1993-94', 'Rangers', 'Hibernian'],
  ['1994-95', 'Raith Rovers', 'Celtic'],
  ['1995-96', 'Aberdeen', 'Dundee'],
  ['1996-97', 'Rangers', 'Heart Of Midlothian'],
  ['1997-98', 'Celtic', 'Dundee United'],
  ['1998-99', 'Rangers', 'St. Johnstone'],
  ['1999-00', 'Celtic', 'Aberdeen'],
  ['2000-01', 'Celtic', 'Kilmarnock'],
  ['2001-02', 'Rangers', 'Ayr United'],
  ['2002-03', 'Rangers', 'Celtic'],
  ['2003-04', 'Livingston', 'Hibernian'],
  ['2004-05', 'Rangers', 'Motherwell'],
  ['2005-06', 'Celtic', 'Dunfermline Athletic'],
  ['2006-07', 'Hibernian', 'Kilmarnock'],
  ['2007-08', 'Rangers', 'Dundee United'],
  ['2008-09', 'Celtic', 'Rangers'],
  ['2009-10', 'Rangers', 'St. Mirren'],
  ['2010-11', 'Rangers', 'Celtic'],
  ['2011-12', 'Kilmarnock', 'Celtic'],
  ['2012-13', 'St. Mirren', 'Heart Of Midlothian'],
  ['2013-14', 'Aberdeen', 'Inverness Caled. Thistle'],
  ['2014-15', 'Celtic', 'Dundee United'],
  ['2015-16', 'Ross County', 'Hibernian'],
  ['2016-17', 'Celtic', 'Aberdeen'],
  ['2017-18', 'Celtic', 'Motherwell'],
  ['2018-19', 'Celtic', 'Aberdeen'],
  ['2019-20', 'Celtic', 'Rangers'],
  ['2020-21', 'St. Johnstone', 'Livingston'],
  ['2021-22', 'Celtic', 'Hibernian'],
  ['2022-23', 'Celtic', 'Rangers'],
  ['2023-24', 'Rangers', 'Aberdeen'],
  ['2024-25', 'Celtic', 'Rangers'],
  ['2025-26', 'St. Mirren', 'Celtic']
];

const existingAliases: Record<string, string> = {
  ...expansionAliases('苏格兰'),
  Rangers: '格拉斯哥流浪者',
  Celtic: '凯尔特人',
  Aberdeen: '阿伯丁',
  'Heart Of Midlothian': '哈茨',
  Dundee: '邓迪FC',
  Hibernian: '希伯尼安',
  'Dundee United': '邓迪联',
  Motherwell: '马瑟韦尔',
  Kilmarnock: '基尔马诺克',
  'Raith Rovers': '拉茨流浪者',
  Falkirk: '福尔柯克'
};

function seasonUrl(start: number) {
  if (start === 1946) return 'https://www.rsssf.org/tabless/scot47.html';
  if (start === 1996) return 'https://www.rsssf.org/tabless/scot97.html';
  if (start >= 1999 && start < 2009) {
    return `https://www.rsssf.org/tabless/scotleagcup${String(start + 1).slice(-2)}.html`;
  }
  return start >= 2009
    ? `https://www.rsssf.org/tabless/scot${start + 1}.html#leaguecup`
    : `${HISTORY_URL}#res`;
}

export const SCOTLAND_LEAGUE_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp]) => {
    const start = Number(season.slice(0, 4));
    const names = [champion, runnerUp];
    const labels = ['冠军', '亚军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP
    ];
    const missing = names.flatMap((name, index) =>
      existingAliases[name] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: SCOTLAND_LEAGUE_CUP_CODE,
      name: season,
      season,
      year: start + 1,
      host: '苏格兰',
      quantity: null,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      externalUrl: seasonUrl(start),
      remark: [
        names
          .map((name, index) => `${labels[index]}${existingAliases[name] ?? name}（时名${name}）`)
          .join('，') + '。',
        missing.length
          ? `库外名次留空：${missing.join('、')}，不新增俱乐部或自动映射到其他球队。`
          : null,
        season === '2025-26' ? '圣米伦3-1凯尔特人，冠军尚未入库，仅关联凯尔特人亚军。' : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((sourceName, index) => {
        const clubName = existingAliases[sourceName];
        return clubName
          ? [
              {
                placement: placements[index],
                clubName,
                remark: `来源时名：${sourceName}。所属赛季：${season}。`
              }
            ]
          : [];
      })
    };
  }
);

syncExpansionSources({
  patches: SCOTLAND_LEAGUE_CUP_PATCHES,
  metadata: SCOTLAND_LEAGUE_CUP_METADATA,
  clubs: SCOTLAND_LEAGUE_CUP_CLUBS,
  counts: SCOTLAND_LEAGUE_CUP_EXPECTED_COUNTS
});
