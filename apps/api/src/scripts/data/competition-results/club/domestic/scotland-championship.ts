import { expansionAliases, syncExpansionSources } from '../../../club-expansion-sources.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SCOTLAND_CHAMPIONSHIP_CODE = 'SCOTLAND_CHAMPIONSHIP';
export const SCOTLAND_CHAMPIONSHIP_URL = 'https://en.wikipedia.org/wiki/Scottish_Championship';
const WINNERS_URL =
  'https://en.wikipedia.org/wiki/List_of_winners_of_the_Scottish_Championship_and_predecessors';

export const SCOTLAND_CHAMPIONSHIP_METADATA: CompetitionDataMetadata = {
  competitionCode: SCOTLAND_CHAMPIONSHIP_CODE,
  name: '苏格兰足球冠军联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-11',
  sources: [
    { label: '苏冠基本资料', url: SCOTLAND_CHAMPIONSHIP_URL },
    { label: '历届第二级别联赛冠亚季军及历史名称', url: WINNERS_URL },
    {
      label: 'RSSSF：第二级别联赛历届冠军及共享冠军说明',
      url: 'https://www.rsssf.org/tabless/scot2champ.html'
    },
    {
      label: 'RSSSF：1893-94至2004-05历史积分榜',
      url: 'https://www.rsssf.org/tabless/scot2hist.html',
      remark: '早期同分名次按当时规则交叉核对；1972-73季军按SPFL官方改为斯特灵阿尔比恩。'
    },
    {
      label: 'SPFL官方：第二级别联赛历史积分榜',
      url: 'https://spfl.co.uk/league/championship/archive'
    },
    {
      label: '1895-96：基尔马诺克与伦顿并列第三',
      url: 'https://en.wikipedia.org/wiki/1895%E2%80%9396_Scottish_Division_Two'
    },
    {
      label: '1896-97：基尔马诺克与旧艾尔德里人并列第三',
      url: 'https://en.wikipedia.org/wiki/1896%E2%80%9397_Scottish_Division_Two'
    },
    {
      label: '1913-14：邓迪联前身Dundee Hibernian并列第三',
      url: 'https://en.wikipedia.org/wiki/1913%E2%80%9314_Scottish_Division_Two'
    },
    {
      label: 'SPFL官方：1972-73斯特灵阿尔比恩第三、拉茨流浪者第四',
      url: 'https://spfl.co.uk/league/championship/archive/139'
    }
  ],
  notes: [
    '统一记录1893-94至2025-26共120个正式第二级别赛季，Division Two、Division B、1975-2013 First Division和2013起Scottish Championship沿革不拆赛事。2026-27未完赛不录。',
    '1915-16至1920-21无正式第二级别联赛；1939-40中止及其后至1945-46战时赛事不录，1946-47恢复。1975年后的Second Division及现行League One属于第三级，不并入本赛事。',
    '只关联库内13家苏格兰俱乐部中有荣誉的11家，47冠37亚35季共119条。阿伯丁与凯尔特人无第二级别前三名。库外名次保留来源名称但不创建球队，不自动关联球员奖杯。',
    '1909-10利斯竞技与拉茨流浪者同33分且未进行争冠附加赛，共享冠军、无亚军，各记一次冠军并分摊一半冠军分；本批仅拉茨流浪者入库。',
    '1895-96基尔马诺克与伦顿、1896-97基尔马诺克与旧艾尔德里人、1913-14邓迪联前身与邓弗姆林分别并列第三，用DOUBLE_THIRD_PLACE各分摊一半季军分；1908-09拉茨与利文谷并列亚军，无第三名。',
    '1914-15三队同37分后通过附加赛确定考登比斯、利斯竞技、圣伯纳德的冠亚季军，不因同分记为共享冠军。1972-73采用官方斯特灵阿尔比恩第三，拉茨流浪者第四，纠正RSSSF表顺序。',
    '名次取最终联赛积分榜，升级附加赛及升级资格不改写名次。福尔柯克2002-03因球场条件未升级仍保留冠军；2019-20官方按场均积分结算并授冠，2020-21缩短至27轮仍为正式联赛。',
    '国内二级联赛基础冠亚季2/0.8/0.5乘苏格兰默认系数0.5，正常每次1/0.4/0.25分，共享冠军0.5分，并列季军原始分0.125；不作规模换算。',
    "邓迪FC与邓迪联分别关联，Dundee Hibernian沿用邓迪联；East Stirlingshire不映射福尔柯克，女王公园不混入QPR。1932-33参赛数19含中途退出且战绩撤销的Bo'ness。"
  ]
};

export const SCOTLAND_CHAMPIONSHIP_CLUBS: SeedClub[] = [
  { uid: '1563', name: '福尔柯克' },
  { uid: '1575', name: '希伯尼安' },
  { uid: '1555', name: '邓迪FC' },
  { uid: '1592', name: '拉茨流浪者' },
  { uid: '1584', name: '马瑟韦尔' },
  { uid: '1572', name: '汉密尔顿学院' },
  { uid: '1556', name: '邓迪联' },
  { uid: '1573', name: '哈茨' },
  { uid: '1580', name: '基尔马诺克' },
  { uid: '1591', name: '女王公园' },
  { uid: '1570', name: '格拉斯哥流浪者' },
  { uid: '1536', name: '阿伯丁' },
  { uid: '1569', name: '凯尔特人' }
];

// 独立保存用户确认的冠/亚/季次数，共享荣誉也计一次。
export const SCOTLAND_CHAMPIONSHIP_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  福尔柯克: [8, 9, 7],
  希伯尼安: [6, 1, 1],
  邓迪FC: [6, 5, 7],
  拉茨流浪者: [6, 5, 3],
  马瑟韦尔: [4, 2, 1],
  汉密尔顿学院: [4, 3, 6],
  邓迪联: [4, 4, 3],
  哈茨: [3, 2, 1],
  基尔马诺克: [3, 6, 3],
  女王公园: [2, 0, 2],
  格拉斯哥流浪者: [1, 0, 1],
  阿伯丁: [0, 0, 0],
  凯尔特人: [0, 0, 0]
};

// 全部正式赛季的真实前三名；|表示并列，库外球队仅用于保留来源与说明留空。
const PODIUM_ROWS: Array<
  [season: string, quantity: number, champion: string, runnerUp: string, thirdPlace: string]
> = [
  ['1893-94', 10, 'Hibernian', 'Cowlairs', 'Clyde'],
  ['1894-95', 10, 'Hibernian', 'Motherwell', 'Port Glasgow Athletic|Renton'],
  ['1895-96', 10, 'Abercorn', 'Leith Athletic', 'Renton|Kilmarnock'],
  ['1896-97', 10, 'Partick Thistle', 'Leith Athletic', 'Kilmarnock|Airdrieonians (1878)'],
  ['1897-98', 10, 'Kilmarnock', 'Port Glasgow Athletic', 'Greenock Morton'],
  ['1898-99', 10, 'Kilmarnock', 'Leith Athletic', 'Port Glasgow Athletic'],
  ['1899-00', 10, 'Partick Thistle', 'Greenock Morton', 'Port Glasgow Athletic'],
  ['1900-01', 10, "St Bernard's", 'Airdrieonians (1878)', 'Abercorn'],
  ['1901-02', 12, 'Port Glasgow Athletic', 'Partick Thistle', 'Motherwell'],
  ['1902-03', 12, 'Airdrieonians (1878)', 'Motherwell', 'Ayr FC|Leith Athletic'],
  ['1903-04', 12, 'Hamilton Academical', 'Clyde', 'Ayr FC'],
  ['1904-05', 12, 'Clyde', 'Falkirk', 'Hamilton Academical'],
  ['1905-06', 12, 'Leith Athletic', 'Clyde', 'Albion Rovers'],
  ['1906-07', 12, "St Bernard's", 'Vale of Leven|Arthurlie', ''],
  ['1907-08', 12, 'Raith Rovers', 'Dumbarton|Ayr FC', ''],
  ['1908-09', 12, 'Abercorn', 'Raith Rovers|Vale of Leven', ''],
  ['1909-10', 12, 'Leith Athletic|Raith Rovers', '', "St Bernard's"],
  ['1910-11', 12, 'Dumbarton', 'Ayr United', 'Albion Rovers'],
  ['1911-12', 12, 'Ayr United', 'Abercorn', 'Dumbarton'],
  ['1912-13', 14, 'Ayr United', 'Dunfermline Athletic', 'East Stirlingshire'],
  ['1913-14', 12, 'Cowdenbeath', 'Albion Rovers', 'Dundee Hibernian|Dunfermline Athletic'],
  ['1914-15', 14, 'Cowdenbeath', 'Leith Athletic', "St Bernard's"],
  ['1921-22', 20, 'Alloa Athletic', 'Cowdenbeath', 'Armadale'],
  ['1922-23', 20, "Queen's Park", 'Clydebank (1914)', 'St Johnstone'],
  ['1923-24', 20, 'St Johnstone', 'Cowdenbeath', 'Bathgate'],
  ['1924-25', 20, 'Dundee United', 'Clydebank (1914)', 'Clyde'],
  ['1925-26', 20, 'Dunfermline Athletic', 'Clyde', 'Ayr United'],
  ['1926-27', 20, "Bo'ness", 'Raith Rovers', 'Clydebank (1914)'],
  ['1927-28', 20, 'Ayr United', 'Third Lanark Glasgow', "King's Park"],
  ['1928-29', 20, 'Dundee United', 'Greenock Morton', 'Arbroath'],
  ['1929-30', 20, 'Leith Athletic', 'East Fife', 'Albion Rovers'],
  ['1930-31', 20, 'Third Lanark Glasgow', 'Dundee United', 'Dunfermline Athletic'],
  ['1931-32', 20, 'East Stirlingshire', 'St Johnstone', 'Raith Rovers'],
  ['1932-33', 19, 'Hibernian', 'Queen of the South', 'Dunfermline Athletic'],
  ['1933-34', 18, 'Albion Rovers', 'Dunfermline Athletic', 'Arbroath'],
  ['1934-35', 18, 'Third Lanark Glasgow', 'Arbroath', "St Bernard's"],
  ['1935-36', 18, 'Falkirk', 'St Mirren', 'Greenock Morton'],
  ['1936-37', 18, 'Ayr United', 'Greenock Morton', "St Bernard's"],
  ['1937-38', 18, 'Raith Rovers', 'Albion Rovers', 'Airdrieonians (1878)'],
  ['1938-39', 18, 'Cowdenbeath', 'Alloa Athletic', 'East Fife'],
  ['1946-47', 14, 'Dundee', 'Airdrieonians (1878)', 'East Fife'],
  ['1947-48', 16, 'East Fife', 'Albion Rovers', 'Hamilton Academical'],
  ['1948-49', 16, 'Raith Rovers', 'Stirling Albion', 'Airdrieonians (1878)'],
  ['1949-50', 16, 'Greenock Morton', 'Airdrieonians (1878)', 'Dunfermline Athletic'],
  ['1950-51', 16, 'Queen of the South', 'Stirling Albion', 'Ayr United'],
  ['1951-52', 16, 'Clyde', 'Falkirk', 'Ayr United'],
  ['1952-53', 16, 'Stirling Albion', 'Hamilton Academical', "Queen's Park"],
  ['1953-54', 16, 'Motherwell', 'Kilmarnock', 'Third Lanark Glasgow'],
  ['1954-55', 16, 'Airdrieonians (1878)', 'Dunfermline Athletic', 'Hamilton Academical'],
  ['1955-56', 19, "Queen's Park", 'Ayr United', 'St Johnstone'],
  ['1956-57', 19, 'Clyde', 'Third Lanark Glasgow', 'Cowdenbeath'],
  ['1957-58', 19, 'Stirling Albion', 'Dunfermline Athletic', 'Arbroath'],
  ['1958-59', 19, 'Ayr United', 'Arbroath', 'Stenhousemuir'],
  ['1959-60', 19, 'St Johnstone', 'Dundee United', 'Queen of the South'],
  ['1960-61', 19, 'Stirling Albion', 'Falkirk', 'Stenhousemuir'],
  ['1961-62', 19, 'Clyde', 'Queen of the South', 'Greenock Morton'],
  ['1962-63', 19, 'St Johnstone', 'East Stirlingshire', 'Greenock Morton'],
  ['1963-64', 19, 'Greenock Morton', 'Clyde', 'Arbroath'],
  ['1964-65', 19, 'Stirling Albion', 'Hamilton Academical', 'Queen of the South'],
  ['1965-66', 19, 'Ayr United', 'Airdrieonians (1878)', 'Queen of the South'],
  ['1966-67', 20, 'Greenock Morton', 'Raith Rovers', 'Arbroath'],
  ['1967-68', 19, 'St Mirren', 'Arbroath', 'East Fife'],
  ['1968-69', 19, 'Motherwell', 'Ayr United', 'East Fife'],
  ['1969-70', 19, 'Falkirk', 'Cowdenbeath', 'Queen of the South'],
  ['1970-71', 19, 'Partick Thistle', 'East Fife', 'Arbroath'],
  ['1971-72', 19, 'Dumbarton', 'Arbroath', 'Stirling Albion'],
  ['1972-73', 19, 'Clyde', 'Dunfermline Athletic', 'Stirling Albion'],
  ['1973-74', 19, 'Airdrieonians (1878)', 'Kilmarnock', 'Hamilton Academical'],
  ['1974-75', 20, 'Falkirk', 'Queen of the South', 'Montrose'],
  ['1975-76', 14, 'Partick Thistle', 'Kilmarnock', 'Montrose'],
  ['1976-77', 14, 'St Mirren', 'Clydebank (1965)', 'Dundee'],
  ['1977-78', 14, 'Greenock Morton', 'Heart of Midlothian', 'Dundee'],
  ['1978-79', 14, 'Dundee', 'Kilmarnock', 'Clydebank (1965)'],
  ['1979-80', 14, 'Heart of Midlothian', 'Airdrieonians (1878)', 'Ayr United'],
  ['1980-81', 14, 'Hibernian', 'Dundee', 'St Johnstone'],
  ['1981-82', 14, 'Motherwell', 'Kilmarnock', 'Heart of Midlothian'],
  ['1982-83', 14, 'St Johnstone', 'Heart of Midlothian', 'Clydebank (1965)'],
  ['1983-84', 14, 'Greenock Morton', 'Dumbarton', 'Partick Thistle'],
  ['1984-85', 14, 'Motherwell', 'Clydebank (1965)', 'Falkirk'],
  ['1985-86', 14, 'Hamilton Academical', 'Falkirk', 'Kilmarnock'],
  ['1986-87', 12, 'Greenock Morton', 'Dunfermline Athletic', 'Dumbarton'],
  ['1987-88', 12, 'Hamilton Academical', 'Meadowbank Thistle', 'Clydebank (1965)'],
  ['1988-89', 14, 'Dunfermline Athletic', 'Falkirk', 'Clydebank (1965)'],
  ['1989-90', 14, 'St Johnstone', 'Airdrieonians (1878)', 'Clydebank (1965)'],
  ['1990-91', 14, 'Falkirk', 'Airdrieonians (1878)', 'Dundee'],
  ['1991-92', 12, 'Dundee', 'Partick Thistle', 'Hamilton Academical'],
  ['1992-93', 12, 'Raith Rovers', 'Kilmarnock', 'Dunfermline Athletic'],
  ['1993-94', 12, 'Falkirk', 'Dunfermline Athletic', 'Airdrieonians (1878)'],
  ['1994-95', 10, 'Raith Rovers', 'Dunfermline Athletic', 'Dundee'],
  ['1995-96', 10, 'Dunfermline Athletic', 'Dundee United', 'Greenock Morton'],
  ['1996-97', 10, 'St Johnstone', 'Airdrieonians (1878)', 'Dundee'],
  ['1997-98', 10, 'Dundee', 'Falkirk', 'Raith Rovers'],
  ['1998-99', 10, 'Hibernian', 'Falkirk', 'Ayr United'],
  ['1999-00', 10, 'St Mirren', 'Dunfermline Athletic', 'Falkirk'],
  ['2000-01', 10, 'Livingston', 'Ayr United', 'Falkirk'],
  ['2001-02', 10, 'Partick Thistle', 'Airdrieonians (1878)', 'Ayr United'],
  ['2002-03', 10, 'Falkirk', 'Clyde', 'St Johnstone'],
  ['2003-04', 10, 'Inverness Caledonian Thistle', 'Clyde', 'St Johnstone'],
  ['2004-05', 10, 'Falkirk', 'St Mirren', 'Clyde'],
  ['2005-06', 10, 'St Mirren', 'St Johnstone', 'Hamilton Academical'],
  ['2006-07', 10, 'Gretna', 'St Johnstone', 'Dundee'],
  ['2007-08', 10, 'Hamilton Academical', 'Dundee', 'St Johnstone'],
  ['2008-09', 10, 'St Johnstone', 'Partick Thistle', 'Dunfermline Athletic'],
  ['2009-10', 10, 'Inverness Caledonian Thistle', 'Dundee', 'Dunfermline Athletic'],
  ['2010-11', 10, 'Dunfermline Athletic', 'Raith Rovers', 'Falkirk'],
  ['2011-12', 10, 'Ross County', 'Dundee', 'Falkirk'],
  ['2012-13', 10, 'Partick Thistle', 'Greenock Morton', 'Falkirk'],
  ['2013-14', 10, 'Dundee', 'Hamilton Academical', 'Falkirk'],
  ['2014-15', 10, 'Heart of Midlothian', 'Hibernian', 'Rangers'],
  ['2015-16', 10, 'Rangers', 'Falkirk', 'Hibernian'],
  ['2016-17', 10, 'Hibernian', 'Falkirk', 'Dundee United'],
  ['2017-18', 10, 'St Mirren', 'Livingston', 'Dundee United'],
  ['2018-19', 10, 'Ross County', 'Dundee United', 'Inverness Caledonian Thistle'],
  ['2019-20', 10, 'Dundee United', 'Inverness Caledonian Thistle', 'Dundee'],
  ['2020-21', 10, 'Heart of Midlothian', 'Dundee', 'Raith Rovers'],
  ['2021-22', 10, 'Kilmarnock', 'Arbroath', 'Inverness Caledonian Thistle'],
  ['2022-23', 10, 'Dundee', 'Ayr United', "Queen's Park"],
  ['2023-24', 10, 'Dundee United', 'Raith Rovers', 'Partick Thistle'],
  ['2024-25', 10, 'Falkirk', 'Livingston', 'Ayr United'],
  ['2025-26', 10, 'St Johnstone', 'Partick Thistle', 'Arbroath']
];

const existingAliases: Record<string, string> = {
  ...expansionAliases('苏格兰'),
  Falkirk: '福尔柯克',
  Hibernian: '希伯尼安',
  Dundee: '邓迪FC',
  'Raith Rovers': '拉茨流浪者',
  Motherwell: '马瑟韦尔',
  'Hamilton Academical': '汉密尔顿学院',
  'Dundee United': '邓迪联',
  'Dundee Hibernian': '邓迪联',
  'Heart of Midlothian': '哈茨',
  Kilmarnock: '基尔马诺克',
  "Queen's Park": '女王公园',
  Rangers: '格拉斯哥流浪者'
};

const archiveIds: Record<number, number> = {
  '1893': 206,
  '1894': 205,
  '1895': 204,
  '1896': 203,
  '1897': 202,
  '1898': 201,
  '1899': 200,
  '1900': 199,
  '1901': 198,
  '1902': 197,
  '1903': 196,
  '1904': 195,
  '1905': 194,
  '1906': 193,
  '1907': 192,
  '1908': 191,
  '1909': 190,
  '1910': 189,
  '1911': 188,
  '1912': 187,
  '1913': 186,
  '1914': 185,
  '1921': 184,
  '1922': 183,
  '1923': 182,
  '1924': 181,
  '1925': 180,
  '1926': 179,
  '1927': 178,
  '1928': 177,
  '1929': 176,
  '1930': 175,
  '1931': 174,
  '1932': 173,
  '1933': 172,
  '1934': 171,
  '1935': 170,
  '1936': 169,
  '1937': 168,
  '1938': 167,
  '1946': 165,
  '1947': 164,
  '1948': 163,
  '1949': 162,
  '1950': 161,
  '1951': 160,
  '1952': 159,
  '1953': 158,
  '1954': 157,
  '1955': 156,
  '1956': 155,
  '1957': 154,
  '1958': 153,
  '1959': 152,
  '1960': 151,
  '1961': 150,
  '1962': 149,
  '1963': 148,
  '1964': 147,
  '1965': 146,
  '1966': 145,
  '1967': 144,
  '1968': 143,
  '1969': 142,
  '1970': 141,
  '1971': 140,
  '1972': 139,
  '1973': 138,
  '1974': 137,
  '1975': 136,
  '1976': 135,
  '1977': 134,
  '1978': 133,
  '1979': 132,
  '1980': 131,
  '1981': 130,
  '1982': 129,
  '1983': 128,
  '1984': 127,
  '1985': 126,
  '1986': 125,
  '1987': 124,
  '1988': 123,
  '1989': 122,
  '1990': 121,
  '1991': 120,
  '1992': 119,
  '1993': 118,
  '1994': 117,
  '1995': 116,
  '1996': 115,
  '1997': 114,
  '1998': 113,
  '1999': 112,
  '2000': 111,
  '2001': 110,
  '2002': 109,
  '2003': 108,
  '2004': 107,
  '2005': 106,
  '2006': 105,
  '2007': 104,
  '2008': 103,
  '2009': 301,
  '2010': 302,
  '2011': 303,
  '2012': 304,
  '2013': 261,
  '2014': 262,
  '2015': 263,
  '2016': 264,
  '2017': 265,
  '2018': 326,
  '2019': 335,
  '2020': 352,
  '2021': 357,
  '2022': 365,
  '2023': 374,
  '2024': 382,
  '2025': 392
};
const labels = ['冠军', '亚军', '季军'];
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];

function historicalName(start: number) {
  if (start < 1946) return 'Scottish Division Two';
  if (start < 1956) return 'Scottish Division B';
  if (start < 1975) return 'Scottish Division Two';
  return start < 2013 ? 'Scottish First Division' : 'Scottish Championship';
}

export const SCOTLAND_CHAMPIONSHIP_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, quantity, champion, runnerUp, thirdPlace]) => {
    const start = Number(season.slice(0, 4));
    const groups = [champion, runnerUp, thirdPlace].map((names) => (names ? names.split('|') : []));
    const displayName = (name: string) => existingAliases[name] ?? name;
    const sharedThird = groups[2].length === 2;
    const sharedChampion = groups[0].length > 1;
    const missing = groups.flatMap((names, index) =>
      names.filter((name) => !existingAliases[name]).map((name) => `${labels[index]}${name}`)
    );
    const specialNotes: Record<string, string> = {
      '1908-09': '拉茨流浪者与Vale of Leven同28分并列亚军，无第三名；亚军沿用现有分值不折半。',
      '1909-10':
        '利斯竞技与拉茨流浪者同33分，未进行争冠附加赛，官方共享冠军，无亚军；各记一次冠军，各分摊一半冠军分。',
      '1914-15':
        '三队同37分，附加赛考登比斯胜利斯竞技1-0、胜圣伯纳德3-1，利斯竞技胜圣伯纳德2-1，按附加赛确定冠亚季军。',
      '1932-33': "参赛数19含中途退出且战绩撤销的Bo'ness。",
      '1972-73':
        '按SPFL官方最终排名，斯特灵阿尔比恩第三、拉茨流浪者第四；不沿用RSSSF该季的错误表顺序。',
      '2002-03': '福尔柯克因球场条件未升级，但仍为本届联赛冠军。',
      '2019-20': '疫情提前结束，官方按场均积分确认最终排名并授冠。',
      '2020-21': '疫情期间缩短为27轮，正式联赛最终前三仍正常计入。'
    };
    return {
      competitionCode: SCOTLAND_CHAMPIONSHIP_CODE,
      name: season,
      season,
      year: start + 1,
      quantity,
      host: '苏格兰，主客场联赛',
      externalUrl: `https://spfl.co.uk/league/championship/archive/${archiveIds[start]}`,
      standingMode: sharedThird
        ? CompetitionEditionStandingMode.DOUBLE_THIRD_PLACE
        : CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: null,
      championShare: sharedChampion ? groups[0].length : null,
      remark: [
        `历史名称：${historicalName(start)}。`,
        groups
          .map(
            (names, index) =>
              `${labels[index]}${names.length ? names.map(displayName).join('、') : '无'}`
          )
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        sharedThird ? '当届两队并列第三，各记一次季军、各分摊一半季军分。' : null,
        season === '1913-14' ? 'Dundee Hibernian为邓迪联前身，按同一俱乐部关联。' : null,
        specialNotes[season],
        '按最终联赛名次记录，升级资格及升级附加赛不改写联赛名次。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: groups.flatMap((names, index) =>
        names.flatMap((name, order) => {
          const clubName = existingAliases[name];
          if (!clubName) return [];
          return [
            {
              clubName,
              placement: placements[index],
              standingOrder: (index === 2 && sharedThird) || names.length > 1 ? order + 1 : 0,
              remark:
                index === 0 && sharedChampion
                  ? '与利斯竞技共享冠军，各分摊一半冠军分；利斯竞技未入库。'
                  : index === 2 && sharedThird
                    ? `与${names
                        .filter((other) => other !== name)
                        .map(displayName)
                        .join('、')}并列第三，各分摊一半季军分。`
                    : index === 1 && names.length > 1
                      ? `与${names
                          .filter((other) => other !== name)
                          .map(displayName)
                          .join('、')}并列亚军。`
                      : `赛季最终${labels[index]}。`
            }
          ];
        })
      )
    };
  }
);

syncExpansionSources({
  patches: SCOTLAND_CHAMPIONSHIP_PATCHES,
  metadata: SCOTLAND_CHAMPIONSHIP_METADATA,
  clubs: SCOTLAND_CHAMPIONSHIP_CLUBS,
  counts: SCOTLAND_CHAMPIONSHIP_EXPECTED_COUNTS
});
