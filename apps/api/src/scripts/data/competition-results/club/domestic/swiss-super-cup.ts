import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SWISS_SUPER_CUP_CODE = 'SWISS_SUPER_CUP';
export const SWISS_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Swiss_Super_Cup';
export const SWISS_SUPER_CUP_FINALS_URL = 'https://www.rsssf.org/tablesz/zwitsupcuphist.html';

export const SWISS_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: SWISS_SUPER_CUP_CODE,
  name: '瑞士超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '瑞士超级杯赛事沿革', url: SWISS_SUPER_CUP_URL },
    { label: 'RSSSF瑞士超级杯全部五届决赛及名单', url: SWISS_SUPER_CUP_FINALS_URL }
  ],
  notes: [
    '1986至1990共5届正式赛事，现已停办；全部5家冠亚军球队均已在库，5冠5亚共10条完整关联。',
    '联赛冠军对瑞士杯冠军，双冠时由杯赛亚军递补。1990草蜢获双冠，纳沙泰尔萨马克斯作为杯赛亚军参赛并夺得超级杯，不将双冠直接视为超级杯冠军。',
    '按实际比赛自然年建届；单场决胜，每届2队，点球决胜仍只记录一次冠军和亚军，不推定季军。1988点球5-2按RSSSF原记录保留。',
    '国内三级杯赛，基础冠亚军1/0.5乘瑞士默认质量系数0.5，实际0.5/0.25分，共3.75分。',
    '与瑞士顶级联赛、瑞士杯和瑞士联赛杯独立，不将联赛杯或双冠统计并入本赛事，不自动关联球员荣誉。'
  ]
};

export const SWISS_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '1847', name: '伯尔尼年轻人', countryName: '瑞士' },
  { uid: '1852', name: '锡永', countryName: '瑞士' },
  { uid: '1857', name: '纳沙泰尔萨马克斯', countryName: '瑞士' },
  { uid: '1855', name: '草蜢', countryName: '瑞士' },
  { uid: '1851', name: '卢塞恩', countryName: '瑞士' }
];

export const SWISS_SUPER_CUP_EXPECTED = { editions: 5, standings: 10 };
export const SWISS_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  伯尔尼年轻人: [1, 1],
  锡永: [0, 1],
  纳沙泰尔萨马克斯: [3, 0],
  草蜢: [1, 2],
  卢塞恩: [0, 1]
};

const FINALS: Array<[number, string, string, string, string]> = [
  [1986, '伯尔尼年轻人', '锡永', '伯尔尼', '1986-08-03，伯尔尼年轻人3-1锡永。'],
  [
    1987,
    '纳沙泰尔萨马克斯',
    '伯尔尼年轻人',
    '纳沙泰尔',
    '1987-08-04，纳沙泰尔萨马克斯3-0伯尔尼年轻人。'
  ],
  [
    1988,
    '纳沙泰尔萨马克斯',
    '草蜢',
    '阿劳',
    '1988-07-19，双方2-2战平，纳沙泰尔萨马克斯点球5-2取胜，点球比分按RSSSF原记录。'
  ],
  [1989, '草蜢', '卢塞恩', '伯尔尼', '1989-06-17，草蜢4-2卢塞恩。'],
  [
    1990,
    '纳沙泰尔萨马克斯',
    '草蜢',
    '苏黎世',
    '1990-07-21，双方1-1战平，纳沙泰尔萨马克斯点球4-3取胜。草蜢为联赛和瑞士杯双冠王，纳沙泰尔萨马克斯以瑞士杯亚军资格递补参赛。'
  ]
];

export const SWISS_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = FINALS.map(
  ([year, champion, runnerUp, host, remark]) => ({
    competitionCode: SWISS_SUPER_CUP_CODE,
    name: String(year),
    season: String(year),
    year,
    quantity: 2,
    host,
    externalUrl: SWISS_SUPER_CUP_FINALS_URL,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    remark,
    standings: [
      { placement: CompetitionStandingPlacement.CHAMPION, clubName: champion, remark: null },
      { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: runnerUp, remark: null }
    ]
  })
);
