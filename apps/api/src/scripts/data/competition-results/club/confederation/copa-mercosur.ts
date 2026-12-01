import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedStanding } from '../../../../helpers/competition-seed.js';
import type { FinalOnlyCompetitionResult } from '../../../../helpers/competition-results.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

type CopaMercosurResult = FinalOnlyCompetitionResult;

type RawCopaMercosurResult = Pick<CopaMercosurResult, 'champion' | 'runnerUp' | 'remark'> & {
  year: number;
};

export const COPA_MERCOSUR_METADATA: CompetitionDataMetadata = {
  competitionCode: 'COPA_MERCOSUR',
  name: '南方共同市场杯',
  dataKind: 'competition-results',
  target: 'club',
  scope: 'confederation',
  sources: [
    {
      label: 'Copa Mercosur - Wikipedia',
      url: 'https://en.wikipedia.org/wiki/Copa_Mercosur',
      remark: '用于核对南美足联主办、五国邀请制、每届 20 队及历届冠亚军。'
    },
    {
      label: 'Copa Mercosur - RSSSF',
      url: 'https://www.rsssf.org/sacups/mercosur.html',
      remark: '交叉核对 1998 至 2001 四届冠亚军及决赛结果。'
    },
    {
      label: 'Copa Mercosur 2001 - RSSSF',
      url: 'https://www.rsssf.org/sacups/mercosur01.html',
      remark: '核对末届决赛次回合延期至 2002 年 1 月 24 日，仍归 2001 届。'
    }
  ],
  lastVerifiedAt: '2026-11-30',
  notes: [
    '1998 至 2001 四届只录最终冠亚军，共 8 条；五家获奖俱乐部均已在库。',
    '南美足联主办的南部五国俱乐部邀请赛事，与北方共同市场杯分区并行。',
    '按已确认的项目权重归为洲际三级杯赛，命中 CLUB_CONTINENTAL_LEVEL_3_CUP；这不是南美足联的官方级别认定。',
    '南美足联系数 0.8，冠军 3.2 分、亚军 1.6 分，不作频率或规模换算。',
    '每届参赛数量为 20；1998、2000 决赛另有第三场，2001 届延期完赛不另建 2002 届。'
  ]
};

export const COPA_MERCOSUR_REQUIRED_CLUBS: SeedClub[] = [
  { uid: '329', name: '帕尔梅拉斯', countryName: '巴西', confederationCode: 'CONMEBOL' },
  { uid: '321', name: '克鲁塞罗', countryName: '巴西', confederationCode: 'CONMEBOL' },
  { uid: '322', name: '弗拉门戈', countryName: '巴西', confederationCode: 'CONMEBOL' },
  { uid: '339', name: '瓦斯科达伽马', countryName: '巴西', confederationCode: 'CONMEBOL' },
  { uid: '96', name: '圣洛伦索', countryName: '阿根廷', confederationCode: 'CONMEBOL' }
];

const RAW_COPA_MERCOSUR_RESULTS: RawCopaMercosurResult[] = [
  {
    year: 1998,
    champion: '帕尔梅拉斯',
    runnerUp: '克鲁塞罗',
    remark: '决赛三场，帕尔梅拉斯依次以 1-2、3-1、1-0 战胜克鲁塞罗夺冠。'
  },
  {
    year: 1999,
    champion: '弗拉门戈',
    runnerUp: '帕尔梅拉斯',
    remark: '决赛两回合，弗拉门戈以 4-3、3-3，总比分 7-6 战胜帕尔梅拉斯夺冠。'
  },
  {
    year: 2000,
    champion: '瓦斯科达伽马',
    runnerUp: '帕尔梅拉斯',
    remark: '决赛三场，瓦斯科达伽马依次以 2-0、0-1、4-3 战胜帕尔梅拉斯夺冠。'
  },
  {
    year: 2001,
    champion: '圣洛伦索',
    runnerUp: '弗拉门戈',
    remark:
      '决赛两回合 0-0、1-1，圣洛伦索点球 4-3 战胜弗拉门戈。次回合因阿根廷社会动荡延期至 2002 年 1 月 24 日，仍归 2001 届。'
  }
];

export const COPA_MERCOSUR_RESULTS: CopaMercosurResult[] = RAW_COPA_MERCOSUR_RESULTS.map(
  (result) => ({
    ...result,
    name: `${result.year}年`,
    host: '阿根廷、巴西、智利、巴拉圭、乌拉圭主客场制',
    quantity: 20,
    mode: CompetitionEditionStandingMode.FINAL_ONLY
  })
);

export function buildCopaMercosurStandings(result: CopaMercosurResult): SeedStanding[] {
  return [
    { placement: CompetitionStandingPlacement.CHAMPION, clubName: result.champion },
    { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: result.runnerUp }
  ];
}
