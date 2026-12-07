import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const URUGUAY_SEGUNDA_DIVISION_CODE = 'URUGUAY_SEGUNDA_DIVISION';
export const URUGUAY_SEGUNDA_DIVISION_URL =
  'https://en.wikipedia.org/wiki/Uruguayan_Segunda_Divisi%C3%B3n';
const HISTORY_URL = 'https://www.rsssf.org/tablesu/uru2champ.html';
const BELLA_VISTA_2010_URL =
  'https://es.wikipedia.org/wiki/Campeonato_Uruguayo_de_Segunda_Divisi%C3%B3n_2009-10';

export const URUGUAY_SEGUNDA_DIVISION_METADATA: CompetitionDataMetadata = {
  competitionCode: URUGUAY_SEGUNDA_DIVISION_CODE,
  name: '乌拉圭足球乙级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-07',
  sources: [
    { label: '现代乌乙历届名次与赛事沿革', url: URUGUAY_SEGUNDA_DIVISION_URL },
    { label: 'RSSSF：1942起现代二级联赛历届冠军', url: HISTORY_URL },
    { label: 'RSSSF：1942积分榜', url: 'https://www.rsssf.org/tablesu/uru42.html' },
    { label: 'RSSSF：1944积分榜', url: 'https://www.rsssf.org/tablesu/uru44.html' },
    { label: 'RSSSF：1945积分榜', url: 'https://www.rsssf.org/tablesu/uru45.html' },
    { label: 'RSSSF：1947积分榜', url: 'https://www.rsssf.org/tablesu/uru47.html' },
    { label: 'RSSSF：1951积分榜', url: 'https://www.rsssf.org/tablesu/uru51.html' },
    { label: 'RSSSF：1952积分榜', url: 'https://www.rsssf.org/tablesu/uru52.html' },
    { label: 'RSSSF：1961乙级积分榜', url: 'https://www.rsssf.org/tablesu/uru2-61.html' },
    { label: 'RSSSF：1962乙级积分榜', url: 'https://www.rsssf.org/tablesu/uru2-62.html' },
    { label: '2009-10明确列贝拉维斯塔为亚军', url: BELLA_VISTA_2010_URL },
    {
      label: 'RSSSF：2009-10年度榜与第二升级名额附加赛',
      url: 'https://www.rsssf.org/tablesu/uru2010.html#sdp'
    },
    {
      label: 'RSSSF：2021多瑙河亚军，第三升级名额另行附加赛',
      url: 'https://www.rsssf.org/tablesu/uru2021.html#sdp'
    },
    {
      label: '旧中级联赛级别沿革，与1942起职业乌乙区分',
      url: 'https://en.wikipedia.org/wiki/Uruguayan_Divisional_Intermedia'
    }
  ],
  notes: [
    '1942起现代职业二级联赛，Primera División B、Primera B与Segunda División Profesional沿用同一赛事；1942-2026共85个已授冠届次，1948罢工未完成不建正常荣誉。',
    '1903-1914旧乙级、1915-1941旧中级联赛暂不并入；贝拉维斯塔1922当时二级的中级联赛冠军暂不录，1959中级联赛已为三级，不混入本赛事。',
    '仅关联库内多瑙河3冠1亚1季、贝拉维斯塔5冠3亚5季共18条；冠军档案逐届保留库外名称，17个相关届次补已核名次，其余亚季军未全量补齐，不新增球队、不自动关联球员。',
    '采用赛事最终前三，开闭幕赛阶段冠军不重复计；不把第三升级名额直接当季军，2021防卫者竞技赢升级附加赛不自动记为季军。',
    '2009-10贝拉维斯塔年度榜第三40分，随后附加赛击败米拉马尔取得第二升级名额，西语赛季资料明确列为Subcampeón；按最终亚军录入并注明，不再重复记季军，也不推广为所有附加赛均改写排名。',
    '国内二级联赛基础2/0.8/0.5乘乌拉圭默认系数0.5后为1/0.4/0.25分；2005与2005-06结束年不同不分摊，2015-16与2016独立过渡届次沿用乌甲同一2016结束年两冠各按1/2计分，亚季军和次数不折减。',
    '已逐届核实的参赛数填写，未核实的数量留空；dataComplete=false表示仍有库外名次、未全核亚季军及参赛数等缺项。'
  ]
};

export const URUGUAY_SEGUNDA_DIVISION_CLUBS: SeedClub[] = [
  { uid: '1918', name: '多瑙河' },
  { uid: '1915', name: '贝拉维斯塔' }
];

const CHAMPIONS: Array<[season: string, champion: string]> = [
  ['1942', 'Miramar'],
  ['1943', 'River Plate'],
  ['1944', 'Rampla Juniors'],
  ['1945', 'Progreso'],
  ['1946', 'Cerro'],
  ['1947', 'Danubio'],
  ['1949', 'Bella Vista'],
  ['1950', 'Defensor'],
  ['1951', 'Sud América'],
  ['1952', 'Montevideo Wanderers'],
  ['1953', 'Miramar'],
  ['1954', 'Sud América'],
  ['1955', 'Racing'],
  ['1956', 'Fénix'],
  ['1957', 'Sud América'],
  ['1958', 'Racing'],
  ['1959', 'Fénix'],
  ['1960', 'Danubio'],
  ['1961', 'Central'],
  ['1962', 'Montevideo Wanderers'],
  ['1963', 'Sud América'],
  ['1964', 'Colón'],
  ['1965', 'Defensor'],
  ['1966', 'Liverpool'],
  ['1967', 'River Plate'],
  ['1968', 'Bella Vista'],
  ['1969', 'Huracán Buceo'],
  ['1970', 'Danubio'],
  ['1971', 'Rentistas'],
  ['1972', 'Montevideo Wanderers'],
  ['1973', 'Fénix'],
  ['1974', 'Racing'],
  ['1975', 'Sud América'],
  ['1976', 'Bella Vista'],
  ['1977', 'Fénix'],
  ['1978', 'River Plate'],
  ['1979', 'Progreso'],
  ['1980', 'Rampla Juniors'],
  ['1981', 'El Tanque Sisley'],
  ['1982', 'Colón'],
  ['1983', 'Central Español'],
  ['1984', 'River Plate'],
  ['1985', 'Fénix'],
  ['1986', 'Miramar Misiones'],
  ['1987', 'Liverpool'],
  ['1988', 'Rentistas'],
  ['1989', 'Racing'],
  ['1990', 'El Tanque Sisley'],
  ['1991', 'River Plate'],
  ['1992', 'Rampla Juniors'],
  ['1993', 'Basáñez'],
  ['1994', 'Sud América'],
  ['1995', 'Huracán Buceo'],
  ['1996', 'Rentistas'],
  ['1997', 'Bella Vista'],
  ['1998', 'Cerro'],
  ['1999', 'Juventud'],
  ['2000', 'Montevideo Wanderers'],
  ['2001', 'Villa Española'],
  ['2002', 'Liverpool'],
  ['2003', 'Cerrito'],
  ['2004', 'River Plate'],
  ['2005', 'Bella Vista'],
  ['2005-06', 'Progreso'],
  ['2006-07', 'Fénix'],
  ['2007-08', 'Racing'],
  ['2008-09', 'Fénix'],
  ['2009-10', 'El Tanque Sisley'],
  ['2010-11', 'Rentistas'],
  ['2011-12', 'Central Español'],
  ['2012-13', 'Sud América'],
  ['2013-14', 'Tacuarembó'],
  ['2014-15', 'Liverpool'],
  ['2015-16', 'Rampla Juniors'],
  ['2016', 'El Tanque Sisley'],
  ['2017', 'Torque'],
  ['2018', 'Cerro Largo'],
  ['2019', 'Torque'],
  ['2020', 'Cerrito'],
  ['2021', 'Albion'],
  ['2022', 'Racing'],
  ['2023', 'Miramar Misiones'],
  ['2024', 'Plaza Colonia'],
  ['2025', 'Albion'],
  ['2026', 'Plaza Colonia']
];

// 仅为库内球队相关届次补已核名次；未核季军不以第三升级名额推定。
const PODIUM_DETAILS: Record<string, [runnerUp: string, third?: string]> = {
  '1942': ['Progreso', 'Bella Vista'],
  '1944': ['Cerro', 'Bella Vista'],
  '1945': ['Racing', 'Danubio'],
  '1947': ['Bella Vista', 'Progreso'],
  '1949': ['Racing', 'Sud América'],
  '1951': ['Fénix', 'Bella Vista'],
  '1952': ['Bella Vista', 'Progreso'],
  '1960': ['River Plate', 'Central'],
  '1961': ['Sud América', 'Bella Vista'],
  '1962': ['Sud América', 'Bella Vista'],
  '1968': ['Huracán Buceo', 'Montevideo Wanderers'],
  '1970': ['Progreso', 'Central'],
  '1976': ['Rampla Juniors', 'Racing'],
  '1997': ['Villa Española', 'Progreso'],
  '2005': ['Central Español', 'Atenas'],
  '2009-10': ['Bella Vista', 'Miramar Misiones'],
  '2021': ['Danubio']
};

const CLUB_NAMES: Record<string, string> = { Danubio: '多瑙河', 'Bella Vista': '贝拉维斯塔' };
const QUANTITIES: Record<string, number> = {
  '1942': 8,
  '1944': 8,
  '1945': 8,
  '1947': 8,
  '1951': 8,
  '1952': 8,
  '1961': 10,
  '1962': 10,
  '2009-10': 12,
  '2021': 12
};
const BELLA_VISTA_2010_NOTE = `贝拉维斯塔年度积分榜第三（40分），附加赛击败米拉马尔取得第二升级名额；西语赛季资料明确列其为Subcampeón，按最终亚军录入，不重复记季军。来源：${BELLA_VISTA_2010_URL}；年度榜及附加赛：https://www.rsssf.org/tablesu/uru2010.html#sdp。`;

function seasonUrl(season: string) {
  if (['1942', '1944', '1945', '1947', '1951', '1952'].includes(season)) {
    return `https://www.rsssf.org/tablesu/uru${season.slice(-2)}.html`;
  }
  if (season === '1961' || season === '1962') {
    return `https://www.rsssf.org/tablesu/uru2-${season.slice(-2)}.html`;
  }
  if (season === '2009-10') return BELLA_VISTA_2010_URL;
  if (season === '2021') return 'https://www.rsssf.org/tablesu/uru2021.html#sdp';
  return HISTORY_URL;
}

export const URUGUAY_SEGUNDA_DIVISION_PATCHES: SeedCompetitionPatch[] = CHAMPIONS.map(
  ([season, champion]) => {
    const year = season.includes('-') ? Number(season.slice(0, 4)) + 1 : Number(season);
    const details = PODIUM_DETAILS[season];
    const sources = [champion, details?.[0], details?.[1]];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP,
      CompetitionStandingPlacement.THIRD_PLACE
    ];
    const labels = ['冠军', '亚军', '季军'];
    const missing = sources.flatMap((name, index) =>
      name && !CLUB_NAMES[name] ? [`${labels[index]}${name}`] : []
    );
    const shared = season === '2015-16' || season === '2016';
    const note = season === '2009-10' ? BELLA_VISTA_2010_NOTE : null;
    return {
      competitionCode: URUGUAY_SEGUNDA_DIVISION_CODE,
      name: season,
      season,
      year,
      quantity: QUANTITIES[season] ?? null,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championShare: shared ? 2 : null,
      championGroupKey: shared ? `${URUGUAY_SEGUNDA_DIVISION_CODE}:2016` : null,
      host: '乌拉圭',
      externalUrl: seasonUrl(season),
      remark: [
        sources
          .flatMap((name, index) =>
            name ? [`${labels[index]}${CLUB_NAMES[name] ?? name}（${name}）`] : []
          )
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        !details ? '本届已核冠军，亚季军未全量补齐。' : null,
        season === '2021'
          ? '多瑙河为年度榜亚军；防卫者竞技赢第三升级名额附加赛不直接记作季军，季军待核留空。'
          : null,
        note,
        shared
          ? '2015-16与2016过渡赛分别授冠，按同一2016结束年两冠各计1/2冠军分，次数及亚季军分不折减。'
          : null,
        !QUANTITIES[season] ? '参赛数未逐届核实，暂留空。' : null,
        '只录赛事最终荣誉，不重复记开闭幕阶段冠军，不由升级名额推定名次。'
      ]
        .filter(Boolean)
        .join(''),
      standings: sources.flatMap((source, index) => {
        const clubName = source ? CLUB_NAMES[source] : undefined;
        return clubName ? [{ clubName, placement: placements[index], remark: note }] : [];
      })
    };
  }
);
