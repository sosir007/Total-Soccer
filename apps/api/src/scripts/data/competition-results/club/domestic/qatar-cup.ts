import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const QATAR_CUP_CODE = 'QATAR_CUP';
export const QATAR_CUP_URL = 'https://en.wikipedia.org/wiki/Qatar_Cup';
const historyUrl = 'https://www.rsssf.org/tablesq/qatcuphist.html';
const archiveUrl = 'https://www.qsl.qa/en/qatar-cup-season-archive';
export const QATAR_CUP_CLUBS = [
  { uid: '102853', name: '萨德' },
  { uid: '3400801', name: '赖扬' }
];
export const QATAR_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: QATAR_CUP_CODE,
  name: '卡塔尔杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-11',
  sources: [
    { label: '赛事资料入口（本轮访问超时）', url: QATAR_CUP_URL },
    { label: 'QSL官方赛事沿革及四队赛制', url: 'https://www.qsl.qa/en/about-qatar-cup' },
    { label: 'QSL官方历届赛果及比赛日期', url: archiveUrl },
    { label: 'RSSSF王储杯/卡塔尔杯历届决赛及夺冠汇总', url: historyUrl }
  ],
  notes: [
    '1995-2018及2020、2021、2023、2024、2025共29届已完赛赛事；1994-95首届Golden Cup、后续王储杯/Heir Apparent Cup及2013-14起Qatar Cup统一建档。',
    '届次采用实际决赛自然年，官方2020-21档案决赛为2021-02-26，2023档案决赛为2023-04-06。RSSSF按资格赛季排列的2018-19、2019-20、2021-22分别对应2020、2021、2023届，不误记为2019、2020、2022年夺杯。',
    '仅关联库内萨德9冠5亚、赖扬4冠4亚，共22条；库外球队名次留空并保留来源。2019、2022、2026没有已核实完赛届次，不造荣誉。',
    '联赛前四参加的独立淘汰杯赛，与埃米尔杯、QSL杯及谢赫贾西姆杯分别统计；只录冠亚军，不推定季殿军，不自动关联球员。',
    '采用国内二级杯赛CLUB_DOMESTIC_LEVEL_2_CUP及FINAL_ONLY，基础2/1乘卡塔尔默认系数0.5，实际冠军1分、亚军0.5分；不额外作规模、频率或冠军分摊。'
  ]
};

// 决赛实际年份、冠军、亚军、结果；历史时名保留，不将库外合并队映射给其他俱乐部。
const finals: Array<[number, string, string, string]> = [
  [1995, 'Al-Rayyan', 'Al-Arabi', '1-0'],
  [1996, 'Al-Rayyan', 'Al-Wakra', '2-0'],
  [1997, 'Al-Arabi', 'Al-Rayyan', '0-0，点球4-3'],
  [1998, 'Al-Sadd', 'Al-Arabi', '3-2'],
  [1999, 'Al-Wakra', 'Al-Ittihad', '2-1，加时突然死亡'],
  [2000, 'Al-Ittihad', 'Al-Rayyan', '0-0，点球9-8'],
  [2001, 'Al-Rayyan', 'Al-Arabi', '5-0'],
  [2002, 'Qatar SC', 'Al-Ittihad', '2-0'],
  [2003, 'Al-Sadd', 'Al-Ittihad', '2-0'],
  [2004, 'Qatar SC', 'Al-Sadd', '2-1，加时上半场结束'],
  [2005, 'Al-Khor', 'Al-Gharafa', '2-1'],
  [2006, 'Al-Sadd', 'Qatar SC', '2-1'],
  [2007, 'Al-Sadd', 'Al-Gharafa', '2-1'],
  [2008, 'Al-Sadd', 'Al-Gharafa', '1-0'],
  [2009, 'Qatar SC', 'Al-Rayyan', '0-0，点球4-2'],
  [2010, 'Al-Gharafa', 'Al-Arabi', '5-0'],
  [2011, 'Al-Gharafa', 'Al-Arabi', '2-0'],
  [2012, 'Al-Rayyan', 'Al-Sadd', '1-1，点球5-4'],
  [2013, 'Lekhwiya', 'Al-Sadd', '3-2'],
  [2014, 'Al-Jaish', 'Lekhwiya', '1-1，点球4-3'],
  [2015, 'Lekhwiya', 'Al-Jaish', '1-0'],
  [2016, 'Al-Jaish', 'Lekhwiya', '2-1'],
  [2017, 'Al-Sadd', 'Al-Jaish', '2-1'],
  [2018, 'Al-Duhail', 'Al-Sadd', '2-1'],
  [2020, 'Al-Sadd', 'Al-Duhail', '4-0'],
  [2021, 'Al-Sadd', 'Al-Duhail', '2-0'],
  [2023, 'Al-Duhail', 'Al-Sadd', '2-0'],
  [2024, 'Al-Wakra', 'Al-Rayyan', '1-0'],
  [2025, 'Al-Sadd', 'Al-Duhail', '2-2，点球4-3']
];
const officialIds: Record<number, number> = {
  2014: 977,
  2015: 988,
  2016: 999,
  2017: 1011,
  2018: 1022,
  2020: 1032,
  2021: 164,
  2023: 16045,
  2024: 18031,
  2025: 19618
};
const names: Record<string, string> = { 'Al-Sadd': '萨德', 'Al-Rayyan': '赖扬' };
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const QATAR_CUP_PATCHES: SeedCompetitionPatch[] = finals.map(
  ([year, champion, runner, result]) => ({
    competitionCode: QATAR_CUP_CODE,
    name: String(year),
    season: String(year),
    year,
    quantity: 4,
    host: '卡塔尔',
    externalUrl: officialIds[year] ? `${archiveUrl}?id=${officialIds[year]}` : historyUrl,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    remark: [
      [champion, runner]
        .map(
          (name, i) => `${labels[i]}：${names[name] ?? name}${names[name] ? '' : '（球队未入库）'}`
        )
        .join('；'),
      `决赛：${champion} ${result} ${runner}。`,
      year === 2020 ? 'RSSSF索引归2018-19资格赛季，官方归2019-20，按实际2020年决赛归档。' : null,
      year === 2021 ? 'RSSSF索引归2019-20资格赛季，官方归2020-21，决赛2021-02-26。' : null,
      year === 2023 ? 'RSSSF索引归2021-22资格赛季，官方2023届，决赛2023-04-06。' : null,
      '仅关联库内球队，只录冠亚军。'
    ]
      .filter(Boolean)
      .join(' '),
    standings: [champion, runner].flatMap((name, i) =>
      names[name]
        ? [
            {
              placement: placements[i],
              clubName: names[name],
              remark: `${labels[i]}；决赛${result}，按实际比赛年份归档。`
            }
          ]
        : []
    )
  })
);
