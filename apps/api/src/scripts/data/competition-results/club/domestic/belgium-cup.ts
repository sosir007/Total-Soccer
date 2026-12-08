import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { LIERSE_LEGACY_CLUB, LIERSE_LEGACY_IDENTITY_REMARK } from './belgium-pro-league.js';

export const BELGIUM_CUP_CODE = 'BELGIUM_CUP';
export const BELGIUM_CUP_URL = 'https://en.wikipedia.org/wiki/Belgian_Cup';
const HISTORY_URL = 'https://www.rsssf.org/tablesb/belgcuphist.html';

export const BELGIUM_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: BELGIUM_CUP_CODE,
  name: '比利时杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-07',
  sources: [
    { label: '比利时杯沿革、名称与赛制', url: BELGIUM_CUP_URL },
    {
      label: '比利时杯历届决赛及球队汇总',
      url: 'https://en.wikipedia.org/wiki/List_of_Belgian_Cup_finals'
    },
    { label: 'RSSSF：比利时杯71届冠亚军及逐届资料', url: HISTORY_URL },
    {
      label: '贝弗伦官网：旧队冠军历史及2022年共享历史标识协议',
      url: 'https://www.skbeveren.be/geschiedenis'
    }
  ],
  notes: [
    '1911-12至2025-26共71届正式俱乐部杯赛，关联库内九队48冠39亚共87条；库外或未承继的历史球队名次留空，在届次备注保留原始结果，不新增俱乐部、不自动关联球员。',
    '1908和1909为省代表队杯，不并入俱乐部赛事；1914-15至1925-26、1927-28至1933-34、1935-36至1952-53、1956-57至1962-63没有正式完赛授冠，不建荣誉。1963-64起连续举办，2026-27未完赛不预录。',
    "Kings' Cup、Belgian Cup以及Coca-Cola Cup、Cofidis Cup、Croky Cup等历史名或冠名沿用同一赛事，不拆分荣誉；比利时联赛杯和超级杯独立。",
    '库内利尔斯UID18008817按原有外链关联旧Lierse SK两冠一亚；现代比尔肖特UID298不自动承继旧Beerschot VAC、Germinal Ekeren/Germinal Beerschot的奖杯。沃特舍伊2冠1亚不自动归现代亨克；RC Gand与根特、RC Mechelen与KV梅赫伦、CS Brugeois与布鲁日均为不同球队。贝弗伦UID539089按用户确认合并旧KSK Beveren两冠三亚，逐条说明旧队注册号2300、现队注册号4068，非同一注册实体；不推广为其他俱乐部自动继承规则。',
    '2019-20决赛因疫情延期至2020年8月，仍归2019-20，不后移或折半；2018-19梅赫伦欧战禁赛不撤销其杯赛冠军。',
    '按国内一级杯赛CLUB_DOMESTIC_LEVEL_1_CUP，仅冠亚军，基础3/1.5乘比利时默认国家系数0.5后为1.5/0.75分；不作频率、规模或冠军分摊，不推定季殿军。',
    '各届参赛队数未经逐届核实，暂留空，不使用现行约350队回填历史届次。'
  ]
};

export const BELGIUM_CUP_CLUBS: SeedClub[] = [
  { uid: '186', name: '布鲁日' },
  { uid: '256', name: '安德莱赫特' },
  { uid: '250', name: '标准列日' },
  { uid: '258', name: '亨克' },
  { uid: '168', name: '根特' },
  { uid: '262', name: '安特卫普' },
  { uid: '232', name: '梅赫伦' },
  { uid: '539089', name: '贝弗伦' },
  LIERSE_LEGACY_CLUB
];

// 保留来源时名；仅贝弗伦沿用用户确认的合并队史例外。
const FINAL_ROWS: Array<[season: string, champion: string, runnerUp: string]> = [
  ['1911-12', 'RC Bruxelles', 'RC Gand'],
  ['1912-13', 'Union SG', 'CS Brugeois'],
  ['1913-14', 'Union SG', 'FC Brugeois'],
  ['1926-27', 'CS Brugeois', 'Tubantia'],
  ['1934-35', 'Daring Bruxelles', 'Lyra'],
  ['1953-54', 'Standard Liège', 'RC Mechelen'],
  ['1954-55', 'Antwerp', 'Waterschei'],
  ['1955-56', 'Tournai', 'Verviers'],
  ['1963-64', 'Gent', 'Diest'],
  ['1964-65', 'Anderlecht', 'Standard Liège'],
  ['1965-66', 'Standard Liège', 'Anderlecht'],
  ['1966-67', 'Standard Liège', 'Mechelen'],
  ['1967-68', 'Club Brugge', 'Beerschot VAC'],
  ['1968-69', 'Lierse SK (1906)', 'Racing White'],
  ['1969-70', 'Club Brugge', 'Daring Bruxelles'],
  ['1970-71', 'Beerschot VAC', 'Sint-Truiden'],
  ['1971-72', 'Anderlecht', 'Standard Liège'],
  ['1972-73', 'Anderlecht', 'Standard Liège'],
  ['1973-74', 'Waregem', 'Tongeren'],
  ['1974-75', 'Anderlecht', 'Antwerp'],
  ['1975-76', 'Anderlecht', 'Lierse SK (1906)'],
  ['1976-77', 'Club Brugge', 'Anderlecht'],
  ['1977-78', 'KSK Beveren', 'Charleroi'],
  ['1978-79', 'Beerschot VAC', 'Club Brugge'],
  ['1979-80', 'Waterschei', 'KSK Beveren'],
  ['1980-81', 'Standard Liège', 'Lokeren'],
  ['1981-82', 'Waterschei', 'Waregem'],
  ['1982-83', 'KSK Beveren', 'Club Brugge'],
  ['1983-84', 'Gent', 'Standard Liège'],
  ['1984-85', 'Cercle Brugge', 'KSK Beveren'],
  ['1985-86', 'Club Brugge', 'Cercle Brugge'],
  ['1986-87', 'Mechelen', 'RFC Liège'],
  ['1987-88', 'Anderlecht', 'Standard Liège'],
  ['1988-89', 'Anderlecht', 'Standard Liège'],
  ['1989-90', 'RFC Liège', 'Germinal Ekeren'],
  ['1990-91', 'Club Brugge', 'Mechelen'],
  ['1991-92', 'Antwerp', 'Mechelen'],
  ['1992-93', 'Standard Liège', 'Charleroi'],
  ['1993-94', 'Anderlecht', 'Club Brugge'],
  ['1994-95', 'Club Brugge', 'Germinal Ekeren'],
  ['1995-96', 'Club Brugge', 'Cercle Brugge'],
  ['1996-97', 'Germinal Ekeren', 'Anderlecht'],
  ['1997-98', 'Genk', 'Club Brugge'],
  ['1998-99', 'Lierse SK (1906)', 'Standard Liège'],
  ['1999-00', 'Genk', 'Standard Liège'],
  ['2000-01', 'Westerlo', 'Lommel'],
  ['2001-02', 'Club Brugge', 'Excelsior Mouscron'],
  ['2002-03', 'La Louvière', 'Sint-Truiden'],
  ['2003-04', 'Club Brugge', 'KSK Beveren'],
  ['2004-05', 'Germinal Beerschot', 'Club Brugge'],
  ['2005-06', 'Zulte Waregem', 'Excelsior Mouscron'],
  ['2006-07', 'Club Brugge', 'Standard Liège'],
  ['2007-08', 'Anderlecht', 'Gent'],
  ['2008-09', 'Genk', 'Mechelen'],
  ['2009-10', 'Gent', 'Cercle Brugge'],
  ['2010-11', 'Standard Liège', 'Westerlo'],
  ['2011-12', 'Lokeren', 'Kortrijk'],
  ['2012-13', 'Genk', 'Cercle Brugge'],
  ['2013-14', 'Lokeren', 'Zulte Waregem'],
  ['2014-15', 'Club Brugge', 'Anderlecht'],
  ['2015-16', 'Standard Liège', 'Club Brugge'],
  ['2016-17', 'Zulte Waregem', 'Oostende'],
  ['2017-18', 'Standard Liège', 'Genk'],
  ['2018-19', 'Mechelen', 'Gent'],
  ['2019-20', 'Antwerp', 'Club Brugge'],
  ['2020-21', 'Genk', 'Standard Liège'],
  ['2021-22', 'Gent', 'Anderlecht'],
  ['2022-23', 'Antwerp', 'Mechelen'],
  ['2023-24', 'Union SG', 'Antwerp'],
  ['2024-25', 'Club Brugge', 'Anderlecht'],
  ['2025-26', 'Union SG', 'Anderlecht']
];

const existingAliases: Record<string, string> = {
  'FC Brugeois': '布鲁日',
  'Club Brugge': '布鲁日',
  Anderlecht: '安德莱赫特',
  'Standard Liège': '标准列日',
  Genk: '亨克',
  Gent: '根特',
  Antwerp: '安特卫普',
  Mechelen: '梅赫伦',
  'KSK Beveren': '贝弗伦',
  'Lierse SK (1906)': '利尔斯'
};

function seasonUrl(season: string) {
  const year = Number(season.slice(0, 4)) + 1;
  const suffix = String(year).slice(-2);
  if (year <= 1992 || (year >= 1998 && year <= 2007)) {
    return `https://www.rsssf.org/tablesb/belgcup${suffix}.html`;
  }
  if (year <= 1997) return `https://www.rsssf.org/tablesb/belg${suffix}.html`;
  if (year <= 2009) return `https://www.rsssf.org/tablesb/belgcup${year}.html`;
  return `https://www.rsssf.org/tablesb/belg${year}.html#cup`;
}

export const BELGIUM_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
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
      competitionCode: BELGIUM_CUP_CODE,
      name: season,
      season,
      year: Number(season.slice(0, 4)) + 1,
      quantity: null,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      externalUrl: seasonUrl(season),
      remark: [
        names
          .map((name, index) => `${labels[index]}${existingAliases[name] ?? name}（时名${name}）`)
          .join('，') + '。',
        missing.length
          ? `库外或未承继的历史球队名次留空：${missing.join('、')}，不映射到同名现代球队。`
          : null,
        season === '2018-19' ? '梅赫伦获杯赛冠军；欧战禁赛不改变本届冠亚军。' : null,
        season === '2019-20' ? '决赛因疫情延期至2020年8月1日，仍归2019-20赛季，不折半。' : null,
        names.includes('Lierse SK (1906)') ? LIERSE_LEGACY_IDENTITY_REMARK : null,
        names.includes('KSK Beveren')
          ? '按用户确认合并旧KSK Beveren队史至贝弗伦UID539089；旧队注册号2300、现队注册号4068，非同一注册实体。'
          : null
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
                remark: `来源时名：${sourceName}。${sourceName === 'KSK Beveren' ? '按用户确认合并旧队队史；旧队注册号2300、现队注册号4068，非同一注册实体。' : clubName === '利尔斯' ? LIERSE_LEGACY_IDENTITY_REMARK : ''}`
              }
            ]
          : [];
      })
    };
  }
);
