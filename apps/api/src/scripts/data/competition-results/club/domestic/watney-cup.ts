import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const WATNEY_CUP_CODE = 'WATNEY_CUP';
export const WATNEY_CUP_URL = 'https://en.wikipedia.org/wiki/Watney_Cup';
export const WATNEY_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: WATNEY_CUP_CODE,
  name: '沃特尼杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [{ label: '用户提供的赛事沿革、参赛规则、四届决赛及参赛名单', url: WATNEY_CUP_URL }],
  notes: [
    '按用户确认仅展示、不计分，赛事及全部届次includeInStats=false，不增加荣誉分、冠军数或奖杯数。1970至1973四届，各八队，关联现有七队三冠四亚共七条，不新增俱乐部或自动关联球员。',
    'Watney Mann Invitation Cup为英格兰季前邀请赛，四个职业联赛级别各选两支上赛季进球最多、且未升级或取得欧洲赛事资格的球队。单场淘汰、不重赛，决赛在其中一队主场进行；从第二届开始试验缩小越位适用范围。',
    '沿用自然年1970、1971、1972、1973，不另建跨年赛季或1975届。1971科尔切斯特联4-4后点球4-3西布朗维奇；1972布里斯托尔流浪者0-0后点球7-6谢菲尔德联，点球胜者记唯一冠军，不作共享冠军。',
    '1971冠军Colchester United（科尔切斯特联）未入库，只在届次备注保留来源，不创建无主名次或映射近名球队。其余七个决赛名次关联现有实体，不推定季殿军。',
    '当前录入来源为用户给定维基，所引独立赛果页本次未成功读取，不标记已完成独立交叉核对。缺一条库外冠军关联，dataComplete=false；赛事已停办，仅维护历史补证，不进入固定更新批次。'
  ]
};

export const WATNEY_CUP_PROFILE = {
  name: '沃特尼杯',
  englishName: 'Watney Cup',
  shortName: '沃特尼杯',
  alias: 'Watney Mann Invitation Cup、沃特尼曼邀请杯',
  externalUrl: WATNEY_CUP_URL,
  targetType: 'CLUB',
  scopeType: 'COUNTRY',
  category: '其他',
  level: null,
  format: '杯赛',
  lifecycleStatus: 'DISCONTINUED',
  description:
    '1970至1973年举行的英格兰八队季前邀请杯赛，由四个职业联赛级别各选两支符合条件的高进球队伍参赛。单场淘汰，并曾试验越位规则。按用户确认仅作历史资料展示，不计入球队荣誉分、冠军数或奖杯数。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${WATNEY_CUP_METADATA.lastVerifiedAt}T00:00:00.000Z`),
  dataRemark: WATNEY_CUP_METADATA.notes!.join(' '),
  enabled: true,
  includeInStats: false,
  sortOrder: 76595
} as const;

// 只用于已有实体预检，不向通用seed传clubs参数，不创建或改写俱乐部。
export const WATNEY_CUP_CLUBS: SeedClub[] = [
  { uid: '645', name: '德比郡', countryName: '英格兰' },
  { uid: '680', name: '曼彻斯特联', countryName: '英格兰' },
  { uid: '734', name: '西布朗维奇', countryName: '英格兰' },
  { uid: '620', name: '布里斯托尔流浪者', countryName: '英格兰' },
  { uid: '708', name: '谢菲尔德联', countryName: '英格兰' },
  { uid: '721', name: '斯托克城', countryName: '英格兰' },
  { uid: '665', name: '赫尔城', countryName: '英格兰' }
];
export const WATNEY_CUP_FINALS = [
  {
    year: 1970,
    champion: 'Derby County',
    runnerUp: 'Manchester United',
    score: '4-1',
    venue: 'Baseball Ground'
  },
  {
    year: 1971,
    champion: 'Colchester United',
    runnerUp: 'West Bromwich Albion',
    score: '4-4，点球4-3',
    venue: 'The Hawthorns'
  },
  {
    year: 1972,
    champion: 'Bristol Rovers',
    runnerUp: 'Sheffield United',
    score: '0-0，点球7-6',
    venue: 'Eastville Stadium'
  },
  {
    year: 1973,
    champion: 'Stoke City',
    runnerUp: 'Hull City',
    score: '2-0',
    venue: 'Victoria Ground'
  }
] as const;
export const WATNEY_CUP_EXPECTED = { editions: 4, standings: 7 };
export const WATNEY_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  德比郡: [1, 0],
  曼彻斯特联: [0, 1],
  西布朗维奇: [0, 1],
  布里斯托尔流浪者: [1, 0],
  谢菲尔德联: [0, 1],
  斯托克城: [1, 0],
  赫尔城: [0, 1]
};
const SOURCE_CLUBS: Record<string, string> = {
  'Derby County': '德比郡',
  'Manchester United': '曼彻斯特联',
  'West Bromwich Albion': '西布朗维奇',
  'Bristol Rovers': '布里斯托尔流浪者',
  'Sheffield United': '谢菲尔德联',
  'Stoke City': '斯托克城',
  'Hull City': '赫尔城'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const WATNEY_CUP_PATCHES: SeedCompetitionPatch[] = WATNEY_CUP_FINALS.map((row) => ({
  competitionCode: WATNEY_CUP_CODE,
  name: String(row.year),
  season: String(row.year),
  year: row.year,
  quantity: 8,
  host: `英格兰，决赛${row.venue}`,
  externalUrl: WATNEY_CUP_URL,
  standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
  championShare: null,
  championGroupKey: null,
  includeInStats: false,
  remark: [
    `英格兰季前八队邀请赛，单场淘汰。冠军${row.champion}，亚军${row.runnerUp}，决赛${row.score}，场地${row.venue}。`,
    row.year === 1971
      ? '冠军Colchester United（科尔切斯特联）未入库，仅保留来源，不新建或映射其他球队。点球胜者为唯一冠军。'
      : null,
    row.year === 1972 ? '布里斯托尔流浪者点球胜出，为唯一冠军，不记并列冠军。' : null,
    '仅展示、不计分，不增加球队冠军数或奖杯数，不推定季殿军，不自动关联球员。'
  ]
    .filter(Boolean)
    .join(' '),
  standings: [row.champion, row.runnerUp].flatMap((source, i) =>
    SOURCE_CLUBS[source]
      ? [
          {
            placement: placements[i],
            clubName: SOURCE_CLUBS[source],
            remark: `沃特尼杯${labels[i]}；来源名${source}，仅展示0分，不计入球队冠军数或奖杯数。`
          }
        ]
      : []
  )
}));
