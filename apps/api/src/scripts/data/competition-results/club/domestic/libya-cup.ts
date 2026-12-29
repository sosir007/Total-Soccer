import {
  LIBYA_EXPANSION_CLUB_SEEDS,
  LIBYA_EXPANSION_SOURCE_CLUBS
} from '../../../greece-libya-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const LIBYA_CUP_CODE = 'LIBYA_CUP';
export const LIBYA_CUP_URL = 'https://en.wikipedia.org/wiki/Libyan_Cup';
export const LIBYA_CUP_RSSSF_URL = 'https://www.rsssf.org/tablesl/libcuphist.html';
export const LIBYA_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: LIBYA_CUP_CODE,
  name: '利比亚杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-29',
  sources: [
    { label: '利比亚杯赛事页面；本轮连接超时，未作为逐届结果依据', url: LIBYA_CUP_URL },
    {
      label: 'RSSSF历届决赛及停办、判罚记录；汇总次数部分滞后，以逐届表为准',
      url: LIBYA_CUP_RSSSF_URL
    },
    { label: '1994原2-2后判国民2-0联合', url: 'https://www.rsssf.org/tablesl/lib94.html' },
    { label: '2000苏维赫利未出赛，判国民2-0获杯', url: 'https://www.rsssf.org/tablesl/lib00.html' },
    {
      label: '延期至2023-05-02的决赛；总表与逐年页标签不同，合并为同届',
      url: 'https://www.rsssf.org/tablesl/lib2022.html'
    },
    {
      label: '2025决赛国民3-0班加西国民，为国民第八冠',
      url: 'https://www.rsssf.org/tablesl/lib2025.html'
    },
    {
      label: '2026决赛国民1-0班加西国民，为国民第九冠',
      url: 'https://www.rsssf.org/tablesl/lib2026.html'
    }
  ],
  notes: [
    '2026-12-29按用户UID补入球队并关联已核名次；当前11队25冠21亚共46条、53.25分，本批新增35条。已有名次ID及全部球员关联保留，仍不自动关联球员。',
    '1976创办的利比亚全国主要淘汰制杯赛，1976至2026共26个已核授冠届次，52个明确冠亚军。关联利比亚28及非足联CAF，国内一级杯赛、现行，FINAL_ONLY只记冠亚军，无季殿军。',
    '1987与1987-88的班加西国民冠军为同一届，沿用RSSSF总表1987-88；延期决赛实际2023-05-02，沿用总表2022-23建档，不与逐年2022页面重复。其他届次保留来源自然年，2025和2026为两届独立决赛。',
    '1994原2-2后判的黎波里国民2-0联合；2000苏维赫利未出赛，判国民2-0获杯，保留明确授予的冠亚军。点球、加时及判罚只决定同届名次，不重复建档。',
    '停办及2014中止不补造荣誉；1989苏库尔被描述为因联赛亚军身份获授杯，但无完整赛事和足协裁定证据，暂不录。麦地那俱乐部页面所写1990冠军与RSSSF逐届表当年未办冲突，本批仅记1977冠军，保留缺口，不据地区赛或非洲优胜者杯参赛资格推定杯赛冠军。',
    '来源决赛行表优先于滞后汇总：班加西国民现3冠2亚，班加西新月1冠5亚，麦地那1冠3亚；不照抄部分俱乐部页面次数。国内一级杯赛基础冠亚3/1.5乘默认质量系数0.5为1.5/0.75分，无额外规模、频率或冠军分摊。未逐届核准参赛总数留空，不用决赛两队代替。'
  ]
};

export const LIBYA_CUP_CLUBS: SeedClub[] = [
  { uid: '5341592', name: '的黎波里联合', countryName: '利比亚' },
  ...LIBYA_EXPANSION_CLUB_SEEDS.filter((club) => !['5340976', '5341600'].includes(club.uid))
];
export const LIBYA_CUP_EXPECTED = { editions: 26, standings: 46 };
export const LIBYA_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  的黎波里联合: [7, 4],
  的黎波里阿赫利: [9, 0],
  班加西阿赫利: [3, 2],
  班加西胜利: [3, 0],
  阿尔塔哈迪: [0, 1],
  玛迪纳: [1, 3],
  阿斯威利: [0, 1],
  阿尔希拉: [1, 5],
  阿克达: [0, 4],
  奥林匹克阿扎维亚: [0, 1],
  的黎波里沙特: [1, 0]
};
export const LIBYA_CUP_EXPECTED_SCORES: Record<string, number> = {
  的黎波里联合: 13.5,
  的黎波里阿赫利: 13.5,
  班加西阿赫利: 6,
  班加西胜利: 4.5,
  阿尔塔哈迪: 0.75,
  玛迪纳: 3.75,
  阿斯威利: 0.75,
  阿尔希拉: 5.25,
  阿克达: 3,
  奥林匹克阿扎维亚: 0.75,
  的黎波里沙特: 1.5
};

// Preserve every known final even when both finalists are outside the club catalog.
export const LIBYA_CUP_FINALS: Array<[string, string, string, string]> = [
  ['1976', 'Al-Ahli Tripoli', 'Al-Akhdar', '2-0'],
  ['1977', 'Al-Madina', 'Al-Hilal Benghazi', '1-0'],
  ['1987-88', 'Al-Ahli Benghazi', 'Al-Ittihad Tripoli', '1-1，点球4-3'],
  ['1991', 'Al-Ahli Benghazi', 'Al-Tirsana', '1-0'],
  ['1992', 'Al-Ittihad Tripoli', 'Al-Jamarek', '1-0'],
  ['1994', 'Al-Ahli Tripoli', 'Al-Ittihad Tripoli', '判2-0，原赛果2-2'],
  ['1996', 'Al-Ahli Benghazi', 'Al-Ittihad Al-Asskary', '2-0'],
  ['1997', 'Al-Nasr Benghazi', 'Al-Yarmouk Janzur', '1-1，点球4-3'],
  ['1998', 'Al-Shat', 'Al-Hilal Benghazi', '1-1，点球4-2'],
  ['1999', 'Al-Ittihad Tripoli', 'Al-Tahaddi', '2-0'],
  ['2000', 'Al-Ahli Tripoli', 'Al-Swihli', '判2-0，比赛未进行'],
  ['2001', 'Al-Ahli Tripoli', 'Al-Madina', '2-1'],
  ['2002', 'Al-Hilal Benghazi', 'Al-Ittihad Tripoli', '1-0'],
  ['2003', 'Al-Nasr Benghazi', 'Al-Ittihad Tripoli', '3-2'],
  ['2004', 'Al-Ittihad Tripoli', 'Al-Hilal Benghazi', '0-0，点球8-7'],
  ['2005', 'Al-Ittihad Tripoli', 'Al-Akhdar', '3-0'],
  ['2006', 'Al-Ahli Tripoli', 'Al-Olympique Azzaweya', '2-1'],
  ['2007', 'Al-Ittihad Tripoli', 'Al-Akhdar', '1-0'],
  ['2008', 'Khaleej Sirte', 'Al-Madina', '1-0'],
  ['2009', 'Al-Ittihad Tripoli', 'Al-Tirsana', '加时2-2，点球3-2'],
  ['2010', 'Al-Nasr Benghazi', 'Al-Madina', '2-1'],
  ['2016', 'Al-Ahli Tripoli', 'Al-Hilal Benghazi', '1-0'],
  ['2018', 'Al-Ittihad Tripoli', 'Al-Hilal Benghazi', '加时2-0'],
  ['2022-23', 'Al-Ahli Tripoli', 'Al-Akhdar', '3-0'],
  ['2025', 'Al-Ahli Tripoli', 'Al-Ahli Benghazi', '3-0'],
  ['2026', 'Al-Ahli Tripoli', 'Al-Ahli Benghazi', '1-0']
];

const SOURCE_NAMES: Record<string, string> = {
  'Al-Ittihad Tripoli': '的黎波里联合',
  'Al-Ahli Tripoli': '的黎波里国民',
  'Al-Ahli Benghazi': '班加西国民',
  'Al-Nasr Benghazi': '班加西胜利',
  'Al-Hilal Benghazi': '班加西新月',
  'Al-Madina': '的黎波里麦地那',
  'Al-Shat': '的黎波里沙特',
  'Khaleej Sirte': '苏尔特海湾',
  'Al-Akhdar': '贝达阿赫达尔',
  'Al-Tirsana': '的黎波里兵工厂',
  'Al-Tahaddi': '班加西挑战',
  'Al-Swihli': '米苏拉塔苏维赫利',
  'Al-Olympique Azzaweya': '扎维耶奥林匹克',
  'Al-Ittihad Al-Asskary': '军队联合',
  'Al-Jamarek': '海关',
  'Al-Yarmouk Janzur': '詹祖尔雅尔穆克',
  ...LIBYA_EXPANSION_SOURCE_CLUBS
};
const knownNames = new Set(LIBYA_CUP_CLUBS.map((club) => club.name));
const SPECIAL_NOTES: Record<string, string> = {
  '1987-88': '部分来源写1987，按RSSSF总表保留1987-88，同一届点球决赛不另建1987或1988自然年荣誉。',
  '1994': '原赛果2-2，最终判的黎波里国民2-0获胜，联合仍记亚军，不把原比分当未决或并列冠军。',
  '2000': '苏维赫利未参加决赛，判国民2-0获杯，保留明确冠亚军；未实际进行，不虚构比赛。',
  '2022-23':
    '决赛实际2023-05-02：Al-Ahli Tripoli 3-0 Al-Akhdar。沿用RSSSF总表2022-23标签，逐年2022页面记载同一赛事，不重复建档。',
  '2025': '2025-12-04在埃及开罗国际体育场决赛，国民3-0班加西国民，明确庆祝第八冠。',
  '2026': '2026-06-09在埃及开罗国际体育场决赛，国民1-0班加西国民，明确庆祝第九冠；独立于2025届。'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const LIBYA_CUP_PATCHES: SeedCompetitionPatch[] = LIBYA_CUP_FINALS.map(
  ([season, champion, runnerUp, result]) => {
    const names = [champion, runnerUp];
    const year = season.length === 4 ? Number(season) : Number(season.slice(0, 4)) + 1;
    const missing = names.flatMap((name, index) =>
      !knownNames.has(SOURCE_NAMES[name])
        ? [`${labels[index]}${SOURCE_NAMES[name]}（${name}）`]
        : []
    );
    return {
      competitionCode: LIBYA_CUP_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: year >= 2025 ? '埃及，开罗国际体育场' : '利比亚',
      externalUrl:
        season === '2022-23'
          ? 'https://www.rsssf.org/tablesl/lib2022.html'
          : year >= 2025
            ? `https://www.rsssf.org/tablesl/lib${year}.html`
            : LIBYA_CUP_RSSSF_URL,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      includeInStats: true,
      championGroupKey: null,
      championShare: null,
      remark: [
        `冠军${SOURCE_NAMES[champion]}（${champion}），亚军${SOURCE_NAMES[runnerUp]}（${runnerUp}）。决赛：${champion} ${result} ${runnerUp}。`,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        '仅最终冠亚军，不推定季殿军；加时、点球及判罚均只计一届。',
        SPECIAL_NOTES[season]
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        name && knownNames.has(SOURCE_NAMES[name])
          ? [
              {
                placement: placements[index],
                clubName: SOURCE_NAMES[name],
                remark:
                  name === 'Al-Ittihad Tripoli'
                    ? `全国杯赛最终${labels[index]}；来源球队Al-Ittihad (Tripoli)，非军队联合或其他同名俱乐部。`
                    : `来源队名${name}；全国最终${labels[index]}，不与其他城市同名队混同。`
              }
            ]
          : []
      )
    };
  }
);
