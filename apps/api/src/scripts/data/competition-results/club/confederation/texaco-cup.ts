import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const TEXACO_CUP_CODE = 'TEXACO_CUP';
export const TEXACO_CUP_URL = 'https://en.wikipedia.org/wiki/Texaco_Cup';
export const TEXACO_CUP_COUNTRIES = [
  { uid: '765', name: '英格兰' },
  { uid: '793', name: '苏格兰' },
  { uid: '789', name: '爱尔兰' },
  { uid: '785', name: '北爱尔兰' }
] as const;

export const TEXACO_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: TEXACO_CUP_CODE,
  name: '德士古杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'custom',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事性质、参赛地区、逐届球队及决赛表', url: TEXACO_CUP_URL },
    { label: 'RSSSF五届决赛及与后继赛事的区分', url: 'https://www.rsssf.org/tablest/texaco.html' },
    {
      label: 'RSSSF完整赛果，1974单场及1975次回合加时',
      url: 'https://www.rsssf.org/tablest/texacohist.html'
    }
  ],
  notes: [
    '按用户确认录入1970-71至1974-75共五届，现已停办；关联库内八队五冠四亚共九条、七分。1971-72旧艾尔德里人未入库，亚军保留原名来源，不新建或误并入现代同名队，不自动关联球员。',
    'International League Board Competition是正式名称，Texaco Cup为赞助名称。跨英格兰、苏格兰、爱尔兰及北爱尔兰俱乐部赛事，主要邀请未获欧洲赛事资格的球队。CUSTOM范围关联四个地区国家，不作为欧足联洲际杯赛或英格兰国内主要杯赛。',
    '采用俱乐部其他二级杯赛CLUB_OTHER_LEVEL_2_CUP，冠军一分、亚军零点五分，质量系数一；无足联系数、国家系数、规模、频率或冠军分摊。仅有明确冠亚军，不由半决赛推定季殿军。',
    '前四届十六队，1974-75十六支英格兰球队先参加分组赛，四支苏格兰队之后加入，共二十队。1973-74决赛单场加时纽卡斯尔2-1伯恩利，其余决赛两回合各只算一届。1974-75次回合加时纽卡斯尔3-0南安普顿，总比分3-1。',
    '爱尔兰及北爱尔兰球队于1971-72后退出，1973-74及1974-75另办Texaco (All-Ireland) Cup，不并入本赛事；1975-76起Anglo-Scottish Cup英苏杯作为后继赛事独立维护，不提前录入。',
    '赛季使用跨年标签，year取赛季结束年。冠军五条完整，亚军缺一条库外关联，dataComplete=false，仅登记停办赛事。'
  ]
};

// 仅用于已有实体预检，不传入通用seed的clubs参数，不创建或改写球队资料。
export const TEXACO_CUP_CLUBS: SeedClub[] = [
  { uid: '740', name: '伍尔弗汉普顿流浪者', countryName: '英格兰' },
  { uid: '1573', name: '哈茨', countryName: '苏格兰' },
  { uid: '645', name: '德比郡', countryName: '英格兰' },
  { uid: '667', name: '伊普斯维奇', countryName: '英格兰' },
  { uid: '691', name: '诺维奇城', countryName: '英格兰' },
  { uid: '688', name: '纽卡斯尔联', countryName: '英格兰' },
  { uid: '622', name: '伯恩利', countryName: '英格兰' },
  { uid: '713', name: '南安普顿', countryName: '英格兰' }
];

export const TEXACO_CUP_FINALS = [
  {
    season: '1970-71',
    champion: 'Wolverhampton Wanderers',
    runnerUp: 'Heart of Midlothian',
    score: '3-2',
    quantity: 16,
    remark: '两回合决赛：哈茨1-3、1-0狼队，狼队总比分3-2夺冠。'
  },
  {
    season: '1971-72',
    champion: 'Derby County',
    runnerUp: 'Airdrieonians',
    score: '2-1',
    quantity: 16,
    remark:
      '两回合决赛：旧艾尔德里人0-0、1-2德比郡，德比郡总比分2-1夺冠。旧艾尔德里人未入库，亚军只保留来源，不关联现代同名球队。'
  },
  {
    season: '1972-73',
    champion: 'Ipswich Town',
    runnerUp: 'Norwich City',
    score: '4-2',
    quantity: 16,
    remark: '伊普斯维奇两回合均2-1胜诺维奇城，总比分4-2夺冠。'
  },
  {
    season: '1973-74',
    champion: 'Newcastle United',
    runnerUp: 'Burnley',
    score: '2-1',
    quantity: 16,
    remark: '本届决赛为纽卡斯尔举行的单场比赛，纽卡斯尔联加时2-1胜伯恩利；不按两回合重复记档。'
  },
  {
    season: '1974-75',
    champion: 'Newcastle United',
    runnerUp: 'Southampton',
    score: '3-1',
    quantity: 20,
    remark:
      '南安普顿首回合1-0、次回合0-3纽卡斯尔联（加时），纽卡斯尔联总比分3-1夺冠。十六支英格兰队先分组，四支苏格兰队之后加入，共二十队。'
  }
] as const;

export const TEXACO_CUP_EXPECTED = { editions: 5, standings: 9 };
export const TEXACO_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  伍尔弗汉普顿流浪者: [1, 0],
  哈茨: [0, 1],
  德比郡: [1, 0],
  伊普斯维奇: [1, 0],
  诺维奇城: [0, 1],
  纽卡斯尔联: [2, 0],
  伯恩利: [0, 1],
  南安普顿: [0, 1]
};
export const TEXACO_CUP_EXPECTED_SCORES: Record<string, number> = {
  伍尔弗汉普顿流浪者: 1,
  哈茨: 0.5,
  德比郡: 1,
  伊普斯维奇: 1,
  诺维奇城: 0.5,
  纽卡斯尔联: 2,
  伯恩利: 0.5,
  南安普顿: 0.5
};

const SOURCE_CLUBS: Record<string, string> = {
  'Wolverhampton Wanderers': '伍尔弗汉普顿流浪者',
  'Heart of Midlothian': '哈茨',
  'Derby County': '德比郡',
  'Ipswich Town': '伊普斯维奇',
  'Norwich City': '诺维奇城',
  'Newcastle United': '纽卡斯尔联',
  Burnley: '伯恩利',
  Southampton: '南安普顿'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const TEXACO_CUP_PATCHES: SeedCompetitionPatch[] = TEXACO_CUP_FINALS.map((row) => ({
  competitionCode: TEXACO_CUP_CODE,
  name: row.season,
  season: row.season,
  year: Number(row.season.slice(0, 4)) + 1,
  quantity: row.quantity,
  host:
    Number(row.season.slice(0, 4)) <= 1971
      ? '英格兰、苏格兰、爱尔兰、北爱尔兰，多地主客场'
      : '英格兰、苏格兰，多地主客场',
  externalUrl: 'https://www.rsssf.org/tablest/texacohist.html',
  standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
  championGroupKey: null,
  championShare: null,
  includeInStats: true,
  remark: `冠军${row.champion}，亚军${row.runnerUp}，决赛${row.score}。${row.remark} 仅记录德士古杯，不并入英苏杯或全爱尔兰德士古杯；不推定季殿军，不自动关联球员。`,
  standings: [row.champion, row.runnerUp].flatMap((source, i) =>
    SOURCE_CLUBS[source]
      ? [
          {
            placement: placements[i],
            clubName: SOURCE_CLUBS[source],
            remark: `德士古杯${labels[i]}；来源名${source}。`
          }
        ]
      : []
  )
}));
