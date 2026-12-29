import {
  GREECE_EXPANSION_CLUB_SEEDS,
  GREECE_EXPANSION_SOURCE_CLUBS
} from '../../../greece-libya-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const GREECE_SUPER_LEAGUE_CODE = 'GREECE_SUPER_LEAGUE';
export const GREECE_SUPER_LEAGUE_URL = 'https://en.wikipedia.org/wiki/Super_League_Greece';
export const GREECE_SUPER_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: GREECE_SUPER_LEAGUE_CODE,
  name: '希腊足球超级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-29',
  sources: [
    { label: '希超沿革、1927年起全国冠军及1959年起最终前三统计', url: GREECE_SUPER_LEAGUE_URL },
    { label: 'RSSSF全国冠军完整索引', url: 'https://www.rsssf.org/tablesg/grkchamp.html' },
    { label: 'RSSSF早期全国锦标赛逐届资料', url: 'https://www.rsssf.org/tablesg/grkprehist.html' },
    {
      label: 'RSSSF全国统一联赛1959-1999最终榜',
      url: 'https://www.rsssf.org/tablesg/grkhist.html'
    },
    { label: '2010-11附加赛最终PAOK第三', url: 'https://www.rsssf.org/tablesg/grk2011.html' },
    {
      label: '2012-13附加赛最终阿特罗米托斯第三',
      url: 'https://www.rsssf.org/tablesg/grk2013.html'
    },
    { label: '2025-26已完赛季最终争冠组', url: 'https://www.rsssf.org/tablesg/grk2026.html' }
  ],
  notes: [
    '2026-12-29按用户UID补入球队并关联已核名次；当前13队90冠90亚87季共267条、591分，本批新增22条。已有名次ID及全部球员关联保留，仍不自动关联球员。',
    '1927-28起泛希腊锦标赛、1959-60起Alpha Ethniki及2006-07起Super League统一建档，2019年起名称Super League 1；共90个正式授冠完赛季。1927年前非正式前身、地区冠军、战时及未授冠赛季不混入，2026-27未完赛不录。',
    '只计全国最终前三；2007-08至2016-17采用欧战资格附加赛后的最终名次，2019-20起采用最终争冠组，不重复计常规赛和地区、阶段荣誉。2010-11第三是PAOK，2012-13第三是Atromitos，2014-15第三是Asteras Tripolis。',
    '1933-34、1938-39、1939-40只确认全国决赛冠亚军，季军留空，不从南北区排名拼接。Ethnikos网页1938-39所谓全国第三实际为南区第三，不录全国季军。1955-56亚军按附加赛判定为Ethnikos，帕纳辛奈科斯第三。',
    '关联既有希腊772及欧足联，国内一级联赛、现行。基础8/3.2/2乘默认国家系数0.5为实际4/1.6/1分，无规模、频率或冠军分摊；未逐届核准参赛总数留空，不自动关联球员奖杯。'
  ]
};

export const GREECE_SUPER_LEAGUE_CLUBS: SeedClub[] = [
  { uid: '981', name: '奥林匹亚科斯', countryName: '希腊' },
  { uid: '983', name: '帕纳辛奈科斯', countryName: '希腊' },
  { uid: '969', name: '塞萨洛尼基阿瑞斯', countryName: '希腊' },
  { uid: '984', name: '帕尼奥尼奥斯', countryName: '希腊' },
  { uid: '967', name: '雅典AEK', countryName: '希腊' },
  { uid: '982', name: '塞萨洛尼基', countryName: '希腊' },
  ...GREECE_EXPANSION_CLUB_SEEDS.filter((club) =>
    ['978', '980', '968', '976', '129692', '694366', '973'].includes(club.uid)
  )
];
export const GREECE_SUPER_LEAGUE_EXPECTED = { editions: 90, standings: 267 };
export const GREECE_SUPER_LEAGUE_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  奥林匹亚科斯: [48, 18, 13],
  帕纳辛奈科斯: [20, 27, 17],
  塞萨洛尼基阿瑞斯: [3, 3, 10],
  帕尼奥尼奥斯: [0, 2, 3],
  雅典AEK: [14, 20, 20],
  塞萨洛尼基: [4, 11, 12],
  拉里萨: [1, 1, 0],
  OFI克里特: [0, 1, 2],
  斯米尔尼阿波罗: [0, 2, 5],
  伊拉克里斯: [0, 3, 2],
  阿特罗米托斯: [0, 0, 2],
  阿斯特拉斯特里波利斯: [0, 0, 1],
  比雷埃夫斯: [0, 2, 0]
};
export const GREECE_SUPER_LEAGUE_EXPECTED_SCORES: Record<string, number> = {
  奥林匹亚科斯: 233.8,
  帕纳辛奈科斯: 140.2,
  塞萨洛尼基阿瑞斯: 26.8,
  帕尼奥尼奥斯: 6.2,
  雅典AEK: 108,
  塞萨洛尼基: 45.6,
  拉里萨: 5.6,
  OFI克里特: 3.6,
  斯米尔尼阿波罗: 8.2,
  伊拉克里斯: 6.8,
  阿特罗米托斯: 2,
  阿斯特拉斯特里波利斯: 1,
  比雷埃夫斯: 3.2
};

// The first 23 editions are national finals, not the regional qualifying leagues.
const PODIUM_ROWS: Array<[string, string, string, string | null]> = [
  ['1927-28', 'Aris', 'Ethnikos Piraeus', 'Atromitos'],
  ['1929-30', 'Panathinaikos', 'Aris', 'Olympiacos'],
  ['1930-31', 'Olympiacos', 'Panathinaikos', 'Aris'],
  ['1931-32', 'Aris', 'Panathinaikos', 'Apollon Smyrnis'],
  ['1932-33', 'Olympiacos', 'Aris', 'AEK'],
  ['1933-34', 'Olympiacos', 'Iraklis', null],
  ['1935-36', 'Olympiacos', 'Panathinaikos', 'Apollon Smyrnis'],
  ['1936-37', 'Olympiacos', 'PAOK', 'Panathinaikos'],
  ['1937-38', 'Olympiacos', 'Apollon Smyrnis', 'Aris'],
  ['1938-39', 'AEK', 'Iraklis', null],
  ['1939-40', 'AEK', 'PAOK', null],
  ['1945-46', 'Aris', 'AEK', 'Olympiacos'],
  ['1946-47', 'Olympiacos', 'Iraklis', 'Panionios'],
  ['1947-48', 'Olympiacos', 'Apollon Smyrnis', 'PAOK'],
  ['1948-49', 'Panathinaikos', 'Olympiacos', 'Aris'],
  ['1950-51', 'Olympiacos', 'Panionios', 'Iraklis'],
  ['1952-53', 'Panathinaikos', 'Olympiacos', 'Aris'],
  ['1953-54', 'Olympiacos', 'Panathinaikos', 'AEK'],
  ['1954-55', 'Olympiacos', 'Panathinaikos', 'Apollon Smyrnis'],
  ['1955-56', 'Olympiacos', 'Ethnikos Piraeus', 'Panathinaikos'],
  ['1956-57', 'Olympiacos', 'Panathinaikos', 'Apollon Smyrnis'],
  ['1957-58', 'Olympiacos', 'AEK', 'Panathinaikos'],
  ['1958-59', 'Olympiacos', 'AEK', 'Panionios'],
  ['1959-60', 'Panathinaikos', 'AEK', 'Olympiacos'],
  ['1960-61', 'Panathinaikos', 'Olympiacos', 'Panionios'],
  ['1961-62', 'Panathinaikos', 'Olympiacos', 'Apollon Smyrnis'],
  ['1962-63', 'AEK', 'Panathinaikos', 'Olympiacos'],
  ['1963-64', 'Panathinaikos', 'Olympiacos', 'AEK'],
  ['1964-65', 'Panathinaikos', 'AEK', 'Olympiacos'],
  ['1965-66', 'Olympiacos', 'Panathinaikos', 'AEK'],
  ['1966-67', 'Olympiacos', 'AEK', 'Panathinaikos'],
  ['1967-68', 'AEK', 'Olympiacos', 'Panathinaikos'],
  ['1968-69', 'Panathinaikos', 'Olympiacos', 'Aris'],
  ['1969-70', 'Panathinaikos', 'AEK', 'Olympiacos'],
  ['1970-71', 'AEK', 'Panionios', 'Panathinaikos'],
  ['1971-72', 'Panathinaikos', 'Olympiacos', 'AEK'],
  ['1972-73', 'Olympiacos', 'PAOK', 'Panathinaikos'],
  ['1973-74', 'Olympiacos', 'Panathinaikos', 'Aris'],
  ['1974-75', 'Olympiacos', 'AEK', 'PAOK'],
  ['1975-76', 'PAOK', 'AEK', 'Olympiacos'],
  ['1976-77', 'Panathinaikos', 'Olympiacos', 'PAOK'],
  ['1977-78', 'AEK', 'PAOK', 'Panathinaikos'],
  ['1978-79', 'AEK', 'Olympiacos', 'Aris'],
  ['1979-80', 'Olympiacos', 'Aris', 'Panathinaikos'],
  ['1980-81', 'Olympiacos', 'AEK', 'Aris'],
  ['1981-82', 'Olympiacos', 'Panathinaikos', 'PAOK'],
  ['1982-83', 'Olympiacos', 'AEL', 'AEK'],
  ['1983-84', 'Panathinaikos', 'Olympiacos', 'Iraklis'],
  ['1984-85', 'PAOK', 'Panathinaikos', 'AEK'],
  ['1985-86', 'Panathinaikos', 'OFI', 'AEK'],
  ['1986-87', 'Olympiacos', 'Panathinaikos', 'OFI'],
  ['1987-88', 'AEL', 'AEK', 'PAOK'],
  ['1988-89', 'AEK', 'Olympiacos', 'Panathinaikos'],
  ['1989-90', 'Panathinaikos', 'AEK', 'PAOK'],
  ['1990-91', 'Panathinaikos', 'Olympiacos', 'AEK'],
  ['1991-92', 'AEK', 'Olympiacos', 'Panathinaikos'],
  ['1992-93', 'AEK', 'Panathinaikos', 'Olympiacos'],
  ['1993-94', 'AEK', 'Panathinaikos', 'Olympiacos'],
  ['1994-95', 'Panathinaikos', 'Olympiacos', 'PAOK'],
  ['1995-96', 'Panathinaikos', 'AEK', 'Olympiacos'],
  ['1996-97', 'Olympiacos', 'AEK', 'OFI'],
  ['1997-98', 'Olympiacos', 'Panathinaikos', 'AEK'],
  ['1998-99', 'Olympiacos', 'AEK', 'Panathinaikos'],
  ['1999-00', 'Olympiacos', 'Panathinaikos', 'AEK'],
  ['2000-01', 'Olympiacos', 'Panathinaikos', 'AEK'],
  ['2001-02', 'Olympiacos', 'AEK', 'Panathinaikos'],
  ['2002-03', 'Olympiacos', 'Panathinaikos', 'AEK'],
  ['2003-04', 'Panathinaikos', 'Olympiacos', 'PAOK'],
  ['2004-05', 'Olympiacos', 'Panathinaikos', 'AEK'],
  ['2005-06', 'Olympiacos', 'AEK', 'Panathinaikos'],
  ['2006-07', 'Olympiacos', 'AEK', 'Panathinaikos'],
  ['2007-08', 'Olympiacos', 'Panathinaikos', 'AEK'],
  ['2008-09', 'Olympiacos', 'Panathinaikos', 'AEK'],
  ['2009-10', 'Panathinaikos', 'PAOK', 'AEK'],
  ['2010-11', 'Olympiacos', 'Panathinaikos', 'PAOK'],
  ['2011-12', 'Olympiacos', 'Panathinaikos', 'AEK'],
  ['2012-13', 'Olympiacos', 'PAOK', 'Atromitos'],
  ['2013-14', 'Olympiacos', 'Panathinaikos', 'PAOK'],
  ['2014-15', 'Olympiacos', 'Panathinaikos', 'Asteras Tripolis'],
  ['2015-16', 'Olympiacos', 'PAOK', 'Panathinaikos'],
  ['2016-17', 'Olympiacos', 'AEK', 'Panathinaikos'],
  ['2017-18', 'AEK', 'PAOK', 'Olympiacos'],
  ['2018-19', 'PAOK', 'Olympiacos', 'AEK'],
  ['2019-20', 'Olympiacos', 'PAOK', 'AEK'],
  ['2020-21', 'Olympiacos', 'PAOK', 'Aris'],
  ['2021-22', 'Olympiacos', 'PAOK', 'Aris'],
  ['2022-23', 'AEK', 'Panathinaikos', 'Olympiacos'],
  ['2023-24', 'PAOK', 'AEK', 'Olympiacos'],
  ['2024-25', 'Olympiacos', 'Panathinaikos', 'PAOK'],
  ['2025-26', 'AEK', 'Olympiacos', 'PAOK']
];
const SOURCE_CLUBS: Record<string, string> = {
  Olympiacos: '奥林匹亚科斯',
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
  AEL: '拉里萨',
  OFI: 'OFI克里特',
  'Apollon Smyrnis': '阿波罗迈尼斯',
  Iraklis: '伊拉克利斯',
  Atromitos: '阿特罗米托斯',
  'Asteras Tripolis': '特里波利斯之星',
  'Ethnikos Piraeus': '比雷埃夫斯民族',
  ...GREECE_EXPANSION_SOURCE_CLUBS
};
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];
const SEASON_NOTES: Record<string, string> = {
  '1932-33':
    '全国最终表采用奥林匹亚科斯、阿瑞斯、雅典AEK；末轮取消或中断不影响冠军，不由南北区名次推定。',
  '1938-39': '比雷埃夫斯民族仅南区第三，不录全国季军。',
  '1955-56':
    'Ethnikos与帕纳辛奈科斯同分，亚军附加赛帕纳辛奈科斯未到场判负，最终Ethnikos亚军、帕纳辛奈科斯第三。',
  '1956-57': '奥林匹亚科斯与帕纳辛奈科斯同分，冠军附加赛2-0，按附加赛后冠军亚军记录。',
  '1959-60': '首届全国统一联赛；帕纳辛奈科斯与AEK同分，争冠附加赛2-1后确定冠亚军。',
  '1962-63': 'AEK与帕纳辛奈科斯同分，争冠附加赛3-3，按适用决胜规则AEK冠军、帕纳辛奈科斯亚军。',
  '1979-80': '奥林匹亚科斯与阿瑞斯同分，争冠附加赛2-0后确定冠亚军。',
  '1981-82': '奥林匹亚科斯与帕纳辛奈科斯同分，争冠附加赛2-1后确定冠亚军。',
  '2007-08':
    '采用最终裁定冠军奥林匹亚科斯；欧战附加赛后帕纳辛奈科斯第二、AEK第三，不采用常规赛第二第三。',
  '2009-10': '欧战附加赛后PAOK第二、AEK第三，奥林匹亚科斯第五，不按常规赛第二授亚军。',
  '2010-11': '欧战附加赛后PAOK第三、AEK第四，不能用常规赛第三AEK。',
  '2012-13': '欧战附加赛后Atromitos第三、Asteras Tripolis第四，不把常规赛第三重复录为全国季军。',
  '2013-14': '欧战附加赛后帕纳辛奈科斯第二、PAOK第三、Asteras第四、Atromitos第五。',
  '2014-15': '欧战附加赛后Asteras Tripolis第三、Atromitos第四、PAOK第五。',
  '2015-16': '欧战附加赛后PAOK第二、帕纳辛奈科斯第三、AEK第四。',
  '2016-17': '欧战附加赛后AEK第二、帕纳辛奈科斯第三、PAOK第四。',
  '2025-26': '最新完赛季争冠组最终AEK72分、奥林匹亚科斯66分、PAOK64分；2026-27未完赛不录。'
};

export const GREECE_SUPER_LEAGUE_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, champion, runnerUp, thirdPlace]) => {
    const names = [champion, runnerUp, thirdPlace];
    const start = Number(season.slice(0, 4));
    const missing = names.flatMap((name, index) =>
      name && !SOURCE_CLUBS[name] ? [`${labels[index]}${SOURCE_NAMES[name]}（${name}）`] : []
    );
    const year = start + 1;
    return {
      competitionCode: GREECE_SUPER_LEAGUE_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: '希腊，全国锦标赛或主客场联赛',
      externalUrl:
        start < 1959
          ? `https://www.rsssf.org/tablesg/grkprehist.html#${String(year).slice(-2)}`
          : start < 1999
            ? `https://www.rsssf.org/tablesg/grkhist.html#${String(year).slice(-2)}`
            : `https://www.rsssf.org/tablesg/grk${year < 2010 ? String(year).slice(-2) : year}.html`,
      standingMode: thirdPlace
        ? CompetitionEditionStandingMode.LEAGUE_TOP_THREE
        : CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        names
          .flatMap((name, index) =>
            name ? [`${labels[index]}${SOURCE_NAMES[name]}（${name}）`] : []
          )
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        !thirdPlace ? '只确认全国决赛冠亚军，全国季军未确认，留空；不从地区排名推定。' : null,
        start < 1959 ? '泛希腊锦标赛全国最终名次，地区和分区资格赛不重复计入。' : null,
        start >= 2007 && start <= 2016 ? '采用欧战资格附加赛后的最终全国排名。' : null,
        start >= 2019 ? '采用争冠组最终全国排名，常规赛及其他阶段不另授荣誉。' : null,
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
                remark: `全国最终${labels[index]}；来源球队${name}。`
              }
            ]
          : []
      )
    };
  }
);
