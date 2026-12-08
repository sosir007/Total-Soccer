import { CompetitionEditionStandingMode, type CompetitionStandingPlacement } from '@prisma/client';
import {
  buildCompetitionResultStandings,
  type TopThreeCompetitionResult,
  type TopFourCompetitionResult,
  type DoubleThirdCompetitionResult
} from '../../../../helpers/competition-results.js';
import { pickSeedCountries, pickHistoricalCountries } from '../../../../helpers/seed-data.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const OLYMPIC_MENS_FOOTBALL_METADATA: CompetitionDataMetadata = {
  competitionCode: 'OLYMPIC_MENS_FOOTBALL',
  name: '奥运会男子足球赛',
  dataKind: 'competition-results',
  target: 'national-team',
  scope: 'global',
  sources: [
    {
      label: 'Football at the Summer Olympics - Wikipedia men results table',
      url: 'https://en.wikipedia.org/wiki/Football_at_the_Summer_Olympics',
      remark: '用于交叉核对 1900-2024 男足奖牌/第四名、主办地和参赛队数量。'
    },
    {
      label: '1900巴黎：三支代表队、追认奖牌及比利时铜牌归属',
      url: 'https://en.wikipedia.org/wiki/Football_at_the_1900_Summer_Olympics',
      remark:
        '英国Upton Park、法国Club Français、比利时布鲁塞尔大学选拔队；铜牌曾归混合队，现按比利时归档。'
    },
    {
      label: '1904圣路易斯：加拿大金牌、两支美国队分获银铜牌',
      url: 'https://en.wikipedia.org/wiki/Football_at_the_1904_Summer_Olympics',
      remark:
        'Galt FC、Christian Brothers College与St. Rose Parish共三队，无殿军；IOC承认，FIFA不按国家队赛事承认。'
    },
    {
      label: 'Football at the 1972 Summer Olympics - Wikipedia',
      url: 'https://en.wikipedia.org/wiki/Football_at_the_1972_Summer_Olympics',
      remark: '用于核对 1972 苏联与东德并列铜牌口径。'
    },
    {
      label: '2024 Summer Olympics men tournament - Wikipedia',
      url: 'https://en.wikipedia.org/wiki/Football_at_the_2024_Summer_Olympics_%E2%80%93_Men%27s_tournament',
      remark: '用于核对最近一届奥运男足名次。'
    }
  ],
  lastVerifiedAt: '2026-12-07',
  notes: [
    '按用户确认补入IOC承认的1900、1904两届，1900-2024共28届110条最终名次；1896未办正式赛事、1906届间运动会及1932未举办届次不纳入。',
    '1900、1904由俱乐部、学校或临时队代表参赛，按奥运奖牌所属国家关联，不能认作成年A队出场或自动关联球员。两届各3队，只录冠亚季军，LEAGUE_TOP_THREE在这里表示三条最终名次，不推定完整循环赛或三四名赛。',
    '1900英国为Upton Park FC（不是西汉姆联），法国为Club Français，比利时为Université de Bruxelles选拔队，含英国和荷兰球员；铜牌曾列混合队，按现行比利时归属保留说明。1904加拿大为Galt FC，美国Christian Brothers College银牌、St. Rose Parish铜牌，同国两队分别记录，不去重、不分摊。',
    '1920 决赛后通过附加赛决定银牌和铜牌名次，最终口径为西班牙亚军、荷兰季军、意大利殿军；不是普通淘汰赛三四名赛口径。',
    '1972 使用并列季军口径，苏联与东德均按季军录入，不录殿军。',
    '2020 届次保留年份 2020，并在届次备注中说明实际于 2021 年举办。',
    '英国奥运队独立统计，不归并英格兰；东德、德国联队继承到德国；苏联、西德、捷克斯洛伐克、南斯拉夫、阿拉伯联合共和国沿用系统历史国家继承口径。',
    '奥运荣誉分按 OLYMPIC_STAGE 年份阶段换算，1900、1904沿用1928年及以前系数3，冠亚季军12/6/3.6分，不做频率/规模换算；不改动1908年起既有分值。'
  ]
};

export const REQUIRED_COUNTRIES = pickSeedCountries([
  '喀麦隆',
  '埃及',
  '加纳',
  '摩洛哥',
  '尼日利亚',
  '印度',
  '伊拉克',
  '日本',
  '韩国',
  '澳大利亚',
  '洪都拉斯',
  '墨西哥',
  '加拿大',
  '美国',
  '奥地利',
  '比利时',
  '保加利亚',
  '捷克',
  '丹麦',
  '芬兰',
  '法国',
  '德国',
  '匈牙利',
  '意大利',
  '荷兰',
  '挪威',
  '波兰',
  '葡萄牙',
  '俄罗斯',
  '西班牙',
  '瑞典',
  '瑞士',
  '塞尔维亚',
  '斯洛伐克',
  '英国',
  '阿根廷',
  '巴西',
  '智利',
  '巴拉圭',
  '乌拉圭'
]);

export const HISTORICAL_COUNTRIES = pickHistoricalCountries([
  '苏联',
  '西德',
  '捷克斯洛伐克',
  '南斯拉夫',
  '东德',
  '德国联队',
  '阿拉伯联合共和国'
]);

type OlympicResult = (
  | TopThreeCompetitionResult
  | TopFourCompetitionResult
  | DoubleThirdCompetitionResult
) & { standingRemarks?: Partial<Record<CompetitionStandingPlacement, string>> };

export const OLYMPIC_RESULTS: OlympicResult[] = [
  {
    year: 1900,
    host: '法国',
    quantity: 3,
    mode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    remark:
      '巴黎，三支俱乐部或临时代表队参赛，仅两场比赛，无独立决赛或三四名赛，无殿军。按IOC追认的奖牌归属录入英国金牌、法国银牌、比利时铜牌，FIFA不将本届认作国家队正式赛事。英国由Upton Park FC代表（非西汉姆联），法国由Club Français代表，比利时由Université de Bruxelles选拔队代表，含英国及荷兰球员；铜牌曾归混合队，2024改归比利时。',
    champion: '英国',
    runnerUp: '法国',
    thirdPlace: '比利时',
    standingRemarks: {
      CHAMPION:
        '英国由Upton Park FC代表，按IOC奥运金牌归档，不并给英格兰，不关联西汉姆联或推定成年A队荣誉。',
      RUNNER_UP: '法国由Club Français代表，按IOC奥运银牌归档，非成年国家队。',
      THIRD_PLACE:
        'Université de Bruxelles选拔队，含英国及荷兰球员；铜牌曾归混合队，按现行IOC奖牌归属关联比利时，不同时重复录给混合队。'
    }
  },
  {
    year: 1904,
    host: '美国',
    quantity: 3,
    mode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    remark:
      '圣路易斯，Galt FC代表加拿大夺金；Christian Brothers College与St. Rose Parish两支美国球队分获银、铜牌。三队循环赛，美国两队战平后重赛，无殿军。IOC承认本届奥运奖牌，FIFA不按成年国家队正式赛事承认；美国银铜牌是两支不同球队的成绩，分别保留，不去重、不分摊，不自动关联球员。',
    champion: '加拿大',
    runnerUp: '美国',
    thirdPlace: '美国',
    standingRemarks: {
      CHAMPION: 'Galt FC代表加拿大获得奥运金牌，非加拿大成年国家队。',
      RUNNER_UP: 'Christian Brothers College代表美国获得奥运银牌，与铜牌队为不同球队，单独记录。',
      THIRD_PLACE:
        'St. Rose Parish代表美国获得奥运铜牌，与银牌队为不同球队，单独记录，不是同队兼得两名次。'
    }
  },
  {
    year: 1908,
    host: '英国',
    quantity: 8,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    remark: '首届规范国家代表队口径的奥运会男子足球赛。',
    champion: '英国',
    runnerUp: '丹麦',
    thirdPlace: '荷兰',
    fourthPlace: '瑞典'
  },
  {
    year: 1912,
    host: '瑞典',
    quantity: 11,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '英国',
    runnerUp: '丹麦',
    thirdPlace: '荷兰',
    fourthPlace: '芬兰'
  },
  {
    year: 1920,
    host: '比利时',
    quantity: 14,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    remark: '本届决赛因捷克斯洛伐克退赛产生争议，奖牌名次按后续附加赛结果录入。',
    champion: '比利时',
    runnerUp: '西班牙',
    thirdPlace: '荷兰',
    fourthPlace: '意大利'
  },
  {
    year: 1924,
    host: '法国',
    quantity: 22,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '乌拉圭',
    runnerUp: '瑞士',
    thirdPlace: '瑞典',
    fourthPlace: '荷兰'
  },
  {
    year: 1928,
    host: '荷兰',
    quantity: 17,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '乌拉圭',
    runnerUp: '阿根廷',
    thirdPlace: '意大利',
    fourthPlace: '埃及'
  },
  {
    year: 1936,
    host: '德国',
    quantity: 16,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '意大利',
    runnerUp: '奥地利',
    thirdPlace: '挪威',
    fourthPlace: '波兰'
  },
  {
    year: 1948,
    host: '英国',
    quantity: 18,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '瑞典',
    runnerUp: '南斯拉夫',
    thirdPlace: '丹麦',
    fourthPlace: '英国'
  },
  {
    year: 1952,
    host: '芬兰',
    quantity: 25,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '匈牙利',
    runnerUp: '南斯拉夫',
    thirdPlace: '瑞典',
    fourthPlace: '西德'
  },
  {
    year: 1956,
    host: '澳大利亚',
    quantity: 11,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '苏联',
    runnerUp: '南斯拉夫',
    thirdPlace: '保加利亚',
    fourthPlace: '印度'
  },
  {
    year: 1960,
    host: '意大利',
    quantity: 16,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '南斯拉夫',
    runnerUp: '丹麦',
    thirdPlace: '匈牙利',
    fourthPlace: '意大利'
  },
  {
    year: 1964,
    host: '日本',
    quantity: 14,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '匈牙利',
    runnerUp: '捷克斯洛伐克',
    thirdPlace: '德国联队',
    fourthPlace: '阿拉伯联合共和国'
  },
  {
    year: 1968,
    host: '墨西哥',
    quantity: 16,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '匈牙利',
    runnerUp: '保加利亚',
    thirdPlace: '日本',
    fourthPlace: '墨西哥'
  },
  {
    year: 1972,
    host: '西德',
    quantity: 16,
    mode: CompetitionEditionStandingMode.DOUBLE_THIRD_PLACE,
    remark: '本届三四名赛打平，苏联和东德并列铜牌；无殿军。',
    champion: '波兰',
    runnerUp: '匈牙利',
    thirdPlaces: ['苏联', '东德']
  },
  {
    year: 1976,
    host: '加拿大',
    quantity: 13,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '东德',
    runnerUp: '波兰',
    thirdPlace: '苏联',
    fourthPlace: '巴西'
  },
  {
    year: 1980,
    host: '苏联',
    quantity: 16,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '捷克斯洛伐克',
    runnerUp: '东德',
    thirdPlace: '苏联',
    fourthPlace: '南斯拉夫'
  },
  {
    year: 1984,
    host: '美国',
    quantity: 16,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '法国',
    runnerUp: '巴西',
    thirdPlace: '南斯拉夫',
    fourthPlace: '意大利'
  },
  {
    year: 1988,
    host: '韩国',
    quantity: 16,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '苏联',
    runnerUp: '巴西',
    thirdPlace: '西德',
    fourthPlace: '意大利'
  },
  {
    year: 1992,
    host: '西班牙',
    quantity: 16,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '西班牙',
    runnerUp: '波兰',
    thirdPlace: '加纳',
    fourthPlace: '澳大利亚'
  },
  {
    year: 1996,
    host: '美国',
    quantity: 16,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '尼日利亚',
    runnerUp: '阿根廷',
    thirdPlace: '巴西',
    fourthPlace: '葡萄牙'
  },
  {
    year: 2000,
    host: '澳大利亚',
    quantity: 16,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '喀麦隆',
    runnerUp: '西班牙',
    thirdPlace: '智利',
    fourthPlace: '美国'
  },
  {
    year: 2004,
    host: '希腊',
    quantity: 16,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '阿根廷',
    runnerUp: '巴拉圭',
    thirdPlace: '意大利',
    fourthPlace: '伊拉克'
  },
  {
    year: 2008,
    host: '中国',
    quantity: 16,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '阿根廷',
    runnerUp: '尼日利亚',
    thirdPlace: '巴西',
    fourthPlace: '比利时'
  },
  {
    year: 2012,
    host: '英国',
    quantity: 16,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '墨西哥',
    runnerUp: '巴西',
    thirdPlace: '韩国',
    fourthPlace: '日本'
  },
  {
    year: 2016,
    host: '巴西',
    quantity: 16,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '巴西',
    runnerUp: '德国',
    thirdPlace: '尼日利亚',
    fourthPlace: '洪都拉斯'
  },
  {
    year: 2020,
    host: '日本',
    quantity: 16,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    remark: '本届因疫情延期至 2021 年举办，届次仍按 2020 年录入。',
    champion: '巴西',
    runnerUp: '西班牙',
    thirdPlace: '墨西哥',
    fourthPlace: '日本'
  },
  {
    year: 2024,
    host: '法国',
    quantity: 16,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    champion: '西班牙',
    runnerUp: '法国',
    thirdPlace: '摩洛哥',
    fourthPlace: '埃及'
  }
];

export function buildOlympicMensFootballStandings(result: OlympicResult) {
  return buildCompetitionResultStandings(result).map((standing) => ({
    ...standing,
    remark: result.standingRemarks?.[standing.placement] ?? null
  }));
}
