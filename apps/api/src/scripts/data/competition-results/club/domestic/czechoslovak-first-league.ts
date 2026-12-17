import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CZECHOSLOVAK_FIRST_LEAGUE_CODE = 'CZECHOSLOVAK_FIRST_LEAGUE';
export const CZECHOSLOVAK_FIRST_LEAGUE_URL =
  'https://en.wikipedia.org/wiki/Czechoslovak_First_League';
export const CZECHOSLOVAK_FIRST_LEAGUE_RSSSF_URL = 'https://www.rsssf.org/tablest/tsjslhist.html';

export const CZECHOSLOVAK_FIRST_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: CZECHOSLOVAK_FIRST_LEAGUE_CODE,
  name: '捷克斯洛伐克甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-17',
  sources: [
    { label: '赛事沿革、历届前三及逐季链接', url: CZECHOSLOVAK_FIRST_LEAGUE_URL },
    {
      label: 'RSSSF历届完整积分榜：战时球队、1945-46分组决赛及1948未完成赛季',
      url: CZECHOSLOVAK_FIRST_LEAGUE_RSSSF_URL
    },
    {
      label: '捷克语联赛历史：包含战时6届的统计口径及1925年前早期赛事',
      url: 'https://cs.wikipedia.org/wiki/Fotbalov%C3%A1_liga_%C4%8Ceskoslovenska'
    }
  ],
  notes: [
    '1925至1992-93共67个授冠赛季，包含1938-39至1943-44波希米亚—摩拉维亚战时6届；同期斯洛伐克战时联赛独立。1925年前早期全国及地区赛事、1993-94起捷甲和斯洛伐克联赛不合并。',
    '当前库内10队58冠54亚31季共143条，57条库外名次留空并保留来源；不自动关联球员奖杯，参赛数未逐届核实留空。',
    '按用户确认的项目归属，1996年前老杜克拉荣誉归普日布拉姆131288，本赛事11冠7亚3季均保留Dukla Prague或ÚDA Prague历史来源队名；不重复给现布拉格杜克拉5640780。',
    '国内一级联赛，基础8/3.2/2乘默认质量系数0.5，实际冠亚季4/1.6/1分，不作频率、规模或冠军分摊。包含战时统计时斯巴达21冠、斯拉维亚13冠；排除战时分别19冠、9冠，本批采用前者。',
    '1944-45未举办、1948秋季未完成且未授冠，均不建正常荣誉。1945-46仅全国决赛冠军斯巴达、亚军斯拉维亚，季军未确定留空，不将小组名次当全国第三。1957-58延长赛季只计一届。',
    '1941-42按RSSSF完整榜校正季军为SK Plzeň，非Viktoria Plzeň（当季第11）；比尔森胜利仅1932-33季军。ČH/Inter Bratislava不归Slovan布拉迪斯拉发，历史更名逐项映射，不按城市近似合并。'
  ]
};

export const CZECHOSLOVAK_FIRST_LEAGUE_CLUBS: SeedClub[] = [
  { uid: '476', name: '布拉格斯巴达', countryName: '捷克' },
  { uid: '474', name: '布拉格斯拉维亚', countryName: '捷克' },
  { uid: '477', name: '比尔森胜利', countryName: '捷克' },
  { uid: '475', name: '利贝雷茨', countryName: '捷克' },
  { uid: '25054603', name: '拉科夫尼克', countryName: '捷克' },
  { uid: '5640780', name: '布拉格杜克拉', countryName: '捷克' },
  { uid: '131288', name: '普日布拉姆', countryName: '捷克' },
  { uid: '1622', name: '布拉迪斯拉发', countryName: '斯洛伐克' },
  { uid: '1300301', name: '俄斯特拉发矿工', countryName: '捷克' },
  { uid: '468', name: '亚布洛内茨', countryName: '捷克' },
  { uid: '136156', name: '博莱斯拉夫', countryName: '捷克' },
  { uid: '1300309', name: '特普利采', countryName: '捷克' },
  { uid: '465', name: '布尔诺', countryName: '捷克' },
  { uid: '473', name: '奥洛莫茨', countryName: '捷克' },
  { uid: '466', name: '德诺维茨', countryName: '捷克' },
  { uid: '478', name: '日兹科夫胜利', countryName: '捷克' }
];

export const CZECHOSLOVAK_FIRST_LEAGUE_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  布拉格斯巴达: [21, 18, 7],
  布拉格斯拉维亚: [13, 11, 6],
  比尔森胜利: [0, 0, 1],
  利贝雷茨: [0, 0, 0],
  拉科夫尼克: [0, 0, 0],
  布拉格杜克拉: [0, 0, 0],
  普日布拉姆: [11, 7, 3],
  布拉迪斯拉发: [8, 10, 3],
  俄斯特拉发矿工: [3, 6, 1],
  亚布洛内茨: [0, 0, 0],
  博莱斯拉夫: [0, 0, 0],
  特普利采: [0, 0, 2],
  布尔诺: [1, 1, 3],
  奥洛莫茨: [0, 0, 2],
  德诺维茨: [0, 0, 0],
  日兹科夫胜利: [1, 1, 3]
};

// 来源名按逐届保留；1941-42季军用RSSSF完整榜校正，1945-46全国季军未确定。
const PODIUM_ROWS: Array<[string, string, string, string | null]> = [
  ['1925', 'Slavia Prague', 'Sparta Prague', 'Viktoria Žižkov'],
  ['1925-26', 'Sparta Prague', 'Slavia Prague', 'Viktoria Žižkov'],
  ['1927', 'Sparta Prague', 'Slavia Prague', 'Vršovice'],
  ['1927-28', 'Viktoria Žižkov', 'Slavia Prague', 'Sparta Prague'],
  ['1928-29', 'Slavia Prague', 'Viktoria Žižkov', 'Sparta Prague'],
  ['1929-30', 'Slavia Prague', 'Sparta Prague', 'Viktoria Žižkov'],
  ['1930-31', 'Slavia Prague', 'Sparta Prague', 'Bohemians Vršovice'],
  ['1931-32', 'Sparta Prague', 'Slavia Prague', 'Bohemians Vršovice'],
  ['1932-33', 'Slavia Prague', 'Sparta Prague', 'Viktoria Plzeň'],
  ['1933-34', 'Slavia Prague', 'Sparta Prague', 'Kladno'],
  ['1934-35', 'Slavia Prague', 'Sparta Prague', 'Židenice'],
  ['1935-36', 'Sparta Prague', 'Slavia Prague', 'Prostějov'],
  ['1936-37', 'Slavia Prague', 'Sparta Prague', 'Prostějov'],
  ['1937-38', 'Sparta Prague', 'Slavia Prague', 'Židenice'],
  ['1938-39', 'Sparta Prague', 'Slavia Prague', 'SK Pardubice'],
  ['1939-40', 'Slavia Prague', 'Sparta Prague', 'SK Pardubice'],
  ['1940-41', 'Slavia Prague', 'SK Plzeň', 'SK Pardubice'],
  ['1941-42', 'Slavia Prague', 'SK Prostějov', 'SK Plzeň'],
  ['1942-43', 'Slavia Prague', 'Sparta Prague', 'Baťa Zlín'],
  ['1943-44', 'Sparta Prague', 'Slavia Prague', 'Baťa Zlín'],
  ['1945-46', 'Sparta Prague', 'Slavia Prague', null],
  ['1946-47', 'Slavia Prague', 'Sparta Prague', 'Kladno'],
  ['1947-48', 'Sparta Prague', 'Slavia Prague', 'Bratislava'],
  ['1949', 'NV Bratislava', 'Bratrstvi Sparta', 'Železničáři Prague'],
  ['1950', 'NV Bratislava', 'Bratrstvi Sparta', 'Železničáři Prague'],
  ['1951', 'NV Bratislava', 'Sparta CKD Sokolovo', 'Dynamo ČSD Košice'],
  ['1952', 'Sparta CKD Sokolovo', 'NV Bratislava', 'Ingstav Teplice'],
  ['1953', 'ÚDA Prague', 'Spartak Praga Sokolovo', 'ČH Bratislava'],
  ['1954', 'Spartak Praga Sokolovo', 'Baník Ostrava', 'ČH Bratislava'],
  ['1955', 'Slovan Bratislava', 'ÚDA Prague', 'Spartak Praga Sokolovo'],
  ['1956', 'Dukla Prague', 'Slovan Bratislava', 'Spartak Praga Sokolovo'],
  ['1957-58', 'Dukla Prague', 'Spartak Praga Sokolovo', 'ČH Bratislava'],
  ['1958-59', 'ČH Bratislava', 'Dukla Prague', 'Dynamo Prague'],
  ['1959-60', 'Spartak Hradec Kralové', 'Slovan Bratislava', 'Dukla Prague'],
  ['1960-61', 'Dukla Prague', 'ČH Bratislava', 'Slovan Bratislava'],
  ['1961-62', 'Dukla Prague', 'Slovan Nitra', 'ČH Bratislava'],
  ['1962-63', 'Dukla Prague', 'Jednota Trenčín', 'Baník Ostrava'],
  ['1963-64', 'Dukla Prague', 'Slovan Bratislava', 'Tatran Prešov'],
  ['1964-65', 'Sparta Prague', 'Tatran Prešov', 'VSS Košice'],
  ['1965-66', 'Dukla Prague', 'Sparta Prague', 'Slavia Prague'],
  ['1966-67', 'Sparta Prague', 'Slovan Bratislava', 'Spartak Trnava'],
  ['1967-68', 'Spartak Trnava', 'Slovan Bratislava', 'Jednota Trenčín'],
  ['1968-69', 'Spartak Trnava', 'Slovan Bratislava', 'Sparta Prague'],
  ['1969-70', 'Slovan Bratislava', 'Spartak Trnava', 'Sparta Prague'],
  ['1970-71', 'Spartak Trnava', 'VSS Košice', 'Union Teplice'],
  ['1971-72', 'Spartak Trnava', 'Slovan Bratislava', 'Dukla Prague'],
  ['1972-73', 'Spartak Trnava', 'Tatran Prešov', 'VSS Košice'],
  ['1973-74', 'Slovan Bratislava', 'Dukla Prague', 'Slavia Prague'],
  ['1974-75', 'Slovan Bratislava', 'Inter Bratislava', 'Bohemians Prague'],
  ['1975-76', 'Baník Ostrava', 'Slovan Bratislava', 'Slavia Prague'],
  ['1976-77', 'Dukla Prague', 'Inter Bratislava', 'Slavia Prague'],
  ['1977-78', 'Zbrojovka Brno', 'Dukla Prague', 'Lokomotíva Košice'],
  ['1978-79', 'Dukla Prague', 'Baník Ostrava', 'Zbrojovka Brno'],
  ['1979-80', 'Baník Ostrava', 'Zbrojovka Brno', 'Bohemians Prague'],
  ['1980-81', 'Baník Ostrava', 'Dukla Prague', 'Bohemians Prague'],
  ['1981-82', 'Dukla Prague', 'Baník Ostrava', 'Bohemians Prague'],
  ['1982-83', 'Bohemians Prague', 'Baník Ostrava', 'Sparta Prague'],
  ['1983-84', 'Sparta Prague', 'Dukla Prague', 'Bohemians Prague'],
  ['1984-85', 'Sparta Prague', 'Bohemians Prague', 'Slavia Prague'],
  ['1985-86', 'TJ Vítkovice', 'Sparta Prague', 'Dukla Prague'],
  ['1986-87', 'Sparta Prague', 'TJ Vítkovice', 'Bohemians Prague'],
  ['1987-88', 'Sparta Prague', 'Dukla Prague', 'DAC 1904 Dunajská Streda'],
  ['1988-89', 'Sparta Prague', 'Baník Ostrava', 'Plastika Nitra'],
  ['1989-90', 'Sparta Prague', 'Baník Ostrava', 'Inter Bratislava'],
  ['1990-91', 'Sparta Prague', 'Slovan Bratislava', 'Sigma Olomouc'],
  ['1991-92', 'Slovan Bratislava', 'Sparta Prague', 'Sigma Olomouc'],
  ['1992-93', 'Sparta Prague', 'Slavia Prague', 'Slovan Bratislava']
];

const aliases: Record<string, string> = {
  'Viktoria Žižkov': '日兹科夫胜利',
  Židenice: '布尔诺',
  'Zbrojovka Brno': '布尔诺',
  'Ingstav Teplice': '特普利采',
  'Union Teplice': '特普利采',
  'Baník Ostrava': '俄斯特拉发矿工',
  'Sigma Olomouc': '奥洛莫茨',

  'Sparta Prague': '布拉格斯巴达',
  'Bratrstvi Sparta': '布拉格斯巴达',
  'Sparta CKD Sokolovo': '布拉格斯巴达',
  'Spartak Praga Sokolovo': '布拉格斯巴达',
  'Slavia Prague': '布拉格斯拉维亚',
  'Dynamo Prague': '布拉格斯拉维亚',
  'Viktoria Plzeň': '比尔森胜利',
  'Dukla Prague': '普日布拉姆',
  'ÚDA Prague': '普日布拉姆',
  Bratislava: '布拉迪斯拉发',
  'NV Bratislava': '布拉迪斯拉发',
  'Slovan Bratislava': '布拉迪斯拉发'
};
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];
const specialRemarks: Record<string, string> = {
  '1941-42':
    '按RSSSF完整榜校正季军为SK Plzeň，不是比尔森胜利Viktoria Plzeň（当季第11）；不采用英文总表的误写。',
  '1945-46':
    'A/B分组后的全国决赛，斯巴达总比分9-2斯拉维亚；无明确全国季军，第三留空，不将任何小组第三当全国季军。',
  '1957-58': '为回归秋春制而延长的三循环赛季，只计一个冠军，不拆成1957、1958两届。'
};

export const CZECHOSLOVAK_FIRST_LEAGUE_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, champion, runnerUp, thirdPlace]) => {
    const start = Number(season.slice(0, 4));
    const wartime = start >= 1938 && start <= 1943;
    const names = [champion, runnerUp, thirdPlace];
    const clubNames = names.map((name) => (name ? aliases[name] : undefined));
    const missing = names.flatMap((name, index) =>
      name && !clubNames[index] ? [`${labels[index]}${name}`] : []
    );
    const pageSeason = season === '1928-29' ? season : season.replace('-', '%E2%80%93');
    const pageCompetition =
      start >= 1939 && start <= 1943 ? 'N%C3%A1rodn%C3%AD_liga' : 'Czechoslovak_First_League';
    return {
      competitionCode: CZECHOSLOVAK_FIRST_LEAGUE_CODE,
      name: season,
      season,
      year: season.includes('-') ? start + 1 : start,
      quantity: null,
      host: wartime ? '波希米亚—摩拉维亚，战时联赛' : '捷克斯洛伐克，主客场联赛',
      externalUrl: `https://en.wikipedia.org/wiki/${pageSeason}_${pageCompetition}`,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: null,
      championShare: null,
      remark: [
        names
          .flatMap((name, index) =>
            name ? [`${labels[index]}${clubNames[index] ?? name}（来源名${name}）`] : []
          )
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        wartime
          ? '按已确认口径计入联赛历史的战时6届之一；同期独立的斯洛伐克战时联赛不混入。'
          : null,
        names.some((name) => name === 'Dukla Prague' || name === 'ÚDA Prague')
          ? '老杜克拉荣誉按用户确认的项目口径归普日布拉姆131288，不重复归现杜克拉5640780。'
          : null,
        specialRemarks[season],
        season === '1941-42' ? `校正来源：${CZECHOSLOVAK_FIRST_LEAGUE_RSSSF_URL}` : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        clubNames[index]
          ? [
              {
                placement: placements[index],
                clubName: clubNames[index],
                remark: [
                  `赛季最终${labels[index]}；来源名${name}。`,
                  clubNames[index] === '普日布拉姆'
                    ? '老杜克拉成绩，按用户确认的项目口径归普日布拉姆，不重复归现杜克拉。'
                    : null
                ]
                  .filter(Boolean)
                  .join(' ')
              }
            ]
          : []
      )
    };
  }
);
