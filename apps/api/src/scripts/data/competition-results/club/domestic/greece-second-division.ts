import {
  GREECE_EXPANSION_CLUB_SEEDS,
  GREECE_EXPANSION_SOURCE_CLUBS
} from '../../../greece-libya-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const GREECE_SECOND_DIVISION_CODE = 'GREECE_SECOND_DIVISION';
export const GREECE_SECOND_DIVISION_URL = 'https://en.wikipedia.org/wiki/Super_League_Greece_2';
export const GREECE_SECOND_DIVISION_METADATA: CompetitionDataMetadata = {
  competitionCode: GREECE_SECOND_DIVISION_CODE,
  name: '希腊足球甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-29',
  sources: [
    { label: '现行第二级别及历届分区冠军', url: GREECE_SECOND_DIVISION_URL },
    {
      label: '旧Beta Ethniki及Football League层级变动',
      url: 'https://en.wikipedia.org/wiki/Football_League_Greece'
    },
    { label: 'RSSSF历届二级冠军索引', url: 'https://www.rsssf.org/tablesg/grk2champ.html' },
    { label: 'RSSSF历史二级最终积分榜', url: 'https://www.rsssf.org/tablesg/grk2hist.html' },
    {
      label: '佩亚列科斯逐季历史及荣誉栏：1983-84亚军',
      url: 'https://en.wikipedia.org/wiki/S.F.K._Pierikos_(football)'
    },
    {
      label: '2005-06阿瑞斯全国第三',
      url: 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Beta_Ethniki'
    },
    ...[2015, 2017, 2018, 2025, 2026].map((year) => ({
      label: `${year - 1}-${String(year).slice(-2)}最终名次`,
      url: `https://www.rsssf.org/tablesg/grk${year}.html`
    }))
  ],
  notes: [
    '2026-12-29按用户UID补入球队并关联已核名次；当前16队33冠21亚22季共76条、37.29分，本批新增67条，包含复核后补入的佩亚列科斯1983-84亚军。已有名次ID及全部球员关联保留，仍不自动关联球员。',
    '1962-63至2025-26共64个正式完赛季、103个届次，历史独立分区分别建档。统一维护Beta Ethniki、2010-2019第二级Football League及2019起Super League 2，球队详情同赛事合并。1959-62非正式前身和2026-27未完赛不纳入。',
    '旧Football League自2019-20起降为第三级，2021撤销；不将其2019-20、2020-21成绩混作二级荣誉。2013-14、2014-15取全国升级组最终名次，不重复计南北预赛。',
    '沿用国内二级联赛基础冠亚季2/0.8/0.5乘默认质量系数0.5，通常1/0.4/0.25分。独立分组冠军按该季全部正式组冠军数分摊，包含库外冠军；次数及亚季不分摊。近期二级Super Cup独立于分区联赛，不替换双区冠军，也不重复授联赛冠军。',
    '1978-79北区按RSSSF逐季最终表记Doxa Drama冠军，Pierikos因操纵比赛受罚降级；总索引误列Pierikos，不照抄。1983-84按RSSSF逐季最终榜及佩亚列科斯球队历史、荣誉栏记亚军；两队同积49分，Panachaiki第一、Pierikos第二，保留冠军索引写共享冠军的分歧，不重复授冠。',
    '资料不完整：所有正式赛季保留已核冠军来源；仅与本批库内球队相关的全国或分区最终前三逐条核实，其余未知亚季不推定，库外已核结果保留届次备注，dataComplete=false。未逐届核准参赛数留空。'
  ]
};

export const GREECE_SECOND_DIVISION_CLUBS: SeedClub[] = [
  { uid: '967', name: '雅典AEK', countryName: '希腊' },
  { uid: '969', name: '塞萨洛尼基阿瑞斯', countryName: '希腊' },
  { uid: '984', name: '帕尼奥尼奥斯', countryName: '希腊' },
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
export const GREECE_SECOND_DIVISION_EXPECTED = { editions: 103, standings: 76 };
export const GREECE_SECOND_DIVISION_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  雅典AEK: [1, 0, 0],
  塞萨洛尼基阿瑞斯: [1, 1, 2],
  帕尼奥尼奥斯: [1, 1, 2],
  拉里萨: [5, 3, 1],
  OFI克里特: [3, 1, 3],
  斯米尔尼阿波罗: [5, 1, 3],
  伊拉克里斯: [2, 2, 0],
  阿特罗米托斯: [3, 3, 0],
  阿斯特拉斯特里波利斯: [1, 0, 0],
  比雷埃夫斯: [1, 0, 2],
  卡斯托里亚: [1, 2, 2],
  多克萨德拉马斯: [3, 2, 4],
  佩亚列科斯: [1, 3, 1],
  雅典科斯: [2, 0, 0],
  伊奥尼科斯: [2, 1, 2],
  克桑西: [1, 1, 0]
};
export const GREECE_SECOND_DIVISION_EXPECTED_SCORES: Record<string, number> = {
  雅典AEK: 1,
  塞萨洛尼基阿瑞斯: 1.9,
  帕尼奥尼奥斯: 1.9,
  拉里萨: 4.78,
  OFI克里特: 2.98,
  斯米尔尼阿波罗: 4.14,
  伊拉克里斯: 1.8,
  阿特罗米托斯: 3.03,
  阿斯特拉斯特里波利斯: 1,
  比雷埃夫斯: 1.5,
  卡斯托里亚: 1.63,
  多克萨德拉马斯: 3.55,
  佩亚列科斯: 1.78,
  雅典科斯: 2,
  伊奥尼科斯: 2.9,
  克桑西: 1.4
};

// 冠军顺序与RSSSF当年的分组表头一致；四区/三区用原组号，不擅自改成南北区。
const EARLY_GROUP_WINNERS: Array<[string, string[]]> = [
  ['1962-63', ['Olympiakos Chalkida', 'Pagkorinthiakos', 'Doxa Drama', 'Edessaikos']],
  ['1963-64', ['Panachaiki', 'Proodeftiki', 'Achilleas Trikala', 'Filippi Kavala']],
  ['1964-65', ['Aigaleo', 'Vyzas Megara', 'Panserraikos', 'Edessaikos']],
  ['1965-66', ['OFI', 'Vyzas Megara', 'Veria']],
  ['1966-67', ['Panelefsiniakos', 'Olympiakos-Ethnikos Volos', 'AEK Kavalas']],
  ['1967-68', ['Chalkida', 'Trikala']],
  ['1968-69', ['Panachaiki', 'Kavala']],
  ['1969-70', ['Apollon Smyrnis', 'Fostiras', 'Veria']],
  ['1970-71', ['Panachaiki', 'Trikala', 'Olympiakos-Ethnikos Volos']],
  ['1971-72', ['Kalamata', 'Atromitos', 'Panserraikos']],
  ['1972-73', ['Apollon Smyrnis', 'AEL', 'Apollon Kalamarias']],
  ['1973-74', ['PAS Giannina', 'Kalamata', 'Kastoria']],
  ['1974-75', ['Panaitolikos', 'Apollon Smyrnis', 'Pierikos']],
  ['1975-76', ['OFI', 'Kavala']],
  ['1976-77', ['Aigaleo', 'Veria']],
  ['1977-78', ['Rodos', 'AEL']],
  ['1978-79', ['Korinthos', 'Doxa Drama']],
  ['1979-80', ['Atromitos', 'Panserraikos']],
  ['1980-81', ['Rodos', 'Iraklis']],
  ['1981-82', ['Panachaiki', 'Makedonikos']],
  ['1982-83', ['Aigaleo', 'Apollon Kalamarias']]
];
const SINGLE_WINNERS: Array<[string, string]> = [
  ['1983-84', 'Panachaiki / Pierikos（冠军口径存在分歧）'],
  ['1984-85', 'PAS Giannina'],
  ['1985-86', 'Diagoras'],
  ['1986-87', 'Panachaiki'],
  ['1987-88', 'Doxa Drama'],
  ['1988-89', 'Xanthi'],
  ['1989-90', 'Athinaikos'],
  ['1990-91', 'Ethnikos Piraeus'],
  ['1991-92', 'Apollon Kalamarias'],
  ['1992-93', 'Naoussa'],
  ['1993-94', 'Ionikos'],
  ['1994-95', 'Paniliakos'],
  ['1995-96', 'Kavala'],
  ['1996-97', 'Panionios'],
  ['1997-98', 'Aris Thessaloniki'],
  ['1998-99', 'Trikala'],
  ['1999-00', 'Athinaikos'],
  ['2000-01', 'Aigaleo'],
  ['2001-02', 'PAS Giannina'],
  ['2002-03', 'Chalkidona'],
  ['2003-04', 'Kerkyra'],
  ['2004-05', 'AEL'],
  ['2005-06', 'Ergotelis'],
  ['2006-07', 'Asteras Tripolis'],
  ['2007-08', 'Panserraikos'],
  ['2008-09', 'Atromitos'],
  ['2009-10', 'Olympiakos Volos'],
  ['2010-11', 'Panaitolikos'],
  ['2011-12', 'Panthrakikos'],
  ['2012-13', 'Apollon Smyrnis'],
  ['2013-14', 'Niki Volou'],
  ['2014-15', 'AEK Athens'],
  ['2015-16', 'AEL'],
  ['2016-17', 'Apollon Smyrnis'],
  ['2017-18', 'OFI'],
  ['2018-19', 'Volos'],
  ['2019-20', 'PAS Giannina'],
  ['2020-21', 'Ionikos'],
  ['2021-22', 'Levadiakos']
];
// 有独立二级Super Cup的2024-25、2025-26仍各有两个联赛分区冠军。
const RECENT_GROUP_WINNERS: Array<[string, string[]]> = [
  ['2022-23', ['Panserraikos', 'Kifisia']],
  ['2023-24', ['Levadiakos', 'Athens Kallithea']],
  ['2024-25', ['AEL', 'Kifisia']],
  ['2025-26', ['Iraklis', 'Kalamata']]
];
const FINAL_PODIUMS: Record<string, [string, string, string]> = {
  '1963-64 第2组': ['Proodeftiki', 'Vyzas Megara', 'OFI'],
  '1965-66 第1组': ['OFI', 'Fostiras', 'Panaitolikos'],
  '1965-66 第3组': ['Veria', 'Apollon Kalamarias', 'Kastoria'],
  '1966-67 第1组': ['Panelefsiniakos', 'Panachaiki', 'OFI'],
  '1967-68 南区': ['Chalkida', 'OFI', 'Kalamata'],
  '1968-69 北区': ['Kavala', 'Olympiakos Volos', 'Doxa Drama'],
  '1969-70 第3组': ['Veria', 'Doxa Drama', 'Edessaikos'],
  '1970-71 第3组': ['Olympiakos-Ethnikos Volos', 'Kastoria', 'Apollon Kalamarias'],
  '1971-72 第3组': ['Panserraikos', 'AEL', 'Apollon Kalamarias'],
  '1972-73 第3组': ['Apollon Kalamarias', 'Kastoria', 'Naoussa'],
  '1973-74 第2组': ['Kalamata', 'Atromitos', 'Proodeftiki'],
  '1973-74 第3组': ['Kastoria', 'Pierikos', 'Doxa Drama'],
  '1974-75 第3组': ['Pierikos', 'Naoussa', 'Doxa Drama'],
  '1976-77 北区': ['Veria', 'Doxa Drama', 'AEL'],
  '1977-78 南区': ['Rodos', 'Atromitos', 'Panelefsiniakos'],
  '1977-78 北区': ['AEL', 'Olympiakos Volos', 'Doxa Drama'],
  '1978-79 南区': ['Korinthos', 'Atromitos', 'Panelefsiniakos'],
  '1980-81 北区': ['Iraklis', 'Pierikos', 'Olympiakos Volos'],
  '1983-84': ['Panachaiki', 'Pierikos', 'Agrotikos Asteras'],
  '1987-88': ['Doxa Drama', 'Olympiakos Volos', 'Apollon Smyrnis'],
  '1988-89': ['Xanthi', 'Panserraikos', 'Ionikos'],
  '1990-91': ['Ethnikos Piraeus', 'Korinthos', 'Pierikos'],
  '1991-92': ['Apollon Kalamarias', 'Ionikos', 'Edessaikos'],
  '1993-94': ['Ionikos', 'Kavala', 'Ethnikos Piraeus'],
  '1995-96': ['Kavala', 'Veria', 'Kastoria'],
  '1992-93': ['Naoussa', 'Levadiakos', 'Panionios'],
  '1996-97': ['Panionios', 'Proodeftiki', 'Ethnikos Piraeus'],
  '1997-98': ['Aris Thessaloniki', 'Panelefsiniakos', 'Ethnikos Asteras'],
  '2005-06': ['Ergotelis', 'Kerkyra', 'Aris Thessaloniki'],
  '2014-15': ['AEK Athens', 'Iraklis', 'Apollon Smyrnis'],
  '2010-11': ['Panaitolikos', 'PAS Giannina', 'OFI'],
  '2019-20': ['PAS Giannina', 'Apollon Smyrnis', 'Chania'],
  '2020-21': ['Ionikos', 'Xanthi', 'Levadiakos'],
  '2022-23 北区': ['Panserraikos', 'AEL', 'Niki Volou'],
  '2022-23 南区': ['Kifisia', 'Athens Kallithea', 'Apollon Smyrnis'],
  '2023-24 北区': ['Levadiakos', 'AEL', 'Makedonikos'],
  '2023-24 南区': ['Athens Kallithea', 'Chania', 'Ionikos'],
  '2024-25 北区': ['AEL', 'Iraklis', 'PAS Giannina'],
  '2016-17': ['Apollon Smyrnis', 'Lamia', 'Aris Thessaloniki'],
  '2017-18': ['OFI', 'Aris Thessaloniki', 'Panachaiki'],
  '2024-25 南区': ['Kifisia', 'Kalamata', 'Panionios'],
  '2025-26 南区': ['Kalamata', 'Panionios', 'Marko']
};
const SOURCE_CLUBS: Record<string, string> = {
  'AEK Athens': '雅典AEK',
  'Aris Thessaloniki': '塞萨洛尼基阿瑞斯',
  Panionios: '帕尼奥尼奥斯',
  ...GREECE_EXPANSION_SOURCE_CLUBS
};
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];
const rows: Array<[string, string, string, number]> = [
  ...EARLY_GROUP_WINNERS.flatMap(([season, winners]) =>
    winners.map((winner, index): [string, string, string, number] => [
      season,
      winners.length === 2 ? ['南区', '北区'][index] : `第${index + 1}组`,
      winner,
      winners.length
    ])
  ),
  ...SINGLE_WINNERS.map(([season, winner]): [string, string, string, number] => [
    season,
    '',
    winner,
    1
  ]),
  ...RECENT_GROUP_WINNERS.flatMap(([season, winners]) =>
    winners.map((winner, index): [string, string, string, number] => [
      season,
      ['北区', '南区'][index],
      winner,
      winners.length
    ])
  )
];

export const GREECE_SECOND_DIVISION_PATCHES: SeedCompetitionPatch[] = rows.map(
  ([season, group, winner, share]) => {
    const start = Number(season.slice(0, 4));
    const year = start + 1;
    const name = group ? `${season} ${group}` : season;
    const podium = FINAL_PODIUMS[name];
    const results = podium ?? [winner];
    const stage = group || '全国';
    const league =
      start < 2010 ? 'Beta Ethniki' : start < 2019 ? 'Football League（第二级）' : 'Super League 2';
    return {
      competitionCode: GREECE_SECOND_DIVISION_CODE,
      name,
      season,
      year,
      quantity: null,
      includeInStats: true,
      host: `希腊，${stage}主客场联赛`,
      externalUrl:
        start < 1999
          ? `https://www.rsssf.org/tablesg/grk2hist.html#${String(year).slice(-2)}`
          : season === '2005-06'
            ? 'https://en.wikipedia.org/wiki/2005%E2%80%9306_Beta_Ethniki'
            : `https://www.rsssf.org/tablesg/grk${year < 2010 ? String(year).slice(-2) : year}.html`,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: group ? `${GREECE_SECOND_DIVISION_CODE}:${season}` : null,
      championShare: group ? share : null,
      remark: [
        `${league}，${stage}最终名次。`,
        results
          .map((source, index) => `${labels[index]}${SOURCE_CLUBS[source] ?? source}（${source}）`)
          .join('，') + '。',
        results.some((source) => !SOURCE_CLUBS[source])
          ? `库外已核名次留空：${results.flatMap((source, index) => (!SOURCE_CLUBS[source] ? [`${labels[index]}${source}`] : [])).join('、')}。`
          : null,
        !podium ? '本届未逐条核准亚季军，不由升级资格、其他分区或保级组推定。' : null,
        group
          ? `本届为${group}，非全国统一名次；同季${share}个分区冠军，冠军分按1/${share}计，次数及亚季分不折减。`
          : null,
        ['2013-14', '2014-15'].includes(season)
          ? '采用全国升级组最终结果，不重复记录南北预赛冠军。'
          : null,
        ['2024-25', '2025-26'].includes(season)
          ? '分区名次采用升级附加赛后的最终榜；二级Super Cup为独立比赛，其结果不替代联赛分区冠军。'
          : null,
        season === '1983-84'
          ? 'RSSSF逐季最终榜列Panachaiki第一、Pierikos第二，两队同积49分；佩亚列科斯球队历史及荣誉栏也明确为亚军，本届按最终名次录亚军。冠军索引仍写共享冠军，保留来源分歧，不据此重复授冠。'
          : null,
        season === '1978-79' && group === '北区'
          ? '采用RSSSF逐季最终表：Doxa Drama第一并升级，Pierikos第三且因操纵比赛受罚降级；冠军总索引误列Pierikos。本批按最终表记多克萨德拉马斯冠军，不给佩亚列科斯补该届冠军或有争议季军。'
          : null,
        season === '2021-22'
          ? '现有届次采用南北冠军决赛后的全国冠军Levadiakos；Larissa与Xanthi为北区第二、第三，不能直接作为全国亚季军，本批不增加该届全国名次。'
          : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: results.flatMap((source, index) =>
        SOURCE_CLUBS[source]
          ? [
              {
                placement: placements[index],
                clubName: SOURCE_CLUBS[source],
                remark: `${stage}最终${labels[index]}；${league}，来源球队${source}。`
              }
            ]
          : []
      )
    };
  }
);
