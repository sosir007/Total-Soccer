import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CAMPEONATO_PARANAENSE_CODE = 'CAMPEONATO_PARANAENSE';
export const CAMPEONATO_PARANAENSE_URL = 'https://en.wikipedia.org/wiki/Campeonato_Paranaense';

export const CAMPEONATO_PARANAENSE_METADATA: CompetitionDataMetadata = {
  competitionCode: CAMPEONATO_PARANAENSE_CODE,
  name: '巴拉纳州锦标赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-11-30',
  sources: [
    { label: '巴拉纳州锦标赛历届冠亚军', url: CAMPEONATO_PARANAENSE_URL },
    {
      label: 'UOL 贾尔马·桑托斯传记：1968 亚军、1970 冠军',
      url: 'https://copadomundo.uol.com.br/2010/selecoes/brasil/idolos/djalma-santos/'
    },
    {
      label: '1969 巴拉纳州完整积分表：巴拉纳竞技第五，不补季军',
      url: 'https://arquivosfutebolbrasil.com.br/blog/2020/01/03/campeonato-paranaense-1969/'
    }
  ],
  notes: [
    '巴西巴拉纳州顶级联赛，复用项目州级联赛的国内二级联赛映射；并非巴西全国第二级联赛。',
    '基础冠亚季分 2 / 0.8 / 0.5，巴西系数 0.75；无频率或规模换算。',
    '本批仅为贾尔马·桑托斯补巴拉纳竞技 1968 亚军、1970 冠军。其他球队和年份留空，数据不完整。',
    '1968 冠军、1970 亚军均为科里蒂巴，本批不创建库外俱乐部。'
  ]
};

export const CAMPEONATO_PARANAENSE_PATCHES: SeedCompetitionPatch[] = [
  {
    competitionCode: CAMPEONATO_PARANAENSE_CODE,
    name: '1968',
    season: '1968',
    year: 1968,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    externalUrl: CAMPEONATO_PARANAENSE_URL,
    remark: '巴拉纳州顶级联赛；本批仅录巴拉纳竞技亚军。冠军科里蒂巴未入库，其他名次待补。',
    standings: [
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        standingOrder: 1,
        clubName: '巴拉纳竞技'
      }
    ]
  },
  {
    competitionCode: CAMPEONATO_PARANAENSE_CODE,
    name: '1970',
    season: '1970',
    year: 1970,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    externalUrl: CAMPEONATO_PARANAENSE_URL,
    remark: '巴拉纳州顶级联赛；本批仅录巴拉纳竞技冠军。亚军科里蒂巴未入库，其他名次待补。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        standingOrder: 1,
        clubName: '巴拉纳竞技'
      }
    ]
  }
];
