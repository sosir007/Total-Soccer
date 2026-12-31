import { CompetitionEditionStandingMode } from '@prisma/client';
import {
  buildCompetitionResultStandings,
  type CompetitionResult
} from '../../../../helpers/competition-results.js';
import type { SeedCountry, SeedStanding } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const WAFU_NATIONS_CUP_CODE = 'WAFU_NATIONS_CUP';
export const WAFU_NATIONS_CUP_URL = 'https://en.wikipedia.org/wiki/WAFU_Nations_Cup';
export const WAFU_NATIONS_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: WAFU_NATIONS_CUP_CODE,
  name: '西非足联国家杯',
  dataKind: 'competition-results',
  target: 'national-team',
  scope: 'confederation',
  lastVerifiedAt: '2026-12-31',
  sources: [
    { label: '现代赛事沿革、2002中止及2021未举办', url: WAFU_NATIONS_CUP_URL },
    {
      label: 'RSSSF现代赛事总表及非洲联赛球员代表队性质',
      url: 'https://www.rsssf.org/tablesw/wafunc.html'
    },
    ...[2010, 2011, 2013, 2017, 2019].map((year) => ({
      label: `RSSSF ${year}年逐场成绩`,
      url: `https://www.rsssf.org/tablesw/wafu${year}.html`
    })),
    {
      label: 'BBC：2019塞内加尔点球夺冠及独立安慰赛决赛',
      url: 'https://www.bbc.com/sport/football/50043640'
    },
    {
      label: 'BBC：2002重启计划及本土球员参赛限制',
      url: 'https://news.bbc.co.uk/sport1/hi/football/africa/2266492.stm'
    }
  ],
  notes: [
    '独立保存2002年启动的现代WAFU Nations Cup；实际完成2010、2011、2013、2017、2019五届，8国5冠5亚4季4殿共18条最终名次。',
    '按用户确认使用国家队其他二级杯赛COUNTRY_OTHER_LEVEL_2_CUP：冠军2分、亚军1分、明确季军0.6分，殿军仅展示，合计17.4分；范围关联CAF，不套非洲杯权重、额外足联系数、频率或规模换算。',
    'WAFU区域代表队赛事，以本土或非洲联赛球员组成的国家选拔阵容为主，各届资格与A级赛认定不一；关联现有国家实体，不统一视为成年A队，不自动关联球员奖杯或增加国家队出场。',
    '2001原定首届延期至2002后因科特迪瓦内战中止，2021计划未落实，均不生成届次或荣誉；1980年代旧西非国家杯、CEDEAO杯、卡布拉尔杯、2005一次性西非团结杯、2008青年赛及俱乐部赛事均不并入。',
    '2011原定8队，马里、塞内加尔、冈比亚退出；RSSSF逐场档案只见尼日利亚、利比里亚、尼日尔、多哥、加纳五队实际比赛，quantity按5，不照抄维基信息框8队。',
    '2019无季军赛，不从科特迪瓦和马里四强推定季殿军；首轮出局队的安慰赛由几内亚夺冠、佛得角亚军，均不作主赛事冠亚季殿军。',
    '已完整保存上述五届明确最终名次；截至核查未找到现代赛事正式停办公告，保持现行但间隔举办，未赛届次不预录。'
  ]
};

export const WAFU_NATIONS_CUP_COUNTRIES: SeedCountry[] = [
  { uid: '38', name: '尼日利亚', confederationCode: 'CAF' },
  { uid: '41', name: '塞内加尔', confederationCode: 'CAF' },
  { uid: '21', name: '加纳', confederationCode: 'CAF' },
  { uid: '50', name: '多哥', confederationCode: 'CAF' },
  { uid: '27', name: '利比里亚', confederationCode: 'CAF' },
  { uid: '37', name: '尼日尔', confederationCode: 'CAF' },
  { uid: '9', name: '布基纳法索', confederationCode: 'CAF' },
  { uid: '7', name: '贝宁', confederationCode: 'CAF' }
];

export const WAFU_NATIONS_CUP_EXPECTED_COUNTS: Record<string, [number, number, number, number]> = {
  尼日利亚: [1, 2, 0, 0],
  塞内加尔: [1, 2, 0, 0],
  加纳: [2, 1, 1, 1],
  多哥: [1, 0, 1, 0],
  利比里亚: [0, 0, 1, 0],
  尼日尔: [0, 0, 1, 0],
  布基纳法索: [0, 0, 0, 1],
  贝宁: [0, 0, 0, 2]
};

export const WAFU_NATIONS_CUP_RESULTS: CompetitionResult[] = [
  {
    name: '2010',
    season: '2010',
    year: 2010,
    host: '尼日利亚',
    quantity: 8,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '尼日利亚',
    runnerUp: '塞内加尔',
    thirdPlace: '加纳',
    fourthPlace: '布基纳法索',
    externalUrl: 'https://www.rsssf.org/tablesw/wafu2010.html',
    remark:
      '2010-04-09至04-18，现代赛事首个完赛届次；决赛尼日利亚2-0塞内加尔，季军赛加纳1-0布基纳法索。8队实际参赛。'
  },
  {
    name: '2011',
    season: '2011',
    year: 2011,
    host: '尼日利亚',
    quantity: 5,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '多哥',
    runnerUp: '尼日利亚',
    thirdPlace: '利比里亚',
    fourthPlace: '加纳',
    externalUrl: 'https://www.rsssf.org/tablesw/wafu2011.html',
    remark:
      '2011-05-05至05-15，决赛多哥3-2尼日利亚，季军赛利比里亚3-1加纳。原定8队，马里、塞内加尔、冈比亚退出，按逐场档案的5个实际参赛队保存；多哥与加纳小组双循环后点球仅决定组内顺序，不是另一届决赛。'
  },
  {
    name: '2013',
    season: '2013',
    year: 2013,
    host: '加纳',
    quantity: 8,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '加纳',
    runnerUp: '塞内加尔',
    thirdPlace: '多哥',
    fourthPlace: '贝宁',
    externalUrl: 'https://www.rsssf.org/tablesw/wafu2013.html',
    remark:
      '2013-11-21至11-28，决赛加纳3-1塞内加尔，季军赛多哥2-1贝宁。8队参赛；RSSSF部分小组赛月份误写为Apr，举办日期按赛事页及决赛11月28日核对，不拆成两届。'
  },
  {
    name: '2017',
    season: '2017',
    year: 2017,
    host: '加纳',
    quantity: 16,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '加纳',
    runnerUp: '尼日利亚',
    thirdPlace: '尼日尔',
    fourthPlace: '贝宁',
    externalUrl: 'https://www.rsssf.org/tablesw/wafu2017.html',
    remark:
      '2017-09-09至09-24，共16队参加首轮，8个胜者进入第二阶段；决赛加纳4-1尼日利亚，季军赛尼日尔2-1贝宁。首轮为同一赛事阶段，不另记冠军。'
  },
  {
    name: '2019',
    season: '2019',
    year: 2019,
    host: '塞内加尔',
    quantity: 16,
    mode: CompetitionEditionStandingMode.FINAL_ONLY,
    champion: '塞内加尔',
    runnerUp: '加纳',
    externalUrl: 'https://www.rsssf.org/tablesw/wafu2019.html',
    remark:
      '2019-09-28至10-13，共16队参赛；决赛常规时间0-0、加时1-1，塞内加尔点球3-1战胜加纳。无季军赛，科特迪瓦和马里仅记四强说明，不生成季殿军；几内亚点球击败佛得角所获安慰赛冠军独立于主赛事，不作主赛事季军。'
  }
];

export function buildWafuNationsCupStandings(result: CompetitionResult): SeedStanding[] {
  return buildCompetitionResultStandings(result).map((standing) => ({
    ...standing,
    remark:
      '西非区域国家代表队成绩，本土或非洲联赛球员选拔阵容；不自动视为成年A级国家队参赛，不自动关联球员奖杯。'
  }));
}
