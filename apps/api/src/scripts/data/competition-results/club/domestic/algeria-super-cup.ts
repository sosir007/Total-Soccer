import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const ALGERIA_SUPER_CUP_CODE = 'ALGERIA_SUPER_CUP';
export const ALGERIA_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Algerian_Super_Cup';
export const ALGERIA_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: ALGERIA_SUPER_CUP_CODE,
  name: '阿尔及利亚超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '正式超级杯15届结果、球队累计及非正式赛事区分', url: ALGERIA_SUPER_CUP_URL },
    {
      label: 'RSSSF：正式超级杯历史，缺2024届，点球比分分歧另注',
      url: 'https://www.rsssf.org/tablesa/algcuphist.html'
    },
    {
      label: '1992届卡比利亚点球获胜，单届资料列6-5',
      url: 'https://en.wikipedia.org/wiki/1992_Algerian_Super_Cup'
    },
    {
      label: '2013届延期至2014-01-11',
      url: 'https://en.wikipedia.org/wiki/2013_Algerian_Super_Cup'
    },
    {
      label: '2017届塞蒂夫点球获胜，单届资料列4-2',
      url: 'https://en.wikipedia.org/wiki/2017_Algerian_Super_Cup'
    },
    {
      label: '2019届延期至2020-11-21',
      url: 'https://en.wikipedia.org/wiki/2019_Algerian_Super_Cup'
    },
    {
      label: '2024届延期至2025-02-08，MC Alger点球4-3获胜',
      url: 'https://en.wikipedia.org/wiki/2024_Algerian_Super_Cup'
    },
    {
      label: '2025届延期至2026-01-17，MC Alger 1-0获胜',
      url: 'https://en.wikipedia.org/wiki/2025_Algerian_Super_Cup'
    },
    {
      label: '2026届尚未举行，不预录荣誉',
      url: 'https://en.wikipedia.org/wiki/2026_Algerian_Super_Cup'
    }
  ],
  notes: [
    '正式超级杯1981至2025共15届完赛赛事，现行。仅关联库内七队范围，其中六队有12冠13亚共25条、9.25分；侯赛因德尔胜利竞技无此项荣誉。五个库外名次留空，逐届保留原名和来源，不新增球队、不自动关联球员奖杯。',
    '按所属自然年届次建档，不按实际比赛年重复建届：2013届于2014-01-11、2019届于2020-11-21、2024届于2025-02-08、2025届于2026-01-17举行。2026届未比赛不预录。',
    '1971计划取消，1972及1973为另列的非正式Trophée des Champions，不并入正式超级杯。2008、2009、2010等取消及未举办年份不建荣誉，不从参赛资格或对手退赛推定冠军。',
    'RSSSF漏列2024届，MC Alger正式冠军累计应为5次，CR Belouizdad亚军应为2次；采用已核实单届2024决赛结果补齐，不使用漏届累计次数。',
    '1992点球比分维基单届列6-5、RSSSF列4-3；2017维基单届列4-2、RSSSF列4-3。单届资料比分在届次备注保留并说明分歧，两届冠亚军归属一致，不影响荣誉次数和计分。',
    '沿用国内三级杯赛规则，FINAL_ONLY只录冠亚军，单届2队；基础1/0.5乘默认国家质量系数0.5后为实际0.5/0.25分，无频率、规模或冠军分摊。联赛及全国杯赛独立。'
  ]
};

export const ALGERIA_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '9000000005', name: '卡比利亚' },
  { uid: '9000000006', name: '阿尔及尔穆卢迪亚' },
  { uid: '9000000007', name: '贝鲁扎达' },
  { uid: '9000000008', name: '塞蒂夫' },
  { uid: '9000000009', name: 'USM阿尔及尔' },
  { uid: '9000000010', name: '奥兰穆卢迪亚' },
  { uid: '5360150', name: '侯赛因德尔胜利竞技' }
];
export const ALGERIA_SUPER_CUP_EXPECTED = { editions: 15, standings: 25 };
export const ALGERIA_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  卡比利亚: [1, 3],
  阿尔及尔穆卢迪亚: [5, 1],
  贝鲁扎达: [2, 2],
  塞蒂夫: [2, 2],
  USM阿尔及尔: [2, 4],
  奥兰穆卢迪亚: [0, 1],
  侯赛因德尔胜利竞技: [0, 0]
};
const SOURCE_CLUBS: Record<string, string> = {
  'JS Kabylie': '卡比利亚',
  'MC Alger': '阿尔及尔穆卢迪亚',
  'CR Belouizdad': '贝鲁扎达',
  'ES Sétif': '塞蒂夫',
  'USM Alger': 'USM阿尔及尔',
  'MC Oran': '奥兰穆卢迪亚'
};

const FINALS: Array<[number, string, string, string, string]> = [
  [
    1981,
    'RC Kouba',
    'USM Alger',
    '阿尔及尔',
    '首届正式超级杯，RC Kouba 3-1 USM Alger；USK Alger为USM Alger当时名称。'
  ],
  [
    1992,
    'JS Kabylie',
    'MC Oran',
    '阿尔及尔',
    '1992-11-01，加时后2-2，JS Kabylie点球获胜。维基单届列6-5，RSSSF列4-3，保留比分分歧；冠亚军一致。'
  ],
  [1994, 'US Chaouia', 'JS Kabylie', '阿尔及尔', '1994-09-08，US Chaouia 1-0 JS Kabylie。'],
  [1995, 'CR Belouizdad', 'JS Kabylie', '阿尔及尔', '1995-08-31，CR Belouizdad 1-0 JS Kabylie。'],
  [2006, 'MC Alger', 'JS Kabylie', '阿尔及尔', '2006-11-01，MC Alger 2-1 JS Kabylie。'],
  [2007, 'MC Alger', 'ES Sétif', '阿尔及尔', '2007-11-01，MC Alger 4-0 ES Sétif。'],
  [
    2013,
    'USM Alger',
    'ES Sétif',
    '布利达',
    '2013届延期至2014-01-11，USM Alger 2-0 ES Sétif，仍按2013届归档；不与2014届合并。'
  ],
  [
    2014,
    'MC Alger',
    'USM Alger',
    '布利达',
    '2014-08-09，MC Alger 1-0 USM Alger，与2014年1月举行的2013届分别计入。'
  ],
  [2015, 'ES Sétif', 'MO Béjaïa', '康斯坦丁', '2015-11-01，ES Sétif 1-0 MO Béjaïa。'],
  [2016, 'USM Alger', 'MC Alger', '布利达', '2016-11-01，USM Alger 2-0 MC Alger。'],
  [
    2017,
    'ES Sétif',
    'CR Belouizdad',
    '康斯坦丁',
    '2017-11-01，0-0后ES Sétif点球获胜。维基单届列4-2，RSSSF列4-3，保留比分分歧；冠亚军一致。'
  ],
  [
    2018,
    'USM Bel Abbès',
    'CS Constantine',
    '布利达',
    '2018-11-01，USM Bel Abbès 1-0 CS Constantine，两队均未入库，保留本届及原始名次。'
  ],
  [
    2019,
    'CR Belouizdad',
    'USM Alger',
    '阿尔及尔',
    '2019届延期至2020-11-21，CR Belouizdad 2-1 USM Alger，仍按2019届归档，不另建2020届。'
  ],
  [
    2024,
    'MC Alger',
    'CR Belouizdad',
    '阿尔及尔',
    '2024届延期至2025-02-08，2-2后MC Alger点球4-3胜CR Belouizdad；RSSSF未列此届，以单届资料补齐。'
  ],
  [
    2025,
    'MC Alger',
    'USM Alger',
    '巴拉基（阿尔及尔）',
    '2025届延期至2026-01-17，MC Alger 1-0 USM Alger，取得正式超级杯第5冠；2026届尚未举行，不重复记为2026冠军。'
  ]
];
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const ALGERIA_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = FINALS.map(
  ([year, champion, runnerUp, host, result]) => {
    const names = [champion, runnerUp];
    const missing = names.flatMap((name, index) =>
      SOURCE_CLUBS[name] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: ALGERIA_SUPER_CUP_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: 2,
      host,
      externalUrl: `https://en.wikipedia.org/wiki/${year}_Algerian_Super_Cup`,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        `冠军${champion}，亚军${runnerUp}。`,
        result,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        SOURCE_CLUBS[name]
          ? [
              {
                placement: placements[index],
                clubName: SOURCE_CLUBS[name],
                remark: `正式超级杯${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
