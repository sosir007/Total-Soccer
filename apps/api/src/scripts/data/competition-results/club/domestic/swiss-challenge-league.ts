import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SWISS_CHALLENGE_LEAGUE_CODE = 'SWISS_CHALLENGE_LEAGUE';
export const SWISS_CHALLENGE_LEAGUE_URL = 'https://en.wikipedia.org/wiki/Swiss_Challenge_League';
export const SWISS_CHALLENGE_LEAGUE_WINNERS_URL = 'https://www.rsssf.org/tablesz/zwit2champ.html';
export const SWISS_CHALLENGE_LEAGUE_TABLES_URL = 'https://www.rsssf.org/tablesz/zwithist.html';

export const SWISS_CHALLENGE_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: SWISS_CHALLENGE_LEAGUE_CODE,
  name: '瑞士足球挑战联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '瑞士挑战联赛沿革与赛制', url: SWISS_CHALLENGE_LEAGUE_URL },
    { label: 'RSSSF瑞士第二级别历届冠军', url: SWISS_CHALLENGE_LEAGUE_WINNERS_URL },
    { label: 'RSSSF瑞士1930-2000最终积分榜', url: SWISS_CHALLENGE_LEAGUE_TABLES_URL }
  ],
  notes: [
    '本批128个赛季档案、135个届次（含1930-31无冠档案和7个双区赛季），关联库内20队70冠47亚40季共157条，按现行规则合计96.8分。',
    '1898-99至2025-26统一维护Serie B、Serie Promotion、1. Liga、Nationalliga B和Challenge League历史；1930-31没有最终决赛，保留赛季但不录冠军。',
    '本批只关联当前库内20家俱乐部；库外球队和列支敦士登瓦杜兹保留在赛季备注中，不临时创建球队。',
    '冠军沿用RSSSF二级联赛历届索引：1987-88至1993-94东、西（含南/东）区分别建档，使用同季championGroupKey与championShare=2；1995-96至2002-03索引明确为LNB Qualifications，冠军备注标明资格赛阶段，不将混合升降级组另计冠军。该时期亚季军不由预赛、保级组或混合附加赛推定。',
    '1944-45至1986-87及2003-04起按二级联赛最终积分榜记录冠亚季；更早赛季有全国决赛时以决赛结果为准，地区名次不充当全国名次。1939-40战时冠军照RSSSF保留；没有升级不等于没有冠军。',
    '二队、已消失且未确认承继的同城队不归母队或现代同名队；Cantonal Neuchâtel不自动计入纳沙泰尔萨马克斯，Collège Cantonal Lausanne不自动计入洛桑体育。',
    '国内二级联赛基础冠亚季2/0.8/0.5，瑞士默认质量系数0.5，实际为1/0.4/0.25分。资料不完整，dataComplete=false。'
  ]
};

export const SWISS_CHALLENGE_LEAGUE_CLUBS: SeedClub[] = [
  { uid: '1847', name: '伯尔尼年轻人', countryName: '瑞士' },
  { uid: '1851', name: '卢塞恩', countryName: '瑞士' },
  { uid: '1858', name: '塞尔维特', countryName: '瑞士' },
  { uid: '1849', name: '巴塞尔', countryName: '瑞士' },
  { uid: '1856', name: '洛桑体育', countryName: '瑞士' },
  { uid: '1857', name: '纳沙泰尔萨马克斯', countryName: '瑞士' },
  { uid: '1855', name: '草蜢', countryName: '瑞士' },
  { uid: '1852', name: '锡永', countryName: '瑞士' },
  { uid: '1848', name: '阿劳', countryName: '瑞士' },
  { uid: '1854', name: '苏黎世', countryName: '瑞士' },
  { uid: '1853', name: '圣加仑', countryName: '瑞士' },
  { uid: '1850', name: '卢加诺', countryName: '瑞士' },
  { uid: '137909', name: '拉夏德芳', countryName: '瑞士' },
  { uid: '1200101', name: '温特图尔', countryName: '瑞士' },
  { uid: '137924', name: '比尔', countryName: '瑞士' },
  { uid: '1101431', name: '贝林佐纳', countryName: '瑞士' },
  { uid: '5727277', name: '布吕尔', countryName: '瑞士' },
  { uid: '5724406', name: '格伦兴', countryName: '瑞士' },
  { uid: '137936', name: '基亚索', countryName: '瑞士' },
  { uid: '514173', name: '图恩', countryName: '瑞士' }
];

const HISTORICAL_CHAMPIONS: Array<[string, string]> = [
  ['1898-99', 'Collège Cantonal FC Lausanne'],
  ['1899-00', 'FC Winterthur'],
  ['1900-01', 'Fortuna Basel'],
  ['1901-02', 'Grasshopper Club Zürich II'],
  ['1902-03', 'FC Zürich II'],
  ['1903-04', 'Grasshopper Club Zürich II'],
  ['1904-05', 'FC Vignoble Neuchâtel'],
  ['1905-06', 'Montriond II'],
  ['1906-07', 'FC Baden'],
  ['1907-08', 'FC La Chaux-de-Fonds II'],
  ['1908-09', 'Etoile La Chaux-de-Fonds II'],
  ['1909-10', 'FC Brühl St.Gallen'],
  ['1910-11', 'FC Nordstern Basel'],
  ['1911-12', 'FC Concordia Basel'],
  ['1912-13', 'Blue Stars Zürich'],
  ['1913-14', 'FC Veltheim'],
  ['1914-15', 'Athlétique Genève'],
  ['1915-16', 'FC Neumünster ZH'],
  ['1916-17', 'FC Neumünster ZH'],
  ['1917-18', 'FC Luzern'],
  ['1918-19', 'Servette FC Genève'],
  ['1919-20', 'FC Nordstern Basel II'],
  ['1920-21', 'FC Solothurn'],
  ['1921-22', 'FC Concordia Basel'],
  ['1922-23', 'SC Veltheim'],
  ['1923-24', 'FC Forward Morges'],
  ['1924-25', 'FC Biel/Bienne'],
  ['1925-26', 'FC Black Stars Basel'],
  ['1926-27', 'BSC Young Boys II'],
  ['1927-28', 'FC Luzern'],
  ['1928-29', 'FC Töss'],
  ['1929-30', 'FC Locarno'],
  ['1931-32', 'Lausanne Sports'],
  ['1932-33', 'FC Bern'],
  ['1933-34', 'FC Kreuzlingen'],
  ['1934-35', 'FC St. Gallen'],
  ['1935-36', 'FC Luzern'],
  ['1936-37', 'FC Grenchen'],
  ['1937-38', 'FC La Chaux-de-Fonds'],
  ['1938-39', 'FC St. Gallen'],
  ['1939-40', 'FC Basel'],
  ['1940-41', 'FC Zürich'],
  ['1941-42', 'FC Basel'],
  ['1942-43', 'FC La Chaux-de-Fonds'],
  ['1943-44', 'AC Bellinzona'],
  ['1994-95', 'Yverdon-Sport FC'],
  ['1995-96', 'SC Kriens'],
  ['1996-97', 'Etoile Carouge FC'],
  ['1997-98', 'BSC Young Boys'],
  ['1998-99', 'FC Wil 1900'],
  ['1999-00', 'AC Bellinzona'],
  ['2000-01', 'BSC Young Boys'],
  ['2001-02', 'FC Wil 1900'],
  ['2002-03', 'FC Vaduz (Liechtenstein)']
];

const GROUP_CHAMPIONS: Record<string, string[]> = {
  '1987-88': ['FC Lugano', 'Etoile Carouge FC'],
  '1988-89': ['FC Basel', 'Yverdon-Sport FC'],
  '1989-90': ['FC Baden', 'FC Fribourg'],
  '1990-91': ['FC Locarno', 'Yverdon-Sport FC'],
  '1991-92': ['FC Schaffhausen', 'FC Basel'],
  '1992-93': ['FC Luzern', 'Yverdon-Sport FC'],
  '1993-94': ['FC Schaffhausen', 'Etoile Carouge FC']
};

const HISTORICAL_TOP_THREE: Array<[string, string[]]> = [
  ['1944-45', ['FC Locarno', 'FC Bern', 'FC Aarau']],
  ['1945-46', ['FC Basel', 'Urania Genève-Sports', 'FC St.-Gallen']],
  ['1946-47', ['FC Zürich', 'FC La Chaux-de-Fonds', 'FC Aarau']],
  ['1947-48', ['Urania Genève Sport', 'FC Chiasso', 'FC Fribourg']],
  ['1948-49', ['FC St. Gallen', 'FC Bern', 'BSC Young Boys Bern']],
  ['1949-50', ['Cantonal Neuchâtel', 'BSC Young Boys Bern', 'Grasshopper Club Zürich']],
  ['1950-51', ['Grasshopper Club Zürich', 'FC Bern', 'Etoile La Chaux-de-Fonds']],
  ['1951-52', ['FC Fribourg', 'FC Grenchen', 'SC Zug']],
  ['1952-53', ['FC Luzern', 'FC Biel-Bienne', 'FC Malley']],
  ['1953-54', ['FC Lugano', 'FC Thun', 'FC Malley']],
  ['1954-55', ['Urania Genève Sport', 'FC Schaffhausen', 'FC Biel-Bienne']],
  ['1955-56', ['FC Winterthur', 'Young Fellows Zürich', 'FC Luzern']],
  ['1956-57', ['FC Biel/Bienne', 'FC Grenchen', 'FC Fribourg']],
  ['1957-58', ['FC Zürich', 'FC Luzern', 'Cantonal Neuchâtel']],
  ['1958-59', ['FC Winterthur', 'FC Biel/Bienne', 'Cantonal Neuchâtel']],
  ['1959-60', ['Young Fellows Zürich', 'FC Fribourg', 'FC Brühl']],
  ['1960-61', ['FC Lugano', 'FC Schaffhausen', 'AC Bellinzona']],
  ['1961-62', ['FC Chiasso', 'FC Sion', 'FC Winterthur']],
  ['1962-63', ['FC Schaffhausen', 'Cantonal Neuchâtel', 'FC Winterthur']],
  ['1963-64', ['FC Lugano', 'AC Bellinzona', 'FC Thun']],
  ['1964-65', ['Urania Genève Sport', 'Young Fellows Zürich', 'FC Thun']],
  ['1965-66', ['FC Winterthur', 'FC Moutier', 'Brühl St.-Gallen']],
  ['1966-67', ['FC Luzern', 'AC Bellinzona', 'FC Wettingen']],
  ['1967-68', ['FC Winterthur', 'FC St.-Gallen', 'FC Aarau']],
  ['1968-69', ['FC Wettingen', 'FC Fribourg', 'Brühl St.-Gallen']],
  ['1969-70', ['FC Sion', 'FC Luzern', 'FC Grenchen']],
  ['1970-71', ['FC St.-Gallen', 'FC Grenchen', 'Neuchâtel Xamax FC']],
  ['1971-72', ['FC Chiasso', 'FC Fribourg', 'Neuchâtel Xamax FC']],
  ['1972-73', ['Neuchâtel Xamax FC', 'CS Chênois', 'FC Luzern']],
  ['1973-74', ['FC Luzern', 'Vevey-Sports', 'FC Grenchen']],
  ['1974-75', ['FC Biel-Bienne', 'FC La Chaux-de-Fonds', 'FC Chiasso']],
  ['1975-76', ['AC Bellinzona', 'FC Luzern', 'Etoile Carouge FC']],
  ['1976-77', ['Etoile Carouge FC', 'Young Fellows Zürich', 'FC Nordstern Basel']],
  ['1977-78', ['FC Nordstern Basel', 'FC Chiasso', 'FC Lugano']],
  ['1978-79', ['FC La Chaux-de-Fonds', 'FC Luzern', 'FC Lugano']],
  ['1979-80', ['AC Bellinzona', 'FC Nordstern Basel', 'FC Winterthur']],
  ['1980-81', ['Vevey-Sports', 'FC Aarau', 'FC Bulle']],
  ['1981-82', ['FC Winterthur', 'FC Wettingen', 'CS Chênois']],
  ['1982-83', ['FC La Chaux-de-Fonds', 'FC Chiasso', 'CS Chênois']],
  ['1983-84', ['SC Zug', 'FC Winterthur', 'FC Lugano']],
  ['1984-85', ['FC Grenchen', 'FC Baden', 'Etoile Carouge FC']],
  ['1985-86', ['FC Locarno', 'AC Bellinzona', 'FC Lugano']],
  ['1986-87', ['FC Grenchen', 'FC Lugano', 'FC Bulle']]
];

const MODERN_TOP_THREE: Array<[string, string[]]> = [
  ['2003-04', ['FC Schaffhausen', 'FC Vaduz', 'FC Chiasso']],
  ['2004-05', ['Yverdon-Sport FC', 'FC Vaduz', 'FC Sion']],
  ['2005-06', ['FC Luzern', 'FC Sion', 'FC Lausanne-Sport']],
  ['2006-07', ['Neuchâtel Xamax FC', 'AC Bellinzona', 'SC Kriens']],
  ['2007-08', ['FC Vaduz', 'AC Bellinzona', 'FC Wil']],
  ['2008-09', ['FC Sankt Gallen', 'FC Lugano', 'FC Wil']],
  ['2009-10', ['FC Thun', 'FC Lugano', 'FC Winterthur']],
  ['2010-11', ['FC Lausanne-Sport', 'Servette FC', 'FC Lugano']],
  ['2011-12', ['FC Sankt Gallen', 'FC Aarau', 'AC Bellinzona']],
  ['2012-13', ['FC Aarau', 'AC Bellinzona', 'FC Winterthur']],
  ['2013-14', ['FC Vaduz', 'FC Lugano', 'FC Wil']],
  ['2014-15', ['FC Lugano', 'Servette FC (Genève)', 'FC Wohlen']],
  ['2015-16', ['FC Lausanne-Sport', 'Neuchâtel Xamax FCS', 'FC Wil']],
  ['2016-17', ['FC Zürich', 'Neuchâtel Xamax FCS', 'Servette FC (Genève)']],
  ['2017-18', ['Neuchâtel Xamax FCS', 'FC Schaffhausen', 'Servette FC (Genève)']],
  ['2018-19', ['Servette FC (Genève)', 'FC Aarau', 'FC Lausanne-Sport']],
  ['2019-20', ['FC Lausanne-Sport', 'FC Vaduz', 'Grasshopper-Club Zürich']],
  ['2020-21', ['Grasshopper-Club Zürich', 'FC Thun', 'FC Stade Lausanne-Ouchy']],
  ['2021-22', ['FC Winterthur', 'FC Schaffhausen', 'FC Aarau']],
  ['2022-23', ['Yverdon Sport FC', 'FC Lausanne-Sport', 'FC Stade Lausanne-Ouchy']],
  ['2023-24', ['FC Sion', 'FC Thun', 'FC Vaduz']],
  ['2024-25', ['FC Thun Berner Oberland', 'FC Aarau', 'Etoile Carouge']],
  ['2025-26', ['FC Vaduz', 'FC Aarau', 'Yverdon Sport FC']]
];

const ALIASES: Record<string, string> = {
  'FC Thun': '图恩',
  'FC Thun Berner Oberland': '图恩',
  'FC Basel': '巴塞尔',
  'FC Winterthur': '温特图尔',
  'FC Brühl St.Gallen': '布吕尔',
  'FC Brühl': '布吕尔',
  'FC Brühl St.-Gallen': '布吕尔',
  'Brühl St.-Gallen': '布吕尔',
  'FC Luzern': '卢塞恩',
  'Servette FC Genève': '塞尔维特',
  'Servette FC': '塞尔维特',
  'Servette FC (Genève)': '塞尔维特',
  'FC Biel/Bienne': '比尔',
  'FC Biel-Bienne': '比尔',
  'FC Biel': '比尔',
  'Lausanne Sports': '洛桑体育',
  'FC Lausanne-Sport': '洛桑体育',
  'FC Lausanne-Sports': '洛桑体育',
  'FC Sankt Gallen': '圣加仑',
  'FC St. Gallen': '圣加仑',
  'FC St.-Gallen': '圣加仑',
  'FC St.Gallen': '圣加仑',
  'FC Sankt-Gallen': '圣加仑',
  'FC Grenchen': '格伦兴',
  'FC La Chaux-de-Fonds': '拉夏德芳',
  'FC Zürich': '苏黎世',
  'Grasshopper Club Zürich': '草蜢',
  'Grasshopper-Club Zürich': '草蜢',
  'FC Lugano': '卢加诺',
  'AC Lugano': '卢加诺',
  'FC Chiasso': '基亚索',
  'Neuchâtel Xamax FC': '纳沙泰尔萨马克斯',
  'Neuchâtel Xamax FCS': '纳沙泰尔萨马克斯',
  'AC Bellinzona': '贝林佐纳',
  'FC Sion': '锡永',
  'FC Aarau': '阿劳',
  'BSC Young Boys Bern': '伯尔尼年轻人',
  'BSC Young Boys': '伯尔尼年轻人'
};

const PLACEMENTS = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];

function seasonYear(season: string) {
  return Number(season.slice(0, 4)) + 1;
}

function sourceUrl(season: string) {
  const year = seasonYear(season);
  if (year >= 2004 || (year >= 2001 && year <= 2003))
    return `https://www.rsssf.org/tablesz/zwit${year < 2010 ? String(year).slice(-2) : year}.html`;
  return year >= 1933 ? SWISS_CHALLENGE_LEAGUE_TABLES_URL : SWISS_CHALLENGE_LEAGUE_WINNERS_URL;
}

function mapClub(name: string) {
  return ALIASES[name];
}

function buildRemark(sourceNames: Array<string | null>, grouped = false, note = '') {
  const missing = sourceNames.filter((name) => name && !mapClub(name));
  return [
    sourceNames.length
      ? `来源名次：${sourceNames.flatMap((name, index) => (name ? [`${['冠军', '亚军', '季军'][index]} ${name}`] : [])).join('；')}。`
      : null,
    missing.length ? `库外或未建立的球队留空：${missing.join('、')}。` : null,
    grouped ? '本届为分组冠军，各组各记一次冠军，冠军分按1/2计，不重复录入升级附加赛。' : null,
    note || null
  ]
    .filter(Boolean)
    .join(' ');
}

function buildPatch(
  season: string,
  sourceNames: Array<string | null>,
  options: { group?: string; noFinal?: boolean; note?: string } = {}
): SeedCompetitionPatch {
  const standings = sourceNames.flatMap((sourceName, index) => {
    const clubName = sourceName ? mapClub(sourceName) : undefined;
    return clubName
      ? [
          {
            placement: PLACEMENTS[index],
            clubName,
            remark: `来源名：${sourceName}。${options.group ? '同季分组冠军，冠军分按1/2计。' : ''}${Number(season.slice(0, 4)) >= 1995 && Number(season.slice(0, 4)) <= 2002 ? 'RSSSF历届索引收录的LNB资格赛阶段第一，不是混合升降级组冠军。' : ''}`
          }
        ]
      : [];
  });
  return {
    competitionCode: SWISS_CHALLENGE_LEAGUE_CODE,
    name: `${season}${options.group ? ` ${options.group}` : ''}`,
    season,
    year: seasonYear(season),
    quantity: null,
    host: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: options.group ? `${SWISS_CHALLENGE_LEAGUE_CODE}:${season}` : null,
    championShare: options.group ? 2 : null,
    externalUrl: sourceUrl(season),
    remark: options.noFinal
      ? '1930-31没有最终决赛，RSSSF未列二级联赛全国冠军，本赛季不录名次。'
      : buildRemark(sourceNames, Boolean(options.group), options.note),
    standings
  };
}

const HISTORICAL_BY_SEASON = new Map(HISTORICAL_CHAMPIONS);
const HISTORICAL_TOP_THREE_BY_SEASON = new Map(HISTORICAL_TOP_THREE);
const MODERN_TOP_THREE_BY_SEASON = new Map(MODERN_TOP_THREE);
const SEASONS = Array.from({ length: 128 }, (_, index) => {
  const start = 1898 + index;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
});

const EARLY_FINALS: Record<string, Array<string | null>> = {
  '1932-33': ['FC Bern', 'FC Locarno'],
  '1933-34': ['FC Kreuzlingen', 'Etoile Carouge FC'],
  '1934-35': ['FC St. Gallen', 'FC Aarau'],
  '1935-36': ['FC Luzern', 'FC Grenchen'],
  '1936-37': ['FC Grenchen', 'FC Zürich'],
  '1937-38': ['FC La Chaux-de-Fonds', 'FC St. Gallen'],
  '1938-39': ['FC St. Gallen', 'Cantonal Neuchâtel'],
  '1939-40': ['FC Basel', 'FC Fribourg'],
  '1940-41': ['FC Zürich', 'Cantonal Neuchâtel', 'FC Basel'],
  '1941-42': ['FC Basel', 'FC Bern'],
  '1942-43': ['FC La Chaux-de-Fonds', 'AC Bellinzona'],
  '1943-44': ['AC Bellinzona', 'CS International Genève']
};

export const SWISS_CHALLENGE_LEAGUE_PATCHES: SeedCompetitionPatch[] = SEASONS.flatMap((season) => {
  if (season === '1930-31') return [buildPatch(season, [], { noFinal: true })];
  const grouped = GROUP_CHAMPIONS[season];
  if (grouped)
    return grouped.map((champion, index) =>
      buildPatch(season, [champion], {
        group:
          index === 1 ? '西区' : season === '1990-91' || season === '1991-92' ? '南／东区' : '东区',
        note: '依据RSSSF历届二级联赛冠军索引保留该组资格赛第一；不从其他阶段推定亚季军。'
      })
    );
  const topThree =
    HISTORICAL_TOP_THREE_BY_SEASON.get(season) ??
    MODERN_TOP_THREE_BY_SEASON.get(season) ??
    EARLY_FINALS[season];
  if (topThree) return buildPatch(season, topThree);
  const champion = HISTORICAL_BY_SEASON.get(season);
  if (!champion) throw new Error(`瑞士第二级别赛季资料缺失：${season}`);
  return buildPatch(season, [champion], {
    note:
      Number(season.slice(0, 4)) >= 1995 && Number(season.slice(0, 4)) <= 2002
        ? '沿用RSSSF二级冠军索引收录LNB资格赛第一；亚季军未确认，不将一、二级混合升降级组或保级组排名当成二级联赛最终名次。'
        : '本届只确认冠军，未核实的全国亚季军留空，不以地区名次替代。'
  });
});

export const SWISS_CHALLENGE_LEAGUE_EXPECTED = {
  editions: 135,
  standings: 157
};

export const SWISS_CHALLENGE_LEAGUE_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  伯尔尼年轻人: [2, 1, 1],
  卢塞恩: [8, 4, 2],
  塞尔维特: [2, 2, 2],
  巴塞尔: [5, 0, 1],
  洛桑体育: [4, 1, 2],
  纳沙泰尔萨马克斯: [3, 2, 2],
  草蜢: [2, 0, 2],
  锡永: [2, 2, 1],
  阿劳: [1, 6, 4],
  苏黎世: [4, 1, 0],
  圣加仑: [6, 2, 1],
  卢加诺: [5, 4, 5],
  拉夏德芳: [4, 2, 0],
  温特图尔: [7, 1, 5],
  比尔: [3, 2, 1],
  贝林佐纳: [4, 7, 2],
  布吕尔: [1, 0, 3],
  格伦兴: [3, 4, 2],
  基亚索: [2, 3, 2],
  图恩: [2, 3, 2]
};
