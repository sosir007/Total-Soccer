import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import {
  BEVEREN_HISTORY_REMARK,
  LIERSE_LEGACY_CLUB,
  LIERSE_LEGACY_IDENTITY_REMARK
} from './belgium-pro-league.js';

export const BELGIUM_SECOND_DIVISION_CODE = 'BELGIUM_SECOND_DIVISION';
export const BELGIUM_SECOND_DIVISION_URL = 'https://en.wikipedia.org/wiki/Belgian_Second_Division';
const WINNERS_URL = 'https://en.wikipedia.org/wiki/List_of_winners_of_Belgian_Second_Division';
const HISTORY_URL = 'https://www.rsssf.org/tablesb/belghist.html';

export const BELGIUM_SECOND_DIVISION_METADATA: CompetitionDataMetadata = {
  competitionCode: BELGIUM_SECOND_DIVISION_CODE,
  name: '比利时足球乙级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-07',
  sources: [
    { label: '历史乙级沿革', url: BELGIUM_SECOND_DIVISION_URL },
    { label: '历届冠军与双组冠军', url: WINNERS_URL },
    { label: 'RSSSF历史逐季一、二级积分榜', url: HISTORY_URL },
    {
      label: '法文逐届档案：早期及战后双组完整榜单',
      url: 'https://fr.wikipedia.org/wiki/Championnat_de_Belgique_de_football_de_deuxi%C3%A8me_division_1951-1952'
    },
    { label: 'RSSSF：2008-09安特卫普常规季军', url: 'https://www.rsssf.org/tablesb/belg09.html' },
    {
      label: '2015-16白星夺冠但未获升级许可',
      url: 'https://en.wikipedia.org/wiki/2015%E2%80%9316_Belgian_Second_Division'
    },
    { label: '贝弗伦官网共享历史口径', url: 'https://www.skbeveren.be/geschiedenis' }
  ],
  notes: [
    '1909-10至2015-16共99个正式授冠赛季，21季A/B双组分别建档后共120届；1914-19、1939-41、1944-45停办或未完成不录。1905-09前身不纳入，标准列日1908-09冠军待核，2016-17起另建挑战者职业联赛。',
    '只关联库内九队24冠23亚17季共64条，库外名次留空并在备注保留原始结果，不新增球队、不自动关联球员。各届参赛数本批未逐届核完，留空。',
    '按本届二级联赛最终积分榜或双组各自最终前三；阶段冠军、升级附加赛、升级许可不改变常规联赛名次，1980-81梅赫伦和1989-90亨克赢附加赛不记冠军。',
    '双组各自授冠且无全国总冠军，使用同季championGroupKey及championShare=2，各冠0.5分，次数不折半，亚季军不分摊；单组实际冠亚季1/0.4/0.25分，不另建计分规则。',
    BEVEREN_HISTORY_REMARK,
    '利尔斯按库内原有1906年旧队外链关联两冠五亚两季，不转2018年起现代同名球队成绩；旧Beerschot VAC及Germinal Ekeren不转现代比尔肖特；沃特舍伊、温特斯拉赫不转亨克，布鲁日/根特/KV梅赫伦与同城CS Brugeois/RC Gand/RC Mechelen严格区分。二队不归一线队。'
  ]
};

export const BELGIUM_SECOND_DIVISION_CLUBS: SeedClub[] = [
  { uid: '186', name: '布鲁日' },
  { uid: '256', name: '安德莱赫特' },
  { uid: '250', name: '标准列日' },
  { uid: '258', name: '亨克' },
  { uid: '168', name: '根特' },
  { uid: '262', name: '安特卫普' },
  { uid: '232', name: '梅赫伦' },
  { uid: '298', name: '比尔肖特' },
  { uid: '539089', name: '贝弗伦' },
  LIERSE_LEGACY_CLUB
];

const aliases: Record<string, string> = {
  'AA La Gantoise': '根特',
  'ARA La Gantoise': '根特',
  'KAA Gent': '根特',
  'SC Anderlechtois': '安德莱赫特',
  'RSC Anderlechtois': '安德莱赫特',
  'Standard CL': '标准列日',
  'FC Malinois': '梅赫伦',
  'KFC Malinois': '梅赫伦',
  'RFC Malinois': '梅赫伦',
  'KV Mechelen': '梅赫伦',
  Mechelen: '梅赫伦',
  'FC Brugeois': '布鲁日',
  'RFC Brugeois': '布鲁日',
  'R. FC Brugeois': '布鲁日',
  'R. Antwerp FC': '安特卫普',
  Antwerp: '安特卫普',
  'SK Beveren-Waas': '贝弗伦',
  'KSK Beveren': '贝弗伦',
  'Waasland-Beveren': '贝弗伦',
  Beveren: '贝弗伦',
  'KRC Genk': '亨克',
  Beerschot: '比尔肖特',
  'Beerschot Wilrijk': '比尔肖特',
  'Liersche SK': '利尔斯',
  'R. Liersche SK': '利尔斯',
  'Lierse SK': '利尔斯',
  'K. Lierse SK': '利尔斯',
  'K.Lierse SK': '利尔斯',
  'K Lierse SK': '利尔斯'
};

export function buildBelgianSecondTierPatch(
  competitionCode: string,
  season: string,
  group: string | null,
  names: readonly (string | null)[],
  externalUrl: string,
  finalOnly = false,
  extraRemark = ''
): SeedCompetitionPatch {
  const labels = ['冠军', '亚军', '季军'];
  const placements = [
    CompetitionStandingPlacement.CHAMPION,
    CompetitionStandingPlacement.RUNNER_UP,
    CompetitionStandingPlacement.THIRD_PLACE
  ];
  const oldBeveren = names.some((n) => n === 'SK Beveren-Waas' || n === 'KSK Beveren');
  const missing = names.flatMap((n, i) => (n && !aliases[n] ? [`${labels[i]}${n}`] : []));
  return {
    competitionCode,
    name: `${season}${group ? ` ${group}组` : ''}`,
    season,
    year: Number(season.slice(0, 4)) + 1,
    quantity: null,
    standingMode: finalOnly
      ? CompetitionEditionStandingMode.FINAL_ONLY
      : CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championShare: group ? 2 : null,
    championGroupKey: group ? `${competitionCode}:${season}` : null,
    externalUrl,
    remark: [
      names.flatMap((n, i) => (n ? [`${labels[i]}${aliases[n] ?? n}（时名${n}）`] : [])).join('，'),
      missing.length ? `库外或未承继历史实体对应名次留空：${missing.join('、')}。` : null,
      group
        ? 'A/B双组分别授冠，无单一全国总冠军；同季两冠各按1/2分摊冠军分，次数不折半，亚季军不折半。'
        : null,
      finalOnly
        ? '整季冠亚军采用升级总决赛结果；阶段冠军、累计积分榜不重复录，季军尚无明确最终认定，本批留空。'
        : '采用最终联赛积分榜（双组时期为各组最终榜）前三，升级附加赛及升级许可不替代名次。',
      oldBeveren ? BEVEREN_HISTORY_REMARK : null,
      names.some((n) => n && aliases[n] === '利尔斯') ? LIERSE_LEGACY_IDENTITY_REMARK : null,
      extraRemark || null
    ]
      .filter(Boolean)
      .join(' '),
    standings: names.flatMap((sourceName, i) => {
      const clubName = sourceName ? aliases[sourceName] : undefined;
      return clubName
        ? [
            {
              clubName,
              placement: placements[i],
              remark: `来源时名：${sourceName}。${oldBeveren && clubName === '贝弗伦' ? BEVEREN_HISTORY_REMARK : clubName === '利尔斯' ? LIERSE_LEGACY_IDENTITY_REMARK : ''}`
            }
          ]
        : [];
    })
  };
}

type LeagueRow = [
  season: string,
  group: string | null,
  champion: string,
  runnerUp: string,
  third: string
];
const ROWS: LeagueRow[] = [
  ['1909-10', null, 'RC de Malines', 'AA La Gantoise', 'CS Verviétois'],
  ['1910-11', null, 'Uccle Sport', 'Racing Club Gantois', 'CS Verviétois'],
  ['1911-12', null, 'FC Liégeois', 'CS Verviétois', 'SC Courtrai'],
  ['1912-13', null, 'AA La Gantoise', 'Leopold Club de Bruxelles', 'FC Malinois'],
  ['1913-14', null, 'Uccle Sport', 'RC Malinois', 'FC Malinois'],
  ['1919-20', null, 'Tilleur FC', 'Standard CL', 'SC Anderlechtois'],
  ['1920-21', null, 'Standard CL', 'FC Malinois', 'SC Anderlechtois'],
  ['1921-22', null, 'Uccle Sport', 'Berchem Sport', 'RFC Liegeois'],
  ['1922-23', null, 'RFC Liegeois', 'RC Gand', 'Tilleur FC'],
  ['1923-24', 'A', 'SC Anderlechtois', 'FC Malinois', 'Liersche SK'],
  ['1923-24', 'B', 'White Star AC', 'CS La Forestoise', 'Tilleur FC'],
  ['1924-25', 'A', 'R. Tilleur FC', 'RC Malines', 'RFC Liegeois'],
  ['1924-25', 'B', 'CS Verviétois', 'Liersche SK', 'St-Ignace SC'],
  ['1925-26', 'A', 'Racing Club de Bruxelles', 'CS La Forestoise', 'FC Turnhout'],
  ['1925-26', 'B', 'FC Malinois', 'Boom FC', 'Liersche SK'],
  ['1926-27', null, 'R. Liersche SK', 'SC Anderlechtois', 'Tilleur FC'],
  ['1927-28', null, 'FC Malinois', 'Tilleur FC', 'TSV Lyra'],
  ['1928-29', null, 'FC Brugeois', 'SC Anderlechtois', 'TSV Lyra'],
  ['1929-30', null, 'RC Montegneé', 'Tubantia AC', 'CS La Forestoise'],
  ['1930-31', null, 'R. Racing Club Gand', 'FC Turnhout', 'R. Racing Club de Bruxelles'],
  ['1931-32', 'A', 'TSV Lyra', 'SC Anderlechtois', 'R. Uccle Sport'],
  ['1931-32', 'B', 'R. Racing Club de Bruxelles', 'R. Tilleur FC', 'RCS Verviétois'],
  ['1932-33', 'A', 'Belgica FC Edegem', 'ARA La Gantoise', 'White Star AC'],
  ['1932-33', 'B', 'R. Tilleur FC', 'RFC Liégeois', 'HIH Turnhout'],
  ['1933-34', 'A', 'White Star AC', 'RC Tirlemont', 'RFC Brugeois'],
  ['1933-34', 'B', 'R. Berchem Sport', 'RC Borgerhout', 'Tubantia AC'],
  ['1934-35', 'A', 'RFC Brugeois', 'AS Ostende', 'R. Uccle Sport'],
  ['1934-35', 'B', 'RSC Anderlechtois', 'RC Tirlemont', 'ARA La Gantoise'],
  ['1935-36', 'A', 'FC Turnhout', 'R. Uccle Sport', 'RRC Gand'],
  ['1935-36', 'B', 'ARA La Gantoise', 'RSC Renaisien', 'RC Montegnée'],
  ['1936-37', 'A', 'RC Tirlemont', 'Oude God Sport', 'R. Stade Louvaniste'],
  ['1936-37', 'B', 'OC Charleroi', 'US Centre', 'Boom FC'],
  ['1937-38', 'A', 'Boom FC', 'R. Tilleur FC', 'R. Uccle Sport'],
  ['1937-38', 'B', 'RCS Brugeois', 'R. Berchem Sport', 'RRC Malines'],
  ['1938-39', 'A', 'SC Eendracht Aalst', 'TSV Lyra', 'R. Berchem Sport'],
  ['1938-39', 'B', 'R. Tilleur FC', 'KRC Mechelen', 'RC Tirlemont'],
  ['1941-42', 'A', 'R. CS La Forestoise', 'RC Tirlemont', 'K. Lyra'],
  ['1941-42', 'B', 'R. Racing CB', 'R. Berchem Sport', 'R. Vilvorde FC'],
  ['1942-43', 'A', 'K. Lyra', 'FC Verbroedering Geel', 'R. Stade Louvaniste'],
  ['1942-43', 'B', 'R. Berchem Sport', 'R. FC Brugeois', 'Daring CB SR'],
  ['1943-44', 'A', 'Sint-Niklaassche SK', 'K. FC Vigor Hamme', 'R. FC Brugeois'],
  ['1943-44', 'B', 'R. FC Liégeois', 'R. Stade Louvaniste', 'R. Racing CB'],
  ['1945-46', 'A', 'R. FC Brugeois', 'R. Uccle Sport', 'R. Charleroi SC'],
  ['1945-46', 'B', 'K. Lyra', 'RC Mechelen KM', 'RC Tirlemont'],
  ['1946-47', 'A', 'R. Uccle Sport', 'FC Turnhout', 'R. Tilleur FC'],
  ['1946-47', 'B', 'R. Charleroi SC', 'R. Stade Louvaniste', 'RC Mechelen KM'],
  ['1947-48', 'A', 'RC Mechelen KM', 'Sint-Niklaasse SK', 'SC Eendracht Alost'],
  ['1947-48', 'B', 'R. Tilleur FC', 'R. White Star AC', 'Beeringen FC'],
  ['1948-49', 'A', 'R. Stade Louvaniste', 'Beringen FC', 'R. White Star AC'],
  ['1948-49', 'B', 'R. FC Brugeois', 'Lierse SK', 'FC Turnhout'],
  ['1949-50', 'A', 'Daring CB SR', 'Union St-Gilloise SR', 'R. White Star AC'],
  ['1949-50', 'B', 'Beringen FC', 'K. Lierse SK', 'K. Boom FC'],
  ['1950-51', 'A', 'Union Saint-Gilloise SR', 'R. White Star AC', 'R. Uccle Sport'],
  ['1950-51', 'B', 'R. US Tournaisienne', 'K. Kortrijk Sport', 'Sint-Niklaasse SK'],
  ['1951-52', 'A', 'R. RC de Gand', 'R. FC Brugeois', 'AS Oostende KM'],
  ['1951-52', 'B', 'K. Beringen FC', 'R. RC Tirlemont', 'K. Lyra'],
  ['1952-53', null, 'K.Lyra', 'K.Lierse SK', 'R. White Star AC'],
  [
    '1953-54',
    null,
    'K.Waterschei SV Thor Genk',
    'R. Racing Club de Bruxelles',
    'K.St.-Truidense VV'
  ],
  ['1954-55', null, 'R. Daring Club de Bruxelles', 'K.Beeringen FC', 'R. FC Brugeois'],
  ['1955-56', null, 'RCS Verviétois', 'ROC Charleroi', 'K.St.-Truidense VV'],
  ['1956-57', null, 'K.Waterschei SV Thor Genk', 'K.St.-Truidense VV', 'K.Lyra'],
  ['1957-58', null, 'K.Beringen FC', 'RRC Tournaissien', 'KFC Malinois'],
  ['1958-59', null, 'R. Daring Club de Bruxelles', 'RFC Brugeois', 'RCS Brugeois'],
  ['1959-60', null, 'KSC Eendracht Aalst', 'Patro Eisden', 'RCS Brugeois'],
  ['1960-61', null, 'KFC Diest', 'RCS Brugeois', 'Beeringen FC'],
  ['1961-62', null, 'Berchem Sport', 'Beeringen FC', 'RFC Malinois'],
  ['1962-63', null, 'RFC Malinois', 'K.Waterschei SV Thor Genk', 'KFC Turnhout'],
  ['1963-64', null, 'Union St.-Gilloise', 'R. Tilleur FC', 'ROC Charleroi'],
  ['1964-65', null, 'R. Racing White', 'RFC Malinois', 'K.St.-Niklaase SK'],
  ['1965-66', null, 'SV Waregem', 'R. Charleroi SC', 'K.Waterschei SV Thor Genk'],
  ['1966-67', null, 'SK Beveren-Waas', 'ROC Charleroi', 'R. Crossing Cl. Molenbeek'],
  ['1967-68', null, 'ARA La Gantoise', 'Union St.-Gilloise', 'K.Waterschei SV Thor Genk'],
  ['1968-69', null, 'AS Oostende KM', 'R. Crossing Cl. Molenbeek', 'K.Waterschei SV Thor Genk'],
  ['1969-70', null, 'KFC Diest', 'R. Antwerp FC', 'Daring Club de Bruxelles'],
  ['1970-71', null, 'KSV Cercle Brugge', 'KV Mechelen', 'KRC Mechelen'],
  ['1971-72', null, 'Berchem Sport', 'R. Beringen FC', 'R. Charleroi SC'],
  ['1972-73', null, 'SK Beveren-Waas', 'SV Waregem', 'R. Charleroi SC'],
  ['1973-74', null, 'R. OC Montignies-s.-S.', 'AS Oostende', 'SC Lokeren'],
  ['1974-75', null, 'KRC Mechelen', 'K.Boom FC', 'AA La Louvière'],
  ['1975-76', null, 'FC Winterslag', 'KFC Diest', 'K.Waterschei SV Thor Genk'],
  ['1976-77', null, 'K.Boom FC', 'Patro Eisden', 'St.Truidense VV'],
  ['1977-78', null, 'K.Waterschei SV Thor Genk', 'K.Berchem Sport', 'KSK Tongeren'],
  ['1978-79', null, 'KSV Cercle Brugge', 'SK Tongeren', 'KAA Gent'],
  ['1979-80', null, 'KAA Gent', 'KV Kortrijk', 'KSK Tongeren'],
  ['1980-81', null, 'KSK Tongeren', 'RFC Sérésien', 'KSK Eendracht Aalst'],
  ['1981-82', null, 'RFC Sérésien', 'K.Beerschot VAV', 'KSC Hasselt'],
  ['1982-83', null, 'KV Mechelen', 'K.St.-Niklase SK', 'KSC Hasselt'],
  ['1983-84', null, 'K.St.-Niklase SK', 'KSC Hasselt', 'RC Jet de Bruxelles'],
  ['1984-85', null, 'RWD Molenbeek', 'KRC Mechelen', 'FC Winterslag'],
  ['1985-86', null, 'Berchem Sport', 'Racing Jet de Bruxelles', 'KSC Eendracht Aalst'],
  ['1986-87', null, 'St.Truidense VV', 'KFC Winterslag', 'FC Harelbeke'],
  ['1987-88', null, 'KRC Mechelen', 'KSC Eendracht Aalst', 'K.Patro Eisden'],
  ['1988-89', null, 'FC Germinal Ekeren', 'RFC Sérésien', 'KAA Gent'],
  ['1989-90', null, 'RWD Molenbeek', 'K.Boom FC', 'FC Zwarte Leeuw'],
  ['1990-91', null, 'KSK Beveren', 'K.St.-Niklase SK Excelsior', 'K.Boom FC'],
  ['1991-92', null, 'KFC Lommelse SK', 'KFC Turnhout', 'RFC Sérésien'],
  ['1992-93', null, 'RFC Sérésien', 'K.Beerschot VAC', 'KV Oostende'],
  ['1993-94', null, 'K.St.-Truidense VV', 'R. Excelsior Mouscron', 'KSC Lokeren'],
  ['1994-95', null, 'KSV Waregem', 'K.Beerschot VAC', 'KRC Genk'],
  ['1995-96', null, 'KSC Lokeren', 'KRC Genk', 'R. Excelsior Mouscron'],
  ['1996-97', null, 'KSK Beveren', 'VC Westerlo', 'KMSK Deinze'],
  ['1997-98', null, 'KV Oostende', 'KV Kortrijk', 'KFC Turnhout'],
  ['1998-99', null, 'KV Mechelen', 'R. Antwerp FC', 'KFC Verbroedering Geel'],
  ['1999-00', null, 'R. Antwerp FC', 'KV Oostende', 'RAA Louvièroise'],
  ['2000-01', null, 'KFC Lommelse SK', 'KFC Turnhout', 'RWD Molenbeek'],
  ['2001-02', null, 'KV Mechelen', 'KSV Ingelmunster', 'RAEC Mons'],
  ['2002-03', null, 'Cercle Brugge KSV', 'KAS Eupen', 'K.Heusden-Zolder'],
  ['2003-04', null, 'FC Brussels', 'KV Oostende', 'KSV Roeselare'],
  ['2004-05', null, 'SV Zulte-Waregem', 'KSV Roeselare', 'KFC Verbroedering Geel'],
  ['2005-06', null, 'RAEC Mons', 'KVSK United (Overpelt-Lommel)', 'KFC Verbroedering Geel'],
  ['2006-07', null, 'FC Verbroedering Dender EH', 'KV Mechelen', 'KV Kortrijk'],
  ['2007-08', null, 'KV Kortrijk', 'AFC Tubize', 'Oud-Heverlee Leuven'],
  ['2008-09', null, 'K Sint-Truidense VV', 'K Lierse SK', 'R. Antwerp FC'],
  ['2009-10', null, 'K Lierse SK', 'KVSK United Overpelt-Lommel', 'Mons'],
  ['2010-11', null, 'OH Leuven', 'Lommel United', 'Mons'],
  ['2011-12', null, 'Charleroi', 'Waasland-Beveren', 'Eupen'],
  ['2012-13', null, 'KV Oostende', 'Mouscron-Péruwelz', 'Westerlo'],
  ['2013-14', null, 'Westerlo', 'KAS Eupen', 'Sint-Truiden'],
  ['2014-15', null, 'Sint-Truiden', 'Lommel United', 'Eupen'],
  ['2015-16', null, 'WS Brussels', 'Eupen', 'Antwerp']
];

export const BELGIUM_SECOND_DIVISION_PATCHES: SeedCompetitionPatch[] = ROWS.map(
  ([season, group, ...names]) => {
    const start = Number(season.slice(0, 4));
    const french = start === 1909 || start === 1912 || (start >= 1941 && start <= 1951);
    const externalUrl = french
      ? `https://fr.wikipedia.org/wiki/Championnat_de_Belgique_de_football_de_deuxi%C3%A8me_division_${start}-${start + 1}`
      : start <= 2007
        ? HISTORY_URL
        : start === 2008
          ? 'https://www.rsssf.org/tablesb/belg09.html'
          : `https://en.wikipedia.org/wiki/${season.replace('-', '%E2%80%93')}_Belgian_Second_Division`;
    return buildBelgianSecondTierPatch(
      BELGIUM_SECOND_DIVISION_CODE,
      season,
      group,
      names,
      externalUrl,
      false,
      season === '1980-81'
        ? '梅赫伦常规第五，经升级附加赛升级，不记联赛冠军或前三。'
        : season === '1989-90'
          ? '亨克常规第四，经升级附加赛升级，不记联赛冠军或前三。'
          : season === '1988-89'
            ? '根特常规第三且赢升级附加赛，仍只记一条联赛季军。'
            : season === '2015-16'
              ? '白星布鲁塞尔冠军因许可未升级，欧本以亚军升级，不改写冠亚季军。'
              : ''
    );
  }
);
