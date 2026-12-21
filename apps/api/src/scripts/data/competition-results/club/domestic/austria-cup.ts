import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { AUSTRIA_LINZ_HISTORY_REMARK } from './austria-top-flight-shared.js';

export const AUSTRIA_CUP_CODE = 'AUSTRIA_CUP';
export const AUSTRIA_CUP_URL = 'https://en.wikipedia.org/wiki/Austrian_Cup';
const HISTORY_URL = 'https://www.rsssf.org/tableso/oostcuphist.html';

export const AUSTRIA_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: AUSTRIA_CUP_CODE,
  name: '奥地利杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '奥地利足协：杯赛历史', url: 'https://www.oefb.at/cup/Die-Geschichte' },
    { label: 'RSSSF：奥地利杯历届冠亚军及逐季资料', url: HISTORY_URL },
    { label: '奥地利杯沿革及历届决赛', url: AUSTRIA_CUP_URL },
    {
      label: '足协2007-08业余杯独立归档',
      url: 'https://www.oefb.at/cup/Bewerb/2385?OEFB-Amateurcup-'
    }
  ],
  notes: [
    '1918-19至2025-26共91个正式届次，早期Wiener Cup沿用同一赛事；关联库内十二队69冠、55亚共124条荣誉，库外名次留空，不自动关联球员。已补格拉茨风暴7冠4亚、林茨竞技2冠5亚、沃尔夫斯贝格1冠、第一维也纳3冠6亚、格拉茨AK4冠2亚、里德2冠2亚、阿尔特阿赫1亚。',
    '不录1906-07、1914-15及1917-18前身比赛，1938-44德国杯成绩和1945非官方解放杯不并入；1949-50至1957-58停办，2026-27未完赛。',
    '2007-08足协归档为ÖFB-Amateurcup，常规杯赛未举办，本批不作为国内一级杯赛录入。',
    '1930-31采用积分循环制，维也纳AC16分冠军、奥地利维也纳15分亚军；仅录前二，不推定季殿军。两回合、重赛、客场进球或抛硬币决胜均只计一个最终冠军。',
    AUSTRIA_LINZ_HISTORY_REMARK,
    '萨尔茨堡沿用库内分段：2005年前SV Austria Salzburg关联UID16046867，红牛时期关联UID158；不迁移其他赛事荣誉。维也纳AC和LASK不映射到奥地利维也纳或蓝白林茨。',
    '国内一级杯赛，仅冠亚军计分；基础3/1.5乘奥地利默认系数0.5后为1.5/0.75分，每届单冠不折半。'
  ]
};

export const AUSTRIA_CUP_CLUBS: SeedClub[] = [
  { uid: '152', name: '奥地利维也纳' },
  { uid: '155', name: '维也纳快速' },
  { uid: '158', name: '萨尔茨堡红牛' },
  { uid: '16046867', name: '奥地利萨尔茨堡' },
  { uid: '137962', name: '蓝白林茨' },
  { uid: '156', name: '格拉茨风暴' },
  { uid: '154', name: '林茨竞技' },
  { uid: '16034828', name: '沃尔夫斯贝格' },
  { uid: '101154', name: '第一维也纳' },
  { uid: '16309710', name: '格拉茨AK' },
  { uid: '159', name: '里德' },
  { uid: '137973', name: '阿尔特阿赫' }
];

const FINAL_ROWS: Array<[season: string, champion: string, runnerUp: string]> = [
  ['1918-19', 'Rapid', 'Wiener SC'],
  ['1919-20', 'Rapid', 'Amateure'],
  ['1920-21', 'Amateure', 'Wiener SC'],
  ['1921-22', 'WAF', 'Amateure'],
  ['1922-23', 'Wiener SC', 'Wacker'],
  ['1923-24', 'Amateure', 'Slovan'],
  ['1924-25', 'Amateure', 'First Vienna'],
  ['1925-26', 'Amateure', 'First Vienna'],
  ['1926-27', 'Rapid', 'Austria'],
  ['1927-28', 'Admira', 'WAC'],
  ['1928-29', 'First Vienna', 'Rapid'],
  ['1929-30', 'First Vienna', 'Austria'],
  ['1930-31', 'WAC', 'Austria'],
  ['1931-32', 'Admira', 'WAC'],
  ['1932-33', 'Austria', 'Brigittenauer AC'],
  ['1933-34', 'Admira', 'Rapid'],
  ['1934-35', 'Austria', 'WAC'],
  ['1935-36', 'Austria', 'First Vienna'],
  ['1936-37', 'First Vienna', 'Wiener SC'],
  ['1937-38', 'WAC Schwarz-Rot', 'Wiener SC'],
  ['1945-46', 'Rapid', 'First Vienna'],
  ['1946-47', 'Wacker', 'Austria'],
  ['1947-48', 'Austria', 'Sturm Graz'],
  ['1948-49', 'Austria', 'Vorwärts Steyr'],
  ['1958-59', 'WAC', 'Rapid'],
  ['1959-60', 'Austria', 'Rapid'],
  ['1960-61', 'Rapid', 'First Vienna'],
  ['1961-62', 'Austria', 'Grazer AK'],
  ['1962-63', 'Austria', 'Linzer ASK'],
  ['1963-64', 'Admira', 'Austria'],
  ['1964-65', 'Linzer ASK', 'Wiener Neustadt'],
  ['1965-66', 'Admira', 'Rapid'],
  ['1966-67', 'Austria', 'Linzer ASK'],
  ['1967-68', 'Rapid', 'Grazer AK'],
  ['1968-69', 'Rapid', 'Wiener SC'],
  ['1969-70', 'Wacker Innsbruck', 'Linzer ASK'],
  ['1970-71', 'Austria', 'Rapid'],
  ['1971-72', 'Rapid', 'Wiener SC'],
  ['1972-73', 'Wacker Innsbruck', 'Rapid'],
  ['1973-74', 'Austria', 'Austria Salzburg'],
  ['1974-75', 'Wacker Innsbruck', 'Sturm Graz'],
  ['1975-76', 'Rapid', 'Wacker Innsbruck'],
  ['1976-77', 'Austria', 'Wiener SC'],
  ['1977-78', 'Wacker Innsbruck', 'SK VÖEST Linz'],
  ['1978-79', 'Wacker Innsbruck', 'Admira/Wacker'],
  ['1979-80', 'Austria', 'Austria Salzburg'],
  ['1980-81', 'Grazer AK', 'Austria Salzburg'],
  ['1981-82', 'Austria', 'Wacker Innsbruck'],
  ['1982-83', 'Rapid', 'Wacker Innsbruck'],
  ['1983-84', 'Rapid', 'Austria'],
  ['1984-85', 'Rapid', 'Austria'],
  ['1985-86', 'Austria', 'Rapid'],
  ['1986-87', 'Rapid', 'FC Tirol Innsbruck'],
  ['1987-88', 'Kremser SC', 'FC Tirol Innsbruck'],
  ['1988-89', 'FC Tirol Innsbruck', 'Admira/Wacker'],
  ['1989-90', 'Austria', 'Rapid'],
  ['1990-91', 'SV Stockerau', 'Rapid'],
  ['1991-92', 'Austria', 'Admira/Wacker'],
  ['1992-93', 'Wacker Innsbruck', 'Rapid'],
  ['1993-94', 'Austria', 'FC Linz'],
  ['1994-95', 'Rapid', 'DSV Leoben'],
  ['1995-96', 'Sturm Graz', 'Admira/Wacker'],
  ['1996-97', 'Sturm Graz', 'First Vienna'],
  ['1997-98', 'SV Ried', 'Sturm Graz'],
  ['1998-99', 'Sturm Graz', 'LASK Linz'],
  ['1999-00', 'Grazer AK', 'Austria Salzburg'],
  ['2000-01', 'FC Kärnten', 'FC Tirol Innsbruck'],
  ['2001-02', 'Grazer AK', 'Sturm Graz'],
  ['2002-03', 'Austria', 'FC Kärnten'],
  ['2003-04', 'Grazer AK', 'Austria'],
  ['2004-05', 'Austria', 'Rapid'],
  ['2005-06', 'Austria', 'SV Mattersburg'],
  ['2006-07', 'Austria', 'SV Mattersburg'],
  ['2008-09', 'Austria', 'Admira'],
  ['2009-10', 'Sturm Graz', 'SC Wiener Neustadt'],
  ['2010-11', 'SV Ried', 'Austria Lustenau'],
  ['2011-12', 'RB Salzburg', 'SV Ried'],
  ['2012-13', 'FC Pasching', 'Austria'],
  ['2013-14', 'RB Salzburg', 'SKN Sankt Pölten'],
  ['2014-15', 'RB Salzburg', 'Austria'],
  ['2015-16', 'RB Salzburg', 'Admira Wacker Mödling'],
  ['2016-17', 'RB Salzburg', 'Rapid'],
  ['2017-18', 'Sturm Graz', 'RB Salzburg'],
  ['2018-19', 'RB Salzburg', 'Rapid'],
  ['2019-20', 'RB Salzburg', 'Austria Lustenau'],
  ['2020-21', 'RB Salzburg', 'LASK Linz'],
  ['2021-22', 'RB Salzburg', 'SV Ried'],
  ['2022-23', 'Sturm Graz', 'Rapid'],
  ['2023-24', 'Sturm Graz', 'Rapid'],
  ['2024-25', 'Wolfsberger AC', 'TSV Hartberg'],
  ['2025-26', 'LASK Linz', 'SCR Altach']
];

const existingAliases: Record<string, string> = {
  Rapid: '维也纳快速',
  Amateure: '奥地利维也纳',
  Austria: '奥地利维也纳',
  'RB Salzburg': '萨尔茨堡红牛',
  'Austria Salzburg': '奥地利萨尔茨堡',
  'SK VÖEST Linz': '蓝白林茨',
  'FC Linz': '蓝白林茨',
  'Sturm Graz': '格拉茨风暴',
  'Linzer ASK': '林茨竞技',
  'LASK Linz': '林茨竞技',
  'Wolfsberger AC': '沃尔夫斯贝格',
  'First Vienna': '第一维也纳',
  'Grazer AK': '格拉茨AK',
  'SV Ried': '里德',
  'SCR Altach': '阿尔特阿赫'
};

function seasonUrl(season: string) {
  const end = Number(season.slice(0, 4)) + 1;
  const suffix = String(end).slice(-2);
  if (end <= 1949) return `https://www.rsssf.org/tableso/oost${suffix}.html#cup`;
  if (end <= 1996) return `https://www.rsssf.org/tableso/oostcuphistfull.html#${suffix}`;
  if (end <= 2009) return `https://www.rsssf.org/tableso/oostcup${suffix}.html`;
  return `https://www.rsssf.org/tableso/oost${end}.html#cup`;
}

export const AUSTRIA_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp]) => {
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
      competitionCode: AUSTRIA_CUP_CODE,
      name: season,
      season,
      year: Number(season.slice(0, 4)) + 1,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      externalUrl: seasonUrl(season),
      remark: [
        names
          .map((name, index) => `${labels[index]}${existingAliases[name] ?? name}（时名${name}）`)
          .join('，') + '。',
        missing.length ? `未入库球队对应名次留空：${missing.join('、')}。` : null,
        names.some((name) => existingAliases[name] === '蓝白林茨')
          ? AUSTRIA_LINZ_HISTORY_REMARK
          : null,
        season === '1930-31'
          ? '本届采用积分循环制：维也纳AC16分冠军，奥地利维也纳15分亚军；只录前二，不推定季殿军。'
          : null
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
              clubName === '蓝白林茨'
                ? `时名${sourceName}，为老FC林茨时期；按用户确认的历史合并口径关联蓝白林茨UID137962，非同一法律实体或官方继承认定。`
                : `来源时名：${sourceName}。`
          }
        ];
      })
    };
  }
);
