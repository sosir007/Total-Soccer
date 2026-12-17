import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CZECH_SUPER_CUP_CODE = 'CZECH_SUPER_CUP';
export const CZECH_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Czech_Supercup';

export const CZECH_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: CZECH_SUPER_CUP_CODE,
  name: '捷克超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-17',
  sources: [
    { label: '捷克超级杯沿革、举办范围、赛果及资格例外', url: CZECH_SUPER_CUP_URL },
    {
      label: 'RSSSF：六届决赛、各队次数及2014双冠递补说明',
      url: 'https://www.rsssf.org/tablest/tsjesupcuphist.html'
    }
  ],
  notes: [
    '捷克足协主办的国内单场超级杯，2010-2015共六届，之后停办；通常由联赛冠军对杯赛冠军，在联赛冠军主场举行，参赛数每届2队。Synot Tip Supercup商业冠名统一建档。',
    '2017年起的捷克-斯洛伐克超级杯是跨国后继赛事，单独建档，不合并此项国内赛事；不为2016或后续未举办年份创建届次。',
    '六届6冠6亚共12条已完整关联：比尔森胜利2冠3亚、布拉格斯巴达2冠、利贝雷茨2亚、亚布洛内茨1冠、奥洛莫茨1冠、博莱斯拉夫1亚。',
    '2014布拉格斯巴达获得联赛和杯赛双冠，比尔森胜利递补参赛；其当季联赛和杯赛均为亚军，不能据超级杯参赛反推其赢得另一项赛事冠军。',
    '按超级杯举办自然年记录。仅冠亚军、FINAL_ONLY，国内三级杯赛基础1/0.5乘默认质量系数0.5，实际0.5/0.25分；不推定季殿军，不作频率、规模或冠军分摊，不新增俱乐部、不自动关联球员奖杯。'
  ]
};

export const CZECH_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '477', name: '比尔森胜利' },
  { uid: '476', name: '布拉格斯巴达' },
  { uid: '475', name: '利贝雷茨' },
  { uid: '474', name: '布拉格斯拉维亚' },
  { uid: '25054603', name: '拉科夫尼克' },
  { uid: '1300301', name: '俄斯特拉发矿工' },
  { uid: '468', name: '亚布洛内茨' },
  { uid: '136156', name: '博莱斯拉夫' },
  { uid: '1300309', name: '特普利采' },
  { uid: '465', name: '布尔诺' },
  { uid: '473', name: '奥洛莫茨' },
  { uid: '466', name: '德诺维茨' },
  { uid: '478', name: '日兹科夫胜利' }
];

export const CZECH_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  比尔森胜利: [2, 3],
  布拉格斯巴达: [2, 0],
  利贝雷茨: [0, 2],
  布拉格斯拉维亚: [0, 0],
  拉科夫尼克: [0, 0],
  俄斯特拉发矿工: [0, 0],
  亚布洛内茨: [1, 0],
  博莱斯拉夫: [0, 1],
  特普利采: [0, 0],
  布尔诺: [0, 0],
  奥洛莫茨: [1, 0],
  德诺维茨: [0, 0],
  日兹科夫胜利: [0, 0]
};

// 举办年、冠军、亚军、冠军视角比分；来源表按参赛资格排列，2012/2013须反转胜负。
const FINAL_ROWS: Array<[number, string, string, string]> = [
  [2010, 'AC Sparta Praha', 'FC Viktoria Plzeň', '1-0'],
  [2011, 'FC Viktoria Plzeň', 'FK Mladá Boleslav', '1-1，点球4-2'],
  [2012, 'SK Sigma Olomouc', 'FC Slovan Liberec', '2-0'],
  [2013, 'FK Jablonec 97', 'FC Viktoria Plzeň', '3-2'],
  [2014, 'AC Sparta Praha', 'FC Viktoria Plzeň', '3-0'],
  [2015, 'FC Viktoria Plzeň', 'FC Slovan Liberec', '2-1']
];

const existingAliases: Record<string, string> = {
  'FK Mladá Boleslav': '博莱斯拉夫',
  'SK Sigma Olomouc': '奥洛莫茨',
  'FK Jablonec 97': '亚布洛内茨',

  'AC Sparta Praha': '布拉格斯巴达',
  'FC Viktoria Plzeň': '比尔森胜利',
  'FC Slovan Liberec': '利贝雷茨'
};

export const CZECH_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([year, champion, runnerUp, score]) => {
    const names = [champion, runnerUp];
    const labels = ['冠军', '亚军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP
    ];
    const missing = names.flatMap((name, index) =>
      existingAliases[name] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: CZECH_SUPER_CUP_CODE,
      name: String(year),
      season: String(year),
      year,
      host: '捷克，联赛冠军主场',
      quantity: 2,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      externalUrl: CZECH_SUPER_CUP_URL,
      remark: [
        names
          .map((name, index) => `${labels[index]}${existingAliases[name] ?? name}（来源名${name}）`)
          .join('，') + '。',
        `决赛${score}。`,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        year === 2014
          ? '斯巴达获联赛和杯赛双冠，比尔森胜利递补；其当季联赛和杯赛均为亚军，不推定其获得杯赛冠军。'
          : null,
        '按举办自然年归档；单场决胜，仅冠亚军，不推定季殿军。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        existingAliases[name]
          ? [
              {
                placement: placements[index],
                clubName: existingAliases[name],
                remark: `超级杯${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
