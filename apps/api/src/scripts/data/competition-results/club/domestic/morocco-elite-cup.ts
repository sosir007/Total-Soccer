import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import { expansionAliases, syncExpansionSources } from '../../../club-expansion-sources.js';
import type { SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const MOROCCO_ELITE_CUP_CODE = 'MOROCCO_ELITE_CUP';
export const MOROCCO_ELITE_CUP_URL = 'https://en.wikipedia.org/wiki/Moroccan_Elite_Cup';
export const MOROCCO_ELITE_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: MOROCCO_ELITE_CUP_CODE,
  name: '摩洛哥精英杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    {
      label: '用户提供的历史精英杯页面；仅按页面归档，未获完整独立佐证',
      url: MOROCCO_ELITE_CUP_URL
    },
    {
      label: '维达德球队荣誉栏，列历史精英杯四次冠军',
      url: 'https://en.wikipedia.org/wiki/Wydad_AC'
    }
  ],
  notes: [
    '按用户确认仅展示、不计分；赛事和全部届次includeInStats=false，状态已停办。与2024年创办的Excellence Cup卓越杯独立，不混同。',
    '本批保留页面所列1944-45、1945-46、1946-47、1947-48、1951-52、1955-56六个成年赛候选届次，关联维达德四次冠军，仅展示；其余八个冠亚军为库外球队，仅保留来源，不新建球队、不自动关联球员。',
    '1948-49在页面脚注明确标为U14，排除出成年俱乐部荣誉，不授予维达德亚军；在赛事说明保留这一排除理由。',
    '1946-47页面为16队赛制，与概述四队邀请赛不同；六届的赛事连续性及成年资格尚缺完整独立佐证，保留为来源档案，dataComplete=false，不按正式全国杯赛计分。',
    '1951-52页内实际决赛1951-08-26；1955-56实际决赛1956-01-29。所属赛季与实际比赛日期分开，避免重复建档，年字段统一为所属赛季结束年。'
  ]
};

export const MOROCCO_ELITE_CUP_FINALS = [
  ['1944-45', 'Wydad AC', 'Racing AC', '2-1', '1945-04-02'],
  ['1945-46', 'US Marocaine', 'AS Saint-Eugène', '1-0', '1946-04-22'],
  ['1946-47', 'US Marocaine', 'USA Casablanca', '5-1', '1947-09-07'],
  ['1947-48', 'Wydad AC', 'Racing AC', '7-1', '1948-03-29'],
  ['1951-52', 'Wydad AC', 'Racing AC', '1-0', '1951-08-26'],
  ['1955-56', 'Wydad AC', 'Fath US', '1-0', '1956-01-29']
] as const;

export const MOROCCO_ELITE_CUP_PATCHES: SeedCompetitionPatch[] = MOROCCO_ELITE_CUP_FINALS.map(
  ([season, champion, runnerUp, score, playedAt]) => ({
    competitionCode: MOROCCO_ELITE_CUP_CODE,
    name: season,
    season,
    year: Number(season.slice(0, 4)) + 1,
    quantity: null,
    host: season === '1955-56' ? '摩洛哥，拉巴特' : '摩洛哥，卡萨布兰卡',
    externalUrl: MOROCCO_ELITE_CUP_URL,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    includeInStats: false,
    championShare: null,
    championGroupKey: null,
    remark: [
      '按所引历史页面归档，仅展示、不计分，未作完整独立认证。',
      '冠军' +
        champion +
        '以' +
        score +
        '胜亚军' +
        runnerUp +
        '；页面所列实际决赛日期' +
        playedAt +
        '。',
      '保留所属赛季' + season + '，不另建实际比赛年份。',
      season === '1946-47'
        ? '本届页面为16队赛制，与概述四队制不一致，赛事连续性及成年资格仍待补证。'
        : null,
      '库外队名只保留来源，不新建或自动合并球队。'
    ]
      .filter(Boolean)
      .join(' '),
    standings: [
      ...(expansionAliases('摩洛哥')[runnerUp]
        ? [
            {
              placement: CompetitionStandingPlacement.RUNNER_UP,
              clubName: expansionAliases('摩洛哥')[runnerUp],
              remark: '历史精英杯，仅展示0分。'
            }
          ]
        : []),
      ...(champion === 'Wydad AC'
        ? [
            {
              placement: CompetitionStandingPlacement.CHAMPION,
              clubName: '卡萨布兰卡维达德',
              remark: '来源Wydad AC；历史精英杯仅展示，0分，不计入冠军数或奖杯数。'
            }
          ]
        : [])
    ]
  })
);

syncExpansionSources({ patches: MOROCCO_ELITE_CUP_PATCHES, metadata: MOROCCO_ELITE_CUP_METADATA });
