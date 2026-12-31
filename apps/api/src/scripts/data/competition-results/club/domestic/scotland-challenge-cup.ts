import { expansionAliases, syncExpansionSources } from '../../../club-expansion-sources.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SCOTLAND_CHALLENGE_CUP_CODE = 'SCOTLAND_CHALLENGE_CUP';
export const SCOTLAND_CHALLENGE_CUP_URL = 'https://en.wikipedia.org/wiki/Scottish_Challenge_Cup';
const WINNERS_URL = 'https://spfl.co.uk/league/challenge-cup/winners';

export const SCOTLAND_CHALLENGE_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: SCOTLAND_CHALLENGE_CUP_CODE,
  name: '苏格兰挑战杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-11',
  sources: [
    {
      label: '苏格兰挑战杯基本资料参考',
      url: SCOTLAND_CHALLENGE_CUP_URL,
      remark: '整理时页面连接超时，历届结果以已读取的SPFL官方资料为准。'
    },
    { label: 'SPFL官方历届决赛及冠军，含2019-20共享冠军说明', url: WINNERS_URL },
    { label: 'SPFL官方：挑战杯历届档案', url: 'https://spfl.co.uk/league/challenge-cup/archive' },
    {
      label: 'SPFL官方：KDM Evolution Trophy现行赛制及参赛范围',
      url: 'https://spfl.co.uk/league/challenge-cup/format'
    },
    {
      label: 'SPFL官方：2025-26挑战杯档案',
      url: 'https://spfl.co.uk/league/challenge-cup/archive/403'
    }
  ],
  notes: [
    '1990-91至2025-26共34届已授予荣誉的赛事，排除1998-99、2020-21未举办届次；全赛事35个冠军归属、33个亚军。仅关联库内7队15冠7亚共22条，不新增球队、不自动关联球员奖杯。',
    '主要面向苏格兰低级别球队，历史阶段包含青年队及其他国家受邀球队，仍按苏格兰主办的国内赛事归类；青年队成绩不自动归入一线队。现由SPFL主办，早期由SFL主办。',
    "Scottish Challenge Cup、Scottish League Challenge Cup、B&Q Cup、Bell's Challenge Cup、ALBA Challenge Cup、Ramsdens Cup、Petrofac Training Cup、IRN-BRU Cup、Tunnock's Caramel Wafer Cup、SPFL Trust Trophy及KDM Evolution Trophy统一建档，不另设同名赛事。",
    '2019-20决赛因疫情未举行，官方将拉茨流浪者与因弗内斯列为共享冠军，无亚军。双方各计一次冠军，championShare=2，各分摊一半冠军分。本批因弗内斯未入库，保留缺失冠军说明。',
    '2025-26拉茨流浪者4-1因弗内斯，官网冠军页将对手误写为Inverness Caledonian Stadium，本表规范为Inverness Caledonian Thistle，仅保留库外说明。2026-27未结束不预录。',
    '旧Airdrieonians的1994-95、2000-01、2001-02冠军与2002年后Airdrie United/现代Airdrieonians分别保留来源时名，不自动承继。邓迪FC与邓迪联分别关联，流浪者2012年前后按同一俱乐部连续统计。',
    '沿用CLUB_DOMESTIC_LEVEL_3_CUP，FINAL_ONLY仅冠亚军；基础1/0.5乘苏格兰默认国家系数0.5后为0.5/0.25分，2019-20共享冠军每队0.25分；不作频率或规模换算，不推定季殿军。',
    '按官方所属赛季记录，year采用赛季结束年，不按秋季决赛自然年改写赛季；各届总参赛数未逐届核实，暂留空。'
  ]
};

export const SCOTLAND_CHALLENGE_CUP_CLUBS: SeedClub[] = [
  { uid: '1563', name: '福尔柯克' },
  { uid: '1592', name: '拉茨流浪者' },
  { uid: '1572', name: '汉密尔顿学院' },
  { uid: '1555', name: '邓迪FC' },
  { uid: '1556', name: '邓迪联' },
  { uid: '1570', name: '格拉斯哥流浪者' },
  { uid: '1591', name: '女王公园' }
];

// 独立保存已核冠/亚次数，2019-20共享冠军也计一次冠军。
export const SCOTLAND_CHALLENGE_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  福尔柯克: [4, 0],
  拉茨流浪者: [4, 1],
  汉密尔顿学院: [3, 2],
  邓迪FC: [2, 1],
  邓迪联: [1, 1],
  格拉斯哥流浪者: [1, 1],
  女王公园: [0, 1]
};

// 竖线表示同届共享冠军；库外来源时名保留，空亚军表示未授予。
const FINAL_ROWS: Array<[season: string, champion: string, runnerUp: string]> = [
  ['1990-91', 'Dundee', 'Ayr United'],
  ['1991-92', 'Hamilton Accies', 'Ayr United'],
  ['1992-93', 'Hamilton Accies', 'Morton'],
  ['1993-94', 'Falkirk', 'St Mirren'],
  ['1994-95', 'Airdrieonians (1878)', 'Dundee'],
  ['1995-96', 'Stenhousemuir', 'Dundee United'],
  ['1996-97', 'Stranraer', 'St Johnstone'],
  ['1997-98', 'Falkirk', 'Queen of the South'],
  ['1999-00', 'Alloa Athletic', 'Inverness CT'],
  ['2000-01', 'Airdrieonians (1878)', 'Livingston'],
  ['2001-02', 'Airdrieonians (1878)', 'Alloa Athletic'],
  ['2002-03', 'Queen of the South', 'Brechin City'],
  ['2003-04', 'Inverness CT', 'Airdrie United'],
  ['2004-05', 'Falkirk', 'Ross County'],
  ['2005-06', 'St Mirren', 'Hamilton Accies'],
  ['2006-07', 'Ross County', 'Clyde'],
  ['2007-08', 'St Johnstone', 'Dunfermline Athletic'],
  ['2008-09', 'Airdrie United', 'Ross County'],
  ['2009-10', 'Dundee', 'Inverness CT'],
  ['2010-11', 'Ross County', 'Queen of the South'],
  ['2011-12', 'Falkirk', 'Hamilton Accies'],
  ['2012-13', 'Queen of the South', 'Partick Thistle'],
  ['2013-14', 'Raith Rovers', 'Rangers'],
  ['2014-15', 'Livingston', 'Alloa Athletic'],
  ['2015-16', 'Rangers', 'Peterhead'],
  ['2016-17', 'Dundee United', 'St Mirren'],
  ['2017-18', 'Inverness Caledonian Thistle', 'Dumbarton'],
  ['2018-19', 'Ross County', "Connah's Quay Nomads"],
  ['2019-20', 'Raith Rovers|Inverness Caledonian Thistle', ''],
  ['2021-22', 'Raith Rovers', 'Queen of the South'],
  ['2022-23', 'Hamilton Academical', 'Raith Rovers'],
  ['2023-24', 'Airdrieonians (2002)', 'The New Saints'],
  ['2024-25', 'Livingston', "Queen's Park"],
  ['2025-26', 'Raith Rovers', 'Inverness Caledonian Thistle']
];

const existingAliases: Record<string, string> = {
  ...expansionAliases('苏格兰'),
  Falkirk: '福尔柯克',
  'Raith Rovers': '拉茨流浪者',
  'Hamilton Accies': '汉密尔顿学院',
  'Hamilton Academical': '汉密尔顿学院',
  Dundee: '邓迪FC',
  'Dundee United': '邓迪联',
  Rangers: '格拉斯哥流浪者',
  "Queen's Park": '女王公园'
};

const archiveIds: Record<number, number> = {
  2009: 313,
  2010: 314,
  2011: 315,
  2012: 316,
  2013: 276,
  2014: 277,
  2015: 278,
  2016: 279,
  2017: 280,
  2018: 323,
  2019: 360,
  2021: 361,
  2022: 370,
  2023: 379,
  2024: 387,
  2025: 403
};

export const SCOTLAND_CHALLENGE_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp]) => {
    const start = Number(season.slice(0, 4));
    const champions = champion.split('|');
    const shared = champions.length > 1;
    const positions = [
      ...champions.map((name) => ({
        name,
        placement: CompetitionStandingPlacement.CHAMPION,
        label: '冠军'
      })),
      ...(runnerUp
        ? [{ name: runnerUp, placement: CompetitionStandingPlacement.RUNNER_UP, label: '亚军' }]
        : [])
    ];
    const missing = positions.filter(({ name }) => !existingAliases[name]);
    return {
      competitionCode: SCOTLAND_CHALLENGE_CUP_CODE,
      name: season,
      season,
      year: start + 1,
      host: '苏格兰主办',
      quantity: null,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: shared ? champions.length : null,
      externalUrl: archiveIds[start]
        ? `https://spfl.co.uk/league/challenge-cup/archive/${archiveIds[start]}`
        : WINNERS_URL,
      remark: [
        `冠军${champions.map((name) => existingAliases[name] ?? name).join('、')}；亚军${runnerUp ? (existingAliases[runnerUp] ?? runnerUp) : '无'}。`,
        missing.length
          ? `库外名次留空：${missing.map(({ name, label }) => `${label}${name}`).join('、')}。`
          : null,
        shared
          ? '疫情导致决赛未举行，官方宣布两队共享冠军，各记一次冠军并分摊一半冠军分，无亚军。'
          : null,
        season === '2025-26'
          ? '拉茨流浪者4-1因弗内斯，官网冠军页对手名称误写为Inverness Caledonian Stadium，本表规范为Inverness Caledonian Thistle。'
          : null,
        champion.startsWith('Airdrieonians') ||
        champion === 'Airdrie United' ||
        runnerUp === 'Airdrie United'
          ? '旧Airdrieonians (1878)与Airdrie United/现代Airdrieonians (2002)分别记录，不自动合并。'
          : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: positions.flatMap(({ name, placement }) => {
        const clubName = existingAliases[name];
        return clubName
          ? [
              {
                placement,
                clubName,
                remark: shared
                  ? '与因弗内斯共享冠军，各分摊一半冠军分，无亚军。'
                  : `来源时名：${name}。所属赛季：${season}。`
              }
            ]
          : [];
      })
    };
  }
);

syncExpansionSources({
  patches: SCOTLAND_CHALLENGE_CUP_PATCHES,
  metadata: SCOTLAND_CHALLENGE_CUP_METADATA,
  clubs: SCOTLAND_CHALLENGE_CUP_CLUBS,
  counts: SCOTLAND_CHALLENGE_CUP_EXPECTED_COUNTS
});
