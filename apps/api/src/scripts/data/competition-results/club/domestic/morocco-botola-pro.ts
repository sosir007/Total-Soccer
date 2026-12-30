import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const MOROCCO_BOTOLA_PRO_CODE = 'MOROCCO_BOTOLA_PRO';
export const MOROCCO_BOTOLA_PRO_URL = 'https://en.wikipedia.org/wiki/Botola_Pro';
export const MOROCCO_BOTOLA_PRO_METADATA: CompetitionDataMetadata = {
  competitionCode: MOROCCO_BOTOLA_PRO_CODE,
  name: '摩洛哥足球超级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '摩洛哥顶级联赛沿革及2011-12职业化', url: MOROCCO_BOTOLA_PRO_URL },
    {
      label: 'RSSSF独立后冠军索引；亚季军以各链接内最终排名为准',
      url: 'https://www.rsssf.org/tablesm/marochamp.html'
    },
    {
      label: '1959-60同分附加赛后最终排名，拉贾拒绝参赛仍列第三',
      url: 'https://www.rsssf.org/tablesm/maro60.html'
    },
    {
      label: '1972-73最终表MAS亚军、拉贾季军，纠正总索引FUS亚军',
      url: 'https://www.rsssf.org/tablesm/maro73.html'
    },
    {
      label: '1973-74最终表拉贾亚军、FUS第十，纠正总索引FUS亚军',
      url: 'https://www.rsssf.org/tablesm/marocup74.html'
    },
    {
      label: '1986-87最终争冠阶段，预赛分组不计全国荣誉',
      url: 'https://www.rsssf.org/tablesm/maro87.html'
    },
    {
      label: '2025-26最终前三与RSSSF交叉核对',
      url: 'https://en.wikipedia.org/wiki/2025%E2%80%9326_Botola'
    }
  ],
  notes: [
    '按用户确认命名为摩洛哥足球超级联赛，简称摩洛超，英文Botola Pro，别名摩洛哥职业足球甲级联赛。1956-57至2025-26独立后70个赛季统一录入；2011-12职业化不拆赛事。2026-27未完赛不录。',
    '只关联现有维达德UID1201001与拉贾UID1201011，共30冠25亚24季79条184分。维达德17冠13亚10季98.8分，拉贾13冠12亚14季85.2分；其余131个已核名次在届次保留来源，不创建俱乐部或自动关联球员。',
    '独立前1915-1955赛事本批不录。维达德常见22冠含1947-48、1948-49、1949-50、1950-51、1954-55五次独立前冠军；本赛事仅计独立后17冠，不因此补造5条现代联赛冠军。',
    '1959-60同分后拉贾拒绝争冠附加赛，采用来源明确最终排名Kénitra冠军、AS FAR亚军、拉贾第三，不使用附加赛前榜首。1986-87采用最终争冠组排名，不重复计预赛分组。',
    '1972-73和1973-74总索引都列FUS亚军，但逐季最终积分榜分别列MAS与拉贾亚军；本批以逐季完整最终表为准，并保留差异说明。2017-18同分亚季按相互战绩，维达德第二、Hassania第三。',
    '仅确认全国最终冠亚季军。未对所有历史赛季参赛队总数作专项核验，quantity留空；不以决赛或争冠组队数充当整个赛事规模。',
    '国内一级联赛基础冠亚季8/3.2/2乘现有默认国家系数0.5，实际4/1.6/1分，不叠加非足联系数、不做规模频率换算或冠军分摊。进入7月更新批次。'
  ]
};

export const MOROCCO_BOTOLA_PRO_CLUBS: SeedClub[] = [
  { uid: '1201001', name: '卡萨布兰卡维达德', countryName: '摩洛哥' },
  { uid: '1201011', name: '卡萨布兰卡拉贾', countryName: '摩洛哥' }
];
export const MOROCCO_BOTOLA_PRO_EXPECTED = { editions: 70, standings: 79 };
export const MOROCCO_BOTOLA_PRO_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  卡萨布兰卡维达德: [17, 13, 10],
  卡萨布兰卡拉贾: [13, 12, 14]
};
export const MOROCCO_BOTOLA_PRO_EXPECTED_SCORES: Record<string, number> = {
  卡萨布兰卡维达德: 98.8,
  卡萨布兰卡拉贾: 85.2
};

type Podium = readonly [season: string, champion: string, runnerUp: string, thirdPlace: string];
// 来源保留所有已核名次；下方映射只包含已入库的两家俱乐部。
export const MOROCCO_BOTOLA_PRO_PODIUMS: Podium[] = [
  ['1956-57', 'Wydad AC', 'Kawkab Marrakech', 'MC Oujda'],
  ['1957-58', 'Kawkab Marrakech', 'Wydad AC', 'TAS Casablanca'],
  ['1958-59', 'Étoile Casablanca', 'Wydad AC', 'MC Oujda'],
  ['1959-60', 'Kénitra AC', 'AS FAR', 'Raja CA'],
  ['1960-61', 'AS FAR', 'MAS Fès', 'Kawkab Marrakech'],
  ['1961-62', 'AS FAR', 'Racing Casablanca', 'MC Oujda'],
  ['1962-63', 'AS FAR', 'Kawkab Marrakech', 'Raja CA'],
  ['1963-64', 'AS FAR', 'Stade Marocain', 'SCC Mohammédia'],
  ['1964-65', 'MAS Fès', 'Racing Casablanca', 'COD Meknès'],
  ['1965-66', 'Wydad AC', 'Raja CA', 'RS Settat'],
  ['1966-67', 'AS FAR', 'RS Settat', 'Raja CA'],
  ['1967-68', 'AS FAR', 'RS Settat', 'Raja CA'],
  ['1968-69', 'Wydad AC', 'MAS Fès', 'AS FAR'],
  ['1969-70', 'AS FAR', 'US Sidi Kacem', 'Raja CA'],
  ['1970-71', 'RS Settat', 'AS FAR', 'US Sidi Kacem'],
  ['1971-72', 'Racing Casablanca', 'Wydad AC', 'MAS Fès'],
  ['1972-73', 'Kénitra AC', 'MAS Fès', 'Raja CA'],
  ['1973-74', 'Raja Beni Mellal', 'Raja CA', 'DH El Jadida'],
  ['1974-75', 'MC Oujda', 'MAS Fès', 'Raja CA'],
  ['1975-76', 'Wydad AC', 'DH El Jadida', 'Raja CA'],
  ['1976-77', 'Wydad AC', 'MC Oujda', 'Kénitra AC'],
  ['1977-78', 'Wydad AC', 'MAS Fès', 'SCC Mohammédia'],
  ['1978-79', 'MAS Fès', 'Kénitra AC', 'Wydad AC'],
  ['1979-80', 'SCC Mohammédia', 'Wydad AC', 'US Mohammédia'],
  ['1980-81', 'Kénitra AC', 'FUS Rabat', 'Raja CA'],
  ['1981-82', 'Kénitra AC', 'Wydad AC', 'FUS Rabat'],
  ['1982-83', 'MAS Fès', 'RS Berkane', 'Wydad AC'],
  ['1983-84', 'AS FAR', 'Olympique Khouribga', 'Raja CA'],
  ['1984-85', 'MAS Fès', 'Kénitra AC', 'AS FAR'],
  ['1985-86', 'Wydad AC', 'Raja CA', 'AS FAR'],
  ['1986-87', 'AS FAR', 'Kawkab Marrakech', 'FUS Rabat'],
  ['1987-88', 'Raja CA', 'Kawkab Marrakech', 'AS FAR'],
  ['1988-89', 'AS FAR', 'MAS Fès', 'Olympique Khouribga'],
  ['1989-90', 'Wydad AC', 'IR Tanger', 'Kawkab Marrakech'],
  ['1990-91', 'Wydad AC', 'AS FAR', 'IR Tanger'],
  ['1991-92', 'Kawkab Marrakech', 'Raja CA', 'Wydad AC'],
  ['1992-93', 'Wydad AC', 'Raja CA', 'RS Settat'],
  ['1993-94', 'Olympique Casablanca', 'Wydad AC', 'AS FAR'],
  ['1994-95', 'COD Meknès', 'Olympique Casablanca', 'Kawkab Marrakech'],
  ['1995-96', 'Raja CA', 'Olympique Khouribga', 'Wydad AC'],
  ['1996-97', 'Raja CA', 'Wydad AC', 'RS Settat'],
  ['1997-98', 'Raja CA', 'Kawkab Marrakech', 'Wydad AC'],
  ['1998-99', 'Raja CA', 'Kawkab Marrakech', 'Olympique Khouribga'],
  ['1999-00', 'Raja CA', 'Wydad AC', 'MAS Fès'],
  ['2000-01', 'Raja CA', 'FUS Rabat', 'MAS Fès'],
  ['2001-02', 'Hassania Agadir', 'Wydad AC', 'Raja CA'],
  ['2002-03', 'Hassania Agadir', 'Raja CA', 'Wydad AC'],
  ['2003-04', 'Raja CA', 'AS FAR', 'AS Salé'],
  ['2004-05', 'AS FAR', 'Raja CA', 'Wydad AC'],
  ['2005-06', 'Wydad AC', 'AS FAR', 'Olympique Khouribga'],
  ['2006-07', 'Olympique Khouribga', 'AS FAR', 'Moghreb Tétouan'],
  ['2007-08', 'AS FAR', 'IZ Khémisset', 'Raja CA'],
  ['2008-09', 'Raja CA', 'DH El Jadida', 'AS FAR'],
  ['2009-10', 'Wydad AC', 'Raja CA', 'DH El Jadida'],
  ['2010-11', 'Raja CA', 'MAS Fès', 'Wydad AC'],
  ['2011-12', 'Moghreb Tétouan', 'FUS Rabat', 'Wydad AC'],
  ['2012-13', 'Raja CA', 'AS FAR', 'MAS Fès'],
  ['2013-14', 'Moghreb Tétouan', 'Raja CA', 'FUS Rabat'],
  ['2014-15', 'Wydad AC', 'Olympique Khouribga', 'Kawkab Marrakech'],
  ['2015-16', 'FUS Rabat', 'Wydad AC', 'IR Tanger'],
  ['2016-17', 'Wydad AC', 'DH El Jadida', 'Raja CA'],
  ['2017-18', 'IR Tanger', 'Wydad AC', 'Hassania Agadir'],
  ['2018-19', 'Wydad AC', 'Raja CA', 'Hassania Agadir'],
  ['2019-20', 'Raja CA', 'Wydad AC', 'RS Berkane'],
  ['2020-21', 'Wydad AC', 'Raja CA', 'AS FAR'],
  ['2021-22', 'Wydad AC', 'Raja CA', 'AS FAR'],
  ['2022-23', 'AS FAR', 'Wydad AC', 'FUS Rabat'],
  ['2023-24', 'Raja CA', 'AS FAR', 'RS Berkane'],
  ['2024-25', 'RS Berkane', 'AS FAR', 'Wydad AC'],
  ['2025-26', 'MAS Fès', 'RS Berkane', 'Raja CA']
];

const CLUB_NAMES: Record<string, string> = {
  'Wydad AC': '卡萨布兰卡维达德',
  'Raja CA': '卡萨布兰卡拉贾'
};
const SOURCE_OVERRIDES: Record<string, string> = {
  '1970-71': 'marocup71.html',
  '1973-74': 'marocup74.html',
  '1981-82': 'marocup82.html'
};
const SPECIAL_NOTES: Record<string, string> = {
  '1959-60':
    '常规赛三队同分，拉贾拒绝参加争冠附加赛；Kénitra 3-1胜AS FAR，最终明确排名Kénitra、AS FAR、拉贾，不把原积分榜第一名当冠军。',
  '1972-73':
    'RSSSF总索引列FUS亚军，但逐季完整最终表MAS第二（已扣1分）、拉贾第三、FUS第七；本批采用逐季最终表。',
  '1973-74':
    'RSSSF总索引及FUS俱乐部荣誉栏列FUS亚军，但逐季完整最终表拉贾第二、DH Jadidi第三、FUS第十；本批采用逐季最终表。',
  '1986-87': '采用最终争冠组AS FAR、Kawkab、FUS前三；拉贾第五、维达德第六，预赛分组名次不另计。',
  '2017-18': 'IR Tanger冠军；维达德与Hassania同为51分，按相互战绩最终维达德亚军、Hassania季军。',
  '2025-26': '最终30轮MAS59分冠军、RS Berkane57分亚军、拉贾56分季军；2026-27尚未完赛不录。'
};
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];

function sourceUrl(season: string, year: number) {
  const path =
    SOURCE_OVERRIDES[season] ?? `maro${year < 2010 ? String(year).slice(-2) : year}.html`;
  return `https://www.rsssf.org/tablesm/${path}`;
}

export const MOROCCO_BOTOLA_PRO_PATCHES: SeedCompetitionPatch[] = MOROCCO_BOTOLA_PRO_PODIUMS.map(
  ([season, ...names]) => {
    const year = Number(season.slice(0, 4)) + 1;
    const missing = names.flatMap((name, index) =>
      CLUB_NAMES[name] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: MOROCCO_BOTOLA_PRO_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: '摩洛哥',
      externalUrl: sourceUrl(season, year),
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      includeInStats: true,
      championShare: null,
      championGroupKey: null,
      remark: [
        names.map((name, index) => `全国${labels[index]}：${CLUB_NAMES[name] ?? name}`).join('；') +
          '。',
        missing.length ? `库外已核名次留空：${missing.join('、')}，不自动创建球队。` : null,
        SPECIAL_NOTES[season]
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        CLUB_NAMES[name]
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
