import {
  GREECE_EXPANSION_CLUB_SEEDS,
  GREECE_EXPANSION_SOURCE_CLUBS
} from '../../../greece-libya-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const GREECE_SUPER_CUP_CODE = 'GREECE_SUPER_CUP';
export const GREECE_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Greek_Super_Cup';
export const GREECE_SUPER_CUP_FINALS_URL = 'https://www.rsssf.org/tablesg/grksupcuphist.html';
export const GREECE_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: GREECE_SUPER_CUP_CODE,
  name: '希腊超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-29',
  sources: [
    { label: '历届比赛及友谊与团结杯沿革', url: GREECE_SUPER_CUP_URL },
    { label: 'RSSSF超级杯历届赛果，与1990联赛杯区分', url: GREECE_SUPER_CUP_FINALS_URL },
    {
      label: '希腊足协确认1980首届及恢复举办前的冠军累计',
      url: 'https://www.epo.gr/el/arthra/betsson-super-cup-ixeres-oti'
    },
    {
      label: '2025届延期至2026-01-03，奥林匹亚科斯加时3-0 OFI',
      url: 'https://www.epo.gr/en/node/32618'
    },
    {
      label: '2026-08-12 OFI 2-2 AEK、点球5-4，首次夺冠',
      url: 'https://www.epo.gr/el/arthra/superbet-super-cup-o-ofi-egrapse-istoria'
    },
    { label: '2025届命名与延期说明', url: 'https://en.wikipedia.org/wiki/2025_Greek_Super_Cup' }
  ],
  notes: [
    '2026-12-29按用户UID补入球队并关联已核名次；当前6队11冠11亚共22条、8.25分，本批新增6条。已有名次ID及全部球员关联保留，仍不自动关联球员。',
    '按用户确认纳入1980年体育记者协会PSAT首届，希腊足协历史介绍将其计入冠军累计；1987年起足协主办的友谊与团结杯及现代超级杯统一，共11个已举办届次。1948、1963、1970、1971、1976非正式前身和1990联赛杯不并入，停办、取消及双冠未赛不授杯。',
    '2025届实际于2026-01-03举行，name/season/year仍为2025，奥林匹亚科斯加时3-0 OFI；2026届于2026-08-12举行，OFI常规时间2-2后点球5-4胜AEK。两届分别记录，不因在同一自然年举办而合并、重复或折半。',
    '恢复后双冠由希腊杯亚军递补，2025 OFI以杯赛亚军资格参赛；不能据此反推OFI是当届希腊杯冠军。1989及1996加时后点球只计一届，2026按足协战报为常规时间平局后直接点球。',
    '希腊772、欧足联、国内三级杯赛、现行，FINAL_ONLY只计冠亚军。每届两队，基础1/0.5乘默认质量系数0.5为实际0.5/0.25分，无额外频率、规模或冠军分摊。2027未举办不预录，dataComplete=true。'
  ]
};

export const GREECE_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '981', name: '奥林匹亚科斯', countryName: '希腊' },
  { uid: '983', name: '帕纳辛奈科斯', countryName: '希腊' },
  { uid: '967', name: '雅典AEK', countryName: '希腊' },
  ...GREECE_EXPANSION_CLUB_SEEDS.filter((club) => ['978', '980', '2000126219'].includes(club.uid))
];
export const GREECE_SUPER_CUP_EXPECTED = { editions: 11, standings: 22 };
export const GREECE_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  奥林匹亚科斯: [5, 0],
  帕纳辛奈科斯: [3, 2],
  雅典AEK: [2, 4],
  拉里萨: [0, 2],
  OFI克里特: [1, 2],
  卡斯托里亚: [0, 1]
};
export const GREECE_SUPER_CUP_EXPECTED_SCORES: Record<string, number> = {
  奥林匹亚科斯: 2.5,
  帕纳辛奈科斯: 2,
  雅典AEK: 2,
  拉里萨: 0.5,
  OFI克里特: 1,
  卡斯托里亚: 0.25
};

// Edition year is independent of the match date: the 2025 final was postponed to January 2026.
const FINALS: Array<[number, string, string, string, string, string]> = [
  [1980, '1980-05-29', 'Olympiacos', 'Kastoria', '4-3', '希腊，比雷埃夫斯，卡拉伊斯卡基斯体育场'],
  [1987, '1987-08-29', 'Olympiacos', 'OFI', '1-0', '希腊，雅典，奥林匹克体育场'],
  [1988, '1988-08-24', 'Panathinaikos', 'AEL', '3-1', '希腊，雅典，奥林匹克体育场'],
  [
    1989,
    '1989-08-30',
    'AEK Athens',
    'Panathinaikos',
    '加时后1-1，AEK点球6-5胜',
    '希腊，雅典，奥林匹克体育场'
  ],
  [1992, '1992-08-29', 'Olympiacos', 'AEK Athens', '3-1', '希腊，雅典，奥林匹克体育场'],
  [1993, '1993-08-18', 'Panathinaikos', 'AEK Athens', '1-0', '希腊，雅典，奥林匹克体育场'],
  [1994, '1994-08-17', 'Panathinaikos', 'AEK Athens', '3-0', '希腊，雅典，奥林匹克体育场'],
  [
    1996,
    '1996-08-11',
    'AEK Athens',
    'Panathinaikos',
    '加时后1-1，AEK点球9-8胜',
    '希腊，比雷埃夫斯，卡拉伊斯卡基斯体育场'
  ],
  [2007, '2007-10-31', 'Olympiacos', 'AEL', '1-0', '希腊，比雷埃夫斯，卡拉伊斯卡基斯体育场'],
  [
    2025,
    '2026-01-03',
    'Olympiacos',
    'OFI',
    '常规时间0-0，加时3-0',
    '希腊，伊拉克利翁，潘克里蒂奥体育场'
  ],
  [
    2026,
    '2026-08-12',
    'OFI',
    'AEK Athens',
    '常规时间2-2，OFI点球5-4胜',
    '希腊，伊拉克利翁，潘克里蒂奥体育场'
  ]
];
const SOURCE_CLUBS: Record<string, string> = {
  Olympiacos: '奥林匹亚科斯',
  Panathinaikos: '帕纳辛奈科斯',
  'AEK Athens': '雅典AEK',
  ...GREECE_EXPANSION_SOURCE_CLUBS
};
const SOURCE_NAMES: Record<string, string> = {
  ...SOURCE_CLUBS,
  'AEK Athens': '雅典AEK',
  OFI: 'OFI克里特',
  AEL: '拉里萨',
  Kastoria: '卡斯托里亚',
  ...GREECE_EXPANSION_SOURCE_CLUBS
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const GREECE_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = FINALS.map(
  ([year, date, champion, runnerUp, score, host]) => {
    const names = [champion, runnerUp];
    const missing = names.flatMap((name, index) =>
      SOURCE_CLUBS[name] ? [] : [`${labels[index]}${SOURCE_NAMES[name]}（${name}）`]
    );
    return {
      competitionCode: GREECE_SUPER_CUP_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: 2,
      host,
      externalUrl:
        year === 2025
          ? 'https://en.wikipedia.org/wiki/2025_Greek_Super_Cup'
          : year === 2026
            ? 'https://www.epo.gr/el/arthra/superbet-super-cup-o-ofi-egrapse-istoria'
            : GREECE_SUPER_CUP_FINALS_URL,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championShare: null,
      championGroupKey: null,
      remark: [
        names.map((name, index) => `${labels[index]}${SOURCE_NAMES[name]}（${name}）`).join('，') +
          '。',
        `比赛日期${date}；决赛结果（冠军视角）：${score}。`,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        year === 1980
          ? 'PSAT组织的首届，希腊足协历史介绍认可并计入累计；按用户确认纳入，1987起足协主办。'
          : null,
        year === 2025
          ? '2025届延期至2026-01-03，仍归2025，保留2025届次名与年份；奥林匹亚科斯双冠，由希腊杯亚军OFI递补参赛。来源足协战报：https://www.epo.gr/en/node/32618。'
          : null,
        year === 2026
          ? '独立于延期举行的2025届；常规时间2-2后直接点球，OFI5-4获胜取得首冠，无加时，不预录2027。'
          : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        SOURCE_CLUBS[name]
          ? [
              {
                placement: placements[index],
                clubName: SOURCE_CLUBS[name],
                remark: `超级杯${labels[index]}；来源名${name}；所属届次${year}。`
              }
            ]
          : []
      )
    };
  }
);
