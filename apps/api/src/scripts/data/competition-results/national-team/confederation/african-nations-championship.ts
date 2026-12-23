import { CompetitionEditionStandingMode } from '@prisma/client';
import {
  buildCompetitionResultStandings,
  type TopFourCompetitionResult
} from '../../../../helpers/competition-results.js';
import type { SeedCountry, SeedStanding } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const AFRICAN_NATIONS_CHAMPIONSHIP_CODE = 'AFRICAN_NATIONS_CHAMPIONSHIP';
export const AFRICAN_NATIONS_CHAMPIONSHIP_URL =
  'https://en.wikipedia.org/wiki/African_Nations_Championship';
export const AFRICAN_NATIONS_CHAMPIONSHIP_METADATA: CompetitionDataMetadata = {
  competitionCode: AFRICAN_NATIONS_CHAMPIONSHIP_CODE,
  name: '非洲国家足球锦标赛',
  dataKind: 'competition-results',
  target: 'national-team',
  scope: 'confederation',
  lastVerifiedAt: '2026-12-18',
  sources: [
    {
      label: '赛事沿革、国内球员参赛资格、历届名次及停办记载',
      url: AFRICAN_NATIONS_CHAMPIONSHIP_URL
    },
    {
      label: 'RSSSF历届冠军、决赛及各届季军赛',
      url: 'https://www.rsssf.org/tables/00allanch.html'
    },
    {
      label: 'CAF赛事指南：CHAN 2024实际于2025年8月2日至30日举行',
      url: 'https://www.cafonline.com/caf-african-nations-championship/event-guide/'
    },
    {
      label: 'CAF官方CHAN竞赛规程',
      url: 'https://www.cafonline.com/media/cikfcbsp/chan-regulations-eng.pdf',
      remark: '官方规则入口；本轮参赛资格依据赛事介绍核对。'
    }
  ],
  notes: [
    'CHAN为非足联举办的成年本土球员国家代表队赛事，参赛球员须效力于其代表国家的国内俱乐部；不是青年或俱乐部赛事，不等同于可征召海外球员的非洲杯AFCON。国家荣誉关联现有国家实体，保留本土代表队性质，不自动关联球员奖杯或补国家队出场。',
    '按用户确认使用国家队其他二级杯赛COUNTRY_OTHER_LEVEL_2_CUP：冠军2分、亚军1分、季军0.6分，殿军仅展示。范围关联非足联CAF，但类别为其他，不额外套洲际一级杯赛足联系数、频率或规模换算；8届8冠8亚8季8殿共32条、18国完整关联、28.8分。',
    '官方届次为2009、2011、2014、2016、2018、2020、2022、2024。2020、2022、2024分别延期到2021、2023、2025举办，保留原届次年份及外链，不重复建实际举办年份；2022原定18队但摩洛哥未实际参赛，quantity按17个实际队，2024按19队。所有届次都有季军赛，取最终冠亚季殿军。',
    '按维基赛事沿革记载，2025-12-20宣布停办，以已停办维护历史荣誉，不进入固定追更批次；所引外站停办报道未独立读取。后续非洲国家联赛另行建档，不合并荣誉。民主刚果关联现有UID53，不误关联历史刚果金沙萨或刚果共和国。'
  ]
};

export const AFRICAN_NATIONS_CHAMPIONSHIP_COUNTRIES: SeedCountry[] = [
  { uid: '34', name: '摩洛哥', confederationCode: 'CAF' },
  { uid: '53', name: '民主刚果', confederationCode: 'CAF' },
  { uid: '51', name: '突尼斯', confederationCode: 'CAF' },
  { uid: '28', name: '利比亚', confederationCode: 'CAF' },
  { uid: '41', name: '塞内加尔', confederationCode: 'CAF' },
  { uid: '21', name: '加纳', confederationCode: 'CAF' },
  { uid: '31', name: '马里', confederationCode: 'CAF' },
  { uid: '38', name: '尼日利亚', confederationCode: 'CAF' },
  { uid: '6', name: '安哥拉', confederationCode: 'CAF' },
  { uid: '5', name: '阿尔及利亚', confederationCode: 'CAF' },
  { uid: '29', name: '马达加斯加', confederationCode: 'CAF' },
  { uid: '46', name: '苏丹', confederationCode: 'CAF' },
  { uid: '54', name: '赞比亚', confederationCode: 'CAF' },
  { uid: '24', name: '科特迪瓦', confederationCode: 'CAF' },
  { uid: '22', name: '几内亚', confederationCode: 'CAF' },
  { uid: '55', name: '津巴布韦', confederationCode: 'CAF' },
  { uid: '11', name: '喀麦隆', confederationCode: 'CAF' },
  { uid: '37', name: '尼日尔', confederationCode: 'CAF' }
];

export const AFRICAN_NATIONS_CHAMPIONSHIP_EXPECTED_COUNTS: Record<
  string,
  [number, number, number, number]
> = {
  摩洛哥: [3, 0, 0, 0],
  民主刚果: [2, 0, 0, 0],
  突尼斯: [1, 0, 0, 0],
  利比亚: [1, 0, 0, 1],
  塞内加尔: [1, 0, 1, 1],
  加纳: [0, 2, 0, 0],
  马里: [0, 2, 0, 0],
  尼日利亚: [0, 1, 1, 0],
  安哥拉: [0, 1, 0, 0],
  阿尔及利亚: [0, 1, 0, 1],
  马达加斯加: [0, 1, 1, 0],
  苏丹: [0, 0, 2, 1],
  赞比亚: [0, 0, 1, 0],
  科特迪瓦: [0, 0, 1, 0],
  几内亚: [0, 0, 1, 1],
  津巴布韦: [0, 0, 0, 1],
  喀麦隆: [0, 0, 0, 1],
  尼日尔: [0, 0, 0, 1]
};

type ChanRow = [number, string, number, string, string, string, string, string];
const ROWS: ChanRow[] = [
  [
    2009,
    '科特迪瓦',
    8,
    '民主刚果',
    '加纳',
    '赞比亚',
    '塞内加尔',
    '首届决赛民主刚果2-0加纳；季军赛赞比亚2-1塞内加尔。8队决赛圈。'
  ],
  [
    2011,
    '苏丹',
    16,
    '突尼斯',
    '安哥拉',
    '苏丹',
    '阿尔及利亚',
    '决赛突尼斯3-0安哥拉；季军赛苏丹1-0阿尔及利亚。决赛圈扩至16队。'
  ],
  [
    2014,
    '南非',
    16,
    '利比亚',
    '加纳',
    '尼日利亚',
    '津巴布韦',
    '决赛利比亚与加纳加时0-0，利比亚点球4-3夺冠；季军赛尼日利亚1-0津巴布韦。'
  ],
  [
    2016,
    '卢旺达',
    16,
    '民主刚果',
    '马里',
    '科特迪瓦',
    '几内亚',
    '决赛民主刚果3-0马里；季军赛科特迪瓦2-1几内亚。民主刚果第二冠。'
  ],
  [
    2018,
    '摩洛哥',
    16,
    '摩洛哥',
    '尼日利亚',
    '苏丹',
    '利比亚',
    '决赛摩洛哥4-0尼日利亚；季军赛苏丹与利比亚1-1，苏丹点球4-2获第三。'
  ],
  [
    2020,
    '喀麦隆',
    16,
    '摩洛哥',
    '马里',
    '几内亚',
    '喀麦隆',
    '受疫情影响延期至2021-01-16至2021-02-07举行，保留官方2020届次，不另录2021。决赛摩洛哥2-0马里；季军赛几内亚2-0喀麦隆。'
  ],
  [
    2022,
    '阿尔及利亚',
    17,
    '塞内加尔',
    '阿尔及利亚',
    '马达加斯加',
    '尼日尔',
    '实际于2023-01-13至2023-02-04举行，保留官方2022届次。决赛塞内加尔与阿尔及利亚加时0-0，塞内加尔点球5-4夺冠；季军赛马达加斯加1-0尼日尔。原定18队，摩洛哥未实际参赛，quantity按17个实际队；不把摩洛哥记为完赛名次。'
  ],
  [
    2024,
    '肯尼亚、坦桑尼亚、乌干达',
    19,
    '摩洛哥',
    '马达加斯加',
    '塞内加尔',
    '苏丹',
    '延期至2025-08-02至2025-08-30举行，保留官方CHAN 2024届次，不另录2025。决赛摩洛哥3-2马达加斯加，第三次夺冠；季军赛塞内加尔与苏丹1-1，塞内加尔点球4-2获第三。19队决赛圈，末届荣誉。'
  ]
];

export const AFRICAN_NATIONS_CHAMPIONSHIP_RESULTS: TopFourCompetitionResult[] = ROWS.map(
  ([year, host, quantity, champion, runnerUp, thirdPlace, fourthPlace, remark]) => ({
    name: String(year),
    season: String(year),
    year,
    host,
    quantity,
    champion,
    runnerUp,
    thirdPlace,
    fourthPlace,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    externalUrl: `https://en.wikipedia.org/wiki/${year}_African_Nations_Championship`,
    remark
  })
);

export function buildAfricanNationsChampionshipStandings(
  result: TopFourCompetitionResult
): SeedStanding[] {
  return buildCompetitionResultStandings(result).map((standing) => ({
    ...standing,
    remark:
      '本土球员国家代表队（CHAN）荣誉；球员须效力于本国国内俱乐部，不自动关联球员奖杯或增加国家队出场。'
  }));
}
