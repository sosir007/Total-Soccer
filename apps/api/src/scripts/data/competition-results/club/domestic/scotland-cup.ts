import { expansionAliases, syncExpansionSources } from '../../../club-expansion-sources.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SCOTLAND_CUP_CODE = 'SCOTLAND_CUP';
export const SCOTLAND_CUP_URL = 'https://en.wikipedia.org/wiki/Scottish_Cup';
const HISTORY_URL = 'https://www.rsssf.org/tabless/scotcuphist.html';

export const SCOTLAND_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: SCOTLAND_CUP_CODE,
  name: '苏格兰杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-10',
  sources: [
    { label: '苏格兰杯名称、沿革及赛制', url: SCOTLAND_CUP_URL },
    {
      label: '苏格兰足协官方：全国主要杯赛与现行冠名',
      url: 'https://www.scottishfa.co.uk/scottish-cup/'
    },
    { label: 'RSSSF：1874至2026历届决赛、正式授冠与球队汇总', url: HISTORY_URL },
    {
      label: 'RSSSF：早期详细赛果、弃权授冠及1909未颁奖杯',
      url: 'https://www.rsssf.org/tabless/scotcuphistfull.html'
    },
    {
      label: '2019-20决赛延期至2020年12月，凯尔特人点球胜哈茨',
      url: 'https://www.rsssf.org/tabless/scot2020.html#sfacup'
    },
    {
      label: '2025-26决赛：凯尔特人3-1邓弗姆林',
      url: 'https://www.rsssf.org/tabless/scot2026.html#sfacup'
    }
  ],
  notes: [
    '1873-74至2025-26共140届正式授冠赛事；关联库内13队116冠99亚共215条。五届双方均在库外，仅保留届次及真实结果备注，其余库外名次同样留空，不新增球队、不自动关联球员奖杯。',
    '苏格兰足协SFA主办的全国主要淘汰制杯赛，Scottish Football Association Challenge Cup、Scottish Cup及商业冠名统一建档，与苏格兰联赛杯、苏格兰挑战杯独立。2026-27进行中不预录。',
    '1908-09凯尔特人与流浪者两次战平后发生骚乱，奖杯未颁发，不建正常冠亚军荣誉。部分汇总的Finalists含这届，两队亚军次数不能直接按决赛次数减冠军数计算；本批凯尔特人43冠19亚、流浪者34冠19亚。',
    '1914-15至1918-19、1939-40至1945-46因战争未举行本项正式赛事；不将战时替代杯赛并入苏格兰杯。',
    '1878-79流浪者拒绝重赛、1883-84利文谷退出决赛，官方分别授予利文谷、女王公园冠军，保留正式冠亚军结果，弃权原因写入届次备注。女王公园10冠2亚仅指苏格兰杯，不混入英格兰足总杯两次亚军。',
    '历史决赛重赛不重复计届；2019-20决赛因疫情延期至2020年12月20日，仍归原赛季，不另计2020-21或折半。',
    '流浪者2012年前后沿同一俱乐部连续统计；邓迪FC与邓迪联分别建档，旧艾尔德里人不自动映射到现代同名球队，所有库外实体保留原始时名。',
    '沿用CLUB_DOMESTIC_LEVEL_1_CUP，仅冠亚军，基础3/1.5乘苏格兰默认国家系数0.5，实际1.5/0.75分；不作频率、规模或冠军分摊，不推定季殿军或半决赛出局荣誉。',
    '各届总参赛数未逐届可靠核实，暂留空；每届使用RSSSF实际赛季链接或对应历史区间锚点。'
  ]
};

export const SCOTLAND_CUP_CLUBS: SeedClub[] = [
  { uid: '1569', name: '凯尔特人' },
  { uid: '1570', name: '格拉斯哥流浪者' },
  { uid: '1591', name: '女王公园' },
  { uid: '1536', name: '阿伯丁' },
  { uid: '1573', name: '哈茨' },
  { uid: '1575', name: '希伯尼安' },
  { uid: '1580', name: '基尔马诺克' },
  { uid: '1584', name: '马瑟韦尔' },
  { uid: '1556', name: '邓迪联' },
  { uid: '1563', name: '福尔柯克' },
  { uid: '1555', name: '邓迪FC' },
  { uid: '1572', name: '汉密尔顿学院' },
  { uid: '1592', name: '拉茨流浪者' }
];

// 已确认的冠/亚次数；决赛次数不可直接减冠军数，1909双方均未获奖。
export const SCOTLAND_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  凯尔特人: [43, 19],
  格拉斯哥流浪者: [34, 19],
  女王公园: [10, 2],
  阿伯丁: [8, 9],
  哈茨: [8, 9],
  希伯尼安: [3, 12],
  基尔马诺克: [3, 5],
  马瑟韦尔: [2, 6],
  邓迪联: [2, 8],
  福尔柯克: [2, 3],
  邓迪FC: [1, 4],
  汉密尔顿学院: [0, 2],
  拉茨流浪者: [0, 1]
};

// 结束年与来源时名；保留库外实体以说明名次留空原因。
const FINAL_ROWS: Array<[year: number, champion: string, runnerUp: string]> = [
  [1874, "Queen's Park", 'Clydesdale'],
  [1875, "Queen's Park", 'Renton'],
  [1876, "Queen's Park", 'Third Lanark'],
  [1877, 'Vale Of Leven', 'Rangers'],
  [1878, 'Vale Of Leven', 'Third Lanark'],
  [1879, 'Vale Of Leven', 'Rangers'],
  [1880, "Queen's Park", 'Thornliebank'],
  [1881, "Queen's Park", 'Dumbarton'],
  [1882, "Queen's Park", 'Dumbarton'],
  [1883, 'Dumbarton', 'Vale Of Leven'],
  [1884, "Queen's Park", 'Vale Of Leven'],
  [1885, 'Renton', 'Vale Of Leven'],
  [1886, "Queen's Park", 'Renton'],
  [1887, 'Hibernian', 'Dumbarton'],
  [1888, 'Renton', 'Cambuslang'],
  [1889, 'Third Lanark', 'Celtic'],
  [1890, "Queen's Park", 'Vale Of Leven'],
  [1891, 'Heart Of Midlothian', 'Dumbarton'],
  [1892, 'Celtic', "Queen's Park"],
  [1893, "Queen's Park", 'Celtic'],
  [1894, 'Rangers', 'Celtic'],
  [1895, "St. Bernard's", 'Renton'],
  [1896, 'Heart Of Midlothian', 'Hibernian'],
  [1897, 'Rangers', 'Dumbarton'],
  [1898, 'Rangers', 'Kilmarnock'],
  [1899, 'Celtic', 'Rangers'],
  [1900, 'Celtic', "Queen's Park"],
  [1901, 'Heart Of Midlothian', 'Celtic'],
  [1902, 'Hibernian', 'Celtic'],
  [1903, 'Rangers', 'Heart Of Midlothian'],
  [1904, 'Celtic', 'Rangers'],
  [1905, 'Third Lanark', 'Rangers'],
  [1906, 'Heart Of Midlothian', 'Third Lanark'],
  [1907, 'Celtic', 'Heart Of Midlothian'],
  [1908, 'Celtic', 'St. Mirren'],
  [1910, 'Dundee', 'Clyde'],
  [1911, 'Celtic', 'Hamilton Academicals'],
  [1912, 'Celtic', 'Clyde'],
  [1913, 'Falkirk', 'Raith Rovers'],
  [1914, 'Celtic', 'Hibernian'],
  [1920, 'Kilmarnock', 'Albion Rovers'],
  [1921, 'Partick Thistle', 'Rangers'],
  [1922, 'Morton', 'Rangers'],
  [1923, 'Celtic', 'Hibernian'],
  [1924, 'Airdrieonians', 'Hibernian'],
  [1925, 'Celtic', 'Dundee'],
  [1926, 'St. Mirren', 'Celtic'],
  [1927, 'Celtic', 'East Fife'],
  [1928, 'Rangers', 'Celtic'],
  [1929, 'Kilmarnock', 'Rangers'],
  [1930, 'Rangers', 'Partick Thistle'],
  [1931, 'Celtic', 'Motherwell'],
  [1932, 'Rangers', 'Kilmarnock'],
  [1933, 'Celtic', 'Motherwell'],
  [1934, 'Rangers', 'St. Mirren'],
  [1935, 'Rangers', 'Hamilton Academicals'],
  [1936, 'Rangers', 'Third Lanark'],
  [1937, 'Celtic', 'Aberdeen'],
  [1938, 'East Fife', 'Kilmarnock'],
  [1939, 'Clyde', 'Motherwell'],
  [1947, 'Aberdeen', 'Hibernian'],
  [1948, 'Rangers', 'Morton'],
  [1949, 'Rangers', 'Clyde'],
  [1950, 'Rangers', 'East Fife'],
  [1951, 'Celtic', 'Motherwell'],
  [1952, 'Motherwell', 'Dundee'],
  [1953, 'Rangers', 'Aberdeen'],
  [1954, 'Celtic', 'Aberdeen'],
  [1955, 'Clyde', 'Celtic'],
  [1956, 'Heart Of Midlothian', 'Celtic'],
  [1957, 'Falkirk', 'Kilmarnock'],
  [1958, 'Clyde', 'Hibernian'],
  [1959, 'St. Mirren', 'Aberdeen'],
  [1960, 'Rangers', 'Kilmarnock'],
  [1961, 'Dunfermline Athletic', 'Celtic'],
  [1962, 'Rangers', 'St. Mirren'],
  [1963, 'Rangers', 'Celtic'],
  [1964, 'Rangers', 'Dundee'],
  [1965, 'Celtic', 'Dunfermline Athletic'],
  [1966, 'Rangers', 'Celtic'],
  [1967, 'Celtic', 'Aberdeen'],
  [1968, 'Dunfermline Athletic', 'Heart Of Midlothian'],
  [1969, 'Celtic', 'Rangers'],
  [1970, 'Aberdeen', 'Celtic'],
  [1971, 'Celtic', 'Rangers'],
  [1972, 'Celtic', 'Hibernian'],
  [1973, 'Rangers', 'Celtic'],
  [1974, 'Celtic', 'Dundee United'],
  [1975, 'Celtic', 'Airdrieonians'],
  [1976, 'Rangers', 'Heart Of Midlothian'],
  [1977, 'Celtic', 'Rangers'],
  [1978, 'Rangers', 'Aberdeen'],
  [1979, 'Rangers', 'Hibernian'],
  [1980, 'Celtic', 'Rangers'],
  [1981, 'Rangers', 'Dundee United'],
  [1982, 'Aberdeen', 'Rangers'],
  [1983, 'Aberdeen', 'Rangers'],
  [1984, 'Aberdeen', 'Celtic'],
  [1985, 'Celtic', 'Dundee United'],
  [1986, 'Aberdeen', 'Heart Of Midlothian'],
  [1987, 'St. Mirren', 'Dundee United'],
  [1988, 'Celtic', 'Dundee United'],
  [1989, 'Celtic', 'Rangers'],
  [1990, 'Aberdeen', 'Celtic'],
  [1991, 'Motherwell', 'Dundee United'],
  [1992, 'Rangers', 'Airdrieonians'],
  [1993, 'Rangers', 'Aberdeen'],
  [1994, 'Dundee United', 'Rangers'],
  [1995, 'Celtic', 'Airdrieonians'],
  [1996, 'Rangers', 'Heart Of Midlothian'],
  [1997, 'Kilmarnock', 'Falkirk'],
  [1998, 'Heart Of Midlothian', 'Rangers'],
  [1999, 'Rangers', 'Celtic'],
  [2000, 'Rangers', 'Aberdeen'],
  [2001, 'Celtic', 'Hibernian'],
  [2002, 'Rangers', 'Celtic'],
  [2003, 'Rangers', 'Dundee'],
  [2004, 'Celtic', 'Dunfermline Athletic'],
  [2005, 'Celtic', 'Dundee United'],
  [2006, 'Heart of Midlothian', 'Gretna'],
  [2007, 'Celtic', 'Dunfermline Athletic'],
  [2008, 'Rangers', 'Queen Of The South'],
  [2009, 'Rangers', 'Falkirk'],
  [2010, 'Dundee United', 'Ross County'],
  [2011, 'Celtic', 'Motherwell'],
  [2012, 'Heart of Midlothian', 'Hibernian'],
  [2013, 'Celtic', 'Hibernian'],
  [2014, 'St. Johnstone', 'Dundee United'],
  [2015, 'Inverness Caled.Thistle', 'Falkirk'],
  [2016, 'Hibernian', 'Rangers'],
  [2017, 'Celtic', 'Aberdeen'],
  [2018, 'Celtic', 'Motherwell'],
  [2019, 'Celtic', 'Heart Of Midlothian'],
  [2020, 'Celtic', 'Heart Of Midlothian'],
  [2021, 'St. Johnstone', 'Hibernian'],
  [2022, 'Rangers', 'Heart Of Midlothian'],
  [2023, 'Celtic', 'Inverness Caled.Thistle'],
  [2024, 'Celtic', 'Rangers'],
  [2025, 'Aberdeen', 'Celtic'],
  [2026, 'Celtic', 'Dunfermline Athletic']
];

const existingAliases: Record<string, string> = {
  ...expansionAliases('苏格兰'),
  Celtic: '凯尔特人',
  Rangers: '格拉斯哥流浪者',
  "Queen's Park": '女王公园',
  Aberdeen: '阿伯丁',
  'Heart Of Midlothian': '哈茨',
  'Heart of Midlothian': '哈茨',
  Hibernian: '希伯尼安',
  Kilmarnock: '基尔马诺克',
  Motherwell: '马瑟韦尔',
  'Dundee United': '邓迪联',
  Falkirk: '福尔柯克',
  Dundee: '邓迪FC',
  'Hamilton Academicals': '汉密尔顿学院',
  'Raith Rovers': '拉茨流浪者'
};

function seasonUrl(year: number) {
  // 下列早期行在历届表无独立详情链接，使用实际存在的区间锚点。
  if (year >= 1879 && year <= 1882) return `${HISTORY_URL}#r1874`;
  if (year < 1997) {
    return `https://www.rsssf.org/tabless/scotcuphistfull.html#${year < 1900 ? year : String(year).slice(-2)}`;
  }
  if (year === 1997) return 'https://www.rsssf.org/tabless/scot97.html';
  if (year < 2010) return `https://www.rsssf.org/tabless/scotcup${String(year).slice(-2)}.html`;
  return `https://www.rsssf.org/tabless/scot${year}.html#sfacup`;
}

export const SCOTLAND_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([year, champion, runnerUp]) => {
    const season = `${year - 1}-${String(year).slice(-2)}`;
    const names = [champion, runnerUp];
    const labels = ['冠军', '亚军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP
    ];
    const missing = names.flatMap((name, index) =>
      existingAliases[name] ? [] : [`${labels[index]}${name}`]
    );
    const specialRemark =
      year === 1879
        ? '流浪者在决赛1-1后拒绝参加重赛，官方授予利文谷冠军，流浪者仍按正式亚军记录。'
        : year === 1884
          ? '利文谷因无法凑齐阵容退出决赛，官方授予女王公园冠军，正式授冠保留。'
          : year === 2020
            ? '疫情延期决赛于2020年12月20日举行，凯尔特人与哈茨3-3后点球4-3胜，仍归2019-20赛季。'
            : null;
    return {
      competitionCode: SCOTLAND_CUP_CODE,
      name: season,
      season,
      year,
      host: '苏格兰',
      quantity: null,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      externalUrl: seasonUrl(year),
      remark: [
        names
          .map((name, index) => `${labels[index]}${existingAliases[name] ?? name}（时名${name}）`)
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}，不自动映射到其他球队。` : null,
        specialRemark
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
                remark: `来源时名：${sourceName}。${specialRemark ?? ''}`
              }
            ]
          : [];
      })
    };
  }
);

syncExpansionSources({
  patches: SCOTLAND_CUP_PATCHES,
  metadata: SCOTLAND_CUP_METADATA,
  clubs: SCOTLAND_CUP_CLUBS,
  counts: SCOTLAND_CUP_EXPECTED_COUNTS
});
