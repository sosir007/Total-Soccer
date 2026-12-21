import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const AUSTRIA_SUPER_CUP_CODE = 'AUSTRIA_SUPER_CUP';
export const AUSTRIA_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Austrian_Supercup';
const HISTORY_URL = 'https://www.rsssf.org/tableso/oostsupcuphist.html';

export const AUSTRIA_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: AUSTRIA_SUPER_CUP_CODE,
  name: '奥地利超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: 'RSSSF：正式19届超级杯决赛、双冠递补及2008非官方比赛', url: HISTORY_URL },
    { label: '奥地利超级杯沿革与赛事入口', url: AUSTRIA_SUPER_CUP_URL }
  ],
  notes: [
    '1986-2004共19届正式赛事，现已停办；按举办自然年建档，仅关联库内七队17冠9亚共26条荣誉，库外2冠10亚共12条名次留空，数据未补齐。不新增俱乐部、不自动关联球员奖杯。',
    '2008维也纳快速7-1霍恩属于非官方比赛，不创建正式届次，不计入快速的3次正式超级杯冠军。',
    '联赛冠军对杯赛冠军；1986、1987、1989、1992、1999、2003、2004为双冠，由杯赛亚军递补。1986快速、1989阿德米拉瓦克尔以递补身份夺冠；不据此反推联赛或杯赛冠军。',
    '2002联赛冠军FC Tirol Innsbruck未获次季参赛许可，由联赛亚军格拉茨风暴替补，决赛格拉茨AK3-0获胜，风暴只记亚军。',
    '萨尔茨堡1994、1995、1997三冠沿用库内既有历史分段，关联奥地利萨尔茨堡UID16046867，不转给红牛UID158。LASK1999亚军关联林茨竞技UID154，不归蓝白林茨。',
    '来源统称FC Tirol的六次亚军涉及因斯布鲁克不同历史阶段，保留来源名暂不关联，后续核实UID及球队沿革后补齐。FC Kärnten也不自动关联现代SK Austria Klagenfurt。',
    '每届两队、单场决胜，采用FINAL_ONLY，仅录冠亚军；点球决胜不重复记冠军。项目归国内三级杯赛，基础1/0.5乘奥地利默认国家质量系数0.5为0.5/0.25分，不作冠军分摊。'
  ]
};

export const AUSTRIA_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '152', name: '奥地利维也纳' },
  { uid: '155', name: '维也纳快速' },
  { uid: '16046867', name: '奥地利萨尔茨堡' },
  { uid: '156', name: '格拉茨风暴' },
  { uid: '154', name: '林茨竞技' },
  { uid: '16309710', name: '格拉茨AK' },
  { uid: '159', name: '里德' }
];

export const AUSTRIA_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  奥地利维也纳: [6, 2],
  维也纳快速: [3, 2],
  奥地利萨尔茨堡: [3, 0],
  格拉茨风暴: [3, 2],
  林茨竞技: [0, 1],
  格拉茨AK: [2, 1],
  里德: [0, 1]
};

const CLUB_NAMES: Record<string, string> = {
  'Austria Wien': '奥地利维也纳',
  Rapid: '维也纳快速',
  'Austria Salzburg': '奥地利萨尔茨堡',
  'Sturm Graz': '格拉茨风暴',
  'LASK Linz': '林茨竞技',
  'Grazer AK': '格拉茨AK',
  'SV Ried': '里德'
};

// 举办自然年、最终冠军、最终亚军、冠军视角比分；不将来源左列联赛冠军当作比赛胜者。
const FINAL_ROWS: Array<[number, string, string, string]> = [
  [1986, 'Rapid', 'Austria Wien', '3-1'],
  [1987, 'Rapid', 'FC Tirol', '2-1'],
  [1988, 'Rapid', 'Kremser SC', '1-1，点球3-1'],
  [1989, 'Admira/Wacker', 'FC Tirol', '1-1，点球3-0'],
  [1990, 'Austria Wien', 'FC Tirol', '5-1'],
  [1991, 'Austria Wien', 'Stockerau', '3-0'],
  [1992, 'Austria Wien', 'Admira/Wacker', '1-1，点球5-4'],
  [1993, 'Austria Wien', 'FC Tirol', '1-1，点球3-1'],
  [1994, 'Austria Salzburg', 'Austria Wien', '2-1'],
  [1995, 'Austria Salzburg', 'Rapid', '2-1'],
  [1996, 'Sturm Graz', 'Rapid', '1-0'],
  [1997, 'Austria Salzburg', 'Sturm Graz', '1-0'],
  [1998, 'Sturm Graz', 'SV Ried', '4-0'],
  [1999, 'Sturm Graz', 'LASK Linz', '1-1，点球5-4'],
  [2000, 'Grazer AK', 'FC Tirol', '2-0'],
  [2001, 'FC Kärnten', 'FC Tirol', '0-0，点球10-9'],
  [2002, 'Grazer AK', 'Sturm Graz', '3-0'],
  [2003, 'Austria Wien', 'FC Kärnten', '2-1'],
  [2004, 'Austria Wien', 'Grazer AK', '1-1，点球4-2']
];

export const AUSTRIA_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([year, champion, runnerUp, score]) => {
    const names = [champion, runnerUp];
    const labels = ['冠军', '亚军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP
    ];
    const missing = names.flatMap((name, index) =>
      CLUB_NAMES[name] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: AUSTRIA_SUPER_CUP_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: 2,
      host: null,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      externalUrl: HISTORY_URL,
      remark: [
        names
          .map((name, index) => `${labels[index]}${CLUB_NAMES[name] ?? name}（来源名${name}）`)
          .join('，') + '。',
        `决赛${score}。`,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        [1986, 1987, 1989, 1992, 1999, 2003, 2004].includes(year)
          ? '联赛及杯赛双冠，由杯赛亚军递补参赛。'
          : null,
        year === 2002
          ? '联赛冠军FC Tirol Innsbruck未获次季参赛许可，格拉茨风暴以联赛亚军身份替补；只记录本场最终冠亚军。'
          : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        CLUB_NAMES[name]
          ? [
              {
                placement: placements[index],
                clubName: CLUB_NAMES[name],
                remark: `来源名：${name}。`
              }
            ]
          : []
      )
    };
  }
);
