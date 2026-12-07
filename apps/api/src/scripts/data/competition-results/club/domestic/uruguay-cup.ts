import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const URUGUAY_CUP_CODE = 'URUGUAY_CUP';
export const URUGUAY_CUP_URL = 'https://en.wikipedia.org/wiki/Copa_Uruguay';

export const URUGUAY_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: URUGUAY_CUP_CODE,
  name: '乌拉圭杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-07',
  sources: [
    { label: 'AUF：乌拉圭杯官网', url: 'https://auf.org.uy/copaaufuruguay/' },
    { label: '乌拉圭杯沿革及历届决赛', url: URUGUAY_CUP_URL },
    {
      label: '2023届延期至2024年5月22日完赛',
      url: 'https://en.wikipedia.org/wiki/2023_Copa_Uruguay'
    },
    { label: '2026届赛制与决赛', url: 'https://en.wikipedia.org/wiki/2026_Copa_Uruguay' },
    {
      label: 'Soccerway：2026决赛国民3-0尤文图德，已完赛',
      url: 'https://www.soccerway.com/match/club-nacional-UaVu2MhA/juventud-UcloL6tq/?mid=p4NW99xp'
    }
  ],
  notes: [
    '2022创办的全国性杯赛，与1969 Torneo de Copa、乌甲阶段赛及乌拉圭超级杯分别建档。',
    '2022-2026五届，仅关联库内国民2024亚军、2026冠军和佩纳罗尔2025冠军三条；其他名次在备注保留，不新增俱乐部、不自动关联球员。',
    '2023届因罢工等因素延期至2024-05-22，仍以2023为届次和统计年份，不与2024届合并或折半。',
    '参赛数量采用包含前置阶段的届次口径：2022为76、2023为80、2024为58（全国阶段32）、2025为32、2026为44；2026含职业组小组赛，不将全史写成纯单场淘汰。',
    '国内一级杯赛，只取冠亚军，不将四强推定为季殿军；基础3/1.5乘乌拉圭默认系数0.5后为1.5/0.75分，不作频率或规模换算。'
  ]
};

export const URUGUAY_CUP_CLUBS: SeedClub[] = [
  { uid: '1921', name: '乌拉圭国民' },
  { uid: '1922', name: '佩纳罗尔' }
];

const finals = [
  { year: 2022, quantity: 76, champion: '防卫者竞技', runnerUp: '拉卢斯', result: '1-0' },
  {
    year: 2023,
    quantity: 80,
    champion: '防卫者竞技',
    runnerUp: '蒙得维的亚城',
    result: '2-2，点球4-2；决赛2024-05-22举行，仍归2023届'
  },
  {
    year: 2024,
    quantity: 58,
    champion: '防卫者竞技',
    runnerUp: '乌拉圭国民',
    result: '2-2，点球3-1；含前置阶段58队，全国阶段32队'
  },
  { year: 2025, quantity: 32, champion: '佩纳罗尔', runnerUp: '科洛尼亚广场', result: '2-0' },
  {
    year: 2026,
    quantity: 44,
    champion: '乌拉圭国民',
    runnerUp: '尤文图德',
    result: '3-0；决赛2026-12-05举行，含职业组小组赛及后续淘汰赛'
  }
];

export const URUGUAY_CUP_PATCHES: SeedCompetitionPatch[] = finals.map((final) => {
  const podium = [
    { placement: CompetitionStandingPlacement.CHAMPION, label: '冠军', name: final.champion },
    { placement: CompetitionStandingPlacement.RUNNER_UP, label: '亚军', name: final.runnerUp }
  ];
  const missing = podium.filter((row) => !URUGUAY_CUP_CLUBS.some((club) => club.name === row.name));
  return {
    competitionCode: URUGUAY_CUP_CODE,
    name: String(final.year),
    season: String(final.year),
    year: final.year,
    quantity: final.quantity,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championShare: null,
    championGroupKey: null,
    host: '乌拉圭，决赛在蒙得维的亚世纪球场举行',
    externalUrl: `https://en.wikipedia.org/wiki/${final.year}_Copa_Uruguay`,
    remark: `冠军${final.champion}，亚军${final.runnerUp}；决赛${final.result}。未入库球队对应名次留空：${missing.map((row) => `${row.label}${row.name}`).join('、')}。只取冠亚军，不推定季殿军。`,
    standings: podium.flatMap((row) =>
      URUGUAY_CUP_CLUBS.some((club) => club.name === row.name)
        ? [{ placement: row.placement, clubName: row.name }]
        : []
    )
  };
});
