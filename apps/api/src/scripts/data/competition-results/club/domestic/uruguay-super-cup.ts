import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const URUGUAY_SUPER_CUP_CODE = 'URUGUAY_SUPER_CUP';
export const URUGUAY_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Supercopa_Uruguaya';

export const URUGUAY_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: URUGUAY_SUPER_CUP_CODE,
  name: '乌拉圭超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-07',
  sources: [
    { label: '乌拉圭超级杯沿革、资格及历届结果', url: URUGUAY_SUPER_CUP_URL },
    {
      label: 'ESPN：历届冠亚军及比分汇总，更新至2026',
      url: 'https://www.espn.com.uy/futbol/uruguay/nota/_/id/11542611/el-historial-de-campeones-de-la-supercopa-uruguaya'
    },
    {
      label: '2022：科洛尼亚广场以2021开幕赛冠军身份参赛',
      url: 'https://en.wikipedia.org/wiki/2022_Supercopa_Uruguaya'
    },
    {
      label: '2026：佩纳罗尔点球4-2国民',
      url: 'https://en.wikipedia.org/wiki/2026_Supercopa_Uruguaya'
    }
  ],
  notes: [
    '2018创办，AUF主办的现行年度单场超级杯，通常由上季乌甲总冠军与中间赛冠军参赛；双冠时由中间赛亚军递补，不把乌拉圭杯冠军资格计划写为历届已实施规则。',
    '2022届因2021中间赛未举办，由开幕赛冠军科洛尼亚广场对阵总冠军佩纳罗尔；参赛不等于获得另一项赛事冠军。',
    '2018-2026九届，仅关联库内两队12条：国民3冠4亚、佩纳罗尔3冠2亚；库外名次留空并在届次备注保留结果，不新增俱乐部、不自动关联球员。',
    '以超级杯自身年份建届次，不因参赛资格来自上赛季而回填至上年；每届两队，只录冠亚军，不推定季殿军。',
    '项目国内三级杯赛口径，基础冠军1分、亚军0.5分乘乌拉圭默认国家系数0.5，实际0.5/0.25分；不作频率、规模或冠军分摊。与乌甲、乌拉圭杯、历史Liguilla及现行Copa de la Liga AUF独立。'
  ]
};

export const URUGUAY_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '1921', name: '乌拉圭国民' },
  { uid: '1922', name: '佩纳罗尔' }
];

const CENTENARIO = '乌拉圭，蒙得维的亚世纪球场';
const MALDONADO = '乌拉圭，马尔多纳多多明戈·布尔格尼奥球场';
const finals: Array<
  [year: number, champion: string, runnerUp: string, result: string, host: string]
> = [
  [2018, '佩纳罗尔', '乌拉圭国民', '3-1', CENTENARIO],
  [2019, '乌拉圭国民', '佩纳罗尔', '1-1，点球4-3', CENTENARIO],
  [2020, '蒙得维的亚利物浦', '乌拉圭国民', '加时4-2', MALDONADO],
  [2021, '乌拉圭国民', '蒙得维的亚流浪者', '2-0', CENTENARIO],
  [2022, '佩纳罗尔', '科洛尼亚广场', '加时1-0', MALDONADO],
  [2023, '蒙得维的亚利物浦', '乌拉圭国民', '1-0', CENTENARIO],
  [2024, '蒙得维的亚利物浦', '防卫者竞技', '1-0', '乌拉圭，蒙得维的亚阿尔弗雷多·维克托·比埃拉球场'],
  [2025, '乌拉圭国民', '佩纳罗尔', '2-1', CENTENARIO],
  [2026, '佩纳罗尔', '乌拉圭国民', '加时0-0，点球4-2', CENTENARIO]
];

export const URUGUAY_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = finals.map(
  ([year, champion, runnerUp, result, host]) => {
    const podium = [
      { placement: CompetitionStandingPlacement.CHAMPION, label: '冠军', name: champion },
      { placement: CompetitionStandingPlacement.RUNNER_UP, label: '亚军', name: runnerUp }
    ];
    const missing = podium.filter(
      (row) => !URUGUAY_SUPER_CUP_CLUBS.some((club) => club.name === row.name)
    );
    return {
      competitionCode: URUGUAY_SUPER_CUP_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: 2,
      host,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championShare: null,
      championGroupKey: null,
      externalUrl: `https://en.wikipedia.org/wiki/${year}_Supercopa_Uruguaya`,
      remark: [
        `冠军${champion}，亚军${runnerUp}；决赛${result}。`,
        missing.length
          ? `未入库球队对应名次留空：${missing.map((row) => `${row.label}${row.name}`).join('、')}。`
          : null,
        year === 2022
          ? '2021中间赛未举办，科洛尼亚广场以开幕赛冠军身份参赛；不推定其获得中间赛冠军。'
          : null,
        year === 2026
          ? '2026-02-01举行，国民凭2025乌甲总冠军、佩纳罗尔凭2025中间赛冠军参赛，归2026届。'
          : null,
        '单场决胜，只录冠亚军，不推定季殿军。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: podium.flatMap((row) =>
        URUGUAY_SUPER_CUP_CLUBS.some((club) => club.name === row.name)
          ? [{ placement: row.placement, clubName: row.name }]
          : []
      )
    };
  }
);
