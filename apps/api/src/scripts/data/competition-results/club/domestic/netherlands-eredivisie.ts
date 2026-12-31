import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const NETHERLANDS_EREDIVISIE_CODE = 'NETHERLANDS_EREDIVISIE';
export const NETHERLANDS_EREDIVISIE_URL = 'https://en.wikipedia.org/wiki/Eredivisie';

export const NETHERLANDS_EREDIVISIE_METADATA: CompetitionDataMetadata = {
  competitionCode: NETHERLANDS_EREDIVISIE_CODE,
  name: '荷兰足球甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-11-26',
  sources: [
    { label: 'RSSSF 荷兰全国冠军及历史沿革', url: 'https://www.rsssf.org/tablesn/nedchamp.html' },
    {
      label: '荷甲历届最终排名汇总',
      url: 'https://nl.wikipedia.org/wiki/Lijst_van_eindstanden_van_de_Eredivisie'
    },
    {
      label: '2005-06 附加赛后的官方最终排名',
      url: 'https://nl.wikipedia.org/wiki/Eredivisie_2005/06'
    },
    {
      label: '2006-07 附加赛后的官方最终排名',
      url: 'https://nl.wikipedia.org/wiki/Eredivisie_2006/07'
    },
    {
      label: '2007-08 附加赛后的官方最终排名',
      url: 'https://nl.wikipedia.org/wiki/Eredivisie_2007/08_(mannenvoetbal)'
    }
  ],
  notes: [
    '1956-57 至 2025-26；2019-20 中止且未授予冠军，不生成正常冠亚季军荣誉。',
    '按官方最终名次录入；2005-06 至 2007-08 的官方最终排名包含欧战资格附加赛结果，不能直接使用常规联赛积分榜。',
    '2005-06 前三为 PSV、Ajax、Groningen；格罗宁根未入库，季军留空。2006-07 前三仍为 PSV、Ajax、AZ。2007-08 前三为 PSV、Twente、Ajax。',
    '2008-09 起不再举行这套争夺欧冠资格的附加赛；后续欧战资格附加赛不影响前三名。',
    '1958-59 前三均为库外球队，不建空荣誉届次；2026-27 仍进行中。',
    '仅补已有俱乐部，库外球队名次留空；按用户确认将 DOS 的 1957-58 冠军计入乌德勒支，前身归属保留在球队备注；SC Enschede 的荣誉不转入特温特。',
    '使用俱乐部国内一级联赛规则：基础冠亚季军 8 / 3.2 / 2，荷兰系数 0.65，实际 5.20 / 2.08 / 1.30；无规模或频率换算。'
  ]
};

export const NETHERLANDS_EREDIVISIE_CLUBS: SeedClub[] = [
  { uid: '992', name: '阿贾克斯' },
  { uid: '1028', name: '埃因霍温' },
  { uid: '1013', name: '费耶诺德' },
  { uid: '1024', name: '布雷达' },
  { uid: '991', name: '阿尔克马尔' },
  { uid: '1009', name: '特温特' },
  { uid: '1010', name: '乌德勒支' }
];

// 空名次表示库外俱乐部；只为非空项生成 standings。
const PODIUM_ROWS: Array<[season: string, champion: string, runnerUp: string, thirdPlace: string]> =
  [
    ['1956-57', '阿贾克斯', '', ''],
    ['1957-58', '乌德勒支', '', '阿贾克斯'],
    ['1959-60', '阿贾克斯', '费耶诺德', '埃因霍温'],
    ['1960-61', '费耶诺德', '阿贾克斯', ''],
    ['1961-62', '费耶诺德', '埃因霍温', ''],
    ['1962-63', '埃因霍温', '阿贾克斯', ''],
    ['1963-64', '', '埃因霍温', ''],
    ['1964-65', '费耶诺德', '', ''],
    ['1965-66', '阿贾克斯', '费耶诺德', ''],
    ['1966-67', '阿贾克斯', '费耶诺德', ''],
    ['1967-68', '阿贾克斯', '费耶诺德', ''],
    ['1968-69', '费耶诺德', '阿贾克斯', '特温特'],
    ['1969-70', '阿贾克斯', '费耶诺德', '埃因霍温'],
    ['1970-71', '费耶诺德', '阿贾克斯', ''],
    ['1971-72', '阿贾克斯', '费耶诺德', '特温特'],
    ['1972-73', '阿贾克斯', '费耶诺德', '特温特'],
    ['1973-74', '费耶诺德', '特温特', '阿贾克斯'],
    ['1974-75', '埃因霍温', '费耶诺德', '阿贾克斯'],
    ['1975-76', '埃因霍温', '费耶诺德', '阿贾克斯'],
    ['1976-77', '阿贾克斯', '埃因霍温', '阿尔克马尔'],
    ['1977-78', '埃因霍温', '阿贾克斯', '阿尔克马尔'],
    ['1978-79', '阿贾克斯', '费耶诺德', '埃因霍温'],
    ['1979-80', '阿贾克斯', '阿尔克马尔', '埃因霍温'],
    ['1980-81', '阿尔克马尔', '阿贾克斯', '乌德勒支'],
    ['1981-82', '阿贾克斯', '埃因霍温', '阿尔克马尔'],
    ['1982-83', '阿贾克斯', '费耶诺德', '埃因霍温'],
    ['1983-84', '费耶诺德', '埃因霍温', '阿贾克斯'],
    ['1984-85', '阿贾克斯', '埃因霍温', '费耶诺德'],
    ['1985-86', '埃因霍温', '阿贾克斯', '费耶诺德'],
    ['1986-87', '埃因霍温', '阿贾克斯', '费耶诺德'],
    ['1987-88', '埃因霍温', '阿贾克斯', '特温特'],
    ['1988-89', '埃因霍温', '阿贾克斯', '特温特'],
    ['1989-90', '阿贾克斯', '埃因霍温', '特温特'],
    ['1990-91', '埃因霍温', '阿贾克斯', ''],
    ['1991-92', '埃因霍温', '阿贾克斯', '费耶诺德'],
    ['1992-93', '费耶诺德', '埃因霍温', '阿贾克斯'],
    ['1993-94', '阿贾克斯', '费耶诺德', '埃因霍温'],
    ['1994-95', '阿贾克斯', '', '埃因霍温'],
    ['1995-96', '阿贾克斯', '埃因霍温', '费耶诺德'],
    ['1996-97', '埃因霍温', '费耶诺德', '特温特'],
    ['1997-98', '阿贾克斯', '埃因霍温', ''],
    ['1998-99', '费耶诺德', '', '埃因霍温'],
    ['1999-00', '埃因霍温', '', '费耶诺德'],
    ['2000-01', '埃因霍温', '费耶诺德', '阿贾克斯'],
    ['2001-02', '阿贾克斯', '埃因霍温', '费耶诺德'],
    ['2002-03', '埃因霍温', '阿贾克斯', '费耶诺德'],
    ['2003-04', '阿贾克斯', '埃因霍温', '费耶诺德'],
    ['2004-05', '埃因霍温', '阿贾克斯', '阿尔克马尔'],
    ['2005-06', '埃因霍温', '阿贾克斯', ''],
    ['2006-07', '埃因霍温', '阿贾克斯', '阿尔克马尔'],
    ['2007-08', '埃因霍温', '特温特', '阿贾克斯'],
    ['2008-09', '阿尔克马尔', '特温特', '阿贾克斯'],
    ['2009-10', '特温特', '阿贾克斯', '埃因霍温'],
    ['2010-11', '阿贾克斯', '特温特', '埃因霍温'],
    ['2011-12', '阿贾克斯', '费耶诺德', '埃因霍温'],
    ['2012-13', '阿贾克斯', '埃因霍温', '费耶诺德'],
    ['2013-14', '阿贾克斯', '费耶诺德', '特温特'],
    ['2014-15', '埃因霍温', '阿贾克斯', '阿尔克马尔'],
    ['2015-16', '埃因霍温', '阿贾克斯', '费耶诺德'],
    ['2016-17', '费耶诺德', '阿贾克斯', '埃因霍温'],
    ['2017-18', '埃因霍温', '阿贾克斯', '阿尔克马尔'],
    ['2018-19', '阿贾克斯', '埃因霍温', '费耶诺德'],
    ['2020-21', '阿贾克斯', '埃因霍温', '阿尔克马尔'],
    ['2021-22', '阿贾克斯', '埃因霍温', '费耶诺德'],
    ['2022-23', '费耶诺德', '埃因霍温', '阿贾克斯'],
    ['2023-24', '埃因霍温', '费耶诺德', '特温特'],
    ['2024-25', '埃因霍温', '阿贾克斯', '费耶诺德'],
    ['2025-26', '埃因霍温', '费耶诺德', '']
  ];

const PLAYOFF_EDITION_DETAILS: Record<string, { externalUrl: string; remark: string }> = {
  '2005-06': {
    externalUrl: 'https://nl.wikipedia.org/wiki/Eredivisie_2005/06',
    remark:
      '按含附加赛的官方最终名次：埃因霍温冠军、阿贾克斯亚军、格罗宁根季军；阿尔克马尔第四、费耶诺德第五。格罗宁根未入库，季军留空。'
  },
  '2006-07': {
    externalUrl: 'https://nl.wikipedia.org/wiki/Eredivisie_2006/07',
    remark:
      '按含附加赛的官方最终名次：埃因霍温冠军、阿贾克斯亚军、阿尔克马尔季军；前三名与常规联赛积分榜相同。'
  },
  '2007-08': {
    externalUrl: 'https://nl.wikipedia.org/wiki/Eredivisie_2007/08_(mannenvoetbal)',
    remark:
      '按含附加赛的官方最终名次：埃因霍温冠军、特温特亚军、阿贾克斯季军；布雷达常规联赛第三，官方最终第七，不计季军。'
  }
};

export const NETHERLANDS_EREDIVISIE_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, champion, runnerUp, thirdPlace]) => {
    const year = Number(season.slice(0, 4)) + 1;
    const playoffDetails = PLAYOFF_EDITION_DETAILS[season];
    return {
      competitionCode: NETHERLANDS_EREDIVISIE_CODE,
      name: season,
      season,
      year,
      externalUrl:
        playoffDetails?.externalUrl ??
        'https://nl.wikipedia.org/wiki/Lijst_van_eindstanden_van_de_Eredivisie',
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      remark: playoffDetails?.remark ?? '按官方最终前三名；只录库内俱乐部，库外球队名次留空。',
      standings: [
        { placement: CompetitionStandingPlacement.CHAMPION, clubName: champion },
        {
          placement: CompetitionStandingPlacement.RUNNER_UP,
          clubName: runnerUp,
          // 只允许替换此前误用常规联赛积分榜录入的球队。
          replacesClubName:
            season === '2005-06' ? '阿尔克马尔' : season === '2007-08' ? '阿贾克斯' : undefined
        },
        {
          placement: CompetitionStandingPlacement.THIRD_PLACE,
          clubName: thirdPlace,
          replacesClubName: season === '2007-08' ? '布雷达' : undefined
        }
      ].filter((standing) => Boolean(standing.clubName))
    };
  }
);
