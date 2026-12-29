import {
  GREECE_EXPANSION_CLUB_SEEDS,
  GREECE_EXPANSION_SOURCE_CLUBS
} from '../../../greece-libya-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const GREECE_CUP_CODE = 'GREECE_CUP';
export const GREECE_CUP_URL = 'https://en.wikipedia.org/wiki/Greek_Football_Cup';
export const GREECE_CUP_RSSSF_URL = 'https://www.rsssf.org/tablesg/grkcuphist.html';
export const GREECE_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: GREECE_CUP_CODE,
  name: '希腊杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-29',
  sources: [
    { label: '希腊足协全国杯赛沿革与历届冠亚军汇总', url: GREECE_CUP_URL },
    { label: 'RSSSF历届决赛、重赛、两回合及83次授冠记录', url: GREECE_CUP_RSSSF_URL },
    {
      label: '1961-62决赛中止、未授杯',
      url: 'https://en.wikipedia.org/wiki/1961%E2%80%9362_Greek_Football_Cup'
    },
    {
      label: '1963-64直接授予AEK冠军，无亚军',
      url: 'https://en.wikipedia.org/wiki/1963%E2%80%9364_Greek_Football_Cup'
    },
    {
      label: '1965-66奥林匹亚科斯未出赛，AEK授冠',
      url: 'https://en.wikipedia.org/wiki/1965%E2%80%9366_Greek_Football_Cup'
    },
    {
      label: '2025-26决赛OFI加时3-2胜PAOK',
      url: 'https://en.wikipedia.org/wiki/2025%E2%80%9326_Greek_Football_Cup'
    }
  ],
  notes: [
    '2026-12-29按用户UID补入球队并关联已核名次；当前19队83冠82亚共165条、186分，本批新增26条。已有名次ID及全部球员关联保留，仍不自动关联球员。',
    '希腊足协1931年创办的全国主要杯赛，首届1931-32，截至2025-26共83次授冠。停办的1933-38、1941-46和1940-41中止赛季不录；1961-62决赛中止未授杯，不将两家决赛球队记为亚军；2026-27未完赛不录。',
    '1963-64雅典AEK直接授冠，无亚军；1965-66奥林匹亚科斯未参加决赛，AEK获授冠军、奥林匹亚科斯仍按历届统计记亚军。1968-69决赛1-1后以抽签决定帕纳辛奈科斯夺冠，不误写为点球。',
    '1932-33、1948-49、1951-52、1959-60的重赛只计一届；1990-91、1991-92两回合决赛各只计一届，比赛比分、加时和点球保留来源。2025-26 OFI加时3-2 PAOK；新赛制的联赛阶段不另记联赛冠军。',
    '关联希腊772及欧足联，国内一级杯赛、现行、FINAL_ONLY，仅最终冠亚军，无季殿军。基础3/1.5乘默认质量系数0.5为实际1.5/0.75分，无频率、规模或冠军分摊，未逐届核准参赛总数留空。'
  ]
};

export const GREECE_CUP_CLUBS: SeedClub[] = [
  { uid: '981', name: '奥林匹亚科斯', countryName: '希腊' },
  { uid: '983', name: '帕纳辛奈科斯', countryName: '希腊' },
  { uid: '969', name: '塞萨洛尼基阿瑞斯', countryName: '希腊' },
  { uid: '984', name: '帕尼奥尼奥斯', countryName: '希腊' },
  { uid: '967', name: '雅典AEK', countryName: '希腊' },
  { uid: '982', name: '塞萨洛尼基', countryName: '希腊' },
  ...GREECE_EXPANSION_CLUB_SEEDS.filter((club) =>
    [
      '978',
      '980',
      '968',
      '976',
      '129692',
      '694366',
      '973',
      '2000126219',
      '129682',
      '129668',
      '970',
      '975',
      '985'
    ].includes(club.uid)
  )
];
export const GREECE_CUP_EXPECTED = { editions: 83, standings: 165 };
export const GREECE_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  奥林匹亚科斯: [29, 13],
  帕纳辛奈科斯: [20, 10],
  塞萨洛尼基阿瑞斯: [1, 9],
  帕尼奥尼奥斯: [2, 4],
  雅典AEK: [16, 11],
  塞萨洛尼基: [8, 16],
  拉里萨: [2, 2],
  OFI克里特: [2, 2],
  斯米尔尼阿波罗: [0, 1],
  伊拉克里斯: [1, 4],
  阿特罗米托斯: [0, 2],
  阿斯特拉斯特里波利斯: [0, 1],
  比雷埃夫斯: [1, 0],
  卡斯托里亚: [1, 0],
  多克萨德拉马斯: [0, 3],
  佩亚列科斯: [0, 1],
  雅典科斯: [0, 1],
  伊奥尼科斯: [0, 1],
  克桑西: [0, 1]
};
export const GREECE_CUP_EXPECTED_SCORES: Record<string, number> = {
  奥林匹亚科斯: 53.25,
  帕纳辛奈科斯: 37.5,
  塞萨洛尼基阿瑞斯: 8.25,
  帕尼奥尼奥斯: 6,
  雅典AEK: 32.25,
  塞萨洛尼基: 24,
  拉里萨: 4.5,
  OFI克里特: 4.5,
  斯米尔尼阿波罗: 0.75,
  伊拉克里斯: 4.5,
  阿特罗米托斯: 1.5,
  阿斯特拉斯特里波利斯: 0.75,
  比雷埃夫斯: 1.5,
  卡斯托里亚: 1.5,
  多克萨德拉马斯: 2.25,
  佩亚列科斯: 0.75,
  雅典科斯: 0.75,
  伊奥尼科斯: 0.75,
  克桑西: 0.75
};

// Keep the complete national result even when a finalist is not in the club catalog.
const FINAL_ROWS: Array<[string, string, string | null, string]> = [
  ['1931-32', 'AEK', 'Aris', 'AEK 5-3 Aris'],
  ['1932-33', 'Ethnikos', 'Aris', 'Ethnikos 2-2 Aris；重赛：Ethnikos 2-1 Aris'],
  ['1938-39', 'AEK', 'PAOK', 'AEK 2-1 PAOK'],
  ['1939-40', 'Panathinaikos', 'Aris', 'Panathinaikos 3-1 Aris'],
  ['1946-47', 'Olympiakos', 'Iraklis', 'Olympiakos 5-0 Iraklis'],
  ['1947-48', 'Panathinaikos', 'AEK', 'Panathinaikos 2-1 AEK'],
  ['1948-49', 'AEK', 'Panathinaikos', 'AEK 0-0 Panathinaikos；重赛：AEK 2-1 Panathinaikos [aet]'],
  ['1949-50', 'AEK', 'Aris', 'AEK 4-0 Aris'],
  ['1950-51', 'Olympiakos', 'PAOK', 'Olympiakos 4-0 PAOK'],
  [
    '1951-52',
    'Olympiakos',
    'Panionios',
    'Olympiakos 2-2 Panionios；重赛：Olympiakos 2-0 Panionios'
  ],
  ['1952-53', 'Olympiakos', 'AEK', 'Olympiakos 3-2 AEK'],
  ['1953-54', 'Olympiakos', 'Doxa Dramas', 'Olympiakos 2-0 Doxa Dramas'],
  ['1954-55', 'Panathinaikos', 'PAOK', 'Panathinaikos 2-0 PAOK'],
  ['1955-56', 'AEK', 'Olympiakos', 'AEK 2-1 Olympiakos'],
  ['1956-57', 'Olympiakos', 'Iraklis', 'Olympiakos 2-0 Iraklis'],
  ['1957-58', 'Olympiakos', 'Doxa Dramas', 'Olympiakos 5-1 Doxa Dramas'],
  ['1958-59', 'Olympiakos', 'Doxa Dramas', 'Olympiakos 2-1 Doxa Dramas'],
  [
    '1959-60',
    'Olympiakos',
    'Panathinaikos',
    'Olympiakos 1-1 Panathinaikos；重赛：Olympiakos 3-0 Panathinaikos'
  ],
  ['1960-61', 'Olympiakos', 'Panionios', 'Olympiakos 3-0 Panionios'],
  ['1962-63', 'Olympiakos', 'Pierikos', 'Olympiakos 3-0 Pierikos'],
  ['1963-64', 'AEK', null, '未进行决赛，希腊足协直接授予AEK冠军，无亚军。'],
  ['1964-65', 'Olympiakos', 'Panathinaikos', 'Olympiakos 1-0 Panathinaikos'],
  ['1965-66', 'AEK', 'Olympiakos', 'AEK w/o Olympiakos [dns]'],
  ['1966-67', 'Panathinaikos', 'Panionios', 'Panathinaikos 1-0 Panionios'],
  ['1967-68', 'Olympiakos', 'Panathinaikos', 'Olympiakos 1-0 Panathinaikos'],
  [
    '1968-69',
    'Panathinaikos',
    'Olympiakos',
    'Panathinaikos 1-1 Olympiakos [Panathinaikos won on lots]'
  ],
  ['1969-70', 'Aris', 'PAOK', 'Aris 1-0 PAOK'],
  ['1970-71', 'Olympiakos', 'PAOK', 'Olympiakos 3-1 PAOK'],
  ['1971-72', 'PAOK', 'Panathinaikos', 'PAOK 2-1 Panathinaikos'],
  ['1972-73', 'Olympiakos', 'PAOK', 'Olympiakos 1-0 PAOK'],
  ['1973-74', 'PAOK', 'Olympiakos', 'PAOK 2-2 Olympiakos [4-3 pen]'],
  ['1974-75', 'Olympiakos', 'Panathinaikos', 'Olympiakos 1-0 Panathinaikos'],
  ['1975-76', 'Iraklis', 'Olympiakos', 'Iraklis 4-4 Olympiakos [6-5 pen]'],
  ['1976-77', 'Panathinaikos', 'PAOK', 'Panathinaikos 2-1 PAOK'],
  ['1977-78', 'AEK', 'PAOK', 'AEK 2-0 PAOK'],
  ['1978-79', 'Panionios', 'AEK', 'Panionios 3-1 AEK'],
  ['1979-80', 'Kastoria', 'Iraklis', 'Kastoria 5-2 Iraklis'],
  ['1980-81', 'Olympiakos', 'PAOK', 'Olympiakos 3-1 PAOK'],
  ['1981-82', 'Panathinaikos', 'Larisa', 'Panathinaikos 1-0 Larisa'],
  ['1982-83', 'AEK', 'PAOK', 'AEK 2-0 PAOK'],
  ['1983-84', 'Panathinaikos', 'Larisa', 'Panathinaikos 2-0 Larisa'],
  ['1984-85', 'Larisa', 'PAOK', 'Larisa 4-1 PAOK'],
  ['1985-86', 'Panathinaikos', 'Olympiakos', 'Panathinaikos 4-0 Olympiakos'],
  ['1986-87', 'OFI', 'Iraklis', 'OFI 1-1 Iraklis [3-1 pen]'],
  ['1987-88', 'Panathinaikos', 'Olympiakos', 'Panathinaikos 2-2 Olympiakos [4-3 pen]'],
  ['1988-89', 'Panathinaikos', 'Panionios', 'Panathinaikos 3-1 Panionios'],
  ['1989-90', 'Olympiakos', 'OFI', 'Olympiakos 4-2 OFI'],
  ['1990-91', 'Panathinaikos', 'Athinaikos', 'Panathinaikos 3-0 2-1 Athinaikos'],
  ['1991-92', 'Olympiakos', 'PAOK', 'Olympiakos 1-1 2-0 PAOK'],
  ['1992-93', 'Panathinaikos', 'Olympiakos', 'Panathinaikos 1-0 Olympiakos'],
  ['1993-94', 'Panathinaikos', 'AEK', 'Panathinaikos 3-3 AEK [aet, 4-2 pen]'],
  ['1994-95', 'Panathinaikos', 'AEK', 'Panathinaikos 1-0 AEK [aet]'],
  ['1995-96', 'AEK', 'Apollon', 'AEK 7-1 Apollon'],
  ['1996-97', 'AEK', 'Panathinaikos', 'AEK 0-0 Panathinaikos [5-3 pen]'],
  ['1997-98', 'Panionios', 'Panathinaikos', 'Panionios 1-0 Panathinaikos'],
  ['1998-99', 'Olympiakos', 'Panathinaikos', 'Olympiakos 2-0 Panathinaikos'],
  ['1999-00', 'AEK', 'Ionikos', 'AEK 2-0 Ionikos'],
  ['2000-01', 'PAOK', 'Olympiakos', 'PAOK 4-2 Olympiakos'],
  ['2001-02', 'AEK', 'Olympiakos', 'AEK 2-1 Olympiakos'],
  ['2002-03', 'PAOK', 'Aris', 'PAOK 1-0 Aris'],
  ['2003-04', 'Panathinaikos', 'Olympiakos', 'Panathinaikos 3-1 Olympiakos'],
  ['2004-05', 'Olympiakos', 'Aris', 'Olympiakos 3-0 Aris'],
  ['2005-06', 'Olympiakos', 'AEK', 'Olympiakos 3-0 AEK'],
  ['2006-07', 'Larisa', 'Panathinaikos', 'Larisa 2-1 Panathinaikos'],
  ['2007-08', 'Olympiakos', 'Aris', 'Olympiakos 2-0 Aris'],
  ['2008-09', 'Olympiakos', 'AEK', 'Olympiakos 4-4 AEK [aet, 15-14 pen]'],
  ['2009-10', 'Panathinaikos', 'Aris', 'Panathinaikos 1-0 Aris'],
  ['2010-11', 'AEK', 'Atromitos', 'AEK 3-0 Atromitos'],
  ['2011-12', 'Olympiakos', 'Atromitos', 'Olympiakos 2-1 Atromitos [aet]'],
  ['2012-13', 'Olympiakos', 'Asteras Tripolis', 'Olympiakos 3-1 Asteras Tripolis [aet]'],
  ['2013-14', 'Panathinaikos', 'PAOK', 'Panathinaikos 4-1 PAOK'],
  ['2014-15', 'Olympiakos', 'Xanthi', 'Olympiakos 3-1 Xanthi'],
  ['2015-16', 'AEK', 'Olympiakos', 'AEK 2-1 Olympiakos'],
  ['2016-17', 'PAOK', 'AEK', 'PAOK 2-1 AEK'],
  ['2017-18', 'PAOK', 'AEK', 'PAOK 2-0 AEK'],
  ['2018-19', 'PAOK', 'AEK', 'PAOK 1-0 AEK'],
  ['2019-20', 'Olympiakos', 'AEK', 'Olympiakos 1-0 AEK'],
  ['2020-21', 'PAOK', 'Olympiakos', 'PAOK 2-1 Olympiakos'],
  ['2021-22', 'Panathinaikos', 'PAOK', 'Panathinaikos 1-0 PAOK'],
  ['2022-23', 'AEK', 'PAOK', 'AEK 2-0 PAOK'],
  ['2023-24', 'Panathinaikos', 'Aris', 'Panathinaikos 1-0 Aris'],
  ['2024-25', 'Olympiakos', 'OFI', 'Olympiakos 2-0 OFI'],
  ['2025-26', 'OFI', 'PAOK', 'OFI 3-2 PAOK [aet]']
];
const SOURCE_CLUBS: Record<string, string> = {
  Olympiakos: '奥林匹亚科斯',
  Panathinaikos: '帕纳辛奈科斯',
  Aris: '塞萨洛尼基阿瑞斯',
  Panionios: '帕尼奥尼奥斯',
  AEK: '雅典AEK',
  PAOK: '塞萨洛尼基',
  ...GREECE_EXPANSION_SOURCE_CLUBS
};
const SOURCE_NAMES: Record<string, string> = {
  ...SOURCE_CLUBS,
  AEK: '雅典AEK',
  PAOK: '塞萨洛尼基',
  Ethnikos: '比雷埃夫斯民族',
  Iraklis: '伊拉克利斯',
  Larisa: '拉里萨',
  OFI: 'OFI克里特',
  Apollon: '阿波罗迈尼斯',
  Atromitos: '阿特罗米托斯',
  'Asteras Tripolis': '特里波利斯之星',
  Kastoria: '卡斯托里亚',
  'Doxa Dramas': '德拉马多克萨',
  Pierikos: '皮埃里科斯',
  Athinaikos: '雅典竞技',
  Ionikos: '伊奥尼科斯',
  Xanthi: '克桑西',
  ...GREECE_EXPANSION_SOURCE_CLUBS
};
const SEASON_NOTES: Record<string, string> = {
  '1963-64':
    '奥林匹亚科斯与帕纳辛奈科斯半决赛中止后被逐出赛事，AEK获直接授冠，无亚军，不为两支半决赛球队创建亚军。',
  '1965-66':
    '因赛程安排及备战欧战，奥林匹亚科斯未出赛；AEK获授杯，奥林匹亚科斯按RSSSF及维基汇总仍记亚军，不虚构比赛比分。',
  '1968-69': '决赛加时后1-1，帕纳辛奈科斯经抽签夺冠，不是点球决胜。',
  '1990-91': '两回合决赛帕纳辛奈科斯3-0、2-1，总比分5-1，只计一届。',
  '1991-92': '两回合决赛奥林匹亚科斯1-1、2-0，总比分3-1，只计一届。',
  '2008-09': '决赛90分钟3-3、加时4-4，奥林匹亚科斯点球15-14胜，只计一次冠军。',
  '2025-26': '2026-04-25决赛，OFI加时3-2击败PAOK取得第二冠，2026-27尚未完赛不预录。'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const GREECE_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp, result]) => {
    const names = [champion, runnerUp];
    const missing = names.flatMap((name, index) =>
      name && !SOURCE_CLUBS[name] ? [`${labels[index]}${SOURCE_NAMES[name]}（${name}）`] : []
    );
    return {
      competitionCode: GREECE_CUP_CODE,
      name: season,
      season,
      year: Number(season.slice(0, 4)) + 1,
      quantity: null,
      host: '希腊',
      externalUrl: `https://en.wikipedia.org/wiki/${season.replace('-', '%E2%80%93')}_Greek_Football_Cup`,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championShare: null,
      championGroupKey: null,
      remark: [
        names
          .flatMap((name, index) =>
            name ? [`${labels[index]}${SOURCE_NAMES[name]}（${name}）`] : []
          )
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        !runnerUp ? '直接授冠，无亚军。' : null,
        `来源决赛记录：${result}。`,
        SEASON_NOTES[season]
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        name && SOURCE_CLUBS[name]
          ? [
              {
                placement: placements[index],
                clubName: SOURCE_CLUBS[name],
                remark: `最终${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
