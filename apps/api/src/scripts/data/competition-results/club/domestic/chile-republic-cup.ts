import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CHILE_REPUBLIC_CUP_CODE = 'CHILE_REPUBLIC_CUP';
export const CHILE_REPUBLIC_CUP_URL = 'https://en.wikipedia.org/wiki/1983_Copa_Rep%C3%BAblica';
export const CHILE_REPUBLIC_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: CHILE_REPUBLIC_CUP_CODE,
  name: '智利共和国杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-29',
  sources: [
    { label: '1983共和国杯赛程、决赛及与智利杯的区别', url: CHILE_REPUBLIC_CUP_URL },
    {
      label: '西语赛事历史：ACF主办、唯一一届、22队及保级规则',
      url: 'https://es.wikipedia.org/wiki/Copa_de_la_Rep%C3%BAblica_(Chile)'
    },
    {
      label: 'RSSSF智利1983：共和国杯独立赛果及联赛奖励积分',
      url: 'https://www.rsssf.org/tablesc/chile83.html'
    }
  ],
  notes: [
    'ACF（智利职业足协前身）主办的正式国内杯赛，仅1983赛季一届，22支甲级球队参赛；实际于1984年1月至3月举行，1984-03-07决赛天主教大学1-0纳瓦尔。按所属赛季保留name/season/year为1983，不另建1984届。',
    '与1983 Copa Polla Gol（智利杯）及1984智利杯独立，不能将天主教大学的两项1983赛季杯赛冠军合并或重复计入智利杯。',
    '采用国内二级杯赛CLUB_DOMESTIC_LEVEL_2_CUP，二级为项目计分权重；基础冠亚2/1乘智利默认质量系数0.5，实际1/0.5分，无频率、规模或冠军分摊。',
    '仅最终冠亚军，不授半决赛负方季军、殿军或四强荣誉。杯赛联赛奖励积分和四强保级资格只作历史说明，不另增平台荣誉或改写联赛名次。',
    '按用户确认只关联库内天主教大学UID403冠军1条1分。亚军Naval de Talcahuano（纳瓦尔）不在库，保留来源说明、不新建球队，dataComplete=false；不自动关联球员奖杯。',
    '英西维基记开赛日分别为1984-01-11与1984-01-10，故不固化具体开赛日；两者决赛日与冠亚军一致。RSSSF部分早轮比分不同，本批只录一致的最终冠亚军及决赛1-0，不导入逐场结果。'
  ]
};

export const CHILE_REPUBLIC_CUP_CLUBS: SeedClub[] = [
  { uid: '403', name: '天主教大学', countryName: '智利' }
];
export const CHILE_REPUBLIC_CUP_MISSING_CLUBS = [
  {
    sourceName: 'Naval de Talcahuano',
    names: ['纳瓦尔', '塔尔卡瓦诺海军', 'Naval', 'Naval de Talcahuano', 'Deportes Naval']
  }
];
export const CHILE_REPUBLIC_CUP_EXPECTED = { editions: 1, standings: 1 };
export const CHILE_REPUBLIC_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  天主教大学: [1, 0]
};
export const CHILE_REPUBLIC_CUP_EXPECTED_SCORES: Record<string, number> = { 天主教大学: 1 };

export const CHILE_REPUBLIC_CUP_PATCHES: SeedCompetitionPatch[] = [
  {
    competitionCode: CHILE_REPUBLIC_CUP_CODE,
    name: '1983',
    season: '1983',
    year: 1983,
    quantity: 22,
    host: '智利；决赛：圣地亚哥，Estadio Santa Laura',
    externalUrl: CHILE_REPUBLIC_CUP_URL,
    championGroupKey: null,
    championShare: null,
    includeInStats: true,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    remark:
      '所属赛季1983，实际于1984年1月至3月举行；1984-03-07决赛天主教大学（Universidad Católica）1-0纳瓦尔（Naval de Talcahuano）。ACF主办，22队，仅举办一届。亚军纳瓦尔未入库，按用户确认仅保留来源，不新建球队。半决赛负方为伊基克体育及圣地亚哥流浪者，无季军赛，不推定季殿军。冠军获得2个联赛奖励积分，其他三支四强各1分；四强获得保级保障，这些不另计平台荣誉。与当季智利杯独立，不合并两座奖杯。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '天主教大学',
        standingOrder: 0,
        remark:
          '1983赛季智利共和国杯冠军；1984-03-07决赛1-0胜Naval de Talcahuano，独立于1983 Copa Polla Gol（智利杯）冠军。'
      }
    ]
  }
];
