import { CompetitionEditionStandingMode } from '@prisma/client';
import {
  buildCompetitionResultStandings,
  type CompetitionResult
} from '../../../../helpers/competition-results.js';
import type { SeedCountry, SeedStanding } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const ARAB_GAMES_MENS_FOOTBALL_CODE = 'ARAB_GAMES_MENS_FOOTBALL';
export const ARAB_GAMES_MENS_FOOTBALL_URL =
  'https://en.wikipedia.org/wiki/Football_at_the_Arab_Games';
export const ARAB_GAMES_MENS_FOOTBALL_METADATA: CompetitionDataMetadata = {
  competitionCode: ARAB_GAMES_MENS_FOOTBALL_CODE,
  name: '阿拉伯运动会男子足球赛',
  dataKind: 'competition-results',
  target: 'national-team',
  scope: 'custom',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: 'RSSSF阿拉伯运动会历届总表', url: 'https://www.rsssf.org/tablesa/arabgam.html' },
    {
      label: '1965巴勒斯坦殿军及亚丁、拉赫季两支参赛队',
      url: 'https://www.rsssf.org/tablesa/arabgam65.html'
    },
    { label: '1976循环赛及历史南也门殿军', url: 'https://www.rsssf.org/tablesa/arabgam76.html' },
    {
      label: '1985伊拉克B队、阿尔及利亚B队及沙特季军赛未出场',
      url: 'https://www.rsssf.org/tablesa/arabgam85.html'
    },
    { label: '1992同时为阿拉伯杯', url: 'https://www.rsssf.org/tablesa/arabcup.html#92' },
    {
      label: '1999无季军赛，结合总表取利比亚及巴勒斯坦共同季军',
      url: 'https://www.rsssf.org/tablesa/arabgam99.html'
    },
    { label: '2023最终名次及比赛记录', url: 'https://www.rsssf.org/tablesa/arabgam2023.html' },
    {
      label: '百科查阅入口',
      url: ARAB_GAMES_MENS_FOOTBALL_URL,
      remark: '本轮连接超时，结果依据RSSSF总表及逐届比赛记录。'
    }
  ],
  notes: [
    '按用户确认，其他/杯赛、level=null、includeInStats=false，仅展示，不计国家队冠军数、奖牌数或荣誉分；CUSTOM关联AFC和CAF，无单一主属足联。',
    '1953、1957、1961、1965、1976、1985、1992、1997、1999、2007、2011、2023共12届、16个国家实体、12冠12亚13季11殿共48条。2004运动会未设男足，不建届次；不预录未来届次。',
    '1992同一比赛已在FIFA_ARAB_CUP按阿拉伯杯计分，本运动会档案只展示、不再计分，不自动重复关联球员。1985运动会及阿拉伯杯分别举办，不能合并。',
    '1999按RSSSF总表及无季军赛记录，利比亚、巴勒斯坦并列季军，DOUBLE_THIRD_PLACE配standingOrder=1/2，无殿军，不按半决赛比分擅自排序。1961、1976、2007按循环赛最终前四，名次展示模式不意味着实际有决赛或季军赛。',
    '成年、B队、国奥及青年代表队混合，来源明确时逐届说明。1985伊拉克B队冠军、阿尔及利亚B队季军，1992埃及国奥队冠军；1997科威特预备队殿军，2007阿联酋U23殿军。不统一视为成年A队，不自动增加球员出场或奖杯。',
    '新建巴勒斯坦及历史南也门实体；未取得可靠FM UID时均以项目既有占位符-保存，依名称和内部ID区分，不猜测UID；南也门1976殿军独立保存，不设置跳转或继承现代也门。',
    '1957摩洛哥退出季军赛、1985沙特季军赛未出场均按最终不战获胜方及失利方保存季殿军。1965亚丁及拉赫季独立参赛共10队；1999阿尔及利亚赛前退出实际11队。女子项目、青年阿拉伯杯、阿拉伯俱乐部赛及巴勒斯坦杯独立。'
  ]
};
export const ARAB_GAMES_MENS_FOOTBALL_COUNTRIES: SeedCountry[] = [
  { uid: '16', name: '埃及', confederationCode: 'CAF' },
  { uid: '117', name: '约旦', confederationCode: 'AFC' },
  { uid: '34', name: '摩洛哥', confederationCode: 'CAF' },
  { uid: '137', name: '叙利亚', confederationCode: 'AFC' },
  { uid: '115', name: '伊拉克', confederationCode: 'AFC' },
  { uid: '107', name: '巴林', confederationCode: 'AFC' },
  { uid: '133', name: '沙特阿拉伯', confederationCode: 'AFC' },
  { uid: '51', name: '突尼斯', confederationCode: 'CAF' },
  { uid: '28', name: '利比亚', confederationCode: 'CAF' },
  { uid: '123', name: '黎巴嫩', confederationCode: 'AFC' },
  { uid: '46', name: '苏丹', confederationCode: 'CAF' },
  { uid: '5', name: '阿尔及利亚', confederationCode: 'CAF' },
  { uid: '120', name: '科威特', confederationCode: 'AFC' },
  { uid: '-', name: '巴勒斯坦', confederationCode: 'AFC' },
  { uid: '-', name: '南也门', confederationCode: 'AFC' },
  { uid: '143', name: '阿拉伯联合酋长国', confederationCode: 'AFC' }
];
export const ARAB_GAMES_MENS_FOOTBALL_EXPECTED_COUNTS: Record<
  string,
  [number, number, number, number]
> = {
  埃及: [4, 1, 0, 0],
  约旦: [2, 1, 0, 1],
  摩洛哥: [2, 1, 0, 1],
  叙利亚: [1, 3, 1, 1],
  伊拉克: [1, 1, 0, 0],
  巴林: [1, 0, 0, 0],
  沙特阿拉伯: [1, 2, 1, 1],
  突尼斯: [0, 1, 0, 0],
  利比亚: [0, 1, 4, 0],
  黎巴嫩: [0, 0, 2, 1],
  苏丹: [0, 1, 1, 0],
  阿尔及利亚: [0, 0, 1, 1],
  科威特: [0, 0, 2, 1],
  巴勒斯坦: [0, 0, 1, 2],
  南也门: [0, 0, 0, 1],
  阿拉伯联合酋长国: [0, 0, 0, 1]
};
export const ARAB_GAMES_NEW_COUNTRIES = [
  {
    uid: '-',
    name: '巴勒斯坦',
    englishName: 'Palestine',
    shortName: '巴勒斯坦',
    confederationCode: 'AFC',
    isHistorical: false,
    visibleInCatalog: true,
    externalUrl: 'https://en.wikipedia.org/wiki/Palestine_national_football_team'
  },
  {
    uid: '-',
    name: '南也门',
    englishName: 'South Yemen',
    shortName: '南也门',
    confederationCode: 'AFC',
    isHistorical: true,
    visibleInCatalog: false,
    externalUrl: 'https://en.wikipedia.org/wiki/South_Yemen_national_football_team'
  }
];
const ROWS: CompetitionResult[] = [
  {
    year: 1953,
    host: '埃及',
    quantity: 6,
    champion: '埃及',
    runnerUp: '叙利亚',
    championGroupKey: null,
    championShare: null,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    thirdPlace: '利比亚',
    fourthPlace: '约旦',
    remark: '决赛埃及4-0叙利亚；季军赛利比亚3-2约旦。'
  },
  {
    year: 1957,
    host: '黎巴嫩',
    quantity: 8,
    champion: '叙利亚',
    runnerUp: '突尼斯',
    championGroupKey: null,
    championShare: null,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    thirdPlace: '黎巴嫩',
    fourthPlace: '摩洛哥',
    remark: '决赛叙利亚3-1突尼斯；摩洛哥退出季军赛，黎巴嫩不战获季军，摩洛哥列殿军。'
  },
  {
    year: 1961,
    host: '摩洛哥',
    quantity: 6,
    champion: '摩洛哥',
    runnerUp: '埃及',
    championGroupKey: null,
    championShare: null,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    thirdPlace: '利比亚',
    fourthPlace: '黎巴嫩',
    remark:
      '六队单循环，按最终积分榜录前四，无实际决赛或季军赛；摩洛哥对埃及一战埃及2-2时退场，最终判摩洛哥3-2胜。'
  },
  {
    year: 1965,
    host: '埃及',
    quantity: 10,
    champion: '埃及',
    runnerUp: '苏丹',
    championGroupKey: null,
    championShare: null,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    thirdPlace: '利比亚',
    fourthPlace: '巴勒斯坦',
    remark:
      '决赛埃及2-0苏丹；季军赛利比亚4-2巴勒斯坦。亚丁及拉赫季为两个独立参赛队，实际10队，不合并参赛数。'
  },
  {
    year: 1976,
    host: '叙利亚',
    quantity: 7,
    champion: '摩洛哥',
    runnerUp: '沙特阿拉伯',
    championGroupKey: null,
    championShare: null,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    thirdPlace: '叙利亚',
    fourthPlace: '南也门',
    remark:
      '七队单循环，按最终积分榜录前四，无实际决赛或季军赛；殿军归独立历史实体南也门，不直接改绑现代也门。'
  },
  {
    year: 1985,
    host: '摩洛哥',
    quantity: 11,
    champion: '伊拉克',
    runnerUp: '摩洛哥',
    championGroupKey: null,
    championShare: null,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    thirdPlace: '阿尔及利亚',
    fourthPlace: '沙特阿拉伯',
    remark:
      '伊拉克B队决赛1-0摩洛哥；沙特未出场季军赛，阿尔及利亚B队不战获季军、沙特列殿军。本届与1985阿拉伯杯分别举办，不混同。'
  },
  {
    year: 1992,
    host: '叙利亚',
    quantity: 6,
    champion: '埃及',
    runnerUp: '沙特阿拉伯',
    championGroupKey: null,
    championShare: null,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    thirdPlace: '科威特',
    fourthPlace: '叙利亚',
    remark:
      '同一届比赛同时属于阿拉伯运动会及阿拉伯杯。埃及国奥队决赛3-2沙特；季军赛科威特2-1叙利亚。阿拉伯杯已计分，本运动会记录仅展示，避免重复加分及自动重复关联球员奖杯。'
  },
  {
    year: 1997,
    host: '黎巴嫩',
    quantity: 8,
    champion: '约旦',
    runnerUp: '叙利亚',
    championGroupKey: null,
    championShare: null,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    thirdPlace: '黎巴嫩',
    fourthPlace: '科威特',
    remark:
      '决赛约旦1-0叙利亚；季军赛黎巴嫩3-1科威特预备队。科威特为预备队、阿联酋为U21，不统一视为成年A队。'
  },
  {
    year: 1999,
    host: '约旦',
    quantity: 11,
    champion: '约旦',
    runnerUp: '伊拉克',
    championGroupKey: null,
    championShare: null,
    mode: CompetitionEditionStandingMode.DOUBLE_THIRD_PLACE,
    thirdPlaces: ['利比亚', '巴勒斯坦'],
    remark:
      '决赛约旦与伊拉克加时4-4，约旦点球3-1夺冠。未举行季军赛，RSSSF总表列利比亚、巴勒斯坦共同季军，无殿军。阿尔及利亚赛前退出，实际11队；卡塔尔、沙特、巴林为国奥队。'
  },
  {
    year: 2007,
    host: '埃及',
    quantity: 5,
    champion: '埃及',
    runnerUp: '利比亚',
    championGroupKey: null,
    championShare: null,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    thirdPlace: '沙特阿拉伯',
    fourthPlace: '阿拉伯联合酋长国',
    remark:
      '五队单循环，埃及与利比亚同积10分，按最终积分榜埃及冠军、利比亚亚军，沙特季军、阿联酋U23殿军；无实际决赛或季军赛，苏丹亦为U23。'
  },
  {
    year: 2011,
    host: '卡塔尔',
    quantity: 10,
    champion: '巴林',
    runnerUp: '约旦',
    championGroupKey: null,
    championShare: null,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    thirdPlace: '科威特',
    fourthPlace: '巴勒斯坦',
    remark: '决赛巴林1-0约旦；季军赛科威特加时3-0巴勒斯坦。代表队性质及球员参与逐人核实。'
  },
  {
    year: 2023,
    host: '阿尔及利亚',
    quantity: 8,
    champion: '沙特阿拉伯',
    runnerUp: '叙利亚',
    championGroupKey: null,
    championShare: null,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    thirdPlace: '苏丹',
    fourthPlace: '阿尔及利亚',
    remark:
      '决赛沙特与叙利亚1-1，沙特点球5-4夺冠；季军赛苏丹与阿尔及利亚2-2，苏丹点球4-2获第三。各国阵容及青年队资格另行核实，不从赛事名推定全部成年或同一年龄。'
  }
];
export const ARAB_GAMES_MENS_FOOTBALL_RESULTS: CompetitionResult[] = ROWS.map((row) => ({
  ...row,
  name: String(row.year),
  season: String(row.year),
  externalUrl:
    row.year === 1992
      ? 'https://www.rsssf.org/tablesa/arabcup.html#92'
      : `https://www.rsssf.org/tablesa/arabgam${row.year! < 2010 ? String(row.year).slice(-2) : row.year}.html`
}));
export function buildArabGamesMensFootballStandings(result: CompetitionResult): SeedStanding[] {
  return buildCompetitionResultStandings(result).map((standing) => ({
    ...standing,
    remark: `阿拉伯运动会男足代表队；具体阵容性质见届次说明；仅展示，不计国家队荣誉数量和积分，不自动关联球员。${result.year === 1992 ? '同一比赛已归档阿拉伯杯，本条不重复计分或自动授予第二份球员奖杯。' : ''}`
  }));
}
