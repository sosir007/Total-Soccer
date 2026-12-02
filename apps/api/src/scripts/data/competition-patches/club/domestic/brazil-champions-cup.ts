import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const BRAZIL_CHAMPIONS_CUP_PATCH_METADATA: CompetitionDataMetadata = {
  competitionCode: 'BRAZIL_CHAMPIONS_CUP',
  name: '巴西冠军杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  sources: [
    {
      label: 'Copa dos Campeões - Wikipedia',
      url: 'https://en.wikipedia.org/wiki/Copa_dos_Campe%C3%B5es',
      remark: '三届冠亚军及半决赛失利球队；四强列按字母排序，不代表季军、殿军。'
    },
    {
      label: 'Copa dos Campeões 2002 - Bola na Área',
      url: 'https://www.bolanaarea.com/copa_dos_campeoes_2002.htm',
      remark: '交叉核对 2002 年决赛总比分 5–5，派桑杜点球 3–0 获胜。'
    }
  ],
  lastVerifiedAt: '2026-12-02',
  notes: [
    'CBF 举办的全国性杯赛，2000-2002 共三届，冠军取得次年南美解放者杯资格。',
    '只关联当前库内球队，已补派桑杜 2002 冠军；2001 四强科里蒂巴缺失，不创建俱乐部或替代荣誉。',
    '没有季军争夺赛，半决赛失利者使用 SEMI_FINALIST，不能按总表顺序推定季军、殿军。',
    '按 CLUB_DOMESTIC_LEVEL_2_CUP 计分，巴西系数 0.75 后冠军 1.5、亚军 0.75，四强仅展示。'
  ]
};

export const BRAZIL_CHAMPIONS_CUP_PATCHES: SeedCompetitionPatch[] = [
  {
    competitionCode: 'BRAZIL_CHAMPIONS_CUP',
    name: '2000',
    year: 2000,
    season: '2000',
    quantity: 9,
    standingMode: CompetitionEditionStandingMode.SEMI_FINALISTS,
    externalUrl: 'https://en.wikipedia.org/wiki/2000_Copa_dos_Campe%C3%B5es',
    remark: '决赛帕尔梅拉斯 2–1 累西腓体育；无季军争夺赛。',
    standings: [
      { placement: CompetitionStandingPlacement.CHAMPION, clubName: '帕尔梅拉斯' },
      { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: '累西腓体育' },
      {
        placement: CompetitionStandingPlacement.SEMI_FINALIST,
        standingOrder: 1,
        clubName: '弗拉门戈'
      },
      {
        placement: CompetitionStandingPlacement.SEMI_FINALIST,
        standingOrder: 2,
        clubName: '圣保罗'
      }
    ]
  },
  {
    competitionCode: 'BRAZIL_CHAMPIONS_CUP',
    name: '2001',
    year: 2001,
    season: '2001',
    quantity: 9,
    standingMode: CompetitionEditionStandingMode.SEMI_FINALISTS,
    externalUrl: 'https://en.wikipedia.org/wiki/2001_Copa_dos_Campe%C3%B5es',
    remark: '决赛弗拉门戈两回合 5–3、2–3，总比分 7–6 圣保罗；四强科里蒂巴暂未入库。',
    standings: [
      { placement: CompetitionStandingPlacement.CHAMPION, clubName: '弗拉门戈' },
      { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: '圣保罗' },
      {
        placement: CompetitionStandingPlacement.SEMI_FINALIST,
        standingOrder: 2,
        clubName: '克鲁塞罗'
      }
    ]
  },
  {
    competitionCode: 'BRAZIL_CHAMPIONS_CUP',
    name: '2002',
    year: 2002,
    season: '2002',
    quantity: 16,
    standingMode: CompetitionEditionStandingMode.SEMI_FINALISTS,
    externalUrl: 'https://en.wikipedia.org/wiki/2002_Copa_dos_Campe%C3%B5es',
    remark: '决赛总比分 5–5，派桑杜点球 3–0 克鲁塞罗夺冠。',
    standings: [
      { placement: CompetitionStandingPlacement.CHAMPION, clubName: '派桑杜' },
      { placement: CompetitionStandingPlacement.RUNNER_UP, clubName: '克鲁塞罗' },
      {
        placement: CompetitionStandingPlacement.SEMI_FINALIST,
        standingOrder: 1,
        clubName: '弗拉门戈'
      },
      {
        placement: CompetitionStandingPlacement.SEMI_FINALIST,
        standingOrder: 2,
        clubName: '帕尔梅拉斯'
      }
    ]
  }
];
