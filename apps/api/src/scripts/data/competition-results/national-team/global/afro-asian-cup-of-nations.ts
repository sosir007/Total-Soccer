import { CompetitionEditionStandingMode } from '@prisma/client';
import type { FinalOnlyCompetitionResult } from '../../../../helpers/competition-results.js';
import type { SeedCountry } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const AFRO_ASIAN_CUP_OF_NATIONS_CODE = 'AFRO_ASIAN_CUP_OF_NATIONS';
export const AFRO_ASIAN_CUP_OF_NATIONS_URL =
  'https://en.wikipedia.org/wiki/Afro-Asian_Cup_of_Nations';
export const AFRO_ASIAN_CUP_OF_NATIONS_METADATA: CompetitionDataMetadata = {
  competitionCode: AFRO_ASIAN_CUP_OF_NATIONS_CODE,
  name: '非亚国家杯',
  dataKind: 'competition-results',
  target: 'national-team',
  scope: 'custom',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事沿革、7届授杯结果及2007复办名称', url: AFRO_ASIAN_CUP_OF_NATIONS_URL },
    {
      label: 'RSSSF历届比赛：延期、未授杯、逐场赛果与参赛名单',
      url: 'https://www.rsssf.org/tablesa/asafr.html'
    }
  ],
  notes: [
    '亚足联AFC与非足联CAF支持举办的国家队跨洲冠军赛，通常由非洲杯冠军对亚洲杯或亚运会冠军。只建1985、1987、1991、1993、1995、1997、2007七个正式授杯届次，库内11国7冠7亚共14条全部关联，31.5分，完整性标是。',
    '1978首回合伊朗3-0加纳，但次回合取消、未授杯，不录冠亚军；1989、1999、2001、2003、2005、2008等未举行或取消届次不建荣誉，亦不根据资格推定冠军。',
    '按所属届次年记录name、season及year：1987届实际于1988-01-06在多哈举行，1997届实际于1999-09-18及1999-09-30举行；不另建1988或1999荣誉届次，取消的1999届埃及对伊朗与延期的1997届不同。',
    '2007以AFC Asia/Africa Challenge Cup名义复办，日本4-1埃及，作为同一赛事最后一届，别名保留亚洲／非洲挑战杯；与非亚运动会足球、非亚俱乐部锦标赛、AFC–OFC Challenge Cup分别记录，状态已停办。',
    '沿用用户确认的国家队其他一级杯赛COUNTRY_OTHER_LEVEL_1_CUP，与欧美杯同一项目档位，冠军3分、亚军1.5分；不额外套用单一足联系数，不作频率、规模或冠军分摊。每届两队，FINAL_ONLY仅录冠亚军，不推定季殿军。',
    '两回合只计一届，1991阿尔及利亚总比分2-2凭客场进球夺冠。1987采用维基及RSSSF详细比赛记录的加时1-1、韩国点球4-3；RSSSF简表0-0与其详细进球记录不符，不改变冠亚军归属。',
    '仅补国家队赛事荣誉并同步11国派生荣誉统计，不更改国家资料或已有赛事，不自动生成球员奖杯；国家已存总分只应用本赛事增量，保留原有赛事汇总取整口径。个别比赛的国际A级出场认定与赛事授杯分别处理，不能直接据此增加球员国家队场次。'
  ]
};

export const AFRO_ASIAN_CUP_OF_NATIONS_COUNTRIES: SeedCountry[] = [
  { uid: '11', name: '喀麦隆', confederationCode: 'CAF' },
  { uid: '133', name: '沙特阿拉伯', confederationCode: 'AFC' },
  { uid: '135', name: '韩国', confederationCode: 'AFC' },
  { uid: '16', name: '埃及', confederationCode: 'CAF' },
  { uid: '5', name: '阿尔及利亚', confederationCode: 'CAF' },
  { uid: '114', name: '伊朗', confederationCode: 'AFC' },
  { uid: '116', name: '日本', confederationCode: 'AFC' },
  { uid: '24', name: '科特迪瓦', confederationCode: 'CAF' },
  { uid: '38', name: '尼日利亚', confederationCode: 'CAF' },
  { uid: '144', name: '乌兹别克斯坦', confederationCode: 'AFC' },
  { uid: '45', name: '南非', confederationCode: 'CAF' }
];
export const AFRO_ASIAN_CUP_OF_NATIONS_EXPECTED_COUNTS: Record<string, [number, number]> = {
  喀麦隆: [1, 0],
  沙特阿拉伯: [0, 2],
  韩国: [1, 0],
  埃及: [0, 2],
  阿尔及利亚: [1, 0],
  伊朗: [0, 1],
  日本: [2, 0],
  科特迪瓦: [0, 1],
  尼日利亚: [1, 0],
  乌兹别克斯坦: [0, 1],
  南非: [1, 0]
};

const FINALS: Array<[number, string, string, string, string]> = [
  [
    1985,
    '喀麦隆',
    '沙特阿拉伯',
    '喀麦隆雅温得／沙特阿拉伯塔伊夫',
    '1985-09-15及1985-10-04，两回合喀麦隆主场4-1、客场1-2，总比分5-3夺冠。1978未授杯，1985为首个完成授杯的届次。'
  ],
  [
    1987,
    '韩国',
    '埃及',
    '卡塔尔多哈哈利法国际体育场',
    '1987届实际于1988-01-06举行，加时1-1，韩国点球4-3夺冠，仍归1987届。RSSSF简表列0-0，与其详细比赛记录及维基1-1不符，采用详细记录；冠亚军无分歧。'
  ],
  [
    1991,
    '阿尔及利亚',
    '伊朗',
    '伊朗德黑兰／阿尔及利亚阿尔及尔',
    '1991-09-27伊朗2-1阿尔及利亚，1991-10-13阿尔及利亚1-0伊朗；总比分2-2，阿尔及利亚凭客场进球夺冠，只计一届。RSSSF注明首回合不是完整FIFA国际A级赛，赛事授杯与球员出场统计分开处理。'
  ],
  [
    1993,
    '日本',
    '科特迪瓦',
    '日本东京国立竞技场',
    '1993-10-04，日本加时1-0科特迪瓦，三浦知良第116分钟进球。'
  ],
  [
    1995,
    '尼日利亚',
    '乌兹别克斯坦',
    '乌兹别克斯坦塔什干／尼日利亚拉各斯',
    '1995-10-21乌兹别克斯坦2-3尼日利亚，1995-11-10尼日利亚1-0乌兹别克斯坦，总比分4-2。亚洲代表为1994亚运会冠军乌兹别克斯坦，不改写为亚洲杯冠军。'
  ],
  [
    1997,
    '南非',
    '沙特阿拉伯',
    '南非开普敦／沙特阿拉伯利雅得',
    '1997届延期至1999-09-18及1999-09-30举行，南非主场1-0、客场0-0，总比分1-0。仍归1997届，不记作1999冠军；原定1999届埃及对伊朗后来取消，另不建届。'
  ],
  [
    2007,
    '日本',
    '埃及',
    '日本大阪长居体育场',
    '2007-10-17，以AFC Asia/Africa Challenge Cup名义复办，日本4-1埃及。作为本赛事最后一届，日本累计两冠；不混入非亚运动会或AFC–OFC挑战杯，2008计划取消不授杯。'
  ]
];

export const AFRO_ASIAN_CUP_OF_NATIONS_RESULTS: FinalOnlyCompetitionResult[] = FINALS.map(
  ([year, champion, runnerUp, host, remark]) => ({
    name: String(year),
    season: String(year),
    year,
    champion,
    runnerUp,
    host,
    quantity: 2,
    mode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: `https://www.rsssf.org/tablesa/asafr.html#${String(year).slice(-2)}`,
    remark
  })
);
