import { CompetitionEditionStandingMode } from '@prisma/client';
import {
  buildCompetitionResultStandings,
  type CompetitionResult
} from '../../../../helpers/competition-results.js';
import { type SeedCountry, type SeedStanding } from '../../../../helpers/competition-seed.js';
import { pickHistoricalCountries, pickSeedCountries } from '../../../../helpers/seed-data.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const PAN_AMERICAN_GAMES_MENS_FOOTBALL_METADATA: CompetitionDataMetadata = {
  competitionCode: 'PAN_AMERICAN_GAMES_MENS_FOOTBALL',
  name: '泛美运动会男子足球赛',
  dataKind: 'competition-results',
  target: 'national-team',
  scope: 'custom',
  sources: [
    {
      label: 'Football at the Pan American Games - Wikipedia',
      url: 'https://en.wikipedia.org/wiki/Football_at_the_Pan_American_Games',
      remark: '核对1951-2023共19届男足最终名次、参赛性质及与泛美锦标赛的区别。'
    },
    {
      label: 'Panamerican Games - RSSSF',
      url: 'https://www.rsssf.org/tablesp/panam.html',
      remark: '交叉核对历届冠军及各届比赛记录。'
    },
    {
      label: 'Panamerican Games 1975 - RSSSF',
      url: 'https://www.rsssf.org/tablesp/panam75.html',
      remark: '决赛因照明故障中止，巴西和墨西哥共享金牌，无亚军。'
    },
    {
      label: 'Panamerican Games 1979 - RSSSF',
      url: 'https://www.rsssf.org/tablesp/panam79.html',
      remark: '正赛三个小组各三队，实际9队参赛，采用逐场记录而非总览表12队。'
    },
    {
      label: 'Panamerican Games 1983 - RSSSF',
      url: 'https://www.rsssf.org/tablesp/panam83.html',
      remark: '仅三支小组第一晋级决胜阶段，乌拉圭、巴西、危地马拉分列前三，无殿军。'
    },
    {
      label: 'Panamerican Games 1991 - RSSSF',
      url: 'https://www.rsssf.org/tablesp/panam91.html',
      remark: '本届明确为U22赛事，不视为成年国家队A级赛事。'
    }
  ],
  lastVerifiedAt: '2026-12-04',
  notes: [
    '独立于1952、1956、1960三届泛美锦标赛；本批只录男子足球，不录女子足球、五人制或未完赛的2027届。',
    '19届共75条最终名次：20冠、18亚、19季、18殿；全部仅展示，includeInStats=false，不纳入国家队荣誉统计和积分。',
    '早期以业余代表队为主且部分国家派成年队，后来存在国奥、U22/U23及其他青年队口径，各届保留说明，不统一认定成年国家队A级赛事。',
    '沿用库内国家名称；1955荷属安的列斯季军关联现有历史国家实体，不改记荷兰或直接改写为库拉索。',
    '1975巴西和墨西哥并列冠军，无亚军，championShare=2；1983仅前三名，不虚构殿军。',
    '1951-1963及1971循环制按最终排名保留前四，THIRD_PLACE_MATCH只用于现有前四名展示结构，不表示实际举办季军赛；1983前三结构也不代表联赛赛制。',
    '国家实体仅作为代表队历史成绩的归档入口，不表示成年A队参赛；不自动关联球员奖杯，后续逐人核实后仅展示。'
  ]
};

export const REQUIRED_COUNTRIES: SeedCountry[] = [
  ...pickSeedCountries([
    '阿根廷',
    '巴西',
    '智利',
    '哥伦比亚',
    '厄瓜多尔',
    '乌拉圭',
    '委内瑞拉',
    '玻利维亚',
    '加拿大',
    '哥斯达黎加',
    '古巴',
    '危地马拉',
    '海地',
    '洪都拉斯',
    '牙买加',
    '墨西哥',
    '巴拿马',
    '特立尼达和多巴哥',
    '美国',
    '库拉索'
  ]),
  { uid: '363', name: '百慕大', confederationCode: 'CONCACAF' }
];

export const HISTORICAL_COUNTRIES = pickHistoricalCountries(['荷属安的列斯']);

const AMATEUR_REMARK =
  '业余代表队阶段，各国选队及成年国脚参与情况不同，不统一视为成年A队；仅展示，不计分。';
const YOUTH_REMARK =
  '国奥或青年代表队阶段，各届及各国年龄资格存在差异，不统一视为成年A队；仅展示，不计分。';

export const PAN_AMERICAN_GAMES_MENS_FOOTBALL_RESULTS: CompetitionResult[] = [
  {
    year: 1951,
    host: '阿根廷',
    quantity: 5,
    champion: '阿根廷',
    runnerUp: '哥斯达黎加',
    thirdPlace: '智利',
    fourthPlace: '委内瑞拉',
    remark: `${AMATEUR_REMARK}单循环最终排名；哥斯达黎加和委内瑞拉派成年代表队。`
  },
  {
    year: 1955,
    host: '墨西哥',
    quantity: 4,
    champion: '阿根廷',
    runnerUp: '墨西哥',
    thirdPlace: '荷属安的列斯',
    fourthPlace: '委内瑞拉',
    remark: `${AMATEUR_REMARK}单循环最终排名，荷属安的列斯保留历史实体。`
  },
  {
    year: 1959,
    host: '美国',
    quantity: 7,
    champion: '阿根廷',
    runnerUp: '巴西',
    thirdPlace: '美国',
    fourthPlace: '海地',
    remark: `${AMATEUR_REMARK}单循环最终排名，无实际决赛或季军赛。`
  },
  {
    year: 1963,
    host: '巴西',
    quantity: 5,
    champion: '巴西',
    runnerUp: '阿根廷',
    thirdPlace: '智利',
    fourthPlace: '乌拉圭',
    remark: `${AMATEUR_REMARK}单循环最终排名，无实际决赛或季军赛。`
  },
  {
    year: 1967,
    host: '加拿大',
    quantity: 8,
    champion: '墨西哥',
    runnerUp: '百慕大',
    thirdPlace: '特立尼达和多巴哥',
    fourthPlace: '加拿大',
    remark: AMATEUR_REMARK
  },
  {
    year: 1971,
    host: '哥伦比亚',
    quantity: 12,
    champion: '阿根廷',
    runnerUp: '哥伦比亚',
    thirdPlace: '古巴',
    fourthPlace: '特立尼达和多巴哥',
    remark: `${AMATEUR_REMARK}最终阶段采用循环赛，按最终排名录入前四。`
  },
  {
    year: 1975,
    host: '墨西哥',
    quantity: 13,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    sharedChampions: ['墨西哥', '巴西'],
    thirdPlace: '阿根廷',
    fourthPlace: '哥斯达黎加',
    championGroupKey: 'PAN_AMERICAN_GAMES_MENS_FOOTBALL_1975',
    championShare: 2,
    remark: `${AMATEUR_REMARK}决赛1-1，加时第108分钟因照明故障中止，墨西哥和巴西共享金牌，无亚军；季军赛阿根廷2-0哥斯达黎加。`
  },
  {
    year: 1979,
    host: '波多黎各',
    quantity: 9,
    champion: '巴西',
    runnerUp: '古巴',
    thirdPlace: '阿根廷',
    fourthPlace: '哥斯达黎加',
    remark: `${AMATEUR_REMARK}据RSSSF逐场记录正赛三个小组各三队，共9队；维基总览表12队与本届实际比赛不符。`
  },
  {
    year: 1983,
    host: '委内瑞拉',
    quantity: 10,
    mode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    champion: '乌拉圭',
    runnerUp: '巴西',
    thirdPlace: '危地马拉',
    remark: `${AMATEUR_REMARK}仅三支小组第一晋级决胜阶段，巴西轮空，乌拉圭先后击败危地马拉和巴西；无殿军，前三结构不表示联赛赛制。`
  },
  {
    year: 1987,
    host: '美国',
    quantity: 12,
    champion: '巴西',
    runnerUp: '智利',
    thirdPlace: '阿根廷',
    fourthPlace: '墨西哥',
    remark: AMATEUR_REMARK
  },
  {
    year: 1991,
    host: '古巴',
    quantity: 8,
    champion: '美国',
    runnerUp: '墨西哥',
    thirdPlace: '古巴',
    fourthPlace: '洪都拉斯',
    remark: '据RSSSF本届明确为U22赛事；南美队因经费原因未参赛，仅展示，不计分。'
  },
  {
    year: 1995,
    host: '阿根廷',
    quantity: 12,
    champion: '阿根廷',
    runnerUp: '墨西哥',
    thirdPlace: '哥伦比亚',
    fourthPlace: '洪都拉斯',
    remark:
      '代表队阵容包含成年国脚，不能仅凭赛事总览的业余/国奥标签认定所有球队性质；沿用赛事统一仅展示口径，不计分，球员资格逐人核实。'
  },
  {
    year: 1999,
    host: '加拿大',
    quantity: 10,
    champion: '墨西哥',
    runnerUp: '洪都拉斯',
    thirdPlace: '美国',
    fourthPlace: '加拿大',
    remark: YOUTH_REMARK
  },
  {
    year: 2003,
    host: '多明尼加',
    quantity: 8,
    champion: '阿根廷',
    runnerUp: '巴西',
    thirdPlace: '墨西哥',
    fourthPlace: '哥伦比亚',
    remark: `${YOUTH_REMARK}南美参赛阵容含U20队，不统一记为成年或同一年龄组。`
  },
  {
    year: 2007,
    host: '巴西',
    quantity: 12,
    champion: '厄瓜多尔',
    runnerUp: '牙买加',
    thirdPlace: '墨西哥',
    fourthPlace: '玻利维亚',
    remark: '本届有U20、U17及超龄球员资格，各队年龄口径不同；仅展示，不计分。'
  },
  {
    year: 2011,
    host: '墨西哥',
    quantity: 8,
    champion: '墨西哥',
    runnerUp: '阿根廷',
    thirdPlace: '乌拉圭',
    fourthPlace: '哥斯达黎加',
    remark: YOUTH_REMARK
  },
  {
    year: 2015,
    host: '加拿大',
    quantity: 8,
    champion: '乌拉圭',
    runnerUp: '墨西哥',
    thirdPlace: '巴西',
    fourthPlace: '巴拿马',
    remark: YOUTH_REMARK
  },
  {
    year: 2019,
    host: '秘鲁',
    quantity: 8,
    champion: '阿根廷',
    runnerUp: '洪都拉斯',
    thirdPlace: '墨西哥',
    fourthPlace: '乌拉圭',
    remark: YOUTH_REMARK
  },
  {
    year: 2023,
    host: '智利',
    quantity: 8,
    champion: '巴西',
    runnerUp: '智利',
    thirdPlace: '墨西哥',
    fourthPlace: '美国',
    remark: YOUTH_REMARK
  }
];

export function buildPanAmericanGamesMensFootballStandings(
  result: CompetitionResult
): SeedStanding[] {
  return buildCompetitionResultStandings(result).map((standing) => ({
    ...standing,
    remark: `${result.remark}本记录归档对应国家代表队成绩，不表示成年A队出场或球员参赛，不自动关联球员奖杯。`
  }));
}
