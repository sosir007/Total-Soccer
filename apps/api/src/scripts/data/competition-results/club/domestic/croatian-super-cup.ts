import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CROATIAN_SUPER_CUP_CODE = 'CROATIAN_SUPER_CUP';
export const CROATIAN_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Croatian_Football_Super_Cup';
export const CROATIAN_SUPER_CUP_FINALS_URL = 'https://www.rsssf.org/tablesk/kroasupcuphist.html';
export const CROATIAN_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: CROATIAN_SUPER_CUP_CODE,
  name: '克罗地亚超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: 'RSSSF历届决赛、早期与正式赛事分类、未举办年份', url: CROATIAN_SUPER_CUP_FINALS_URL },
    { label: '哈伊杜克官方荣誉页', url: 'https://hajduk.hr/eng/club/honours' },
    {
      label: '官方超级杯数据：五次实际比赛冠军年份',
      url: 'https://hajduk.hr/json/arhiva/ulazne/superkup.json'
    },
    {
      label: '官方页面脚本：1995双冠年额外展示逻辑',
      url: 'https://hajduk.hr/eng/js/engine/klub_uspjesi.js'
    }
  ],
  notes: [
    '按用户确认的实际比赛口径统一录入1992至2023共14届，包括RSSSF列为非正式的1992、1993、1994三届及2002起正式11届；早期届次注明性质，统一计分。',
    '库内四队14冠13亚27条、10.25分：迪纳摩8冠4亚、哈伊杜克5冠5亚、里耶卡1冠3亚、NK Zagreb1亚；只缺1992年INKER Zapresic（后名Inter Zaprešić）亚军，保留来源，dataComplete=false。不新增球队、不自动关联球员奖杯。',
    '国内三级杯赛，采用FINAL_ONLY；基础1/0.5乘默认质量系数0.5，实际冠军0.5、亚军0.25分，无额外规模、频率换算或冠军分摊。按举办自然年保存，每届2队，1993及1994两回合均只计一届。',
    'Croatia Zagreb旧名关联现代萨格勒布迪纳摩，NK Zagreb为独立俱乐部。1993哈伊杜克以客场进球胜出，1994点球5-4；2002迪纳摩3-2击败联赛冠军NK Zagreb，不能按参赛资格顺序推定胜负。',
    '1995及其他双冠未赛年份不自动授超级杯；哈伊杜克网页额外展示1995，但底层实际比赛冠军数组只有五年，本次不录1995。2020因未能安排日期取消，2024及2025双冠未赛；2026未找到实际比赛或明确授杯记录，暂不创建。',
    '最新已核实举办为2023，间断举办不等同正式停办，保留现行状态，进入1月更新批次核验上年是否实际举行，不为未赛或未来年份造届。'
  ]
};
export const CROATIAN_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '432', name: '萨格勒布迪纳摩', countryName: '克罗地亚' },
  { uid: '433', name: '哈伊杜克斯普利特', countryName: '克罗地亚' },
  { uid: '9000000008', name: '里耶卡', countryName: '克罗地亚' },
  { uid: '444', name: '萨格勒布', countryName: '克罗地亚' }
];
export const CROATIAN_SUPER_CUP_EXPECTED = { editions: 14, standings: 27 };
export const CROATIAN_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  萨格勒布迪纳摩: [8, 4],
  哈伊杜克斯普利特: [5, 5],
  里耶卡: [1, 3],
  萨格勒布: [0, 1]
};
const SOURCE_CLUBS: Record<string, string> = {
  'Dinamo Zagreb': '萨格勒布迪纳摩',
  'Croatia Zagreb': '萨格勒布迪纳摩',
  'Hajduk Split': '哈伊杜克斯普利特',
  Rijeka: '里耶卡',
  'NK Zagreb': '萨格勒布'
};
// 举办自然年、冠军来源名、亚军来源名、冠军视角赛果。
const FINALS: Array<[number, string, string, string]> = [
  [1992, 'Hajduk Split', 'INKER Zapresic', '0-0，点球3-1'],
  [1993, 'Hajduk Split', 'Croatia Zagreb', '4-4、0-0，总比分4-4，哈伊杜克凭客场进球获胜'],
  [1994, 'Hajduk Split', 'Croatia Zagreb', '1-0、0-1，总比分1-1，哈伊杜克点球5-4'],
  [2002, 'Dinamo Zagreb', 'NK Zagreb', '3-2，加时决胜'],
  [2003, 'Dinamo Zagreb', 'Hajduk Split', '4-1'],
  [2004, 'Hajduk Split', 'Dinamo Zagreb', '1-0'],
  [2005, 'Hajduk Split', 'Rijeka', '1-0，加时'],
  [2006, 'Dinamo Zagreb', 'Rijeka', '4-1'],
  [2010, 'Dinamo Zagreb', 'Hajduk Split', '1-0'],
  [2013, 'Dinamo Zagreb', 'Hajduk Split', '1-1，点球4-1'],
  [2014, 'Rijeka', 'Dinamo Zagreb', '2-1'],
  [2019, 'Dinamo Zagreb', 'Rijeka', '1-0'],
  [2022, 'Dinamo Zagreb', 'Hajduk Split', '0-0，点球4-1'],
  [2023, 'Dinamo Zagreb', 'Hajduk Split', '1-0']
];
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];
export const CROATIAN_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = FINALS.map(
  ([year, champion, runnerUp, score]) => {
    const names = [champion, runnerUp];
    const missing = names.flatMap((name, index) =>
      SOURCE_CLUBS[name] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: CROATIAN_SUPER_CUP_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: 2,
      host:
        year === 1993 || year === 1994
          ? '克罗地亚，萨格勒布／斯普利特'
          : year === 2014
            ? '克罗地亚，里耶卡'
            : year === 2004 || year === 2005
              ? '克罗地亚，斯普利特'
              : '克罗地亚，萨格勒布',
      externalUrl: CROATIAN_SUPER_CUP_FINALS_URL,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        names
          .map((name, index) => `${labels[index]}${SOURCE_CLUBS[name] ?? name}（来源名${name}）`)
          .join('，') + '。',
        `决赛（冠军视角）：${score}。`,
        year <= 1994
          ? '早期实际举办赛事，RSSSF列为非正式；按用户确认纳入统一展示及计分。'
          : 'RSSSF列为正式赛事。',
        year === 1993 || year === 1994
          ? '两回合决赛，合并只计一届冠亚军。'
          : '单场决胜，只计一届冠亚军。',
        year === 2002
          ? '迪纳摩为杯赛冠军，NK Zagreb为联赛冠军，两者分别建档；RSSSF加时标注asdet。'
          : null,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        `来源：${CROATIAN_SUPER_CUP_FINALS_URL}`
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        SOURCE_CLUBS[name]
          ? [
              {
                placement: placements[index],
                clubName: SOURCE_CLUBS[name],
                remark: `超级杯${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
