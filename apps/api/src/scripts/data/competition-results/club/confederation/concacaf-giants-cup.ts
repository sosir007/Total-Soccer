import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CONCACAF_GIANTS_CUP_CODE = 'CONCACAF_GIANTS_CUP';
export const CONCACAF_GIANTS_CUP_URL = 'https://en.wikipedia.org/wiki/CONCACAF_Giants_Cup';

export const CONCACAF_GIANTS_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: CONCACAF_GIANTS_CUP_CODE,
  name: '中北美洲及加勒比海巨人杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'confederation',
  lastVerifiedAt: '2026-12-03',
  sources: [
    {
      label: '中北美足联：唯一一届巨人杯为正式赛事，12队来自8个会员协会',
      url: 'https://www.concacaf.com/competitions/concacaf-league/news/concacaf-club-competitions-first-ever-finals'
    },
    {
      label: 'RSSSF：2001逐场赛果，含萨普里萨3-1通讯的季军赛',
      url: 'https://www.rsssf.org/tablesc/cacups01.html#gc'
    },
    { label: '维基：赛事沿革、淘汰赛与决赛', url: CONCACAF_GIANTS_CUP_URL }
  ],
  notes: [
    '中北美足联主办的正式俱乐部邀请赛事，主要依据国内联赛上座率邀请，2001年仅办一届、共12队，之后停办。与中北美冠军杯及优胜者杯分别记录。',
    '冠军墨西哥美洲、亚军华盛顿联、季军萨普里萨关联库内实体；危地马拉通讯队Comunicaciones未入库，殿军留空，不新建球队或自动关联球员。',
    '2001年8月5日决赛美洲2-0华盛顿联；同日季军赛萨普里萨3-1通讯。维基正文遗漏季军赛，以RSSSF逐场记录补足，不把两个四强任意排序。',
    '按项目洲际三级杯赛处理，非足联官方级别认定；基础冠军4分、亚军2分，中北美足联系数0.55后为2.2/1.1分，季殿军只展示、不计分；单届单冠不作分摊。'
  ]
};

export const CONCACAF_GIANTS_CUP_CLUBS: SeedClub[] = [
  { uid: '1253', name: '墨西哥美洲' },
  { uid: '1913', name: '华盛顿联' },
  { uid: '102367', name: '萨普里萨' }
];

const finalStandings = [
  { placement: CompetitionStandingPlacement.CHAMPION, clubName: '墨西哥美洲' },
  { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: '华盛顿联' },
  { placement: CompetitionStandingPlacement.THIRD_PLACE, clubName: '萨普里萨' },
  { placement: CompetitionStandingPlacement.FOURTH_PLACE, clubName: '通讯' }
];
const clubNames = new Set(CONCACAF_GIANTS_CUP_CLUBS.map((club) => club.name));

export const CONCACAF_GIANTS_CUP_PATCHES: SeedCompetitionPatch[] = [
  {
    competitionCode: CONCACAF_GIANTS_CUP_CODE,
    name: '2001',
    season: '2001',
    year: 2001,
    host: '美国',
    quantity: 12,
    championShare: null,
    championGroupKey: null,
    standingMode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    externalUrl: CONCACAF_GIANTS_CUP_URL,
    remark:
      '唯一一届。12队参赛，早期主客场，半决赛与决赛阶段在洛杉矶进行。2001年8月5日决赛墨西哥美洲2-0华盛顿联；季军赛萨普里萨3-1危地马拉通讯队（Comunicaciones）。通讯队尚未入库，殿军不关联；季军赛据RSSSF补足。冠亚军最终获得2002中北美冠军杯资格，不与该赛事荣誉合并。季军、殿军只展示不计分。',
    standings: finalStandings.filter((standing) => clubNames.has(standing.clubName))
  }
];
