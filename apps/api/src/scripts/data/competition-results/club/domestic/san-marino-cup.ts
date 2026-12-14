import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SAN_MARINO_CUP_CODE = 'SAN_MARINO_CUP';
export const SAN_MARINO_CUP_URL = 'https://en.wikipedia.org/wiki/Coppa_Titano';
const HISTORY_URL = 'https://www.rsssf.org/tabless/sanmcuphist.html';

export const SAN_MARINO_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: SAN_MARINO_CUP_CODE,
  name: '圣马力诺泰坦杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-14',
  sources: [
    { label: '泰坦杯沿革及历届冠军', url: SAN_MARINO_CUP_URL },
    { label: 'RSSSF：历届杯赛冠军及1986起决赛记录', url: HISTORY_URL },
    {
      label: '圣马力诺足协：泰坦杯赛事及历史冠军档案',
      url: 'https://www.fsgc.sm/it/campionato/coppa-titano/2',
      remark: '历史表存在缺项、年份及旧球队名称合并异常，与RSSSF逐年记录交叉核对。'
    },
    {
      label: 'RSSSF：1997穆拉塔2-0Virtus杯赛决赛',
      url: 'https://www.rsssf.org/tabless/sanm97.html'
    },
    {
      label: 'RSSSF：2006-07穆拉塔2-1Libertas决赛',
      url: 'https://www.rsssf.org/tabless/sanm07.html'
    },
    {
      label: 'RSSSF：2007-08穆拉塔1-0Juvenes/Dogana决赛',
      url: 'https://www.rsssf.org/tabless/sanm08.html'
    },
    {
      label: 'RSSSF：2014-15Folgore/Falciano5-0穆拉塔决赛',
      url: 'https://www.rsssf.org/tabless/sanm2015.html'
    }
  ],
  notes: [
    '全国性主要杯赛，现代Coppa Titano自1965起；沿用通行累计口径纳入1937、1950、1954、1958、1959、1961六届早期全国赛事。至2025-26共65届已授冠赛事，其中现代59届、早期6届；不并入1985-86起全国联赛、联邦杯或超级杯。',
    '1969、1973因事件中止未授冠，2019-20因疫情取消未授冠，三届不生成正常荣誉届次；停办年份及尚未完赛的2026-27不录入。早期亚军未核实留空，不表示没有亚军。',
    '仅关联当前库内穆拉塔UID1301133：1997、2006-07、2007-08冠军及2014-15亚军，共3冠1亚4条、5.25分。库外名次保留来源名称及已核决赛赛果，不新增俱乐部、不自动关联球员奖杯。',
    '按国内一级杯赛CLUB_DOMESTIC_LEVEL_1_CUP及FINAL_ONLY，只录冠亚军；基础3/1.5乘默认国家系数0.5，实际1.5/0.75分，不作频率、规模或冠军分摊，不推定季军、殿军。',
    '早期届次保留来源自然年，2006-07起使用跨年赛季，year取结束年；1997不与另一赛季重复建档。每届有来源外链，未逐届核实的参赛数留空，不照搬当前球队数。',
    '旧Juvenes、Dogana及合并后的Juvenes/Dogana保留来源时名，不自动承继；官方新版总表有部分缺失和年份映射异常，本批依据RSSSF总表及穆拉塔四届单季决赛。完整性标否，待补早期亚军及库外实体。'
  ]
};

export const SAN_MARINO_CUP_CLUBS: SeedClub[] = [{ uid: '1301133', name: '穆拉塔' }];

// 年份、来源冠军/亚军、决赛比分；null表示亚军未核实，不推定或创建球队。
const FINAL_ROWS: Array<[number, string, string | null, string?]> = [
  [1937, 'Libertas', null],
  [1950, 'Libertas', null],
  [1954, 'Libertas', null],
  [1958, 'Libertas', null],
  [1959, 'Libertas', null],
  [1961, 'Libertas', null],
  [1965, 'Juvenes', null],
  [1966, 'Tre Fiori', null],
  [1967, 'Tre Penne', null],
  [1968, 'Juvenes', null],
  [1970, 'Tre Penne', null],
  [1971, 'Tre Fiori', null],
  [1972, 'Domagnano', null],
  [1974, 'Tre Fiori', null],
  [1975, 'Tre Fiori', null],
  [1976, 'Juvenes', null],
  [1977, 'Dogana', null],
  [1978, 'Juvenes', null],
  [1979, 'Dogana', null],
  [1980, 'Cosmos', null],
  [1981, 'Cosmos', null],
  [1982, 'Tre Penne', null],
  [1983, 'Tre Penne', null],
  [1984, 'Juvenes', null],
  [1985, 'Tre Fiori', null],
  [1986, 'La Fiorita', 'Tre Fiori', '6-1'],
  [1987, 'Libertas', 'Tre Penne', '0-0（加时后点球5-3）'],
  [1988, 'Domagnano', 'La Fiorita', '2-1'],
  [1989, 'Libertas', 'La Fiorita', '2-0'],
  [1990, 'Domagnano', 'Juvenes', '2-0'],
  [1991, 'Libertas', 'Faetano', '2-0'],
  [1992, 'Domagnano', 'Tre Fiori', '1-1（加时后点球4-2）'],
  [1993, 'Faetano', 'Libertas', '1-0'],
  [1994, 'Faetano', 'Folgore/Falciano', '3-1'],
  [1995, 'Cosmos', 'Faetano', '0-0（加时后点球3-1）'],
  [1996, 'Domagnano', 'Cosmos', '2-0'],
  [1997, 'Murata', 'Virtus', '2-0'],
  [1998, 'Faetano', 'Cosmos', '4-1'],
  [1999, 'Cosmos', 'Domagnano', '5-1'],
  [2000, 'Tre Penne', 'Folgore/Falciano', '3-1'],
  [2001, 'Domagnano', 'Tre Fiori', '1-0'],
  [2002, 'Domagnano', 'Cailungo', '6-1'],
  [2003, 'Domagnano', 'Pennarossa', '1-0'],
  [2004, 'Pennarossa', 'Domagnano', '3-0'],
  [2005, 'Pennarossa', 'Tre Penne', '4-1'],
  [2006, 'Libertas', 'Tre Penne', '4-1'],
  [2007, 'Murata', 'Libertas', '2-1'],
  [2008, 'Murata', 'Juvenes/Dogana', '1-0'],
  [2009, 'Juvenes/Dogana', 'Domagnano', '2-1'],
  [2010, 'Tre Fiori', 'Tre Penne', '2-1（加时）'],
  [2011, 'Juvenes/Dogana', 'Virtus', '4-1'],
  [2012, 'La Fiorita', 'Pennarossa', '3-2'],
  [2013, 'La Fiorita', 'San Giovanni', '1-0'],
  [2014, 'Libertas', 'Faetano', '2-0'],
  [2015, 'Folgore/Falciano', 'Murata', '5-0'],
  [2016, 'La Fiorita', 'Pennarossa', '2-0'],
  [2017, 'Tre Penne', 'La Fiorita', '2-0'],
  [2018, 'La Fiorita', 'Tre Penne', '3-2（加时）'],
  [2019, 'Tre Fiori', 'Folgore/Falciano', '1-0'],
  [2021, 'La Fiorita', 'Tre Fiori', '0-0（加时后点球10-9）'],
  [2022, 'Tre Fiori', 'Folgore/Falciano', '3-1'],
  [2023, 'Virtus', 'Tre Penne', '3-1'],
  [2024, 'La Fiorita', 'Virtus', '0-0（加时后点球4-2）'],
  [2025, 'Virtus', 'Tre Fiori', '1-0'],
  [2026, 'La Fiorita', 'Tre Fiori', '3-1']
];

const verifiedFinals: Record<number, { url: string; date: string }> = {
  1997: { url: 'https://www.rsssf.org/tabless/sanm97.html', date: '1997-07-03' },
  2007: { url: 'https://www.rsssf.org/tabless/sanm07.html', date: '2007-04-30' },
  2008: { url: 'https://www.rsssf.org/tabless/sanm08.html', date: '2008-05-02' },
  2015: { url: 'https://www.rsssf.org/tabless/sanm2015.html', date: '2015-04-30' }
};

export const SAN_MARINO_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([year, champion, runnerUp, score]) => {
    const season = year >= 2007 ? `${year - 1}-${String(year).slice(-2)}` : String(year);
    const names = [champion, runnerUp];
    const labels = ['冠军', '亚军'];
    const missing = names.flatMap((name, index) =>
      name && name !== 'Murata' ? [`${labels[index]}${name}`] : []
    );
    const displayName = (name: string) => (name === 'Murata' ? '穆拉塔' : name);
    const final = verifiedFinals[year];
    const remark = [
      names
        .flatMap((name, index) => (name ? [`${labels[index]}${displayName(name)}`] : []))
        .join('，') + '。',
      score && runnerUp
        ? `决赛${final ? final.date : ''}：${displayName(champion)} ${score} ${displayName(runnerUp)}。`
        : null,
      year < 1965
        ? '早期全国赛事前身，沿用泰坦杯通行累计口径；不重复计入1985-86起全国联赛。'
        : null,
      !runnerUp ? '亚军资料尚未核实，暂留空，不表示当届没有亚军。' : null,
      missing.length
        ? `库外名次留空：${missing.join('、')}；仅保留来源时名，不新增球队或自动承继。`
        : null,
      '只录冠亚军，不推定季殿军；未逐届核实的参赛数留空。'
    ]
      .filter(Boolean)
      .join(' ');
    return {
      competitionCode: SAN_MARINO_CUP_CODE,
      name: year >= 2007 ? season : `${year}年`,
      season,
      year,
      quantity: null,
      host: null,
      championGroupKey: null,
      championShare: null,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      externalUrl: final?.url ?? HISTORY_URL,
      remark,
      standings: names.flatMap((name, index) =>
        name === 'Murata'
          ? [
              {
                placement:
                  index === 0
                    ? CompetitionStandingPlacement.CHAMPION
                    : CompetitionStandingPlacement.RUNNER_UP,
                standingOrder: 0,
                clubName: '穆拉塔',
                remark
              }
            ]
          : []
      )
    };
  }
);
