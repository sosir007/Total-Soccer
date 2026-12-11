import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const QATAR_EMIR_CUP_CODE = 'QATAR_EMIR_CUP';
export const QATAR_EMIR_CUP_URL = 'https://en.wikipedia.org/wiki/Emir_of_Qatar_Cup';
export const QATAR_EMIR_CUP_OFFICIAL_URL = 'https://www.qfa.qa/en/competition/cup/amir-cup';
export const QATAR_EMIR_CUP_FINALS_URL =
  'https://www.qfa.qa/storage/22248/6a01b7ce2eb33_9MNTar_amir_cup_golden_record2026_updated.pdf';

export const QATAR_EMIR_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: QATAR_EMIR_CUP_CODE,
  name: '卡塔尔埃米尔杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-11',
  sources: [
    { label: '卡塔尔足协：埃米尔杯赛事及历届冠军', url: QATAR_EMIR_CUP_OFFICIAL_URL },
    {
      label: '卡塔尔足协：1973-2026全部54届决赛及冠军统计',
      url: QATAR_EMIR_CUP_FINALS_URL,
      remark: '以PDF第2-3页逐届冠亚军和第4页冠军汇总为主，比分也沿用足协档案。'
    },
    {
      label: '卡塔尔足协：2026决赛加拉法4-1萨德',
      url: 'https://www.qfa.qa/en/news/al-gharafa-defeat-al-sadd-in-amir-cup-final'
    },
    {
      label: '卡塔尔足协：2024萨德第19次夺冠',
      url: 'https://www.qfa.qa/en/news/al-sadd-clinch-amir-cup-for-19th-time-after-uribes-extra-time-strike'
    },
    { label: '维基百科赛事沿革及逐届决赛参考', url: QATAR_EMIR_CUP_URL },
    {
      label: 'RSSSF杯赛索引，仅作交叉参考',
      url: 'https://www.rsssf.org/tablesq/qatcuphist.html',
      remark:
        '2000-01冠军及部分比分与足协档案冲突；采用足协萨德夺冠口径，不沿用RSSSF萨德18冠12亚的汇总。'
    }
  ],
  notes: [
    '1972-73至2025-26共54届正式赛事，以赛季归档、year采用结束年份1973-2026；Emir Cup和Amir Cup更名统一，不因2019英文拼写变化拆赛事，2026-27未完赛不预录。',
    '卡塔尔足协主办的主要全国杯赛，现面向甲、乙级球队；与王储杯/卡塔尔杯、QSL杯及谢赫贾西姆杯分别建档，不混入其他杯赛成绩。',
    '以足协历届决赛PDF为准，2000-01萨德与卡塔尔SC常规及加时0-0，萨德点球3-2夺冠。萨德共19冠11亚，赖扬6冠13亚；纠正RSSSF该届反列冠亚军及萨德18冠12亚的错误。',
    '2025-26已完赛，加拉法4-1萨德，萨德为亚军。仅关联库内萨德UID102853和赖扬UID3400801，共25冠24亚49条；其他俱乐部名次留空并保留真实来源名称。',
    '采用国内一级杯赛CLUB_DOMESTIC_LEVEL_1_CUP及FINAL_ONLY，仅冠亚军，不将半决赛负者记作季军；基础3/1.5乘卡塔尔默认系数0.5，实际冠军1.5分、亚军0.75分，不作频率、规模或冠军分摊。',
    'Al-Esteqlal为Qatar SC前名，Al-Ittihad为Al-Gharafa前名，Al-Taawun为Al-Khor前名；2016 Lekhwiya及2015 El Jaish保留当时队名，不自动转给其他球队。',
    '各届总参赛数未逐届核实，暂留空；届次外链采用足协历届决赛档案。只补球队荣誉，不新建俱乐部、不自动关联球员奖杯，资料因库外名次尚未关联标为未完整。'
  ]
};

export const QATAR_EMIR_CUP_CLUBS: SeedClub[] = [
  { uid: '102853', name: '萨德' },
  { uid: '3400801', name: '赖扬' }
];

export const QATAR_EMIR_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  萨德: [19, 11],
  赖扬: [6, 13]
};

// 足协决赛档案第2-3页：决赛年、当时冠军名、当时亚军名、官方比分。
const FINAL_ROWS: Array<[year: number, champion: string, runnerUp: string, result: string]> = [
  [1973, 'Al-Ahli', 'Al-Rayyan', '6-1'],
  [1974, 'Al-Esteqlal', 'Al-Sadd', '2-1'],
  [1975, 'Al-Sadd', 'Al-Ahli', '4-3'],
  [1976, 'Al-Esteqlal', 'Al-Arabi', '4-3'],
  [1977, 'Al-Sadd', 'Al-Rayyan', '1-0'],
  [1978, 'Al-Arabi', 'Al-Wakrah', '5-1'],
  [1979, 'Al-Arabi', 'Al-Wakrah', '3-1'],
  [1980, 'Al-Arabi', 'Al-Taawun', '2-1'],
  [1981, 'Al-Ahli', 'Qatar SC', '2-1'],
  [1982, 'Al-Sadd', 'Al-Rayyan', '2-1'],
  [1983, 'Al-Arabi', 'Al-Sadd', '1-0'],
  [1984, 'Al-Arabi', 'Al-Ahli', '3-2'],
  [1985, 'Al-Sadd', 'Al-Ahli', '2-1'],
  [1986, 'Al-Sadd', 'Al-Arabi', '2-0'],
  [1987, 'Al-Ahli', 'Al-Sadd', '2-0'],
  [1988, 'Al-Sadd', 'Al-Wakrah', '0-0，点球4-3'],
  [1989, 'Al-Arabi', 'Qatar SC', '2-1'],
  [1990, 'Al-Arabi', 'Al-Wakrah', '3-0'],
  [1991, 'Al-Sadd', 'Al-Rayyan', '1-0'],
  [1992, 'Al-Ahli', 'Al-Rayyan', '2-1'],
  [1993, 'Al-Arabi', 'Al-Sadd', '3-0'],
  [1994, 'Al-Sadd', 'Al-Arabi', '3-2'],
  [1995, 'Al-Ittihad', 'Al-Wakrah', '2-1'],
  [1996, 'Al-Ittihad', 'Al-Rayyan', '5-2'],
  [1997, 'Al-Ittihad', 'Al-Rayyan', '1-1，点球3-2'],
  [1998, 'Al-Ittihad', 'Al-Ahli', '4-3'],
  [1999, 'Al-Rayyan', 'Al-Ittihad', '2-1'],
  [2000, 'Al-Sadd', 'Al-Rayyan', '2-0'],
  [2001, 'Al-Sadd', 'Qatar SC', '0-0，点球3-2'],
  [2002, 'Al-Ittihad', 'Al-Sadd', '4-1'],
  [2003, 'Al-Sadd', 'Al-Ahli', '2-1'],
  [2004, 'Al-Rayyan', 'Qatar SC', '3-2'],
  [2005, 'Al-Sadd', 'Al-Wakrah', '0-0，点球5-4'],
  [2006, 'Al-Rayyan', 'Al-Gharafa', '1-1，点球5-3'],
  [2007, 'Al-Sadd', 'Al-Khor', '0-0，点球5-4'],
  [2008, 'Umm Salal', 'Al-Gharafa', '2-2，点球4-1'],
  [2009, 'Al-Gharafa', 'Al-Rayyan', '2-1'],
  [2010, 'Al-Rayyan', 'Umm Salal', '1-0'],
  [2011, 'Al-Rayyan', 'Al-Gharafa', '2-1'],
  [2012, 'Al-Gharafa', 'Al-Sadd', '0-0，点球4-3'],
  [2013, 'Al-Rayyan', 'Al-Sadd', '2-1'],
  [2014, 'Al-Sadd', 'Al-Sailiya', '3-0'],
  [2015, 'Al-Sadd', 'El Jaish', '2-1'],
  [2016, 'Lekhwiya', 'Al-Sadd', '2-2，点球4-2'],
  [2017, 'Al-Sadd', 'Al-Rayyan', '2-1'],
  [2018, 'Al-Duhail', 'Al-Rayyan', '2-1'],
  [2019, 'Al-Duhail', 'Al-Sadd', '4-1'],
  [2020, 'Al-Sadd', 'Al-Arabi', '2-1'],
  [2021, 'Al-Sadd', 'Al-Rayyan', '1-1，点球5-4'],
  [2022, 'Al-Duhail', 'Al-Gharafa', '5-1'],
  [2023, 'Al-Arabi', 'Al-Sadd', '3-0'],
  [2024, 'Al-Sadd', 'Qatar SC', '1-0'],
  [2025, 'Al-Gharafa', 'Al-Rayyan', '2-1'],
  [2026, 'Al-Gharafa', 'Al-Sadd', '4-1']
];

const existingAliases: Record<string, string> = { 'Al-Sadd': '萨德', 'Al-Rayyan': '赖扬' };
const historicalNames: Record<string, string> = {
  'Al-Esteqlal': '卡塔尔SC前名',
  'Al-Ittihad': '加拉法前名',
  'Al-Taawun': '豪尔前名',
  Lekhwiya: '2017年与El Jaish合并为Al-Duhail',
  'El Jaish': '2017年与Lekhwiya合并为Al-Duhail'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const QATAR_EMIR_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([year, champion, runnerUp, result]) => {
    const season = `${year - 1}-${String(year).slice(-2)}`;
    const names = [champion, runnerUp];
    return {
      competitionCode: QATAR_EMIR_CUP_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: '卡塔尔',
      externalUrl: QATAR_EMIR_CUP_FINALS_URL,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        `第${year - 1972}届，决赛年份${year}。`,
        names.map((name, i) => `${labels[i]}${existingAliases[name] ?? name}`).join('，') +
          `；决赛比分${result}。`,
        names
          .flatMap((name, i) =>
            existingAliases[name]
              ? []
              : [
                  `库外${labels[i]}留空：${name}${historicalNames[name] ? `（${historicalNames[name]}）` : ''}。`
                ]
          )
          .join(' '),
        year === 2001
          ? '采用足协决赛档案：0-0后萨德点球3-2卡塔尔SC夺冠，纠正RSSSF反列冠亚军。'
          : null,
        year === 2026 ? '2026年5月9日决赛，加拉法4-1萨德，已完赛。' : null,
        '仅冠亚军，不推定季殿军；总参赛数未逐届核实留空。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        existingAliases[name]
          ? [
              {
                placement: placements[index],
                standingOrder: 0,
                clubName: existingAliases[name],
                remark: `足协档案第${year - 1972}届${labels[index]}；决赛${champion} ${result} ${runnerUp}。${year === 2001 ? '萨德点球夺冠，按足协记录。' : ''}`
              }
            ]
          : []
      )
    };
  }
);
