import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedStanding } from '../../../../helpers/competition-seed.js';
import type { FinalOnlyCompetitionResult } from '../../../../helpers/competition-results.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

type CopaMerconorteResult = FinalOnlyCompetitionResult;

type RawCopaMerconorteResult = Pick<
  CopaMerconorteResult,
  'champion' | 'runnerUp' | 'quantity' | 'remark'
> & {
  year: number;
};

export const COPA_MERCONORTE_METADATA: CompetitionDataMetadata = {
  competitionCode: 'COPA_MERCONORTE',
  name: '北方共同市场杯',
  dataKind: 'competition-results',
  target: 'club',
  scope: 'confederation',
  sources: [
    {
      label: 'Copa Merconorte - Wikipedia',
      url: 'https://en.wikipedia.org/wiki/Copa_Merconorte',
      remark: '核对南美足联主办、邀请制、历届参赛数量、冠亚军和决赛结果。'
    }
  ],
  lastVerifiedAt: '2026-11-30',
  notes: [
    '保留 1998 至 2001 四届完整冠亚军史料，只将库内已有四家俱乐部的 5 条名次写入 standings，共 3 冠、2 亚。',
    '百万富翁（Millonarios）的 2000 亚军、2001 冠军，以及埃梅莱克（Emelec）的 2001 亚军暂不入库，对应缺项在届次备注中保留。',
    '与南方共同市场杯并行的南美足联区域邀请赛事，后期邀请中北美足联俱乐部参加；赛事仍归南美足联。',
    '按已确认的项目权重归为洲际三级杯赛，命中 CLUB_CONTINENTAL_LEVEL_3_CUP；这不是南美足联的官方级别认定。',
    '南美足联系数 0.8，冠军 3.2 分、亚军 1.6 分，不作频率或规模换算。',
    '1998、1999 每届 12 队，2000、2001 每届 16 队；只录最终冠亚军，不将半决赛失利球队推定为季军、殿军。'
  ]
};

export const COPA_MERCONORTE_REQUIRED_CLUBS: SeedClub[] = [
  { uid: '427', name: '国民竞技', countryName: '哥伦比亚', confederationCode: 'CONMEBOL' },
  { uid: '421', name: '卡利体育', countryName: '哥伦比亚', confederationCode: 'CONMEBOL' },
  { uid: '417', name: '卡利美洲', countryName: '哥伦比亚', confederationCode: 'CONMEBOL' },
  { uid: '423', name: '圣塔菲独立', countryName: '哥伦比亚', confederationCode: 'CONMEBOL' }
];

const SEEDED_CLUB_NAMES = new Set(COPA_MERCONORTE_REQUIRED_CLUBS.map((club) => club.name));

const RAW_COPA_MERCONORTE_RESULTS: RawCopaMerconorteResult[] = [
  {
    year: 1998,
    champion: '国民竞技',
    runnerUp: '卡利体育',
    quantity: 12,
    remark: '决赛两回合，国民竞技以 3-1、1-0，总比分 4-1 战胜卡利体育夺冠。'
  },
  {
    year: 1999,
    champion: '卡利美洲',
    runnerUp: '圣塔菲独立',
    quantity: 12,
    remark: '决赛两回合，卡利美洲以 1-2、1-0，总比分 2-2，点球 5-3 战胜圣塔菲独立夺冠。'
  },
  {
    year: 2000,
    champion: '国民竞技',
    runnerUp: '百万富翁',
    quantity: 16,
    remark: '决赛两回合，国民竞技以 0-0、2-1，总比分 2-1 战胜百万富翁夺冠。'
  },
  {
    year: 2001,
    champion: '百万富翁',
    runnerUp: '埃梅莱克',
    quantity: 16,
    remark: '决赛两回合均为 1-1，总比分 2-2，百万富翁点球 3-1 战胜埃梅莱克夺冠。'
  }
];

export const COPA_MERCONORTE_RESULTS: CopaMerconorteResult[] = RAW_COPA_MERCONORTE_RESULTS.map(
  (result) => {
    const missingTeams = [result.champion, result.runnerUp].filter(
      (name) => !SEEDED_CLUB_NAMES.has(name)
    );

    return {
      ...result,
      name: `${result.year}年`,
      host: '参赛俱乐部主客场制',
      mode: CompetitionEditionStandingMode.FINAL_ONLY,
      remark: [
        result.remark,
        missingTeams.length ? `未录入当前库缺失俱乐部：${missingTeams.join('、')}。` : null
      ]
        .filter(Boolean)
        .join(' ')
    };
  }
);

export function buildCopaMerconorteStandings(result: CopaMerconorteResult): SeedStanding[] {
  return [
    { placement: CompetitionStandingPlacement.CHAMPION, clubName: result.champion },
    { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: result.runnerUp }
  ].filter((standing) => SEEDED_CLUB_NAMES.has(standing.clubName));
}
