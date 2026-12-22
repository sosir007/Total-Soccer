import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SWISS_LEAGUE_CUP_CODE = 'SWISS_LEAGUE_CUP';
export const SWISS_LEAGUE_CUP_URL = 'https://en.wikipedia.org/wiki/Swiss_League_Cup';
export const SWISS_LEAGUE_CUP_FINALS_URL = 'https://www.rsssf.org/tablesz/zwitleagcuphist.html';

export const SWISS_LEAGUE_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: SWISS_LEAGUE_CUP_CODE,
  name: '瑞士联赛杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '瑞士联赛杯沿革', url: SWISS_LEAGUE_CUP_URL },
    { label: 'RSSSF瑞士联赛杯十届完整赛果与决赛', url: SWISS_LEAGUE_CUP_FINALS_URL }
  ],
  notes: [
    '1972、1973及1974-75至1981-82，共10届；1982年后停办。全部10家冠亚军球队均已在库，共10冠10亚20条，资料完整。',
    '前两届按季前赛事形式举办，仍计入本赛事历史；1972使用小组阶段再淘汰赛，不另建1973-74或1974自然年届次。',
    '赛事主要由当时第一、第二级别俱乐部参加，部分届次有更低级别球队受邀；国内二级是杯赛等级，不是参赛球队仅限第二级别。',
    '1974-75决赛从1974年11月延期至1975年3月；1980-81决赛次回合于1981年9月举行，均保留原届次。最后两届决赛两回合只计一次冠亚军。',
    '使用国内二级杯赛及FINAL_ONLY，基础冠亚军2/1乘瑞士默认质量系数0.5，实际1/0.5分，共15分。不推定季军，不自动关联球员荣誉。',
    'quantity为整届参赛球队数，未经逐届核准保持空值，不填决赛两队；不与瑞士杯或瑞士顶级联赛混合统计。'
  ]
};

export const SWISS_LEAGUE_CUP_CLUBS: SeedClub[] = [
  { uid: '1849', name: '巴塞尔', countryName: '瑞士' },
  { uid: '1200101', name: '温特图尔', countryName: '瑞士' },
  { uid: '1855', name: '草蜢', countryName: '瑞士' },
  { uid: '1854', name: '苏黎世', countryName: '瑞士' },
  { uid: '1847', name: '伯尔尼年轻人', countryName: '瑞士' },
  { uid: '1858', name: '塞尔维特', countryName: '瑞士' },
  { uid: '1857', name: '纳沙泰尔萨马克斯', countryName: '瑞士' },
  { uid: '1853', name: '圣加仑', countryName: '瑞士' },
  { uid: '1856', name: '洛桑体育', countryName: '瑞士' },
  { uid: '1848', name: '阿劳', countryName: '瑞士' }
];

export const SWISS_LEAGUE_CUP_EXPECTED = { editions: 10, standings: 20 };
export const SWISS_LEAGUE_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  巴塞尔: [1, 1],
  温特图尔: [0, 2],
  草蜢: [2, 2],
  苏黎世: [1, 2],
  伯尔尼年轻人: [1, 0],
  塞尔维特: [3, 0],
  纳沙泰尔萨马克斯: [0, 1],
  圣加仑: [1, 1],
  洛桑体育: [0, 1],
  阿劳: [1, 0]
};

// 届次、冠军、亚军、决赛结果、主办城市、来源页内锚点。
const FINALS: Array<[string, string, string, string, string, string]> = [
  ['1972', '巴塞尔', '温特图尔', '1972-11-11，巴塞尔4-1温特图尔。', '苏黎世', '72'],
  ['1973', '草蜢', '温特图尔', '1973-10-10，加时2-2，草蜢点球5-4温特图尔。', '苏黎世', '73'],
  [
    '1974-75',
    '草蜢',
    '苏黎世',
    '草蜢3-0苏黎世；原定1974-11-24，延期至1975-03-26举行。',
    '苏黎世',
    '75'
  ],
  ['1975-76', '伯尔尼年轻人', '苏黎世', '1976-05-23，伯尔尼年轻人4-2苏黎世。', '伯尔尼', '76'],
  [
    '1976-77',
    '塞尔维特',
    '纳沙泰尔萨马克斯',
    '1977-05-03，塞尔维特2-0纳沙泰尔萨马克斯。',
    '洛桑',
    '77'
  ],
  ['1977-78', '圣加仑', '草蜢', '1978-08-15，圣加仑3-2草蜢。', '温特图尔', '78'],
  ['1978-79', '塞尔维特', '巴塞尔', '1979-05-01，加时2-2，塞尔维特点球4-3巴塞尔。', '巴塞尔', '79'],
  ['1979-80', '塞尔维特', '草蜢', '1980-05-06，塞尔维特3-0草蜢。', '比尔', '80'],
  [
    '1980-81',
    '苏黎世',
    '洛桑体育',
    '两回合：1981-05-26洛桑体育1-2苏黎世，1981-09-08苏黎世0-0洛桑体育；苏黎世总比分2-1夺冠，仍归1980-81届。',
    '洛桑／苏黎世',
    '81'
  ],
  [
    '1981-82',
    '阿劳',
    '圣加仑',
    '两回合：1982-05-18圣加仑0-1阿劳，1982-05-29阿劳0-0圣加仑；阿劳总比分1-0夺冠。',
    '圣加仑／阿劳',
    '82'
  ]
];

export const SWISS_LEAGUE_CUP_PATCHES: SeedCompetitionPatch[] = FINALS.map(
  ([season, champion, runnerUp, remark, host, anchor]) => ({
    competitionCode: SWISS_LEAGUE_CUP_CODE,
    name: season,
    season,
    year: season.includes('-') ? Number(season.slice(0, 4)) + 1 : Number(season),
    quantity: null,
    host,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: `${SWISS_LEAGUE_CUP_FINALS_URL}#${anchor}`,
    remark,
    standings: [
      { placement: CompetitionStandingPlacement.CHAMPION, clubName: champion, remark: null },
      { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: runnerUp, remark: null }
    ]
  })
);
