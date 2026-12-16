import {
  CompetitionEditionStandingMode,
  CompetitionScopeType,
  CompetitionStandingPlacement,
  CompetitionTargetType,
  LifecycleStatus
} from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const COPA_MASTER_DE_CONMEBOL_CODE = 'COPA_MASTER_DE_CONMEBOL';
export const COPA_MASTER_DE_CONMEBOL_URL = 'https://en.wikipedia.org/wiki/Copa_Master_de_CONMEBOL';

export const COPA_MASTER_DE_CONMEBOL_METADATA: CompetitionDataMetadata = {
  competitionCode: COPA_MASTER_DE_CONMEBOL_CODE,
  name: '南美足联大师杯',
  dataKind: 'competition-results',
  target: 'club',
  scope: 'confederation',
  lastVerifiedAt: '2026-12-16',
  sources: [
    { label: 'Wikipedia：赛事沿革、参赛资格和唯一一届赛果', url: COPA_MASTER_DE_CONMEBOL_URL },
    {
      label: 'RSSSF：1996大师杯三场比赛及决赛赛果',
      url: 'https://www.rsssf.org/sacups/mastconmebol96.html'
    }
  ],
  notes: [
    '南美足联主办，1996年2月8日至12日在巴西库亚巴举办唯一一届；参赛者为1992至1995四届旧南美足联杯冠军。',
    '圣保罗、米内罗竞技、博塔弗戈、罗萨里奥中央四队参赛，单场半决赛和决赛共三场，无季军赛。',
    '只关联库内圣保罗冠军、米内罗竞技亚军；不录季殿军，不新增球队，不自动关联球员。与旧南美足联杯、现行南美杯、南美解放者超级杯大师赛分别建档。',
    '按项目俱乐部洲际四级杯赛处理，非官方等级认定；沿用CLUB_CONTINENTAL_LEVEL_4_CUP及南美系数0.8，冠军1.6分、亚军0.8分。该规则不做频率或规模折减，四队规模仅如实记录。'
  ]
};

export const COPA_MASTER_DE_CONMEBOL_CLUBS: SeedClub[] = [
  { uid: '337', name: '圣保罗', countryName: '巴西' },
  { uid: '314', name: '米内罗竞技', countryName: '巴西' }
];

export const COPA_MASTER_DE_CONMEBOL_PROFILE = {
  name: COPA_MASTER_DE_CONMEBOL_METADATA.name,
  englishName: 'Copa Master de CONMEBOL',
  shortName: '南美足联大师杯',
  alias: 'CONMEBOL Masters Cup、Copa Master da Conmebol、Supercopa Conmebol',
  externalUrl: COPA_MASTER_DE_CONMEBOL_URL,
  targetType: CompetitionTargetType.CLUB,
  scopeType: CompetitionScopeType.CONFEDERATION,
  category: '洲际',
  level: '四级',
  format: '杯赛',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  description:
    '南美足联主办的正式历史俱乐部杯赛，1996年仅办一届，由1992至1995年旧南美足联杯四支冠军队参加，在巴西库亚巴进行单场半决赛和决赛。与南美解放者超级杯大师赛独立；项目按洲际四级杯赛计分，非官方等级。',
  dataComplete: true,
  dataUpdatedAt: new Date('2026-12-16T00:00:00.000Z'),
  dataRemark: COPA_MASTER_DE_CONMEBOL_METADATA.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 67
};

export const COPA_MASTER_DE_CONMEBOL_PATCHES: SeedCompetitionPatch[] = [
  {
    competitionCode: COPA_MASTER_DE_CONMEBOL_CODE,
    name: '1996',
    year: 1996,
    season: '1996',
    quantity: 4,
    host: '巴西库亚巴（韦尔当球场）',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: COPA_MASTER_DE_CONMEBOL_URL,
    remark:
      '1996年2月8日圣保罗7-3博塔弗戈；2月9日米内罗竞技0-0罗萨里奥中央，点球10-9；2月12日决赛圣保罗3-0米内罗竞技。共四队、三场，无季军赛，只录冠亚军。来源：https://www.rsssf.org/sacups/mastconmebol96.html',
    standings: [
      { placement: CompetitionStandingPlacement.CHAMPION, clubName: '圣保罗' },
      { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: '米内罗竞技' }
    ]
  }
];
