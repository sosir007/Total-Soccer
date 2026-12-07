import { CompetitionEditionStandingMode } from '@prisma/client';
import {
  buildCompetitionResultStandings,
  type TopFourCompetitionResult,
  type TopThreeCompetitionResult
} from '../../../../helpers/competition-results.js';
import type { SeedCountry, SeedStanding } from '../../../../helpers/competition-seed.js';
import { pickHistoricalCountries, pickSeedCountries } from '../../../../helpers/seed-data.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CENTRAL_AMERICAN_CARIBBEAN_GAMES_MENS_FOOTBALL_METADATA: CompetitionDataMetadata = {
  competitionCode: 'CENTRAL_AMERICAN_CARIBBEAN_GAMES_MENS_FOOTBALL',
  name: '中美洲和加勒比海运动会男子足球赛',
  dataKind: 'competition-results',
  target: 'national-team',
  scope: 'custom',
  sources: [
    {
      label: 'Football at the Central American and Caribbean Games - Wikipedia',
      url: 'https://en.wikipedia.org/wiki/Football_at_the_Central_American_and_Caribbean_Games',
      remark: '核对赛事沿革及成年、业余、青年队阶段；总览部分名次有误，采用逐届比赛档案。'
    },
    {
      label: 'Central American and Caribbean Games - RSSSF',
      url: 'https://www.rsssf.org/tablesc/cag.html',
      remark: '1930-2026历届档案入口；1926未举办足球、2010男足取消，2026已完赛。'
    },
    {
      label: 'Central American and Caribbean Games 1950 - RSSSF',
      url: 'https://www.rsssf.org/tablesc/cag50.html',
      remark:
        '冠军为代表荷属安的列斯奥委会的选拔队；最终阶段未完整结束，按通行奖牌记录冠亚季，殿军留空。'
    },
    {
      label: 'VI Juegos Centroamericanos y del Caribe 1950 en Guatemala - Guatemala.com',
      url: 'https://www.guatemala.com/aprende/historia/vi-juegos-centroamericanos-y-del-caribe-1950-guatemala',
      remark: '当地历史报道明确危地马拉男足获银牌，与RSSSF及通行奖牌表交叉核对。'
    },
    {
      label: 'Central American and Caribbean Games 1970 - RSSSF',
      url: 'https://www.rsssf.org/tablesc/cag70.html',
      remark:
        '按资格争议判罚后的最终榜：哥伦比亚季军、委内瑞拉第四；不采用百科总览中的委内瑞拉季军。'
    },
    {
      label: 'Central American and Caribbean Games 1993 - RSSSF',
      url: 'https://www.rsssf.org/tablesc/cag93.html',
      remark: '1993-11-29季军赛古巴3-1牙买加，古巴季军、牙买加第四。'
    },
    {
      label: 'Football at the 1993 Central American and Caribbean Games - Wikipedia',
      url: 'https://en.wikipedia.org/wiki/Football_at_the_1993_Central_American_and_Caribbean_Games',
      remark: '逐届页面确认古巴季军、牙买加第四，与总览表顺序相反。'
    },
    {
      label: 'Fútbol Juegos Centroamericanos y del Caribe - Datos Duros',
      url: 'https://datosduros.org/deportes/futbol-soccer-2/futbol-juegos-centroamericanos-y-del-caribe/',
      remark:
        '辅助交叉核对1950冠亚季、1970哥伦比亚铜牌、1993古巴铜牌及2026奖牌；不采纳其1935并列铜牌说法，按RSSSF逐届最终榜。'
    },
    {
      label: 'Central American and Caribbean Games 2026 - RSSSF',
      url: 'https://www.rsssf.org/tablesc/cag2026.html',
      remark: 'U23，2026-08-07决赛委内瑞拉点球胜墨西哥；巴拿马点球胜哥伦比亚获季军。'
    }
  ],
  lastVerifiedAt: '2026-12-04',
  notes: [
    '独立于泛美运动会男足、中美洲运动会男足及其他区域锦标赛；仅录男子足球，不录女子项目或资格赛荣誉。',
    '1930-2026共23届，91条名次（23冠23亚23季22殿）；1950殿军缺乏明确最终认定而留空，完整性标记为false。',
    '全部仅展示，includeInStats=false；其他/杯赛，level=null，不匹配计分级别或奥运阶段换算，不增加国家队荣誉统计和积分。',
    '1930、1935、1938、1946为成年代表队阶段；1950-1986以业余资格为主，各国存在成年队参赛；1990及以后按各届青年/国奥资格注明。',
    '1998采用逐届档案的U21，不照抄RSSSF总览U20；2023百科U22与RSSSF U23标注不同，保留青年队性质及差异说明。',
    '1946时名Curaçao的成绩关联库内库拉索并注明历史代表队；1950冠军按RSSSF明确的荷属安的列斯奥委会代表队，及其1959-1970成绩，关联现有荷属安的列斯历史实体，沿用既有承继关系。',
    '1970按判罚后的最终榜录入哥伦比亚季军、委内瑞拉殿军；1993按季军赛古巴3-1牙买加录入，均不采用错误总览。',
    '正赛人数取实际参赛；1978哥伦比亚参赛后被取消资格仍计入11队，1986不计赛前退出的危地马拉及开曼群岛，2023实际7队。',
    '国家实体仅归档对应代表队成绩，不表示成年A队出场，不自动关联球员；球员奖杯逐人核实后仅展示。',
    '1926足球未举办及2010男足取消不建最终荣誉；2026已于8月完赛，完整录入冠亚季殿。'
  ]
};

export const REQUIRED_COUNTRIES: SeedCountry[] = [
  ...pickSeedCountries([
    '墨西哥',
    '哥斯达黎加',
    '古巴',
    '萨尔瓦多',
    '危地马拉',
    '洪都拉斯',
    '牙买加',
    '巴拿马',
    '特立尼达和多巴哥',
    '库拉索',
    '哥伦比亚',
    '委内瑞拉',
    '海地'
  ]),
  { uid: '363', name: '百慕大', confederationCode: 'CONCACAF' },
  { uid: '142527', name: '多明尼加', confederationCode: 'CONCACAF' }
];

export const HISTORICAL_COUNTRIES = pickHistoricalCountries(['荷属安的列斯']);

type GamesResult = TopFourCompetitionResult | TopThreeCompetitionResult;
type GamesRow = readonly [
  year: number,
  host: string,
  quantity: number,
  champion: string,
  runnerUp: string,
  thirdPlace: string,
  fourthPlace: string,
  remark: string
];

const ROWS: GamesRow[] = [
  [
    1930,
    '古巴',
    6,
    '古巴',
    '哥斯达黎加',
    '洪都拉斯',
    '萨尔瓦多',
    '分组后决赛循环赛取最终前四，并非实际决赛/季军赛。'
  ],
  [
    1935,
    '萨尔瓦多',
    6,
    '墨西哥',
    '哥斯达黎加',
    '萨尔瓦多',
    '古巴',
    '单循环最终排名；RSSSF最终榜萨尔瓦多第三、古巴第四，不因同分自行记为并列铜牌。'
  ],
  [
    1938,
    '巴拿马',
    6,
    '墨西哥',
    '哥斯达黎加',
    '哥伦比亚',
    '萨尔瓦多',
    '按循环赛最终榜取前四；原拟第三名附加赛取消，沿用最终名次。'
  ],
  [
    1946,
    '哥伦比亚',
    7,
    '哥伦比亚',
    '巴拿马',
    '库拉索',
    '哥斯达黎加',
    '单循环最终榜；季军时名Curaçao，为1921-1958历史代表队，关联库内库拉索并保留时名。'
  ],
  [
    1950,
    '危地马拉',
    9,
    '荷属安的列斯',
    '危地马拉',
    '洪都拉斯',
    '',
    '冠军为荷属安的列斯奥委会NAOC选拔队，非仅库拉索足协队。危地马拉对洪都拉斯的最终轮比赛未获正式完成认定，按RSSSF、奖牌表及当地银牌报道保留冠亚季，不能仅按未完赛积分推定并列；萨尔瓦多退出，殿军最终认定待核，留空。'
  ],
  [
    1954,
    '墨西哥',
    5,
    '萨尔瓦多',
    '墨西哥',
    '哥伦比亚',
    '巴拿马',
    '单循环最终榜；RSSSF明确萨尔瓦多和巴拿马使用完整A队，其余各队资格不同。'
  ],
  [
    1959,
    '委内瑞拉',
    5,
    '墨西哥',
    '荷属安的列斯',
    '委内瑞拉',
    '巴拿马',
    '单循环最终榜；墨西哥使用业余球员。'
  ],
  [
    1962,
    '牙买加',
    6,
    '荷属安的列斯',
    '墨西哥',
    '委内瑞拉',
    '牙买加',
    '单循环最终榜；墨西哥使用业余球员。'
  ],
  [1966, '波多黎各', 6, '墨西哥', '荷属安的列斯', '古巴', '萨尔瓦多', '单循环最终排名。'],
  [
    1970,
    '巴拿马',
    9,
    '古巴',
    '荷属安的列斯',
    '哥伦比亚',
    '委内瑞拉',
    '决赛循环赛资格争议判罚后最终榜：古巴6分，其余三队2分，荷属安的列斯按净胜球获银，哥伦比亚铜牌，委内瑞拉第四；百科总览中的委内瑞拉季军/牙买加第四不符逐场档案。'
  ],
  [
    1974,
    '多明尼加',
    10,
    '古巴',
    '特立尼达和多巴哥',
    '百慕大',
    '墨西哥',
    '只录运动会正赛结果，不并入中美洲运动会资格赛奖牌；季军赛百慕大3-0墨西哥。'
  ],
  [
    1978,
    '哥伦比亚',
    11,
    '古巴',
    '委内瑞拉',
    '百慕大',
    '墨西哥',
    '哥伦比亚因使用职业球员被取消资格并判负，仍计实际参赛11队；季军赛百慕大3-0墨西哥。'
  ],
  [
    1982,
    '古巴',
    8,
    '委内瑞拉',
    '墨西哥',
    '古巴',
    '百慕大',
    '决赛委内瑞拉1-0墨西哥；季军赛古巴2-1百慕大。'
  ],
  [
    1986,
    '多明尼加',
    9,
    '古巴',
    '洪都拉斯',
    '墨西哥',
    '多明尼加',
    '在圣地亚哥等地比赛，实际9队，不计赛前退出的危地马拉、开曼群岛；决赛古巴点球胜洪都拉斯，季军赛墨西哥2-1多明尼加。'
  ],
  [
    1990,
    '墨西哥',
    9,
    '墨西哥',
    '委内瑞拉',
    '哥斯达黎加',
    '古巴',
    '决赛墨西哥3-0委内瑞拉；季军赛哥斯达黎加2-1古巴。'
  ],
  [
    1993,
    '波多黎各',
    8,
    '哥斯达黎加',
    '墨西哥',
    '古巴',
    '牙买加',
    '1993-11-29古巴3-1牙买加获铜牌；RSSSF逐场记录和百科本届页面一致，总览表季殿军顺序有误。'
  ],
  [
    1998,
    '委内瑞拉',
    12,
    '委内瑞拉',
    '墨西哥',
    '哥斯达黎加',
    '特立尼达和多巴哥',
    '按RSSSF逐届档案为U21备战2000奥运会，总览U20标注不采用；季军赛哥斯达黎加6-1特立尼达和多巴哥。'
  ],
  [
    2002,
    '萨尔瓦多',
    12,
    '萨尔瓦多',
    '墨西哥',
    '哥斯达黎加',
    '海地',
    '决赛萨尔瓦多点球胜墨西哥；季军赛哥斯达黎加点球胜海地。'
  ],
  [
    2006,
    '哥伦比亚',
    12,
    '哥伦比亚',
    '委内瑞拉',
    '哥斯达黎加',
    '洪都拉斯',
    '决赛哥伦比亚2-1委内瑞拉；季军赛哥斯达黎加1-0洪都拉斯。'
  ],
  [
    2014,
    '墨西哥',
    8,
    '墨西哥',
    '委内瑞拉',
    '古巴',
    '洪都拉斯',
    '决赛墨西哥4-1委内瑞拉；季军赛古巴加时3-1洪都拉斯。'
  ],
  [
    2018,
    '哥伦比亚',
    8,
    '哥伦比亚',
    '委内瑞拉',
    '洪都拉斯',
    '海地',
    '决赛哥伦比亚2-1委内瑞拉；季军赛洪都拉斯3-0海地。'
  ],
  [
    2023,
    '萨尔瓦多',
    7,
    '墨西哥',
    '哥斯达黎加',
    '洪都拉斯',
    '萨尔瓦多',
    '实际7队，分组3队及4队；百科标U22、RSSSF标U23，保留青年队性质及年龄标注差异。决赛墨西哥2-1哥斯达黎加，季军赛洪都拉斯2-1萨尔瓦多。'
  ],
  [
    2026,
    '多明尼加',
    8,
    '委内瑞拉',
    '墨西哥',
    '巴拿马',
    '哥伦比亚',
    '2026-08-07决赛2-2，委内瑞拉点球3-2墨西哥夺冠；季军赛1-1，巴拿马点球3-2哥伦比亚。'
  ]
];

function representativeTeamRemark(year: number) {
  if (year <= 1946) return '成年国家代表队阶段；沿用本赛事统一仅展示口径，不计分。';
  if (year <= 1986)
    return '业余资格阶段，各国阵容性质不同，不统一视为完整成年A队；仅展示，不计分。';
  if (year === 1990 || year === 2026) return 'U23代表队赛事；仅展示，不计分。';
  if (year === 1993) return 'U20代表队赛事；仅展示，不计分。';
  if (year === 2023) return '青年代表队赛事，资料年龄标注存在差异；仅展示，不计分。';
  return 'U21代表队赛事；仅展示，不计分。';
}

export const CENTRAL_AMERICAN_CARIBBEAN_GAMES_MENS_FOOTBALL_RESULTS: GamesResult[] = ROWS.map(
  ([year, host, quantity, champion, runnerUp, thirdPlace, fourthPlace, remark]): GamesResult => {
    const base = {
      year,
      host,
      quantity,
      champion,
      runnerUp,
      thirdPlace,
      externalUrl:
        year === 1986
          ? 'https://www.rsssf.org/tablesd/domrep-tourn86.html'
          : `https://www.rsssf.org/tablesc/cag${year >= 2010 ? year : String(year).slice(-2)}.html`,
      remark: `${representativeTeamRemark(year)}${remark}`
    };
    return fourthPlace
      ? { ...base, fourthPlace }
      : { ...base, mode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE };
  }
);

export function buildCentralAmericanCaribbeanGamesMensFootballStandings(
  result: GamesResult
): SeedStanding[] {
  return buildCompetitionResultStandings(result).map((standing) => ({
    ...standing,
    remark: `${result.remark}本条归档对应国家代表队历史成绩，不认定成年A队出场，不自动关联球员奖杯。`
  }));
}
