import { expansionAliases, syncExpansionSources } from '../../../club-expansion-sources.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const MOROCCO_THRONE_CUP_CODE = 'MOROCCO_THRONE_CUP';
export const MOROCCO_THRONE_CUP_URL = 'https://en.wikipedia.org/wiki/Moroccan_Throne_Cup';
export const MOROCCO_THRONE_CUP_RSSSF_URL = 'https://www.rsssf.org/tablesm/marocuphist.html';
export const MOROCCO_THRONE_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: MOROCCO_THRONE_CUP_CODE,
  name: '摩洛哥王座杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '全国杯赛性质、沿革及历届球队汇总', url: MOROCCO_THRONE_CUP_URL },
    { label: 'RSSSF逐届决赛、延期比赛日期及1972未赛', url: MOROCCO_THRONE_CUP_RSSSF_URL },
    {
      label: '所属赛季及1971-72未赛交叉核对',
      url: 'https://en.wikipedia.org/wiki/List_of_Moroccan_Throne_Cup_finals'
    }
  ],
  notes: [
    '摩洛哥独立后的全国主要杯赛，简称摩洛杯，英文Moroccan Throne Cup，别名摩洛哥杯、Coupe du Trône。1956-57至2023-24共68个赛季，67届有正式冠亚军；1971-72仅归档未赛说明，不授予冠亚军且不计分。',
    '仅关联现有两队18冠13亚共31条36.75分。维达德9冠7亚16条18.75分；拉贾9冠6亚15条18分。其余103个正式库外名次逐届保留来源，不新建球队或自动关联球员奖杯。',
    '1971-72决赛SCC Mohammédia对AS Douanes未举行；虽然维基球队汇总表将1972计入SCC冠军和Racing亚军，维基逐届决赛表及RSSSF均明确未赛。本批不据汇总授予荣誉，保留分歧。',
    '届次采用所属赛季和结束年，而非实际决赛日期。1997-98决赛1999-07-11、1998-99决赛2001-03-04、1999-00和2000-01决赛均在2002-11-02、2001-02和2002-03决赛均在2004-01-11，不合并、也不重复建实际年份。',
    '2019-20决赛实际2022-05-14、2020-21决赛2022-07-28、2021-22决赛2023-07-15、2022-23决赛2024-07-01、2023-24决赛2025-06-29，均保留所属赛季。本次未核到2024-25及其后完整决赛结果，不预录。',
    '1956-57首届1-1，由先入球的MC Oujda按当届规则获冠、维达德亚军；不把平局视作并列冠军。点球、加时与延期均只产生一届冠亚军。',
    '独立前苏丹杯、殖民时期杯赛及北非杯不并入。全国赛会参赛总数未逐届核实，quantity留空；不把正赛32队或决赛2队当作全部参赛数。',
    '国内一级杯赛FINAL_ONLY只录最终冠亚军。基础3/1.5乘现有默认国家质量系数0.5，实际1.5/0.75分，不叠加非足联系数、不作规模频率或冠军分摊；加入7月更新批次，延期按实际完赛后更新。'
  ]
};

export const MOROCCO_THRONE_CUP_CLUBS: SeedClub[] = [
  { uid: '1201001', name: '卡萨布兰卡维达德', countryName: '摩洛哥' },
  { uid: '1201011', name: '卡萨布兰卡拉贾', countryName: '摩洛哥' }
];
export const MOROCCO_THRONE_CUP_EXPECTED = { editions: 68, standings: 31 };
export const MOROCCO_THRONE_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  卡萨布兰卡维达德: [9, 7],
  卡萨布兰卡拉贾: [9, 6]
};
export const MOROCCO_THRONE_CUP_EXPECTED_SCORES: Record<string, number> = {
  卡萨布兰卡维达德: 18.75,
  卡萨布兰卡拉贾: 18
};

type FinalResult = readonly [
  year: number,
  champion: string | null,
  runnerUp: string | null,
  result: string
];
// 来源使用所属届次结束年；真实决赛日期记录在result，不覆盖year。
export const MOROCCO_THRONE_CUP_FINALS: FinalResult[] = [
  [
    1957,
    'MC Oujda',
    'WAC Casablanca',
    '决赛1-1。 来源赛果备注：[MCO won because they scored first]。按当届规则先入球的MC Oujda获冠，不列并列冠军。'
  ],
  [1958, 'MC Oujda', 'WAC Casablanca', '决赛2-1。'],
  [1959, 'FAR Rabat', 'MC Oujda', '决赛1-0。'],
  [1960, 'MC Oujda', 'FUS Rabat', '决赛1-0。'],
  [1961, 'KAC Kénitra', 'WAC Casablanca', '决赛1-0。'],
  [1962, 'MC Oujda', 'KAC Marrakesh', '决赛1-0。'],
  [1963, 'KAC Marrakesh', 'HUS Agadir', '决赛3-2。 来源赛果备注：[aet]。'],
  [1964, 'KAC Marrakesh', 'WAC Casablanca', '决赛3-2。'],
  [1965, 'KAC Marrakesh', 'Raja Casablanca', '决赛3-1。'],
  [1966, 'COD Meknès', 'MAS Fès', '决赛2-0。'],
  [1967, 'FUS Rabat', 'RS Settat', '决赛2-1。'],
  [1968, 'RAC Casablanca', 'Raja Casablanca', '决赛1-0。 来源赛果备注：[aet]。'],
  [1969, 'RS Settat', 'KAC Kénitra', '决赛2-1。 来源赛果备注：[aet]。'],
  [1970, 'WAC Casablanca', 'RS Settat', '决赛1-0。'],
  [1971, 'FAR Rabat', 'MAS Fès', '决赛1-1。 来源赛果备注：[aet, 8-7 pen]。'],
  [
    1972,
    null,
    null,
    '决赛SCC Mohammédia对AS Douanes未举行，暂不授冠、不列亚军；与维基球队汇总的1972荣誉计数有分歧。'
  ],
  [1973, 'FUS Rabat', 'IZK Khémisset', '决赛3-2。'],
  [1974, 'Raja Casablanca', 'MAS Fès', '决赛1-0。'],
  [1975, 'SC Chabab Mohammédia', 'USK Sidi Kacem', '决赛2-0。'],
  [1976, 'FUS Rabat', 'KAC Kénitra', '决赛1-0。'],
  [1977, 'Raja Casablanca', 'DH El Jadida', '决赛1-0。 来源赛果备注：[aet]。'],
  [1978, 'WAC Casablanca', 'RS Kénitra', '决赛3-0。'],
  [1979, 'WAC Casablanca', 'SC Chabab Mohammédia', '决赛2-1。'],
  [1980, 'MAS Fès', 'USK Sidi Kacem', '决赛1-0。'],
  [1981, 'WAC Casablanca', 'COD Meknès', '决赛2-1。'],
  [1982, 'Raja Casablanca', 'RS Kénitra', '决赛1-0。'],
  [1983, 'CLAS Casablanca', 'Raja Casablanca', '决赛1-1。 来源赛果备注：[5-4 pen]。'],
  [1984, 'FAR Rabat', 'RS Kénitra', '决赛1-0。'],
  [1985, 'FAR Rabat', 'DHJ El Jadida', '决赛3-0。'],
  [1986, 'FAR Rabat', 'DHJ El Jadida', '决赛3-1。'],
  [1987, 'KAC Marrakesh', 'RS Berkane', '决赛4-0。'],
  [1988, 'MAS Fès', 'FAR Rabat', '决赛0-0。 来源赛果备注：[4-3 pen]。'],
  [1989, 'WAC Casablanca', 'OC Khouribga', '决赛2-0。'],
  [1990, 'Olympique Casablanca', 'FAR Rabat', '决赛0-0。 来源赛果备注：[4-2 pen]。'],
  [1991, 'KAC Marrakesh', 'KAC Kénitra', '决赛2-1。'],
  [1992, 'Olympique Casablanca', 'Raja Casablanca', '决赛1-0。'],
  [1993, 'KAC Marrakesh', 'MAS Fès', '决赛1-0。'],
  [1994, 'WAC Casablanca', 'OC Khouribga', '决赛1-0。'],
  [1995, 'FUS Rabat', 'OC Khouribga', '决赛2-0。'],
  [1996, 'Raja Casablanca', 'FAR Rabat', '决赛1-0。 来源赛果备注：[aet]。'],
  [1997, 'WAC Casablanca', 'KAC Marrakesh', '决赛1-0。 来源赛果备注：[aet]。'],
  [1998, 'WAC Casablanca', 'FAR Rabat', '决赛2-1。 来源赛果备注：[final played 11 Jul 1999]。'],
  [
    1999,
    'FAR Rabat',
    'SC Chabab Mohammédia',
    '决赛1-0。 来源赛果备注：[aet]             [final played  4 Mar 2001]。'
  ],
  [
    2000,
    'Majd Casablanca',
    'RS Settat',
    '决赛1-1。 来源赛果备注：[asdet, 8-7 pen]  [final played  2 Nov 2002!!]。'
  ],
  [
    2001,
    'WAC Casablanca',
    'MAS Fès',
    '决赛1-0。 来源赛果备注：[asdet]           [final played  2 Nov 2002]。'
  ],
  [2002, 'Raja Casablanca', 'MAS Fès', '决赛2-0。 来源赛果备注：[final played 11 Jan 2004]。'],
  [2003, 'FAR Rabat', 'WAC Casablanca', '决赛1-0。 来源赛果备注：[final played 11 Jan 2004]。'],
  [
    2004,
    'FAR Rabat',
    'WAC Casablanca',
    '决赛0-0。 来源赛果备注：[aet, 3-0 pen]    [final played 28 Nov 2004]。'
  ],
  [2005, 'Raja Casablanca', 'OC Khouribga', '决赛0-0。 来源赛果备注：[aet, 5-4 pen]。'],
  [2006, 'OC Khouribga', 'HUS Agadir', '决赛1-0。 来源赛果备注：[final played  5 Nov 2006]。'],
  [
    2007,
    'FAR Rabat',
    'Rachad Bernoussi',
    '决赛1-1。 来源赛果备注：[aet, 5-4 pen]    [final played 29 Nov 2007]。'
  ],
  [2008, 'FAR Rabat', 'MAS Fès', '决赛1-0。 来源赛果备注：[aet]。'],
  [
    2009,
    'FAR Rabat',
    'FUS Rabat',
    '决赛1-1。 来源赛果备注：[aet, 5-4 pen]    [final played 18 Nov 2009]。'
  ],
  [2010, 'FUS Rabat', 'MAS Fès', '决赛2-1。'],
  [2011, 'MAS Fès', 'COD Meknès', '决赛1-0。'],
  [2012, 'Raja Casablanca', 'FAR Rabat', '决赛0-0。 来源赛果备注：[aet, 5-4 pen]。'],
  [2013, 'DHJ El Jadida', 'Raja Casablanca', '决赛0-0。 来源赛果备注：[aet, 5-4 pen]。'],
  [2014, 'FUS Rabat', 'RS Berkane', '决赛2-0。'],
  [2015, 'OC Khouribga', 'FUS Rabat', '决赛0-0。 来源赛果备注：[aet, 4-1 pen]。'],
  [2016, 'MAS Fès', 'OC Safi', '决赛2-1。 来源赛果备注：[aet]。'],
  [2017, 'Raja Casablanca', 'DHJ El Jadida', '决赛1-1。 来源赛果备注：[aet, 3-1 pen]。'],
  [2018, 'RS Berkane', 'WAF Fès', '决赛2-2。 来源赛果备注：[aet, 3-2 pen]。'],
  [2019, 'TAS Casablanca', 'HUS Agadir', '决赛2-1。'],
  [2020, 'FAR Rabat', 'MA Tétouan', '决赛3-0。 来源赛果备注：[final played 14 May 2022]。'],
  [
    2021,
    'RS Berkane',
    'WAC Casablanca',
    '决赛0-0。 来源赛果备注：[aet, 3-2 pen]    [final played 28 Jul 2022]。'
  ],
  [
    2022,
    'RS Berkane',
    'Raja Casablanca',
    '决赛1-0。 来源赛果备注：[aet]             [final played 15 Jul 2023]。'
  ],
  [2023, 'Raja Casablanca', 'FAR Rabat', '决赛2-1。 来源赛果备注：[final played  1 Jul 2024]。'],
  [
    2024,
    'OC Safi',
    'RS Berkane',
    '决赛1-1。 来源赛果备注：[aet, 6-5 pen]    [final played 29 Jun 2025]。'
  ]
];

const CLUB_NAMES: Record<string, string> = {
  ...expansionAliases('摩洛哥'),
  'WAC Casablanca': '卡萨布兰卡维达德',
  'Raja Casablanca': '卡萨布兰卡拉贾'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const MOROCCO_THRONE_CUP_PATCHES: SeedCompetitionPatch[] = MOROCCO_THRONE_CUP_FINALS.map(
  ([year, champion, runnerUp, result]) => {
    const season = `${year - 1}-${String(year).slice(-2)}`;
    const names = [champion, runnerUp];
    const missing = names.flatMap((name, index) =>
      name && !CLUB_NAMES[name] ? [`${labels[index]}${name}`] : []
    );
    return {
      competitionCode: MOROCCO_THRONE_CUP_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: '摩洛哥',
      externalUrl: MOROCCO_THRONE_CUP_RSSSF_URL,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      includeInStats: champion !== null,
      championShare: null,
      championGroupKey: null,
      remark: [
        names
          .flatMap((name, index) =>
            name ? [`全国${labels[index]}：${CLUB_NAMES[name] ?? name}`] : []
          )
          .join('；'),
        result,
        missing.length ? `库外已核名次留空：${missing.join('、')}，不自动创建球队。` : null,
        '按所属赛季归档，不以实际决赛年重复建届。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        name && CLUB_NAMES[name]
          ? [
              {
                placement: placements[index],
                clubName: CLUB_NAMES[name],
                remark: `来源队名${name}；${season}全国最终${labels[index]}。`
              }
            ]
          : []
      )
    };
  }
);

syncExpansionSources({
  patches: MOROCCO_THRONE_CUP_PATCHES,
  metadata: MOROCCO_THRONE_CUP_METADATA,
  clubs: MOROCCO_THRONE_CUP_CLUBS,
  expected: MOROCCO_THRONE_CUP_EXPECTED,
  counts: MOROCCO_THRONE_CUP_EXPECTED_COUNTS,
  scores: MOROCCO_THRONE_CUP_EXPECTED_SCORES,
  units: [1.5, 0.75]
});
