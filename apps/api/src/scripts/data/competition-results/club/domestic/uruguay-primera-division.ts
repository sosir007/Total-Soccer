import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const URUGUAY_PRIMERA_DIVISION_CODE = 'URUGUAY_PRIMERA_DIVISION';
export const URUGUAY_PRIMERA_DIVISION_URL = 'https://en.wikipedia.org/wiki/Liga_AUF_Uruguaya';
const HISTORY_URL = 'https://www.rsssf.org/tablesu/uruhist.html';

export const URUGUAY_PRIMERA_DIVISION_METADATA: CompetitionDataMetadata = {
  competitionCode: URUGUAY_PRIMERA_DIVISION_CODE,
  name: '乌拉圭足球甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-07',
  sources: [
    { label: 'AUF：顶级联赛及各阶段资料', url: 'https://www.auf.org.uy/liga-auf-uruguaya/' },
    { label: '乌甲历届冠军、亚军、季军及沿革', url: URUGUAY_PRIMERA_DIVISION_URL },
    {
      label: 'RSSSF：历届冠军及FUF、临时委员会赛事的独立统计',
      url: 'https://www.rsssf.org/tablesu/uruchamp.html'
    },
    { label: 'RSSSF：1900-2000完整积分榜及名次附加赛', url: HISTORY_URL },
    { label: 'RSSSF：1947亚军未授予', url: 'https://www.rsssf.org/tablesu/uru47.html' },
    {
      label: '2011-12：未举行决赛，AUF按年度榜确定佩纳罗尔亚军',
      url: 'https://en.wikipedia.org/wiki/2011%E2%80%9312_Uruguayan_Primera_Divisi%C3%B3n_season'
    },
    {
      label: '2026：12月6日完赛，佩纳罗尔第五十三冠',
      url: 'https://en.wikipedia.org/wiki/2026_Liga_AUF_Uruguaya'
    }
  ],
  notes: [
    '1900-2026共123个AUF正式完赛届次，业余与1932年起职业时代统一建档；只关联库内四队108冠、93亚、36季共237条荣誉，库外球队保留来源名称和备注，不新增球队或自动关联球员。',
    'CURCC五冠及其他前三名按已确认的队史连续口径关联佩纳罗尔UID1922，逐条注明时名；不额外建立CURCC球队。',
    '1904、1930未举办，1925、1948未完赛，不建正常荣誉届次；1923、1924只录AUF联赛，不纳入平行FUF赛事，1926临时委员会赛事亦不并入。',
    '不把Apertura、Clausura、Intermedio、Clasificatorio或Liguilla阶段及资格赛冠军另计为乌甲总冠军；冠亚季军按当届最终名次及适用附加赛认定，不由半决赛失利或解放者杯资格倒推。',
    '1911完整榜为CURCC、Wanderers、老River Plate前三；国民第五，纠正维基汇总误列国民季军。1947名次附加赛未完成且亚军未授予，只录国民冠军，亚季留空。',
    '2005和2005-06分别为两个赛季，结束年份不同，不分摊；2015-16和2016过渡赛分别保留，按用户确认的同年两冠口径championShare=2，各计2分，次数及亚季军分不折减。',
    '普通赛季冠亚季基础8/3.2/2乘乌拉圭默认国家系数0.5后为4/1.6/1分，无频率或规模换算。',
    '多瑙河UID1918对应乌拉圭Danubio，修正旧英文名Dunarea；不新建或关联罗马尼亚同译名球队。2005-06按两个阶段合计20家不同参赛球队，2018不计赛前退出的El Tanque Sisley，实际15队。'
  ]
};

export const URUGUAY_PRIMERA_DIVISION_CLUBS: SeedClub[] = [
  { uid: '1922', name: '佩纳罗尔' },
  { uid: '1921', name: '乌拉圭国民' },
  { uid: '1918', name: '多瑙河' },
  { uid: '1915', name: '贝拉维斯塔' }
];

// 保留库外球队来源名称；空名次表示该届未授予或最终名次未能确认。
const PODIUM_ROWS: Array<
  [season: string, quantity: number, champion: string, runnerUp: string, thirdPlace: string]
> = [
  ['1900', 4, 'CURCC', 'Albion', 'Uruguay Athletic'],
  ['1901', 5, 'CURCC', 'Nacional', 'Uruguay Athletic'],
  ['1902', 6, 'Nacional', 'CURCC', 'Deutscher'],
  ['1903', 7, 'Nacional', 'CURCC', 'Deutscher'],
  ['1905', 5, 'CURCC', 'Nacional', 'Montevideo Wanderers'],
  ['1906', 6, 'Montevideo Wanderers', 'CURCC', 'Nacional'],
  ['1907', 6, 'CURCC', 'Montevideo Wanderers', 'River Plate'],
  ['1908', 10, 'River Plate', 'Montevideo Wanderers', 'Nacional'],
  ['1909', 11, 'Montevideo Wanderers', 'CURCC', 'River Plate'],
  ['1910', 9, 'River Plate', 'CURCC', 'Nacional'],
  ['1911', 8, 'CURCC', 'Montevideo Wanderers', 'River Plate'],
  ['1912', 8, 'Nacional', 'CURCC', 'Montevideo Wanderers'],
  ['1913', 8, 'River Plate', 'Nacional', 'CURCC'],
  ['1914', 8, 'River Plate', 'Peñarol', 'Nacional'],
  ['1915', 10, 'Nacional', 'Peñarol', 'Universal'],
  ['1916', 9, 'Nacional', 'Peñarol', 'Montevideo Wanderers'],
  ['1917', 10, 'Nacional', 'Peñarol', 'Universal'],
  ['1918', 10, 'Peñarol', 'Nacional', 'Universal'],
  ['1919', 10, 'Nacional', 'Universal', 'Peñarol'],
  ['1920', 12, 'Nacional', 'Peñarol', 'Central Español'],
  ['1921', 12, 'Peñarol', 'Nacional', 'Universal'],
  ['1922', 12, 'Nacional', 'Montevideo Wanderers', 'Rampla Juniors'],
  ['1923', 12, 'Nacional', 'Rampla Juniors', 'Bella Vista'],
  ['1924', 12, 'Nacional', 'Bella Vista', 'Rampla Juniors'],
  ['1927', 20, 'Rampla Juniors', 'Peñarol', 'Nacional'],
  ['1928', 16, 'Peñarol', 'Rampla Juniors', 'Nacional'],
  ['1929', 14, 'Peñarol', 'Nacional', 'Defensor Sporting'],
  ['1931', 12, 'Montevideo Wanderers', 'Nacional', 'Rampla Juniors'],
  ['1932', 10, 'Peñarol', 'Rampla Juniors', 'Nacional'],
  ['1933', 10, 'Nacional', 'Peñarol', 'Rampla Juniors'],
  ['1934', 10, 'Nacional', 'Peñarol', 'Montevideo Wanderers'],
  ['1935', 10, 'Peñarol', 'Nacional', 'Montevideo Wanderers'],
  ['1936', 10, 'Peñarol', 'Nacional', 'Rampla Juniors'],
  ['1937', 10, 'Peñarol', 'Nacional', 'Montevideo Wanderers'],
  ['1938', 11, 'Peñarol', 'Nacional', 'Central Español'],
  ['1939', 11, 'Nacional', 'Peñarol', 'Montevideo Wanderers'],
  ['1940', 11, 'Nacional', 'Rampla Juniors', 'Montevideo Wanderers'],
  ['1941', 11, 'Nacional', 'Peñarol', 'Rampla Juniors'],
  ['1942', 10, 'Nacional', 'Peñarol', 'Montevideo Wanderers'],
  ['1943', 10, 'Nacional', 'Peñarol', 'Miramar Misiones'],
  ['1944', 10, 'Peñarol', 'Nacional', 'Defensor Sporting'],
  ['1945', 10, 'Peñarol', 'Nacional', 'Defensor Sporting'],
  ['1946', 10, 'Nacional', 'Peñarol', 'CA River Plate'],
  ['1947', 10, 'Nacional', '', ''],
  ['1949', 10, 'Peñarol', 'Nacional', 'Rampla Juniors'],
  ['1950', 10, 'Nacional', 'Peñarol', 'Rampla Juniors'],
  ['1951', 10, 'Peñarol', 'Nacional', 'Rampla Juniors'],
  ['1952', 10, 'Nacional', 'Peñarol', 'Rampla Juniors'],
  ['1953', 10, 'Peñarol', 'Nacional', 'Rampla Juniors'],
  ['1954', 10, 'Peñarol', 'Nacional', 'Danubio'],
  ['1955', 10, 'Nacional', 'Peñarol', 'Cerro'],
  ['1956', 10, 'Nacional', 'Peñarol', 'Cerro'],
  ['1957', 10, 'Nacional', 'Peñarol', 'Defensor Sporting'],
  ['1958', 10, 'Peñarol', 'Nacional', 'Rampla Juniors'],
  ['1959', 10, 'Peñarol', 'Nacional', 'Racing'],
  ['1960', 10, 'Peñarol', 'Cerro', 'Nacional'],
  ['1961', 10, 'Peñarol', 'Nacional', 'Defensor Sporting'],
  ['1962', 10, 'Peñarol', 'Nacional', 'Fénix'],
  ['1963', 10, 'Nacional', 'Peñarol', 'Montevideo Wanderers'],
  ['1964', 10, 'Peñarol', 'Rampla Juniors', 'Nacional'],
  ['1965', 10, 'Peñarol', 'Nacional', 'Cerro'],
  ['1966', 10, 'Nacional', 'Peñarol', 'Cerro'],
  ['1967', 10, 'Peñarol', 'Nacional', 'Cerro'],
  ['1968', 10, 'Peñarol', 'Nacional', 'Cerro'],
  ['1969', 11, 'Nacional', 'Peñarol', 'Bella Vista'],
  ['1970', 11, 'Nacional', 'Peñarol', 'Huracán Buceo'],
  ['1971', 12, 'Nacional', 'Peñarol', 'Liverpool'],
  ['1972', 12, 'Nacional', 'Peñarol', 'Defensor Sporting'],
  ['1973', 12, 'Peñarol', 'Nacional', 'Danubio'],
  ['1974', 12, 'Peñarol', 'Nacional', 'Liverpool'],
  ['1975', 12, 'Peñarol', 'Nacional', 'Liverpool'],
  ['1976', 12, 'Defensor Sporting', 'Peñarol', 'Nacional'],
  ['1977', 12, 'Nacional', 'Peñarol', 'Defensor Sporting'],
  ['1978', 12, 'Peñarol', 'Nacional', 'Fénix'],
  ['1979', 13, 'Peñarol', 'Nacional', 'Fénix'],
  ['1980', 14, 'Nacional', 'Montevideo Wanderers', 'Peñarol'],
  ['1981', 15, 'Peñarol', 'Nacional', 'Montevideo Wanderers'],
  ['1982', 14, 'Peñarol', 'Nacional', 'Defensor Sporting'],
  ['1983', 13, 'Nacional', 'Danubio', 'Defensor Sporting'],
  ['1984', 13, 'Central Español', 'Peñarol', 'Nacional'],
  ['1985', 13, 'Peñarol', 'Montevideo Wanderers', 'Cerro'],
  ['1986', 13, 'Peñarol', 'Nacional', 'Central Español'],
  ['1987', 13, 'Defensor Sporting', 'Nacional', 'Bella Vista'],
  ['1988', 13, 'Danubio', 'Peñarol', 'Defensor Sporting'],
  ['1989', 13, 'Progreso', 'Nacional', 'Peñarol'],
  ['1990', 14, 'Bella Vista', 'Nacional', 'Peñarol'],
  ['1991', 14, 'Defensor Sporting', 'Nacional', 'Montevideo Wanderers'],
  ['1992', 13, 'Nacional', 'CA River Plate', 'Danubio'],
  ['1993', 13, 'Peñarol', 'Defensor Sporting', 'Danubio'],
  ['1994', 13, 'Peñarol', 'Defensor Sporting', 'Nacional'],
  ['1995', 13, 'Peñarol', 'Nacional', 'Liverpool'],
  ['1996', 12, 'Peñarol', 'Nacional', 'Defensor Sporting'],
  ['1997', 12, 'Peñarol', 'Defensor Sporting', 'CA River Plate'],
  ['1998', 12, 'Nacional', 'Peñarol', 'Bella Vista'],
  ['1999', 15, 'Peñarol', 'Nacional', 'Defensor Sporting'],
  ['2000', 18, 'Nacional', 'Peñarol', 'Defensor Sporting'],
  ['2001', 18, 'Nacional', 'Danubio', 'Peñarol'],
  ['2002', 18, 'Nacional', 'Danubio', 'Peñarol'],
  ['2003', 18, 'Peñarol', 'Nacional', 'Danubio'],
  ['2004', 18, 'Danubio', 'Nacional', 'Defensor Sporting'],
  ['2005', 18, 'Nacional', 'Defensor Sporting', 'Peñarol'],
  ['2005-06', 20, 'Nacional', 'Rocha', 'Defensor Sporting'],
  ['2006-07', 16, 'Danubio', 'Peñarol', 'Defensor Sporting'],
  ['2007-08', 16, 'Defensor Sporting', 'Peñarol', 'CA River Plate'],
  ['2008-09', 16, 'Nacional', 'Defensor Sporting', 'Cerro'],
  ['2009-10', 16, 'Peñarol', 'Nacional', 'Liverpool'],
  ['2010-11', 16, 'Nacional', 'Defensor Sporting', 'Peñarol'],
  ['2011-12', 16, 'Nacional', 'Peñarol', 'Defensor Sporting'],
  ['2012-13', 16, 'Peñarol', 'Defensor Sporting', 'Nacional'],
  ['2013-14', 16, 'Danubio', 'Montevideo Wanderers', 'Nacional'],
  ['2014-15', 16, 'Nacional', 'Peñarol', 'River Plate'],
  ['2015-16', 16, 'Peñarol', 'Nacional', 'Cerro'],
  ['2016', 16, 'Nacional', 'Montevideo Wanderers', 'Danubio'],
  ['2017', 16, 'Peñarol', 'Defensor Sporting', 'Nacional'],
  ['2018', 15, 'Peñarol', 'Nacional', 'Danubio'],
  ['2019', 16, 'Nacional', 'Peñarol', 'Cerro Largo'],
  ['2020', 16, 'Nacional', 'Rentistas', 'Liverpool'],
  ['2021', 16, 'Peñarol', 'Nacional', 'Plaza Colonia'],
  ['2022', 16, 'Nacional', 'Liverpool', 'Deportivo Maldonado'],
  ['2023', 16, 'Liverpool', 'Peñarol', 'Nacional'],
  ['2024', 16, 'Peñarol', 'Nacional', 'Boston River'],
  ['2025', 16, 'Nacional', 'Peñarol', 'Liverpool'],
  ['2026', 16, 'Peñarol', 'Liverpool', 'Racing']
];

const existingAliases: Record<string, string> = {
  CURCC: '佩纳罗尔',
  Peñarol: '佩纳罗尔',
  Nacional: '乌拉圭国民',
  Danubio: '多瑙河',
  'Bella Vista': '贝拉维斯塔'
};

const editionRemarks: Record<string, string> = {
  '1903': '冠军附加赛国民3-2击败CURCC；按最终结果录入，非并列冠军。',
  '1911':
    'RSSSF完整积分榜：CURCC冠军、Wanderers亚军、老River Plate季军；国民第五，不采用维基汇总误列的国民季军。',
  '1913': '时名CURCC的季军按已确认的队史连续口径关联佩纳罗尔，保留当时名称。',
  '1914':
    '冠军附加赛老River Plate经过三场比赛击败佩纳罗尔；老River Plate与1932年成立的现代河床俱乐部不同。',
  '1923': '仅记录AUF联赛；平行FUF联赛的Wanderers冠军及佩纳罗尔亚军不并入。',
  '1924': '仅记录AUF联赛；平行FUF联赛的佩纳罗尔冠军不并入。',
  '1947':
    '亚军附加赛Defensor3-1佩纳罗尔、佩纳罗尔2-1Rampla Juniors，最后一场未踢；RSSSF明确Second Place not awarded，仅录国民冠军，亚季名次均留空，不按常规榜第二、第三推定。',
  '1983': '多瑙河在亚军附加赛2-1击败Defensor，按附加赛结果确定亚军。',
  '1986': '国民常规榜首，冠军附加赛0-0后佩纳罗尔点球4-3获胜，录佩纳罗尔冠军、国民亚军。',
  '1994':
    '全年积分榜国民第二，但总决赛为佩纳罗尔对Defensor；最终冠军佩纳罗尔、亚军Defensor、季军国民。',
  '1996':
    '全年积分榜国民第一、Defensor第二、佩纳罗尔第三；总决赛佩纳罗尔1-0、1-1击败国民，最终名次相应调整。',
  '2005':
    '独立过渡短赛季；国民与Defensor同分，Defensor拒绝参加冠军附加赛，AUF授国民冠军。本届结束于2005，不与结束于2006的2005-06赛季分摊冠军分。',
  '2005-06':
    '保留独立跨年赛季；两个阶段合计20家不同参赛球队，开幕赛18队、闭幕赛17队。国民击败Rocha后因同时赢得年度榜直接夺冠；阶段及资格榜不另录荣誉。',
  '2011-12':
    '国民在开闭幕赛冠军之间的初赛击败Defensor后直接夺冠，总决赛未举行；AUF按年度榜第二认定佩纳罗尔亚军，Defensor申诉未获接受，不能把初赛失利队直接记作亚军。',
  '2013-14':
    '多瑙河经争冠附加赛击败年度积分榜首Wanderers夺冠；国民为其后排名最高球队，记季军，不把多瑙河年度榜第四当作最终名次。',
  '2015-16':
    '与2016过渡赛分别保留两个正式冠军；按用户确认同一2016结束年两冠口径分摊，冠军分乘1/2，亚军分及冠军次数不折减。',
  '2016': '下半年独立过渡赛；与2015-16同一2016结束年两冠分摊，冠军分乘1/2，次数及亚季军分不折减。',
  '2018': 'El Tanque Sisley赛前退出，实际参赛15队；国民与佩纳罗尔的阶段荣誉不另计总冠军。',
  '2020': '所属2020赛季因疫情延期至2021年4月完赛，仍归2020，不与2021届合并或分摊。',
  '2026':
    '2026年12月6日完赛，佩纳罗尔决赛总比分2-1击败Liverpool，第53个AUF顶级联赛冠军（含CURCC五冠）。'
};

function editionUrl(season: string) {
  if (season === '1911') return HISTORY_URL;
  if (season === '1947') return 'https://www.rsssf.org/tablesu/uru47.html';
  if (season === '1923' || season === '1924') {
    return `https://en.wikipedia.org/wiki/${season}_Uruguayan_Primera_Divisi%C3%B3n_of_AUF`;
  }
  const start = Number(season.slice(0, 4));
  if (start >= 2025) return `https://en.wikipedia.org/wiki/${season}_Liga_AUF_Uruguaya`;
  return `https://en.wikipedia.org/wiki/${season.replace('-', '%E2%80%93')}_Uruguayan_Primera_Divisi%C3%B3n${start >= 2008 ? '_season' : ''}`;
}

export const URUGUAY_PRIMERA_DIVISION_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, quantity, champion, runnerUp, thirdPlace]) => {
    const names = [champion, runnerUp, thirdPlace];
    const labels = ['冠军', '亚军', '季军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP,
      CompetitionStandingPlacement.THIRD_PLACE
    ];
    const shared = season === '2015-16' || season === '2016';
    const missing = names.flatMap((name, index) =>
      name && !existingAliases[name] ? [`${labels[index]}${name}`] : []
    );
    return {
      competitionCode: URUGUAY_PRIMERA_DIVISION_CODE,
      name: season,
      season,
      year: Number(season.slice(0, 4)) + (season.includes('-') ? 1 : 0),
      host: '乌拉圭，主客场制及当届适用的名次附加赛',
      quantity,
      externalUrl: editionUrl(season),
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: shared ? 'URUGUAY_PRIMERA_DIVISION:2016' : null,
      championShare: shared ? 2 : null,
      remark: [
        Number(season.slice(0, 4)) < 1932 ? 'AUF业余时代。' : 'AUF职业时代。',
        names
          .map(
            (name, index) =>
              `${labels[index]}${name ? `${existingAliases[name] ?? name}（来源名${name}）` : '未授予或待核，留空'}`
          )
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        editionRemarks[season] ?? '按赛季最终前三名归档，不重复计入阶段冠军或洲际赛事资格。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((sourceName, index) => {
        const clubName = existingAliases[sourceName];
        if (!clubName) return [];
        return [
          {
            placement: placements[index],
            clubName,
            remark:
              sourceName === 'CURCC'
                ? '时名CURCC；按用户确认的队史连续口径关联佩纳罗尔UID1922。'
                : `来源名${sourceName}，赛季最终${labels[index]}。`
          }
        ];
      })
    };
  }
);
