import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { TURKEY_SUPER_LIG_CLUBS } from './turkey-super-lig.js';

export const TURKEY_FIRST_LEAGUE_CODE = 'TURKEY_FIRST_LEAGUE';
export const TURKEY_FIRST_LEAGUE_URL = 'https://en.wikipedia.org/wiki/TFF_1._Lig';
export const TURKEY_FIRST_LEAGUE_CLUBS = TURKEY_SUPER_LIG_CLUBS;
export const TURKEY_FIRST_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: TURKEY_FIRST_LEAGUE_CODE,
  name: '土耳其足球甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-07',
  sources: [
    { label: '现行第二级别沿革及冠名', url: TURKEY_FIRST_LEAGUE_URL },
    { label: '土耳其足协冠军及各赛季档案入口', url: 'https://www.tff.org/default.aspx?pageID=563' },
    {
      label: '2006-07足协最终榜：伊斯坦布尔BB亚军',
      url: 'https://www.tff.org/default.aspx?pageID=564'
    },
    {
      label: '2013-14足协档案：İstanbul BBSK冠军',
      url: 'https://www.tff.org/default.aspx?pageId=1275'
    }
  ],
  notes: [
    '2001-02至2025-26共25届；Türkiye 2. Futbol Ligi A Kategorisi、Lig A及2007起TFF 1. Lig与Bank Asya、PTT、Spor Toto、Trendyol冠名统一建档。现代TFF 2. Lig是三级，不混入。2026-27进行中不录。',
    '仅关联库内伊斯坦布尔巴萨克赛尔2006-07亚军、2013-14冠军，共1冠1亚2条，历史时名İstanbul BB及İstanbul BBSK对应UID130343。库外冠军保留原文备注，其他库外名次留空，不新增球队、不自动关联球员。',
    '使用完整联赛最终积分榜前三；升级附加赛胜者不自动改记季军或冠军，1461 Trabzon及二队成绩不归母队。沿用国内二级联赛实际1/0.4/0.25分，每届单冠不分摊，本批1.4分。参赛数未逐季核实，留空。'
  ]
};

const WINNERS = [
  'Altay',
  'Konyaspor',
  'Sakaryaspor',
  'Sivasspor',
  'Bursaspor',
  'Gençlerbirliği Oftaşspor',
  'Kocaelispor',
  'Manisaspor',
  'Kardemir D.Ç. Karabükspor',
  'Mersin İdman Yurdu',
  'Akhisar Belediye Gençlik ve Spor',
  'Kayseri Erciyesspor',
  'İstanbul BBSK',
  'Kayserispor',
  'Adanaspor',
  'Sivasspor',
  'Çaykur Rizespor',
  'Denizlispor',
  'Hatayspor',
  'Adana Demirspor',
  'MKE Ankaragücü',
  'Samsunspor',
  'Eyüpspor',
  'Kocaelispor',
  'Erzurumspor FK'
];
const ARCHIVE_PAGE_IDS = [
  570, 569, 568, 566, 565, 564, 754, 897, 983, 1060, 1156, 1237, 1275, 1319, 1385, 1414, 1441, 1469,
  1502, 1530, 1580, 1629, 1649, 1731, 1772
];

export const TURKEY_FIRST_LEAGUE_PATCHES: SeedCompetitionPatch[] = WINNERS.map((champion, i) => {
  const start = 2001 + i;
  const season = `${start}-${String(start + 1).slice(-2)}`;
  const championPlacement = start === 2013;
  const basaksehir = championPlacement || start === 2006;
  return {
    competitionCode: TURKEY_FIRST_LEAGUE_CODE,
    name: season,
    season,
    year: start + 1,
    quantity: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    championShare: null,
    championGroupKey: null,
    externalUrl: `https://www.tff.org/default.aspx?pageID=${ARCHIVE_PAGE_IDS[i]}`,
    remark: [
      `足协档案冠军：${champion}。`,
      championPlacement
        ? '时名İstanbul BBSK，对应现有伊斯坦布尔巴萨克赛尔UID130343，冠军78分。'
        : '冠军球队未入库，对应名次留空。',
      start === 2006
        ? '最终前三为Gençlerbirliği Oftaşspor66分、İstanbul BB65分、Malatyaspor61分；İstanbul BB亚军关联巴萨克赛尔UID130343。'
        : null,
      '采用最终联赛榜，升级附加赛不改前三名次；其余库外名次留空。'
    ]
      .filter(Boolean)
      .join(' '),
    standings: basaksehir
      ? [
          {
            clubName: '伊斯坦布尔巴萨克赛尔',
            placement: championPlacement
              ? CompetitionStandingPlacement.CHAMPION
              : CompetitionStandingPlacement.RUNNER_UP,
            remark: `来源时名：${championPlacement ? 'İstanbul BBSK' : 'İstanbul BB / Büyükşehir Bld.Spor'}，对应现有球队UID130343。`
          }
        ]
      : []
  };
});
