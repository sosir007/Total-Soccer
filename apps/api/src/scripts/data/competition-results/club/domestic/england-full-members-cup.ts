import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedStanding } from '../../../../helpers/competition-seed.js';
import type { FinalOnlyCompetitionResult } from '../../../../helpers/competition-results.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const ENGLAND_FULL_MEMBERS_CUP_CODE = 'ENGLAND_FULL_MEMBERS_CUP';
export const ENGLAND_FULL_MEMBERS_CUP_URL = 'https://en.wikipedia.org/wiki/Full_Members%27_Cup';

export const ENGLAND_FULL_MEMBERS_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: ENGLAND_FULL_MEMBERS_CUP_CODE,
  name: '英格兰会员杯',
  dataKind: 'competition-results',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-11-25',
  sources: [
    {
      label: "Full Members' Cup - Wikipedia",
      url: ENGLAND_FULL_MEMBERS_CUP_URL,
      remark: '核对 1985-86 至 1991-92 的参赛队数、历届冠亚军及决赛比分。'
    },
    {
      label: "1986 Full Members' Cup - Chelsea official history",
      url: 'https://www.chelseafc.com/en/1986-full-members-cup',
      remark: '俱乐部官方记载赛事在英格兰球队被禁止参加欧战后创办，面向前两个级别球队。'
    },
    {
      label: "1992 Full Members' Cup final - Wikipedia",
      url: 'https://en.wikipedia.org/wiki/1992_Full_Members%27_Cup_final',
      remark: '核对南安普顿加时 2-3 负于诺丁汉森林，以及希勒以 9 号首发的名单。'
    }
  ],
  notes: [
    '由英格兰足球联赛组织，1985-86 至 1991-92 举办七届；冠名曾为 Simod Cup、Zenith Data Systems Cup。',
    '参赛资格面向当时甲级和乙级球队，参赛具有选择性；不等同足总杯、联赛杯或低级别球队的 EFL Trophy。',
    '赛事范围为英格兰国内，荣誉分类经确认采用其他、二级、杯赛，命中 CLUB_OTHER_LEVEL_2_CUP。',
    '只录冠亚军，冠军 1 分、亚军 0.5 分，质量系数 1，不作频率或规模换算。',
    '十一家决赛俱乐部已存在；复用现有实体，采用 patch 写入以保留 standings ID 和球员关联。'
  ]
};

export const ENGLAND_FULL_MEMBERS_CUP_CLUBS: SeedClub[] = [
  { uid: '630', name: '切尔西' },
  { uid: '692', name: '诺丁汉森林' },
  { uid: '612', name: '布莱克本流浪者' },
  { uid: '702', name: '雷丁' },
  { uid: '642', name: '水晶宫' },
  { uid: '679', name: '曼彻斯特城' },
  { uid: '628', name: '查尔顿竞技' },
  { uid: '677', name: '卢顿镇' },
  { uid: '650', name: '埃弗顿' },
  { uid: '685', name: '米德尔斯堡' },
  { uid: '713', name: '南安普顿' }
];

export const ENGLAND_FULL_MEMBERS_CUP_RESULTS: FinalOnlyCompetitionResult[] = [
  {
    name: '1985-86',
    season: '1985-86',
    year: 1986,
    champion: '切尔西',
    runnerUp: '曼彻斯特城',
    quantity: 21,
    host: '伦敦，温布利球场',
    mode: CompetitionEditionStandingMode.FINAL_ONLY,
    externalUrl: 'https://en.wikipedia.org/wiki/1986_Full_Members%27_Cup_final',
    remark: '决赛切尔西 5-4 曼彻斯特城。'
  },
  {
    name: '1986-87',
    season: '1986-87',
    year: 1987,
    champion: '布莱克本流浪者',
    runnerUp: '查尔顿竞技',
    quantity: 36,
    host: '伦敦，温布利球场',
    mode: CompetitionEditionStandingMode.FINAL_ONLY,
    externalUrl: 'https://en.wikipedia.org/wiki/1987_Full_Members%27_Cup_final',
    remark: '决赛布莱克本流浪者 1-0 查尔顿竞技。'
  },
  {
    name: '1987-88',
    season: '1987-88',
    year: 1988,
    champion: '雷丁',
    runnerUp: '卢顿镇',
    quantity: 40,
    host: '伦敦，温布利球场',
    mode: CompetitionEditionStandingMode.FINAL_ONLY,
    externalUrl: 'https://en.wikipedia.org/wiki/1988_Full_Members%27_Cup_final',
    remark: '冠名 Simod Cup；决赛雷丁 4-1 卢顿镇。'
  },
  {
    name: '1988-89',
    season: '1988-89',
    year: 1989,
    champion: '诺丁汉森林',
    runnerUp: '埃弗顿',
    quantity: 40,
    host: '伦敦，温布利球场',
    mode: CompetitionEditionStandingMode.FINAL_ONLY,
    externalUrl: 'https://en.wikipedia.org/wiki/1989_Full_Members%27_Cup_final',
    remark: '冠名 Simod Cup；决赛诺丁汉森林加时 4-3 埃弗顿。'
  },
  {
    name: '1989-90',
    season: '1989-90',
    year: 1990,
    champion: '切尔西',
    runnerUp: '米德尔斯堡',
    quantity: 37,
    host: '伦敦，温布利球场',
    mode: CompetitionEditionStandingMode.FINAL_ONLY,
    externalUrl: 'https://en.wikipedia.org/wiki/1990_Full_Members%27_Cup_final',
    remark: '冠名 Zenith Data Systems Cup；决赛切尔西 1-0 米德尔斯堡。'
  },
  {
    name: '1990-91',
    season: '1990-91',
    year: 1991,
    champion: '水晶宫',
    runnerUp: '埃弗顿',
    quantity: 39,
    host: '伦敦，温布利球场',
    mode: CompetitionEditionStandingMode.FINAL_ONLY,
    externalUrl: 'https://en.wikipedia.org/wiki/1991_Full_Members%27_Cup_final',
    remark: '冠名 Zenith Data Systems Cup；决赛水晶宫加时 4-1 埃弗顿。'
  },
  {
    name: '1991-92',
    season: '1991-92',
    year: 1992,
    champion: '诺丁汉森林',
    runnerUp: '南安普顿',
    quantity: 41,
    host: '伦敦，温布利球场',
    mode: CompetitionEditionStandingMode.FINAL_ONLY,
    externalUrl: 'https://en.wikipedia.org/wiki/1992_Full_Members%27_Cup_final',
    remark:
      '最后一届，冠名 Zenith Data Systems Cup；1992 年 3 月 29 日决赛诺丁汉森林加时 3-2 南安普顿，希勒以南安普顿 9 号首发。'
  }
];

export function buildEnglandFullMembersCupStandings(
  result: FinalOnlyCompetitionResult
): SeedStanding[] {
  return [
    { placement: CompetitionStandingPlacement.CHAMPION, clubName: result.champion },
    { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: result.runnerUp }
  ];
}
