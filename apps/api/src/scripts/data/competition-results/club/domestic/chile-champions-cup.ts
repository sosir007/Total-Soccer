import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { SANTIAGO_MORNING_CLUB_SEED } from '../../../chile-morning-club-seed.js';

export const CHILE_CHAMPIONS_CUP_CODE = 'CHILE_CHAMPIONS_CUP';
export const CHILE_CHAMPIONS_CUP_URL =
  'https://en.wikipedia.org/wiki/Campeonato_de_Campeones_de_Chile';
export const CHILE_CHAMPIONS_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: CHILE_CHAMPIONS_CUP_CODE,
  name: '智利冠军杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-29',
  sources: [
    { label: '历届冠亚军与循环赛结果', url: CHILE_CHAMPIONS_CUP_URL },
    {
      label: 'ACF主办、历届联赛冠军参赛，与开幕锦标赛独立',
      url: 'https://es.wikipedia.org/wiki/Campeonato_de_Campeones_de_Chile'
    },
    {
      label: '1943单届：五队、同分附加决赛后冠军',
      url: 'https://es.wikipedia.org/wiki/Campeonato_de_Campeones_de_Chile_1943'
    },
    ...[43, 44, 45].map((year) => ({
      label: `19${year}逐轮结果与最终榜（RSSSF旧称Apertura）`,
      url: `https://www.rsssf.org/tablesc/chile${year}.html`
    }))
  ],
  notes: [
    'ACF主办的历史正式赛事，历届智利甲级联赛冠军参加，1943至1945共三届；1943五队、1944及1945六队。主要采用单循环，1943同分后加赛决定冠军。',
    '独立于Campeonato de Apertura、现行智利杯、2013起超级杯和1983共和国杯。RSSSF将这三届统称Apertura，但与西语单届页所述资格、赛制一致，按冠军杯独立维护，不再重复录入开幕赛。1925业余前身、1938绝对冠军赛和1982非官方对抗不并入。',
    '三届3冠3亚共6条，国内二级杯赛CLUB_DOMESTIC_LEVEL_2_CUP，基础2/1乘智利默认0.5为冠军1分、亚军0.5分，共4.5分。二级为项目权重，循环赛形式不改为联赛计分；只录冠亚军，不授季军或殿军。',
    '1943圣地亚哥早晨与奥达克斯同积6分，附加决赛后早晨冠军；英西维基及西语页引用的当时报纸写3-1，RSSSF写4-3，冠亚军一致，保留比分差异，不因常规积分表行序倒置。1944早晨8分冠军、西班牙联6分亚军；1945科洛科洛9分冠军，西班牙联、早晨、奥达克斯同积6分，最终排名西班牙联第二。',
    '新建圣地亚哥早晨使用用户授权的临时UID9000000011，其余三队沿用既有实体；仅补球队荣誉，不自动关联球员。dataComplete=true指项目所录的三届冠亚军齐全。'
  ]
};
export const CHILE_CHAMPIONS_CUP_CLUBS: SeedClub[] = [
  SANTIAGO_MORNING_CLUB_SEED,
  { uid: '9000000005', name: '奥达克斯意大利人', countryName: '智利' },
  { uid: '120064', name: '西班牙联', countryName: '智利' },
  { uid: '399', name: '科洛科洛', countryName: '智利' }
];
export const CHILE_CHAMPIONS_CUP_EXPECTED = { editions: 3, standings: 6 };
export const CHILE_CHAMPIONS_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  圣地亚哥早晨: [2, 0],
  奥达克斯意大利人: [0, 1],
  西班牙联: [0, 2],
  科洛科洛: [1, 0]
};
export const CHILE_CHAMPIONS_CUP_EXPECTED_SCORES: Record<string, number> = {
  圣地亚哥早晨: 2,
  奥达克斯意大利人: 0.5,
  西班牙联: 1,
  科洛科洛: 1
};
export const CHILE_CHAMPIONS_CUP_PATCHES: SeedCompetitionPatch[] = [
  [
    1943,
    5,
    '圣地亚哥早晨',
    '奥达克斯意大利人',
    '双方循环赛同积6分，经1943-05-16附加决赛后早晨夺冠。维基及所引当时报纸写3-1，RSSSF写4-3，保留分歧；科洛科洛第三、麦哲伦第四仅说明，不录季殿军。'
  ],
  [
    1944,
    6,
    '圣地亚哥早晨',
    '西班牙联',
    '单循环最终榜：早晨8分冠军，西班牙联6分亚军；麦哲伦第三、科洛科洛第四仅说明，不录季殿军。'
  ],
  [
    1945,
    6,
    '科洛科洛',
    '西班牙联',
    '单循环最终榜：科洛科洛9分冠军，西班牙联6分亚军；早晨与奥达克斯同积6分但分别第三、第四，不记并列亚军，不录季殿军。'
  ]
].map(([year, quantity, champion, runner, note]) => ({
  competitionCode: CHILE_CHAMPIONS_CUP_CODE,
  name: String(year),
  season: String(year),
  year: Number(year),
  quantity: Number(quantity),
  host: '智利，圣地亚哥',
  externalUrl: `https://es.wikipedia.org/wiki/Campeonato_de_Campeones_de_Chile_${year}`,
  championShare: null,
  championGroupKey: null,
  includeInStats: true,
  standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
  remark: `冠军${champion}，亚军${runner}。${note} 与同年智利全国联赛及其他开幕锦标赛独立，不重复录入。`,
  standings: [
    {
      placement: CompetitionStandingPlacement.CHAMPION,
      clubName: String(champion),
      standingOrder: 0,
      remark: `${year}智利冠军杯最终冠军。`
    },
    {
      placement: CompetitionStandingPlacement.RUNNER_UP,
      clubName: String(runner),
      standingOrder: 0,
      remark: `${year}智利冠军杯最终亚军。`
    }
  ]
}));
