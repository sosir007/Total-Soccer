import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const ASIAN_SUPER_CUP_CODE = 'AFC_SUPER_CUP';
export const ASIAN_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Asian_Super_Cup';
const RSSSF_URL = 'https://www.rsssf.org/tablesa/assup.html';

export const ASIAN_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: ASIAN_SUPER_CUP_CODE,
  name: '亚洲超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'confederation',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: 'RSSSF：亚洲超级杯历届冠军、决赛比分和参赛队', url: RSSSF_URL },
    { label: '亚洲超级杯赛事沿革和届次入口', url: ASIAN_SUPER_CUP_URL }
  ],
  notes: [
    '亚足联主办的洲际超级杯，由亚洲冠军俱乐部赛事冠军与亚洲优胜者杯冠军参加，1995至2002共8届，2002年后停办。',
    '本批完整录入8届16条冠亚军，全部参赛球队均已关联当前库内俱乐部；与亚洲冠军俱乐部赛事、亚洲优胜者杯独立建档，不把超级杯冠军重复并入原赛事。',
    '项目按俱乐部洲际四级杯赛处理，亚足联系数0.6，基础冠亚军2/1分，实际为1.2/0.6分；每届两回合，未设置季军或殿军。2002年水原三星与利雅得新月总比分1-1，水原点球4-2夺冠。'
  ]
};

export const ASIAN_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '1197', name: '横滨飞翼', countryName: '日本' },
  { uid: '200373', name: '城南FC', countryName: '韩国' },
  { uid: '1184', name: '湘南比马', countryName: '日本' },
  { uid: '102852', name: '利雅得新月', countryName: '沙特阿拉伯' },
  { uid: '106818', name: '浦项制铁', countryName: '韩国' },
  { uid: '102862', name: '利雅得胜利', countryName: '沙特阿拉伯' },
  { uid: '1188', name: '磐田喜悦', countryName: '日本' },
  { uid: '106063', name: '吉达联合', countryName: '沙特阿拉伯' },
  { uid: '1194', name: '清水心跳', countryName: '日本' },
  { uid: '106813', name: '水原三星蓝翼', countryName: '韩国' },
  { uid: '1535', name: '利雅得青年', countryName: '沙特阿拉伯' },
  { uid: '9000000005', name: '泰国农民银行', countryName: '泰国' }
];

export const ASIAN_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  横滨飞翼: [1, 0],
  城南FC: [1, 0],
  湘南比马: [0, 1],
  利雅得新月: [2, 1],
  浦项制铁: [0, 2],
  利雅得胜利: [1, 0],
  磐田喜悦: [1, 0],
  吉达联合: [0, 1],
  清水心跳: [0, 1],
  水原三星蓝翼: [2, 0],
  利雅得青年: [0, 1],
  泰国农民银行: [0, 1]
};

const CLUB_NAMES: Record<string, string> = {
  'Yokohama Flügels': '横滨飞翼',
  'Ilhwa Chunma': '城南FC',
  'Bellmare Hiratsuka': '湘南比马',
  'Al-Hilal': '利雅得新月',
  'Pohang Steelers': '浦项制铁',
  'Al-Nasr': '利雅得胜利',
  'Jubilo Iwata': '磐田喜悦',
  'Al-Ittihad': '吉达联合',
  'Shimizu S-Pulse': '清水心跳',
  'Suwon Samsung Bluewings': '水原三星蓝翼',
  'Al-Shabab': '利雅得青年',
  'Thai Farmers Bank': '泰国农民银行'
};

type FinalRow = {
  year: number;
  champion: string;
  runnerUp: string;
  score: string;
  note?: string;
};

const FINAL_ROWS: FinalRow[] = [
  { year: 1995, champion: 'Yokohama Flügels', runnerUp: 'Thai Farmers Bank', score: '总比分4-3' },
  { year: 1996, champion: 'Ilhwa Chunma', runnerUp: 'Bellmare Hiratsuka', score: '总比分6-3' },
  { year: 1997, champion: 'Al-Hilal', runnerUp: 'Pohang Steelers', score: '总比分2-1' },
  {
    year: 1998,
    champion: 'Al-Nasr',
    runnerUp: 'Pohang Steelers',
    score: '总比分1-1，凭客场进球夺冠'
  },
  {
    year: 1999,
    champion: 'Jubilo Iwata',
    runnerUp: 'Al-Ittihad',
    score: '总比分2-2，凭客场进球夺冠'
  },
  { year: 2000, champion: 'Al-Hilal', runnerUp: 'Shimizu S-Pulse', score: '总比分3-2' },
  {
    year: 2001,
    champion: 'Suwon Samsung Bluewings',
    runnerUp: 'Al-Shabab',
    score: '总比分4-3'
  },
  {
    year: 2002,
    champion: 'Suwon Samsung Bluewings',
    runnerUp: 'Al-Hilal',
    score: '总比分1-1，点球4-2',
    note: '第二回合水原三星0-1利雅得新月，水原点球4-2获胜。'
  }
];

export const ASIAN_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map((row) => {
  const names = [row.champion, row.runnerUp];
  const placements = [
    CompetitionStandingPlacement.CHAMPION,
    CompetitionStandingPlacement.RUNNER_UP
  ];
  return {
    competitionCode: ASIAN_SUPER_CUP_CODE,
    name: String(row.year),
    season: String(row.year),
    year: row.year,
    quantity: 2,
    host: null,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: `https://www.rsssf.org/tablesa/ascup${String(row.year).slice(-2)}.html#sc`,
    remark: [
      `冠军${CLUB_NAMES[row.champion]}（来源名${row.champion}），亚军${CLUB_NAMES[row.runnerUp]}（来源名${row.runnerUp}）。`,
      `决赛${row.score}。`,
      row.note,
      '洲际四级杯赛，亚足联系数0.6，冠亚军1.2/0.6分。'
    ]
      .filter(Boolean)
      .join(' '),
    standings: names.map((name, index) => ({
      placement: placements[index],
      clubName: CLUB_NAMES[name],
      remark: `亚洲超级杯${index === 0 ? '冠军' : '亚军'}；来源名${name}。`
    }))
  };
});
