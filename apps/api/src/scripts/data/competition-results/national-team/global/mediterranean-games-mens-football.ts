import { CompetitionEditionStandingMode } from '@prisma/client';
import {
  buildCompetitionResultStandings,
  type CompetitionResult
} from '../../../../helpers/competition-results.js';
import type { SeedCountry, SeedStanding } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const MEDITERRANEAN_GAMES_MENS_FOOTBALL_CODE = 'MEDITERRANEAN_GAMES_MENS_FOOTBALL';
export const MEDITERRANEAN_GAMES_MENS_FOOTBALL_URL =
  'https://en.wikipedia.org/wiki/Football_at_the_Mediterranean_Games';
export const MEDITERRANEAN_GAMES_MENS_FOOTBALL_METADATA: CompetitionDataMetadata = {
  competitionCode: MEDITERRANEAN_GAMES_MENS_FOOTBALL_CODE,
  name: '地中海运动会男子足球赛',
  dataKind: 'competition-results',
  target: 'national-team',
  scope: 'custom',
  lastVerifiedAt: '2026-12-18',
  sources: [
    {
      label: 'RSSSF地中海杯及地中海运动会总表',
      url: 'https://www.rsssf.org/tablesm/medgames.html',
      remark: '两项不同赛事；本批只录1951至2026运动会男足，20届逐届比赛页另列于届次链接。'
    },
    { label: '1967共同冠军及撤销掷硬币裁定', url: 'https://www.rsssf.org/tablesm/medgames67.html' },
    { label: '1987各国代表队性质差异', url: 'https://www.rsssf.org/tablesm/medgames87.html' },
    { label: '1991实际11队及历史南斯拉夫', url: 'https://www.rsssf.org/tablesm/medgames91.html' },
    { label: '1993法国U21', url: 'https://www.rsssf.org/tablesm/medgames93.html' },
    { label: '1997决赛两队U23', url: 'https://www.rsssf.org/tablesm/medgames97.html' },
    {
      label: '2026 U21赛事及意大利U18选拔队',
      url: 'https://www.rsssf.org/tablesm/medgames2026.html'
    },
    {
      label: '地中海运动会国际委员会',
      url: 'https://cijm.org.gr/',
      remark: '跨欧、亚、非三个洲的区域综合运动会。'
    },
    {
      label: '百科查阅入口',
      url: MEDITERRANEAN_GAMES_MENS_FOOTBALL_URL,
      remark: '本轮连接超时，未作结果核验依据。'
    }
  ],
  notes: [
    '按用户确认，仅展示：includeInStats=false、其他/杯赛、level=null，不计国家队冠军数、奖牌数或荣誉分，不套成年A级赛事或奥运计分规则。CUSTOM关联UEFA、CAF、AFC，无单一主属足联。',
    '1951至2026共20届，13国21冠19亚20季18殿共78条。1951、1959仅三队循环赛，无殿军；1955四队循环赛按最终积分榜录前四，名次模式不代表实际存在季军赛。1967意大利、法国共享冠军，无亚军。',
    '各届成年、业余、B队、国奥或青年选拔队性质不同，不能统一认定成年A队出场。只有来源明确时注明U21、U23等具体年龄，其余不推定统一年龄；2026为U21赛事而意大利派U18。国家实体仅归档代表队成绩，不自动关联球员或增加出场。',
    '1971、1979冠军及1991殿军均关联历史南斯拉夫UID586，不将原始名次改绑塞尔维亚等继承国；现有继承关系不调整。',
    '与1949、1950-53、1953-57的Mediterranean Cup地中海杯独立。女子项目、沙滩足球及未来未赛届次不录；2026女子项目亦不混入。1971摩洛哥参赛后被取消资格，不按退出球队扣除实际参赛数。'
  ]
};

export const MEDITERRANEAN_GAMES_MENS_FOOTBALL_COUNTRIES: SeedCountry[] = [
  { uid: '776', name: '意大利', confederationCode: 'UEFA' },
  { uid: '796', name: '西班牙', confederationCode: 'UEFA' },
  { uid: '769', name: '法国', confederationCode: 'UEFA' },
  { uid: '5', name: '阿尔及利亚', confederationCode: 'CAF' },
  { uid: '34', name: '摩洛哥', confederationCode: 'CAF' },
  { uid: '772', name: '希腊', confederationCode: 'UEFA' },
  { uid: '586', name: '南斯拉夫', confederationCode: 'UEFA' },
  { uid: '799', name: '土耳其', confederationCode: 'UEFA' },
  { uid: '51', name: '突尼斯', confederationCode: 'CAF' },
  { uid: '16', name: '埃及', confederationCode: 'CAF' },
  { uid: '137', name: '叙利亚', confederationCode: 'AFC' },
  { uid: '28', name: '利比亚', confederationCode: 'CAF' },
  { uid: '123', name: '黎巴嫩', confederationCode: 'AFC' }
];
export const MEDITERRANEAN_GAMES_MENS_FOOTBALL_EXPECTED_COUNTS: Record<
  string,
  [number, number, number, number]
> = {
  意大利: [4, 4, 0, 2],
  西班牙: [3, 1, 2, 1],
  法国: [2, 3, 3, 2],
  阿尔及利亚: [2, 1, 1, 0],
  摩洛哥: [2, 0, 4, 3],
  希腊: [2, 0, 1, 3],
  南斯拉夫: [2, 0, 0, 1],
  土耳其: [1, 7, 2, 3],
  突尼斯: [1, 2, 2, 0],
  埃及: [1, 1, 1, 1],
  叙利亚: [1, 0, 1, 1],
  利比亚: [0, 0, 2, 1],
  黎巴嫩: [0, 0, 1, 0]
};

const RESULTS: CompetitionResult[] = [
  {
    year: 1951,
    host: '埃及',
    quantity: 3,
    champion: '希腊',
    runnerUp: '埃及',
    thirdPlace: '叙利亚',
    mode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    remark: '三队单循环，希腊、埃及、叙利亚依最终积分榜列前三，无殿军，无实际决赛或季军赛。'
  },
  {
    year: 1955,
    host: '西班牙',
    quantity: 4,
    champion: '埃及',
    runnerUp: '西班牙',
    thirdPlace: '法国',
    fourthPlace: '叙利亚',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark: '四队单循环，按最终积分榜录入前四，无实际决赛或季军赛；名次展示模式仅表示四个最终名次。'
  },
  {
    year: 1959,
    host: '黎巴嫩',
    quantity: 3,
    champion: '意大利',
    runnerUp: '土耳其',
    thirdPlace: '黎巴嫩',
    mode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championGroupKey: null,
    championShare: null,
    remark:
      '三队双循环，意大利业余队、土耳其业余队及黎巴嫩依最终积分榜列前三，无殿军，无实际决赛或季军赛。'
  },
  {
    year: 1963,
    host: '意大利',
    quantity: 9,
    champion: '意大利',
    runnerUp: '土耳其',
    thirdPlace: '西班牙',
    fourthPlace: '摩洛哥',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark: '意大利及土耳其业余队参加决赛，意大利3-0夺冠；季军赛西班牙2-1摩洛哥。'
  },
  {
    year: 1967,
    host: '突尼斯',
    quantity: 8,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    sharedChampions: ['意大利', '法国'],
    thirdPlace: '西班牙',
    fourthPlace: '土耳其',
    championGroupKey: 'MEDITERRANEAN_GAMES_MENS_FOOTBALL_1967',
    championShare: 2,
    remark:
      '意大利及法国业余队决赛加时0-0；裁判掷硬币原判意大利获胜，组委会撤销决定，宣布共同冠军，无亚军。季军赛西班牙2-1土耳其。'
  },
  {
    year: 1971,
    host: '土耳其',
    quantity: 8,
    champion: '南斯拉夫',
    runnerUp: '突尼斯',
    thirdPlace: '土耳其',
    fourthPlace: '埃及',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark:
      '南斯拉夫决赛1-0突尼斯；季军赛土耳其加时1-0埃及。摩洛哥实际参赛后被取消资格、比赛结果作废，参赛数量仍按实际8队；南斯拉夫归历史实体。'
  },
  {
    year: 1975,
    host: '阿尔及利亚',
    quantity: 9,
    champion: '阿尔及利亚',
    runnerUp: '法国',
    thirdPlace: '突尼斯',
    fourthPlace: '摩洛哥',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark:
      '决赛阿尔及利亚业余队加时3-2法国业余队；季军赛突尼斯与摩洛哥加时1-1，突尼斯点球4-3获第三。'
  },
  {
    year: 1979,
    host: '南斯拉夫',
    quantity: 8,
    champion: '南斯拉夫',
    runnerUp: '法国',
    thirdPlace: '阿尔及利亚',
    fourthPlace: '希腊',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark:
      '南斯拉夫决赛3-0法国业余队；季军赛阿尔及利亚2-1希腊。南斯拉夫归历史实体，不改绑现继承国。'
  },
  {
    year: 1983,
    host: '摩洛哥',
    quantity: 9,
    champion: '摩洛哥',
    runnerUp: '土耳其',
    thirdPlace: '埃及',
    fourthPlace: '法国',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark: '决赛摩洛哥3-0土耳其；季军赛埃及与法国0-0，埃及点球5-2获第三。法国为业余队。'
  },
  {
    year: 1987,
    host: '叙利亚',
    quantity: 8,
    champion: '叙利亚',
    runnerUp: '法国',
    thirdPlace: '土耳其',
    fourthPlace: '希腊',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark:
      '决赛叙利亚2-1法国，季军赛土耳其加时1-0希腊。法国为业余队、土耳其为国奥队；RSSSF认为叙利亚似为成年队，希腊为选拔队且非当时另行参赛的国奥队，不能把本届全部视为成年队或国奥队。'
  },
  {
    year: 1991,
    host: '希腊',
    quantity: 11,
    champion: '希腊',
    runnerUp: '土耳其',
    thirdPlace: '摩洛哥',
    fourthPlace: '南斯拉夫',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark:
      '决赛希腊3-1土耳其；季军赛摩洛哥3-2南斯拉夫。实际四组3+3+3+2共11队；南斯拉夫关联历史实体，具体参赛阵容性质逐国核实。'
  },
  {
    year: 1993,
    host: '法国',
    quantity: 10,
    champion: '土耳其',
    runnerUp: '阿尔及利亚',
    thirdPlace: '法国',
    fourthPlace: '意大利',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark: '法国明确为U21代表队。决赛土耳其2-0阿尔及利亚；季军赛法国U21以2-1击败意大利。'
  },
  {
    year: 1997,
    host: '意大利',
    quantity: 13,
    champion: '意大利',
    runnerUp: '土耳其',
    thirdPlace: '希腊',
    fourthPlace: '西班牙',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark:
      '决赛意大利U23以5-1击败土耳其U23；季军赛希腊1-0西班牙。RSSSF称其他队推定为U23或国奥队，具体阵容仍须逐人核实。'
  },
  {
    year: 2001,
    host: '突尼斯',
    quantity: 9,
    champion: '突尼斯',
    runnerUp: '意大利',
    thirdPlace: '法国',
    fourthPlace: '土耳其',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark:
      '决赛突尼斯1-0意大利；季军赛法国2-0土耳其。各国青年或国奥代表队年龄资格及球员参与另行核实。'
  },
  {
    year: 2005,
    host: '西班牙',
    quantity: 9,
    champion: '西班牙',
    runnerUp: '土耳其',
    thirdPlace: '利比亚',
    fourthPlace: '摩洛哥',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark:
      '决赛西班牙1-0土耳其；季军赛利比亚与摩洛哥1-1，利比亚点球4-3获第三。青年代表队具体资格及球员参与另行核实。'
  },
  {
    year: 2009,
    host: '意大利',
    quantity: 11,
    champion: '西班牙',
    runnerUp: '意大利',
    thirdPlace: '利比亚',
    fourthPlace: '法国',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark:
      '决赛西班牙2-1意大利；季军赛利比亚与法国0-0，利比亚点球8-7获第三。实际11队；青年代表队具体资格及球员参与另行核实。'
  },
  {
    year: 2013,
    host: '土耳其',
    quantity: 8,
    champion: '摩洛哥',
    runnerUp: '土耳其',
    thirdPlace: '突尼斯',
    fourthPlace: '利比亚',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark:
      '决赛摩洛哥与土耳其加时2-2，摩洛哥点球3-2夺冠；季军赛突尼斯4-0利比亚。青年代表队具体资格及球员参与另行核实。'
  },
  {
    year: 2018,
    host: '西班牙',
    quantity: 9,
    champion: '西班牙',
    runnerUp: '意大利',
    thirdPlace: '摩洛哥',
    fourthPlace: '希腊',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark:
      '决赛西班牙3-2意大利；季军赛摩洛哥与希腊加时0-0，摩洛哥点球7-6获第三。青年代表队具体资格及球员参与另行核实。'
  },
  {
    year: 2022,
    host: '阿尔及利亚',
    quantity: 8,
    champion: '法国',
    runnerUp: '意大利',
    thirdPlace: '摩洛哥',
    fourthPlace: '土耳其',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark: '决赛法国1-0意大利；季军赛摩洛哥4-2土耳其。青年代表队具体资格及球员参与另行核实。'
  },
  {
    year: 2026,
    host: '意大利',
    quantity: 8,
    champion: '阿尔及利亚',
    runnerUp: '突尼斯',
    thirdPlace: '摩洛哥',
    fourthPlace: '意大利',
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    remark:
      'RSSSF明确本届为U21赛事，意大利实际派U18选拔队。2026-08-30决赛阿尔及利亚2-0突尼斯；季军赛摩洛哥4-1意大利。'
  }
];
export const MEDITERRANEAN_GAMES_MENS_FOOTBALL_RESULTS: CompetitionResult[] = RESULTS.map(
  (result) => ({
    ...result,
    name: String(result.year),
    season: String(result.year),
    externalUrl: `https://www.rsssf.org/tablesm/medgames${result.year! < 2010 ? String(result.year).slice(-2) : result.year}.html`
  })
);
export function buildMediterraneanGamesMensFootballStandings(
  result: CompetitionResult
): SeedStanding[] {
  return buildCompetitionResultStandings(result).map((standing) => ({
    ...standing,
    remark:
      '地中海运动会男足代表队；具体阵容性质见届次说明，不统一视为成年A队；仅展示，不计国家队荣誉数量和积分，不自动关联球员。'
  }));
}
