import {
  CHILE_EXPANSION_CLUB_SEEDS,
  CHILE_EXPANSION_SOURCE_NAMES
} from '../../../chile-bosnia-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { SANTIAGO_MORNING_CLUB_SEED } from '../../../chile-morning-club-seed.js';

export const CHILE_PRIMERA_DIVISION_CODE = 'CHILE_PRIMERA_DIVISION';
export const CHILE_PRIMERA_DIVISION_URL = 'https://en.wikipedia.org/wiki/Liga_de_Primera';
export const CHILE_PRIMERA_DIVISION_METADATA: CompetitionDataMetadata = {
  competitionCode: CHILE_PRIMERA_DIVISION_CODE,
  name: '智利足球甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-29',
  sources: [
    { label: '联赛沿革、历届冠军及亚军', url: CHILE_PRIMERA_DIVISION_URL },
    {
      label: 'RSSSF历届冠亚军及1933-2025逐季最终积分榜索引',
      url: 'https://www.rsssf.org/tablesc/chilechamp.html'
    },
    { label: '2026最终积分榜', url: 'https://en.wikipedia.org/wiki/2026_Liga_de_Primera' },
    { label: '1933争冠附加赛，旧开幕杯独立', url: 'https://www.rsssf.org/tablesc/chile33.html' },
    ...[39, 41, 42, 44].map((year) => ({
      label: `19${year}圣地亚哥早晨全国最终名次`,
      url: `https://www.rsssf.org/tablesc/chile${year}.html`
    })),
    { label: '1946最终累计榜，不取第一阶段', url: 'https://www.rsssf.org/tablesc/chile46.html' },
    { label: '1951最终累计及争冠附加赛', url: 'https://www.rsssf.org/tablesc/chile51.html' },
    { label: '1954争冠组累计榜', url: 'https://www.rsssf.org/tablesc/chile54.html' },
    { label: '1970全国最终阶段及争冠附加赛', url: 'https://www.rsssf.org/tablesc/chile70.html' },
    { label: '1984全国最终四队争冠组', url: 'https://www.rsssf.org/tablesc/chilecup84.html' },
    { label: '1997两个短赛及全年累计榜的区别', url: 'https://www.rsssf.org/tablesc/chile97.html' },
    {
      label: '2013-14开幕赛同分附加赛后O’Higgins冠军',
      url: 'https://www.rsssf.org/tablesc/chile2014.html'
    },
    {
      label: '2019提前结束但正式授冠',
      url: 'https://en.wikipedia.org/wiki/2019_Chilean_Primera_Divisi%C3%B3n'
    }
  ],
  notes: [
    '用户本批补齐指定球队后，本赛事关联302条荣誉，109冠108亚85季；球队实体使用用户正式UID，保留既有记录ID及原计分规则。此前批次范围说明为历史记录，以本条及结构化数据为准。',
    '1933至2026共110个授冠届次，17家历史冠军。Liga de Primera、Primera División及Campeonato Nacional统一，不混入早期Campeonato de Apertura杯赛、地区联赛或欧战资格附加赛。',
    '仅关联库内12队及已核最终名次，库外球队不自动新增；19个淘汰赛短赛缺乏明确最终第三名依据，季军留空，不将常规赛第三或半决赛负者自动授季军，dataComplete=false。',
    '1997、2002-2009、2011-2012及2013-14至2016-17每周期两冠，各冠军2分；2013 Transición和2017 Transición为独立过渡周期，各4分，不与相邻跨年周期拼接，不按自然年三冠分摊。次数和亚季分不折减。',
    '2007开幕赛没有争冠淘汰赛，按最终积分榜录前三；其余2002-2009及2011-2012短赛取决赛冠亚军。1984取最终争冠组，1997闭幕赛第三Audax，不取全年累计第三。',
    '2019虽提前结束但正式授冠，保留天主教大学、科洛科洛、巴勒斯坦人最终前三；2020延至2021完赛仍归2020。1970冠军附加赛于1971举行，仍归1970；2013-14开幕赛附加赛O’Higgins胜天主教大学。',
    '国内一级联赛8/3.2/2乘默认质量系数0.5，普通冠亚季4/1.6/1分；仅多冠军周期分摊冠军，无其他频率或规模换算。参赛总数未逐届核准留空，不自动关联球员奖杯。',
    '2026-12-29新增圣地亚哥早晨临时UID9000000011：1942冠军、1939和1941亚军，共3条7.2分；1944全国最终第四，不采用部分球队简介的并列第三说法。现有12队105冠96亚72季共273条589.6分。',
    '原批次六家曾使用临时UID，本次已按用户提供正式UID更新；五家既有球队资料及其他赛事保持，球队详情各短赛合并到同一智利甲赛事。六队在当前已建其他赛事中未查到需要补录的最终获奖名次，智利杯、超级杯、二级联赛不在本批新建。'
  ]
};

export const CHILE_PRIMERA_DIVISION_CLUBS: Array<SeedClub & { uid: string }> = [
  {
    uid: '399',
    name: '科洛科洛',
    englishName: 'Colo-Colo',
    externalUrl: 'https://en.wikipedia.org/wiki/Colo-Colo',
    alias: null,
    countryName: '智利',
    confederationCode: 'CONMEBOL',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '404',
    name: '智利大学',
    englishName: 'Universidad de Chile',
    externalUrl: 'https://en.wikipedia.org/wiki/Universidad_de_Chile',
    alias: null,
    countryName: '智利',
    confederationCode: 'CONMEBOL',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '403',
    name: '天主教大学',
    englishName: 'Universidad Católica',
    externalUrl: 'https://en.wikipedia.org/wiki/Club_Deportivo_Universidad_Cat%C3%B3lica',
    alias: null,
    countryName: '智利',
    confederationCode: 'CONMEBOL',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '104359',
    name: '科布雷罗阿',
    englishName: 'Cobreloa',
    externalUrl: 'https://en.wikipedia.org/wiki/C.D._Cobreloa',
    alias: null,
    countryName: '智利',
    confederationCode: 'CONMEBOL',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '120064',
    name: '西班牙联',
    englishName: 'Unión Española',
    externalUrl: 'https://en.wikipedia.org/wiki/Uni%C3%B3n_Espa%C3%B1ola',
    alias: null,
    countryName: '智利',
    confederationCode: 'CONMEBOL',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '130778',
    name: '奥达克斯意大利人',
    englishName: 'Audax Italiano',
    externalUrl: 'https://en.wikipedia.org/wiki/Audax_Italiano',
    alias: '意大利人竞技',
    countryName: '智利',
    confederationCode: 'CONMEBOL',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '130797',
    name: '麦哲伦',
    englishName: 'Deportes Magallanes',
    externalUrl: 'https://en.wikipedia.org/wiki/Deportes_Magallanes',
    alias: null,
    countryName: '智利',
    confederationCode: 'CONMEBOL',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '130782',
    name: '比尼亚德尔马埃弗顿',
    englishName: 'Everton de Viña del Mar',
    externalUrl: 'https://en.wikipedia.org/wiki/Everton_de_Vi%C3%B1a_del_Mar',
    alias: '埃弗顿（智利）',
    countryName: '智利',
    confederationCode: 'CONMEBOL',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '120921',
    name: '圣地亚哥流浪者',
    englishName: 'Santiago Wanderers',
    externalUrl: 'https://en.wikipedia.org/wiki/Santiago_Wanderers',
    alias: null,
    countryName: '智利',
    confederationCode: 'CONMEBOL',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '104362',
    name: '瓦奇巴托',
    englishName: 'Huachipato',
    externalUrl: 'https://en.wikipedia.org/wiki/Huachipato_FC',
    alias: null,
    countryName: '智利',
    confederationCode: 'CONMEBOL',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '130780',
    name: '巴勒斯坦人',
    englishName: 'Palestino',
    externalUrl: 'https://en.wikipedia.org/wiki/Club_Deportivo_Palestino',
    alias: '帕莱斯蒂诺',
    countryName: '智利',
    confederationCode: 'CONMEBOL',
    exists: true,
    visibleInCatalog: false
  },
  SANTIAGO_MORNING_CLUB_SEED,
  ...CHILE_EXPANSION_CLUB_SEEDS.filter((club) =>
    [
      '科布雷萨尔',
      '奥希金斯',
      '科金博联合',
      '圣费利佩联合',
      '特木科',
      '拉塞雷纳',
      '康塞普西翁大学',
      '伊基克',
      '努布伦斯',
      '塔尔卡流浪者'
    ].includes(club.name)
  )
];
export const CHILE_ADDITIONAL_CLUBS = CHILE_PRIMERA_DIVISION_CLUBS.slice(5);
export const CHILE_PRIMERA_DIVISION_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  科洛科洛: [35, 22, 17],
  智利大学: [18, 10, 17],
  天主教大学: [16, 22, 5],
  科布雷罗阿: [8, 8, 6],
  西班牙联: [7, 10, 7],
  奥达克斯意大利人: [4, 8, 9],
  麦哲伦: [4, 4, 2],
  比尼亚德尔马埃弗顿: [4, 2, 0],
  圣地亚哥流浪者: [3, 4, 3],
  瓦奇巴托: [3, 0, 3],
  巴勒斯坦人: [2, 4, 3],
  圣地亚哥早晨: [1, 2, 0],
  科布雷萨尔: [1, 3, 0],
  奥希金斯: [1, 1, 4],
  科金博联合: [1, 2, 0],
  圣费利佩联合: [1, 0, 0],
  特木科: [0, 0, 1],
  拉塞雷纳: [0, 0, 2],
  康塞普西翁大学: [0, 2, 2],
  伊基克: [0, 1, 2],
  努布伦斯: [0, 1, 0],
  塔尔卡流浪者: [0, 2, 2]
};
export const CHILE_PRIMERA_DIVISION_EXPECTED_SCORES: Record<string, number> = {
  科洛科洛: 172.2,
  智利大学: 91,
  天主教大学: 94.2,
  科布雷罗阿: 44.8,
  西班牙联: 49,
  奥达克斯意大利人: 37.8,
  麦哲伦: 24.4,
  比尼亚德尔马埃弗顿: 17.2,
  圣地亚哥流浪者: 21.4,
  瓦奇巴托: 13,
  巴勒斯坦人: 17.4,
  圣地亚哥早晨: 7.2,
  科布雷萨尔: 6.8,
  奥希金斯: 7.6,
  科金博联合: 7.2,
  圣费利佩联合: 4,
  特木科: 1,
  拉塞雷纳: 2,
  康塞普西翁大学: 5.2,
  伊基克: 3.6,
  努布伦斯: 1.6,
  塔尔卡流浪者: 5.2
};
export const CHILE_PRIMERA_DIVISION_EXPECTED = { editions: 110, standings: 302 };
export const CHILE_PRIMERA_DIVISION_TOTAL_SCORE = 633.8;

// 冠亚军取总表与决赛结果，季军逐季取最终全国榜；null不推定名次。
export const CHILE_PRIMERA_DIVISION_PODIUMS: Array<[string, string, string, string | null]> = [
  ['1933', 'Magallanes', 'Colo Colo', 'Badminton'],
  ['1934', 'Magallanes', 'Audax Italiano', 'Colo Colo'],
  ['1935', 'Magallanes', 'Audax Italiano', 'Badminton'],
  ['1936', 'Audax Italiano', 'Magallanes', 'Colo Colo'],
  ['1937', 'Colo Colo', 'Magallanes', 'Unión Española'],
  ['1938', 'Magallanes', 'Audax Italiano', 'Colo Colo'],
  ['1939', 'Colo Colo', 'Santiago Morning', 'Audax Italiano'],
  ['1940', 'Universidad de Chile', 'Audax Italiano', 'Santiago N. Juventus'],
  ['1941', 'Colo Colo', 'Santiago Morning', 'Audax Italiano'],
  ['1942', 'Santiago Morning', 'Magallanes', 'Colo Colo'],
  ['1943', 'Unión Española', 'Colo Colo', 'Magallanes'],
  ['1944', 'Colo Colo', 'Audax Italiano', 'Magallanes'],
  ['1945', 'Green Cross', 'Unión Española', 'Universidad de Chile'],
  ['1946', 'Audax Italiano', 'Magallanes', 'Universidad de Chile'],
  ['1947', 'Colo Colo', 'Audax Italiano', 'Universidad de Chile'],
  ['1948', 'Audax Italiano', 'Unión Española', 'Colo Colo'],
  ['1949', 'Universidad Católica', 'Santiago Wanderers', 'Audax Italiano'],
  ['1950', 'Everton', 'Unión Española', 'Colo Colo'],
  ['1951', 'Unión Española', 'Audax Italiano', 'Colo Colo'],
  ['1952', 'Everton', 'Colo Colo', 'Ferrobádminton'],
  ['1953', 'Colo Colo', 'Palestino', 'Audax Italiano'],
  ['1954', 'Universidad Católica', 'Colo Colo', 'Audax Italiano'],
  ['1955', 'Palestino', 'Colo Colo', 'Universidad de Chile'],
  ['1956', 'Colo Colo', 'Santiago Wanderers', 'Rangers'],
  ['1957', 'Audax Italiano', 'Universidad de Chile', 'Palestino'],
  ['1958', 'Santiago Wanderers', 'Colo Colo', 'La Serena'],
  ['1959', 'Universidad de Chile', 'Colo Colo', 'Santiago Wanderers'],
  ['1960', 'Colo Colo', 'Santiago Wanderers', 'Universidad de Chile'],
  ['1961', 'Universidad Católica', 'Universidad de Chile', 'Colo Colo'],
  ['1962', 'Universidad de Chile', 'Universidad Católica', 'Colo Colo'],
  ['1963', 'Colo Colo', 'Universidad de Chile', 'La Serena'],
  ['1964', 'Universidad de Chile', 'Universidad Católica', 'Santiago Wanderers'],
  ['1965', 'Universidad de Chile', 'Universidad Católica', 'Rangers'],
  ['1966', 'Universidad Católica', 'Colo Colo', 'Santiago Wanderers'],
  ['1967', 'Universidad de Chile', 'Universidad Católica', 'Colo Colo'],
  ['1968', 'Santiago Wanderers', 'Universidad Católica', 'Universidad de Chile'],
  ['1969', 'Universidad de Chile', 'Rangers', 'Green Cross-Temuco'],
  ['1970', 'Colo Colo', 'Unión Española', 'Universidad de Chile'],
  ['1971', 'Unión San Felipe', 'Universidad de Chile', 'Unión Española'],
  ['1972', 'Colo Colo', 'Unión Española', 'Universidad de Chile'],
  ['1973', 'Unión Española', 'Colo Colo', 'Huachipato'],
  ['1974', 'Huachipato', 'Palestino', 'Colo Colo'],
  ['1975', 'Unión Española', 'Deportes Concepción', 'Huachipato'],
  ['1976', 'Everton', 'Unión Española', 'Universidad de Chile'],
  ['1977', 'Unión Española', 'Everton', 'Palestino'],
  ['1978', 'Palestino', 'Cobreloa', "O'Higgins"],
  ['1979', 'Colo Colo', 'Cobreloa', 'Unión Española'],
  ['1980', 'Cobreloa', 'Universidad de Chile', 'Colo Colo'],
  ['1981', 'Colo Colo', 'Cobreloa', 'Universidad de Chile'],
  ['1982', 'Cobreloa', 'Colo Colo', 'Universidad de Chile'],
  ['1983', 'Colo Colo', 'Cobreloa', 'Universidad de Chile'],
  ['1984', 'Universidad Católica', 'Cobresal', 'Unión Española'],
  ['1985', 'Cobreloa', 'Everton', 'Colo Colo'],
  ['1986', 'Colo Colo', 'Palestino', 'Cobreloa'],
  ['1987', 'Universidad Católica', 'Colo Colo', 'Cobreloa'],
  ['1988', 'Cobreloa', 'Cobresal', 'Deportes Iquique'],
  ['1989', 'Colo Colo', 'Universidad Católica', 'Cobreloa'],
  ['1990', 'Colo Colo', 'Universidad Católica', 'Unión Española'],
  ['1991', 'Colo Colo', 'Coquimbo Unido', 'Universidad Católica'],
  ['1992', 'Cobreloa', 'Colo Colo', 'Universidad Católica'],
  ['1993', 'Colo Colo', 'Cobreloa', 'Universidad Católica'],
  ['1994', 'Universidad de Chile', 'Universidad Católica', "O'higgins"],
  ['1995', 'Universidad de Chile', 'Universidad Católica', 'Colo Colo'],
  ['1996', 'Colo Colo', 'Universidad Católica', 'Cobreloa'],
  ['1997 Apertura', 'Universidad Católica', 'Colo Colo', 'Universidad de Chile'],
  ['1997 Clausura', 'Colo Colo', 'Universidad Católica', 'Audax Italiano'],
  ['1998', 'Colo Colo', 'Universidad de Chile', 'Universidad Católica'],
  ['1999', 'Universidad de Chile', 'Universidad Católica', 'Cobreloa'],
  ['2000', 'Universidad de Chile', 'Cobreloa', 'Colo Colo'],
  ['2001', 'Santiago Wanderers', 'Universidad Católica', 'Universidad de Chile'],
  ['2002 Apertura', 'Universidad Católica', 'Rangers', null],
  ['2002 Clausura', 'Colo Colo', 'Universidad Católica', null],
  ['2003 Apertura', 'Cobreloa', 'Colo Colo', null],
  ['2003 Clausura', 'Cobreloa', 'Colo Colo', null],
  ['2004 Apertura', 'Universidad de Chile', 'Cobreloa', null],
  ['2004 Clausura', 'Cobreloa', 'Unión Española', null],
  ['2005 Apertura', 'Unión Española', 'Coquimbo Unido', null],
  ['2005 Clausura', 'Universidad Católica', 'Universidad de Chile', null],
  ['2006 Apertura', 'Colo Colo', 'Universidad de Chile', null],
  ['2006 Clausura', 'Colo Colo', 'Audax Italiano', null],
  ['2007 Apertura', 'Colo Colo', 'Universidad Católica', 'Audax Italiano'],
  ['2007 Clausura', 'Colo Colo', 'Universidad de Concepción', null],
  ['2008 Apertura', 'Everton', 'Colo Colo', null],
  ['2008 Clausura', 'Colo Colo', 'Palestino', null],
  ['2009 Apertura', 'Universidad de Chile', 'Unión Española', null],
  ['2009 Clausura', 'Colo Colo', 'Universidad Católica', null],
  ['2010', 'Universidad Católica', 'Colo Colo', 'Audax Italiano'],
  ['2011 Apertura', 'Universidad de Chile', 'Universidad Católica', null],
  ['2011 Clausura', 'Universidad de Chile', 'Cobreloa', null],
  ['2012 Apertura', 'Universidad de Chile', "O'Higgins", null],
  ['2012 Clausura', 'Huachipato', 'Unión Española', null],
  ['2013 Transición', 'Unión Española', 'Universidad Católica', 'Cobreloa'],
  ['2013-14 Apertura', "O'Higgins", 'Universidad Católica', 'Unión Española'],
  ['2013-14 Clausura', 'Colo Colo', 'Universidad Católica', "O'Higgins"],
  ['2014-15 Apertura', 'Universidad de Chile', 'Santiago Wanderers', 'Colo Colo'],
  ['2014-15 Clausura', 'Cobresal', 'Colo Colo', 'Huachipato'],
  ['2015-16 Apertura', 'Colo Colo', 'Universidad Católica', 'Universidad de Concepción'],
  ['2015-16 Clausura', 'Universidad Católica', 'Colo Colo', "O'Higgins"],
  ['2016-17 Apertura', 'Universidad Católica', 'Deportes Iquique', 'Unión Española'],
  ['2016-17 Clausura', 'Universidad de Chile', 'Colo Colo', 'Universidad de Concepción'],
  ['2017 Transición', 'Colo Colo', 'Unión Española', 'Universidad de Chile'],
  ['2018', 'Universidad Católica', 'Universidad de Concepción', 'Universidad de Chile'],
  ['2019', 'Universidad Católica', 'Colo Colo', 'Palestino'],
  ['2020', 'Universidad Católica', 'Unión La Calera', 'Universidad de Chile'],
  ['2021', 'Universidad Católica', 'Colo Colo', 'Audax Italiano'],
  ['2022', 'Colo Colo', 'Ñublense', 'Provincial Curicó Unido'],
  ['2023', 'Huachipato', 'Cobresal', 'Colo Colo'],
  ['2024', 'Colo Colo', 'Universidad de Chile', 'Deportes Iquique'],
  ['2025', 'Coquimbo Unido', 'Universidad Católica', "O'Higgins"],
  ['2026', 'Colo Colo', 'Universidad de Chile', 'Universidad Católica']
];

const sourceNames: Record<string, string> = {
  ...CHILE_EXPANSION_SOURCE_NAMES,
  'Colo Colo': '科洛科洛',
  'Universidad de Chile': '智利大学',
  'Universidad Católica': '天主教大学',
  Cobreloa: '科布雷罗阿',
  'Unión Española': '西班牙联',
  'Audax Italiano': '奥达克斯意大利人',
  Magallanes: '麦哲伦',
  Everton: '比尼亚德尔马埃弗顿',
  'Santiago Wanderers': '圣地亚哥流浪者',
  Huachipato: '瓦奇巴托',
  Palestino: '巴勒斯坦人',
  'Santiago Morning': '圣地亚哥早晨'
};
const specialNotes: Record<string, string> = {
  '1933': 'Magallanes争冠附加赛2-1 Colo Colo；开幕杯冠军不混入联赛。',
  '1946': '采用争冠阶段后的累计最终榜，非第一阶段Magallanes榜首。',
  '1951': '采用累计最终榜和争冠附加赛，Unión Española冠军、Audax亚军、Colo Colo第三。',
  '1954': '采用争冠阶段累计最终榜，Audax第三，不取预赛Santiago Wanderers第三。',
  '1968': '全国最终争冠阶段名次，地区及预赛不重复计入。',
  '1969': '采用全国最终争冠组，非地区预赛。',
  '1970':
    '最终争冠组后1971年1月附加赛Colo Colo 2-1 Unión Española；U. de Chile第三，仍归1970赛季。',
  '1984': '全国Final Playoff：天主教大学冠军、Cobresal亚军、西班牙联第三；不取南北分区预赛。',
  '1986': 'Colo Colo与Palestino同分后附加赛2-0夺冠，Cobreloa第三。',
  '1997 Apertura': '天主教大学与Colo Colo同分，附加赛后天主教大学冠军；U. de Chile第三。',
  '1997 Clausura': '闭幕赛独立最终榜第三Audax，全年累计榜第三U. de Chile不另计。',
  '1999': '采用最终争冠组累计榜，非首阶段；最终前三与首阶段一致。',
  '2007 Apertura': '本届仅循环赛，无争冠淘汰赛，Colo Colo、天主教大学、Audax为最终前三。',
  '2013-14 Apertura':
    '同分附加赛O’Higgins 1-0天主教大学；西班牙联第三，不按附加赛前行序倒置冠亚军。',
  '2019':
    '因社会动荡提前结束，天主教大学正式获授冠军；按保留最终积分榜录Colo Colo第二、Palestino第三。',
  '2020': '因疫情延期至2021完赛，仍归2020，不能重复建立2020-21。',
  '2026': '按2026年12月14日完赛后的最终榜，Colo Colo冠军、U. de Chile亚军、天主教大学第三。'
};
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];
function sourceUrl(season: string) {
  const start = Number(season.slice(0, 4));
  if (start === 2026) return 'https://en.wikipedia.org/wiki/2026_Liga_de_Primera';
  const year = season.includes('-') ? start + 1 : start;
  const suffix = [1984, 1985, 1986].includes(year)
    ? `cup${String(year).slice(-2)}`
    : year < 2010
      ? String(year).slice(-2)
      : String(year);
  return `https://www.rsssf.org/tablesc/chile${season === '2017 Transición' ? '2017a' : suffix}.html`;
}
export const CHILE_PRIMERA_DIVISION_PATCHES: SeedCompetitionPatch[] =
  CHILE_PRIMERA_DIVISION_PODIUMS.map(([season, ...names]) => {
    const short = /Apertura|Clausura/.test(season);
    const cycle = season.split(' ')[0];
    const start = Number(season.slice(0, 4));
    const year = season.includes('-') && season.endsWith('Clausura') ? start + 1 : start;
    const missing = names.flatMap((name, i) =>
      name && !sourceNames[name] ? [`${labels[i]}${name}`] : []
    );
    return {
      competitionCode: CHILE_PRIMERA_DIVISION_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: '智利',
      externalUrl: sourceUrl(season),
      standingMode: names[2]
        ? CompetitionEditionStandingMode.LEAGUE_TOP_THREE
        : CompetitionEditionStandingMode.FINAL_ONLY,
      includeInStats: true,
      championShare: short ? 2 : null,
      championGroupKey: short ? `${CHILE_PRIMERA_DIVISION_CODE}:${cycle}` : null,
      remark: [
        names
          .flatMap((name, i) =>
            name ? [`最终${labels[i]}${sourceNames[name] ?? name}（${name}）`] : []
          )
          .join('，') + '。',
        missing.length ? `库外已核名次留空：${missing.join('、')}。` : null,
        !names[2] ? '争冠淘汰赛无已核第三名，季军留空，不从常规赛或半决赛负者推定。' : null,
        short ? `${cycle}周期两个官方冠军，各按1/2计分，次数及亚季分不折减。` : null,
        specialNotes[season]
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, i) =>
        name && sourceNames[name]
          ? [
              {
                placement: placements[i],
                clubName: sourceNames[name],
                remark: `全国最终${labels[i]}；来源球队${name}。`
              }
            ]
          : []
      )
    };
  });
