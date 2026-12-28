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
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '现行第二级别及历届分区冠军', url: GREECE_SECOND_DIVISION_URL },
    {
      label: '旧Beta Ethniki及Football League层级变动',
      url: 'https://en.wikipedia.org/wiki/Football_League_Greece'
    },
    { label: 'RSSSF历届二级冠军索引', url: 'https://www.rsssf.org/tablesg/grk2champ.html' },
    { label: 'RSSSF历史二级最终积分榜', url: 'https://www.rsssf.org/tablesg/grk2hist.html' },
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
    '1962-63至2025-26共64个正式完赛季、103个届次，历史独立分区分别建档。统一维护Beta Ethniki、2010-2019第二级Football League及2019起Super League 2，球队详情同赛事合并。1959-62非正式前身和2026-27未完赛不纳入。',
    '旧Football League自2019-20起降为第三级，2021撤销；不将其2019-20、2020-21成绩混作二级荣誉。2013-14、2014-15取全国升级组最终名次，不重复计南北预赛。',
    '仅关联库内雅典AEK967、阿瑞斯969、帕尼奥尼奥斯984三队9条：3冠2亚4季、4.8分。帕尼奥尼奥斯2024-25为南区第三、2025-26为南区第二，明确标记分区，不冒称全国名次。奥林匹亚科斯、帕纳辛奈科斯、PAOK的B队不归入母队，不新增俱乐部、不自动关联球员奖杯。',
    '沿用国内二级联赛基础冠亚季2/0.8/0.5乘默认质量系数0.5，通常1/0.4/0.25分。独立分组冠军按该季全部正式组冠军数分摊，包含库外冠军；次数及亚季不分摊。近期二级Super Cup独立于分区联赛，不替换双区冠军，也不重复授联赛冠军。',
    '资料不完整：所有正式赛季保留已核冠军来源；仅与本批库内球队相关的全国或分区最终前三逐条核实，其余未知亚季不推定，库外已核结果保留届次备注，dataComplete=false。未逐届核准参赛数留空。',
    '1983-84 RSSSF冠军索引列Panachaiki与Pierikos共享冠军，逐季表及维基又按Panachaiki、Pierikos排列；本批两队均不在库，仅在该届注明分歧，不补造已关联冠军，也不把并列冠军当两个独立赛区。1963-64四区采用RSSSF逐区资料，包含Achilleas Trikala。'
  ]
};

export const GREECE_SECOND_DIVISION_CLUBS: SeedClub[] = [
  { uid: '967', name: '雅典AEK', countryName: '希腊' },
  { uid: '969', name: '塞萨洛尼基阿瑞斯', countryName: '希腊' },
  { uid: '984', name: '帕尼奥尼奥斯', countryName: '希腊' }
];
export const GREECE_SECOND_DIVISION_EXPECTED = { editions: 103, standings: 9 };
export const GREECE_SECOND_DIVISION_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  雅典AEK: [1, 0, 0],
  塞萨洛尼基阿瑞斯: [1, 1, 2],
  帕尼奥尼奥斯: [1, 1, 2]
};
export const GREECE_SECOND_DIVISION_EXPECTED_SCORES: Record<string, number> = {
  雅典AEK: 1,
  塞萨洛尼基阿瑞斯: 1.9,
  帕尼奥尼奥斯: 1.9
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
  ['1974-75', ['Apollon Smyrnis', 'Panaitolikos', 'Pierikos']],
  ['1975-76', ['OFI', 'Kavala']],
  ['1976-77', ['Aigaleo', 'Veria']],
  ['1977-78', ['Rodos', 'AEL']],
  ['1978-79', ['Korinthos', 'Pierikos']],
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
  '1992-93': ['Naoussa', 'Levadiakos', 'Panionios'],
  '1996-97': ['Panionios', 'Proodeftiki', 'Ethnikos Piraeus'],
  '1997-98': ['Aris Thessaloniki', 'Panelefsiniakos', 'Ethnikos Asteras'],
  '2005-06': ['Ergotelis', 'Kerkyra', 'Aris Thessaloniki'],
  '2014-15': ['AEK Athens', 'Iraklis', 'Apollon Smyrnis'],
  '2016-17': ['Apollon Smyrnis', 'Lamia', 'Aris Thessaloniki'],
  '2017-18': ['OFI', 'Aris Thessaloniki', 'Panachaiki'],
  '2024-25 南区': ['Kifisia', 'Kalamata', 'Panionios'],
  '2025-26 南区': ['Kalamata', 'Panionios', 'Marko']
};
const SOURCE_CLUBS: Record<string, string> = {
  'AEK Athens': '雅典AEK',
  'Aris Thessaloniki': '塞萨洛尼基阿瑞斯',
  Panionios: '帕尼奥尼奥斯'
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
          ? 'RSSSF冠军索引列Panachaiki、Pierikos共享冠军，逐季表及维基按Panachaiki、Pierikos排列；两队均库外，本批只保留来源分歧，不关联授冠。'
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
