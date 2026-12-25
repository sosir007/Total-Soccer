import { CompetitionEditionStandingMode as Mode } from '@prisma/client';
import {
  buildCompetitionResultStandings,
  type CompetitionResult
} from '../../../../helpers/competition-results.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import type { SeedStanding } from '../../../../helpers/competition-seed.js';

export const BALKAN_CUP_CODE = 'BALKAN_CUP';
export const BALKAN_CUP_URL = 'https://en.wikipedia.org/wiki/Balkan_Cup';
const RSSSF = 'https://www.rsssf.org/tablesb/balkancup.html';
export const BALKAN_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: BALKAN_CUP_CODE,
  name: '巴尔干杯',
  dataKind: 'competition-results',
  target: 'national-team',
  scope: 'custom',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '用户提供的维基获奖者表截图，本批按此表录入', url: BALKAN_CUP_URL },
    { label: 'RSSSF Guy De Dekker、Karel Stokkermans：历届结果及1935最终裁定', url: RSSSF },
    {
      label: 'RSSSF Fatjon Pandovski：1931独立三队赛事及正式地位分歧',
      url: 'https://www.rsssf.org/tablesb/balkancup31.html'
    }
  ],
  notes: [
    '按用户提供的维基获奖者表录入1929-31至1977-80共12个届次，其中11届有荣誉、1948届中止。共11冠11亚13季7殿42条；与俱乐部Balkans Cup区分。跨年赛事只记一届，年份按结束年，同年按赛季起始年排列。',
    '国家队/其他/二级/杯赛；冠军2分、亚军1分、季军0.6分，殿军展示不计分。1931独立三队赛事按本次确认正常计分；1973-76和1977-80并列季军各计0.6分，全部荣誉合计40.8分。',
    '1935按用户提供维基获奖者表的赛后颁杯口径：南斯拉夫冠军、保加利亚亚军。RSSSF记载1936年委员会最终裁定保加利亚冠军，来源分歧保留说明，不再另授或重复计分。',
    '1948巴尔干与中欧锦标赛在11月进行16场后中止，匈牙利暂居榜首，无最终冠军；保留届次和中止说明，不录任何名次。1973-76按图记希腊、土耳其并列季军，1977-80记希腊、保加利亚并列季军，无殿军。',
    '循环赛记录最终名次，并非实际设季军赛。1931和1936为三队单循环，无殿军。',
    '只关联库内七个参赛国家，南斯拉夫使用历史实体并沿用现有塞尔维亚继承关系；球员奖杯须逐人核实后另行关联。'
  ]
};
export const BALKAN_CUP_COUNTRIES = [
  { uid: '790', name: '罗马尼亚', isHistorical: false },
  { uid: '760', name: '保加利亚', isHistorical: false },
  { uid: '586', name: '南斯拉夫', isHistorical: true },
  { uid: '772', name: '希腊', isHistorical: false },
  { uid: '799', name: '土耳其', isHistorical: false },
  { uid: '752', name: '阿尔巴尼亚', isHistorical: false },
  { uid: '773', name: '匈牙利', isHistorical: false }
];
export const BALKAN_CUP_EXPECTED_COUNTS: Record<string, number[]> = {
  罗马尼亚: [4, 1, 4, 1],
  保加利亚: [3, 2, 2, 4],
  南斯拉夫: [2, 6, 1, 0],
  希腊: [0, 1, 5, 2],
  土耳其: [0, 1, 1, 0],
  阿尔巴尼亚: [1, 0, 0, 0],
  匈牙利: [1, 0, 0, 0]
};
export const BALKAN_CUP_EXPECTED_SCORES: Record<string, number> = {
  罗马尼亚: 11.4,
  保加利亚: 9.2,
  南斯拉夫: 10.6,
  希腊: 4,
  土耳其: 1.6,
  阿尔巴尼亚: 2,
  匈牙利: 2
};
type Row = [
  string,
  number,
  number,
  string,
  string,
  string,
  string | [string, string] | null,
  string | null,
  string
];
const ROWS: Row[] = [
  [
    '1929-31',
    1931,
    4,
    '各参赛国主客场',
    '罗马尼亚',
    '南斯拉夫',
    '希腊',
    '保加利亚',
    '四队主客场循环最终排名；1929-10-06至1931-11-29，只记整体一届，与1931索非亚独立三队赛区分。'
  ],
  [
    '1931',
    1931,
    3,
    '保加利亚索非亚',
    '保加利亚',
    '土耳其',
    '南斯拉夫',
    null,
    '1931-09-30至10-04三队单循环。与1929-31届独立，按用户提供维基获奖者表正常计分；RSSSF对正式地位的分歧保留来源说明。'
  ],
  [
    '1932',
    1932,
    4,
    '南斯拉夫贝尔格莱德',
    '保加利亚',
    '南斯拉夫',
    '罗马尼亚',
    '希腊',
    '四队单循环最终排名。'
  ],
  [
    '1933',
    1933,
    4,
    '罗马尼亚布加勒斯特',
    '罗马尼亚',
    '南斯拉夫',
    '保加利亚',
    '希腊',
    '四队单循环最终排名。'
  ],
  [
    '1934-35',
    1935,
    4,
    '希腊雅典',
    '南斯拉夫',
    '希腊',
    '罗马尼亚',
    '保加利亚',
    '1934-12-23至1935-01-01四队单循环，与1935索非亚届次独立，跨年只记一届。'
  ],
  [
    '1935',
    1935,
    4,
    '保加利亚索非亚',
    '南斯拉夫',
    '保加利亚',
    '希腊',
    '罗马尼亚',
    '按用户提供维基获奖者表采用赛后颁杯口径：南斯拉夫冠军、保加利亚亚军。RSSSF记载1936年委员会最终裁定保加利亚冠军，保留来源分歧，不重复授冠。'
  ],
  [
    '1936',
    1936,
    3,
    '罗马尼亚布加勒斯特',
    '罗马尼亚',
    '保加利亚',
    '希腊',
    null,
    '三队单循环最终排名，南斯拉夫未参加，无殿军。'
  ],
  [
    '1946',
    1946,
    4,
    '阿尔巴尼亚地拉那',
    '阿尔巴尼亚',
    '南斯拉夫',
    '罗马尼亚',
    '保加利亚',
    '四队单循环，阿尔巴尼亚与南斯拉夫同积4分，以进球率列第一。'
  ],
  [
    '1947',
    1947,
    5,
    '各参赛国',
    '匈牙利',
    '南斯拉夫',
    '罗马尼亚',
    '保加利亚',
    '以巴尔干与中欧锦标赛名义举行；五队循环，阿尔巴尼亚第五不录荣誉；与1948中止赛事区分。'
  ],
  [
    '1973-76',
    1976,
    4,
    '各参赛国主客场',
    '保加利亚',
    '罗马尼亚',
    ['希腊', '土耳其'],
    null,
    '两回合半决赛及决赛，决赛总比分3-3，保加利亚凭客场进球夺冠。按用户提供维基获奖者表记希腊、土耳其并列季军，各计0.6分，无殿军。'
  ],
  [
    '1977-80',
    1980,
    5,
    '各参赛国主客场',
    '罗马尼亚',
    '南斯拉夫',
    ['希腊', '保加利亚'],
    null,
    '分组赛及两回合决赛，罗马尼亚总比分4-3夺冠。按用户提供维基获奖者表记希腊、保加利亚并列季军，各计0.6分，无殿军。'
  ]
];
export const BALKAN_CUP_RESULTS: CompetitionResult[] = ROWS.map(
  ([name, year, quantity, host, champion, runnerUp, thirdPlace, fourthPlace, remark]) => {
    const base = {
      name,
      season: name,
      year,
      quantity,
      host,
      champion,
      runnerUp,
      remark,
      includeInStats: true,
      externalUrl:
        name === '1931'
          ? 'https://www.rsssf.org/tablesb/balkancup31.html'
          : `${RSSSF}#${name.slice(2, 4)}`
    };
    if (Array.isArray(thirdPlace))
      return { ...base, mode: Mode.DOUBLE_THIRD_PLACE, thirdPlaces: thirdPlace };
    if (!thirdPlace) return { ...base, mode: Mode.FINAL_ONLY };
    if (!fourthPlace) return { ...base, mode: Mode.LEAGUE_TOP_THREE, thirdPlace };
    return { ...base, mode: Mode.THIRD_PLACE_MATCH, thirdPlace, fourthPlace };
  }
);
export const BALKAN_CUP_ABANDONED_EDITION = {
  name: '1948',
  season: '1948',
  year: 1948,
  quantity: 7,
  host: '各参赛国',
  mode: Mode.FINAL_ONLY,
  includeInStats: true,
  externalUrl: `${RSSSF}#48`,
  remark:
    '1948年11月，巴尔干与中欧锦标赛进行16场比赛后中止。匈牙利暂居榜首，赛事未完成，无最终冠军、亚军、季军或殿军。'
};
export const BALKAN_CUP_EDITIONS = [
  ...BALKAN_CUP_RESULTS.slice(0, 9),
  BALKAN_CUP_ABANDONED_EDITION,
  ...BALKAN_CUP_RESULTS.slice(9)
];
export function buildBalkanCupStandings(
  result: (typeof BALKAN_CUP_EDITIONS)[number]
): SeedStanding[] {
  if (!('champion' in result)) return [];
  return buildCompetitionResultStandings(result).map((row) => ({
    ...row,
    remark:
      result.mode === Mode.DOUBLE_THIRD_PLACE && row.placement === 'THIRD_PLACE'
        ? '按用户提供维基获奖者表记并列季军，各计0.6分。'
        : null
  }));
}
