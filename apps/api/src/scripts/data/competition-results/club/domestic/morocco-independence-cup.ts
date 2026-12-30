import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const MOROCCO_INDEPENDENCE_CUP_CODE = 'MOROCCO_INDEPENDENCE_CUP';
export const MOROCCO_INDEPENDENCE_CUP_URL =
  'https://en.wikipedia.org/wiki/Independence_Cup_(Morocco)';
export const MOROCCO_INDEPENDENCE_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: MOROCCO_INDEPENDENCE_CUP_CODE,
  name: '摩洛哥独立杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '用户提供的1956独立杯页面及决赛记录', url: MOROCCO_INDEPENDENCE_CUP_URL },
    {
      label: '法文独立杯资料交叉核对',
      url: 'https://fr.wikipedia.org/wiki/Coupe_de_l%27Ind%C3%A9pendance_du_Maroc'
    },
    {
      label: 'Zamane历史文章：维达德夺冠及联赛分级背景',
      url: 'https://zamane.ma/le-football-a-laube-de-lindependance/'
    }
  ],
  notes: [
    '按用户确认，仅展示、不计分，赛事及唯一1956届includeInStats=false。单届独立纪念赛事，状态已停办，与精英杯、王座杯、超级杯及全国联赛独立，不重复授予联赛荣誉。',
    '维基英法文均记1956-04-07维达德2-0 ASTP Morocco（AS Travaux Publics）；历史文章也记维达德夺冠，但对参赛范围及联赛分级作用描述不同，原始足协档案未成功读取，dataComplete=false，保留来源差异。',
    '只关联现有维达德UID1201001冠军一条，0分；亚军尚未入库，只保留原名来源，不新建球队，不自动关联球员，不增加球队冠军数、奖杯数或计分排名。',
    '页面称所有足协球队参加，同时列四队阶段，实际赛事总规模未核准，quantity留空，不从四强名单反推总参赛数。'
  ]
};

export const MOROCCO_INDEPENDENCE_CUP_PATCHES: SeedCompetitionPatch[] = [
  {
    competitionCode: MOROCCO_INDEPENDENCE_CUP_CODE,
    name: '1956',
    season: '1956',
    year: 1956,
    quantity: null,
    host: '摩洛哥，拉巴特Belvedere Stadium',
    externalUrl: MOROCCO_INDEPENDENCE_CUP_URL,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    includeInStats: false,
    championShare: null,
    championGroupKey: null,
    remark:
      '1956年独立纪念赛事，仅展示、不计分。按英法文页面决赛1956-04-07：Wydad AC 2-0 ASTP Morocco（AS Travaux Publics）。维达德冠军关联现有俱乐部；亚军库外，仅保留来源。历史文章对参赛及联赛分级背景的记述不同，规模和赛事性质保留待核说明。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '卡萨布兰卡维达德',
        remark: 'Wydad AC，1956独立杯冠军，仅展示0分，不计入球队冠军数、奖杯数或排名。'
      }
    ]
  }
];
