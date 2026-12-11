import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const QATAR_QSL_CUP_CODE = 'QATAR_QSL_CUP';
export const QATAR_QSL_CUP_URL = 'https://en.wikipedia.org/wiki/QSL_Cup';
const ARCHIVE_URL = 'https://www.qsl.qa/en/qsl_cup/archives';

export const QATAR_QSL_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: QATAR_QSL_CUP_CODE,
  name: '卡塔尔明星杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-11',
  sources: [
    { label: 'QSL官方历届档案：14个已完赛赛季', url: ARCHIVE_URL },
    { label: 'QSL官方赛事介绍', url: 'https://www.qsl.qa/en/about-the-cup' },
    {
      label: 'QSL官方：2025-26扩至甲乙级20队及联赛加淘汰赛制',
      url: 'https://www.qsl.qa/en/news/qsl-cup-tournament'
    },
    {
      label: 'QSL官方：2025-26赖扬2-0穆艾塔尔决赛集锦',
      url: 'https://www.qsl.qa/en/video/al-rayyan-2-0-muaither'
    },
    { label: 'RSSSF明星杯历届冠亚军', url: 'https://www.rsssf.org/tablesq/qatcuphist.html' },
    {
      label: 'RSSSF2025-26决赛及淘汰赛结果',
      url: 'https://www.rsssf.org/tablesq/qat2026.html#qsc'
    },
    { label: '维基百科：历史名称、停办及历届决赛', url: QATAR_QSL_CUP_URL }
  ],
  notes: [
    '统一记录2009-10至2025-26共14届已完赛赛事，Qatari Stars Cup、Qatar Stars Cup、Ooredoo Cup及QSL Cup沿革合并；2014-15至2016-17三季停办不建届次，2026-27未完赛不预录。',
    '由QSL主办的联赛杯，与埃米尔杯、卡塔尔杯（前王储杯）及谢赫贾西姆杯分别统计，不能因名称相似或同一主办机构合并。',
    '仅关联库内萨德UID102853的2010-11、2019-20冠军及2013-14亚军，赖扬UID3400801的2025-26冠军及2017-18、2020-21亚军，共3冠3亚6条。不创建其他俱乐部，不自动关联球员奖杯。',
    '按QSL官方所属赛季归档，year采用赛季结束年；资料单列2010年的萨德冠军归2010-11，2009年的首届冠军归2009-10，不因决赛自然年与赛季结束年不同而重复录入。',
    '2025-26改制包含20支甲乙级球队，先进行每队10场的联赛阶段，再淘汰决出冠军；赖扬最终2-0穆艾塔尔夺冠，联赛阶段的乌姆沙拉尔第二、穆艾塔尔第三不能代替决赛亚军。',
    '沿用CLUB_DOMESTIC_LEVEL_2_CUP及FINAL_ONLY，仅冠亚军，基础2/1乘卡塔尔默认国家系数0.5后为1/0.5分；不作频率、规模或冠军分摊，不推定季殿军。',
    '每届保存QSL官方赛季档案外链，库外冠亚军保留来源队名；2012-13冠军El Jaish保留合并前实体，不映射给其他俱乐部。2025-26参赛数20已核，其余参赛数暂留空，资料因库外名次未关联等缺项标为未完整。'
  ]
};

export const QATAR_QSL_CUP_CLUBS: SeedClub[] = [
  { uid: '102853', name: '萨德' },
  { uid: '3400801', name: '赖扬' }
];

export const QATAR_QSL_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  萨德: [2, 1],
  赖扬: [1, 2]
};

// 官方档案的赛季ID及冠军，决赛对手和比分交叉核对RSSSF逐届记录。
const FINALS: Array<
  [season: string, archiveId: number, champion: string, runnerUp: string, result: string]
> = [
  ['2009-10', 14863, 'Al-Gharafa', 'Al-Ahli', '5-0'],
  ['2010-11', 14754, 'Al-Sadd', 'Umm Salal', '1-0'],
  ['2011-12', 14642, 'Al-Wakrah', 'Al-Kharaitiyat', '0-0，点球10-9'],
  ['2012-13', 14529, 'El Jaish', 'Al-Arabi', '2-0'],
  ['2013-14', 14126, 'Qatar SC', 'Al-Sadd', '3-2'],
  ['2017-18', 13793, 'Al-Gharafa', 'Al-Rayyan', '3-2'],
  ['2018-19', 13732, 'Al-Gharafa', 'Al-Duhail', '1-0'],
  ['2019-20', 13134, 'Al-Sadd', 'Al-Arabi', '4-0'],
  ['2020-21', 1954, 'Al-Sailiya', 'Al-Rayyan', '2-0'],
  ['2021-22', 14953, 'Al-Sailiya', 'Al-Wakrah', '5-4，加时'],
  ['2022-23', 15370, 'Al-Duhail', 'Umm Salal', '1-0'],
  ['2023-24', 17000, 'Umm Salal', 'Al-Arabi', '4-4，点球3-1'],
  ['2024-25', 18558, 'Al-Duhail', 'Al-Arabi', '2-1'],
  ['2025-26', 20075, 'Al-Rayyan', 'Muaither', '2-0']
];

const clubNames: Record<string, string> = { 'Al-Sadd': '萨德', 'Al-Rayyan': '赖扬' };
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const QATAR_QSL_CUP_PATCHES: SeedCompetitionPatch[] = FINALS.map(
  ([season, archiveId, champion, runnerUp, result]) => {
    const names = [champion, runnerUp];
    return {
      competitionCode: QATAR_QSL_CUP_CODE,
      name: season,
      season,
      year: Number(season.slice(0, 4)) + 1,
      quantity: season === '2025-26' ? 20 : null,
      host: '卡塔尔',
      externalUrl: `${ARCHIVE_URL}?id=${archiveId}`,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        names.map((name, i) => `${labels[i]}${clubNames[name] ?? name}`).join('，') +
          `；决赛${champion} ${result} ${runnerUp}。`,
        names
          .flatMap((name, i) => (clubNames[name] ? [] : [`库外${labels[i]}留空：${name}。`]))
          .join(' '),
        season === '2010-11' ? '部分资料按决赛年列为2010年，依QSL官方档案归2010-11赛季。' : null,
        season === '2012-13'
          ? 'El Jaish保留合并前历史队名，本批未入库，不映射给其他俱乐部。'
          : null,
        season === '2025-26'
          ? '甲乙级20队改制，最终决赛赖扬2-0穆艾塔尔；不将联赛阶段排名当作杯赛冠亚军。'
          : '总参赛数未逐届核实，暂留空。',
        '仅记录所属赛季的最终冠亚军，不推定季殿军，不向球员自动分配奖杯。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, i) =>
        clubNames[name]
          ? [
              {
                placement: placements[i],
                standingOrder: 0,
                clubName: clubNames[name],
                remark: `${season}最终${labels[i]}；决赛${champion} ${result} ${runnerUp}，按官方所属赛季归档。`
              }
            ]
          : []
      )
    };
  }
);
