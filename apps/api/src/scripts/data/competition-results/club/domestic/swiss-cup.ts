import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SWISS_CUP_CODE = 'SWISS_CUP';
export const SWISS_CUP_URL = 'https://en.wikipedia.org/wiki/Swiss_Cup';
export const SWISS_CUP_FINALS_URL = 'https://www.rsssf.org/tablesz/zwitcuphist.html';
export const SWISS_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: SWISS_CUP_CODE,
  name: '瑞士杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '瑞士杯赛事沿革与决赛列表', url: SWISS_CUP_URL },
    { label: 'RSSSF瑞士杯历届决赛', url: SWISS_CUP_FINALS_URL }
  ],
  notes: [
    '1925-26至2025-26共101个正式授冠届次；1925年前的Anglo Cup与Och Cup是独立前身赛事，不并入瑞士杯。',
    '本批只关联当前库内瑞士俱乐部；库外球队完整保留在届次备注中，不临时创建球队。',
    '重赛、两回合、加时、点球及1966-67判罚赛均只建立一届，不推定季军。',
    '国内一级杯赛，基础冠军/亚军3/1.5乘默认国家质量系数0.5，实际1.5/0.75分。',
    '补录图恩UID514173的1954-55、2018-19两次亚军；库内18家有荣誉球队98冠89亚共187条、213.75分，剩15条库外名次留空。'
  ]
};

export const SWISS_CUP_CLUBS: SeedClub[] = [
  { uid: '1847', name: '伯尔尼年轻人', englishName: 'Young Boys', countryName: '瑞士' },
  { uid: '1851', name: '卢塞恩', englishName: 'Lucerne', countryName: '瑞士' },
  { uid: '1858', name: '塞尔维特', englishName: 'Servette', countryName: '瑞士' },
  { uid: '1849', name: '巴塞尔', englishName: 'Basel', countryName: '瑞士' },
  { uid: '1856', name: '洛桑体育', englishName: 'Lausanne-Sport', countryName: '瑞士' },
  { uid: '1857', name: '纳沙泰尔萨马克斯', englishName: 'Neuchâtel Xamax', countryName: '瑞士' },
  { uid: '1855', name: '草蜢', englishName: 'Grasshoppers', countryName: '瑞士' },
  { uid: '1852', name: '锡永', englishName: 'FC Sion', countryName: '瑞士' },
  { uid: '1848', name: '阿劳', englishName: 'Aarau', countryName: '瑞士' },
  { uid: '1854', name: '苏黎世', englishName: 'FC Zürich', countryName: '瑞士' },
  { uid: '1853', name: '圣加仑', englishName: 'FC St. Gallen', countryName: '瑞士' },
  { uid: '1850', name: '卢加诺', englishName: 'FC Lugano', countryName: '瑞士' },
  { uid: '137909', name: '拉夏德芳', englishName: 'FC La Chaux-de-Fonds', countryName: '瑞士' },
  { uid: '1200101', name: '温特图尔', englishName: 'FC Winterthur', countryName: '瑞士' },
  { uid: '137924', name: '比尔', englishName: 'FC Biel-Bienne', countryName: '瑞士' },
  { uid: '1101431', name: '贝林佐纳', englishName: 'AC Bellinzona', countryName: '瑞士' },
  { uid: '5727277', name: '布吕尔', englishName: 'SC Brühl', countryName: '瑞士' },
  { uid: '5724406', name: '格伦兴', englishName: 'FC Grenchen', countryName: '瑞士' },
  { uid: '137936', name: '基亚索', englishName: 'FC Chiasso', countryName: '瑞士' },
  { uid: '514173', name: '图恩', englishName: 'FC Thun', countryName: '瑞士' }
];

export const SWISS_CUP_EXPECTED = { editions: 101, standings: 187 };

export const SWISS_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  伯尔尼年轻人: [8, 8],
  卢塞恩: [3, 4],
  塞尔维特: [8, 12],
  巴塞尔: [14, 10],
  洛桑体育: [9, 8],
  纳沙泰尔萨马克斯: [0, 5],
  草蜢: [19, 13],
  锡永: [13, 1],
  阿劳: [1, 2],
  苏黎世: [10, 1],
  圣加仑: [2, 5],
  卢加诺: [4, 7],
  拉夏德芳: [6, 1],
  温特图尔: [0, 2],
  比尔: [0, 2],
  贝林佐纳: [0, 3],
  布吕尔: [0, 0],
  格伦兴: [1, 3],
  基亚索: [0, 0],
  图恩: [0, 2]
};

export const SWISS_CUP_PATCHES: SeedCompetitionPatch[] = [
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1925-26',
    season: '1925-26',
    year: 1926,
    quantity: null,
    host: '苏黎世',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：Grasshopper Club 2-1 FC Bern。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1926-27',
    season: '1926-27',
    year: 1927,
    quantity: null,
    host: '苏黎世',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Grasshopper Club 3-1 FC Young Fellows。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1927-28',
    season: '1927-28',
    year: 1928,
    quantity: null,
    host: '日内瓦',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Servette FC 5-1 Grasshopper Club。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1928-29',
    season: '1928-29',
    year: 1929,
    quantity: null,
    host: '日内瓦',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Urania Genève Sport 1-0 BSC Young Boys。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1929-30',
    season: '1929-30',
    year: 1930,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：BSC Young Boys 1-0 FC Aarau。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '阿劳',
        remark: '来源名：FC Aarau。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1930-31',
    season: '1930-31',
    year: 1931,
    quantity: null,
    host: '卢加诺',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC Lugano 2-1 Grasshopper Club。来源备注：aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1931-32',
    season: '1931-32',
    year: 1932,
    quantity: null,
    host: '苏黎世',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Grasshopper Club 5-1 Urania Genève Sport。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1932-33',
    season: '1932-33',
    year: 1933,
    quantity: null,
    host: '苏黎世',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Basel 4-3 Grasshopper Club。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1933-34',
    season: '1933-34',
    year: 1934,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Grasshopper Club 2-0 Servette FC。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1934-35',
    season: '1934-35',
    year: 1935,
    quantity: null,
    host: '洛桑',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Lausanne-Sports 10-0 FC Nordstern。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1935-36',
    season: '1935-36',
    year: 1936,
    quantity: null,
    host: 'Zurich',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC Young Fellows 2-0 Servette FC。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1936-37',
    season: '1936-37',
    year: 1937,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Grasshopper Club 10-0 Lausanne-Sports。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1937-38',
    season: '1937-38',
    year: 1938,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Grasshopper Club 2-2 5-1 Servette FC。来源备注：1st match aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1938-39',
    season: '1938-39',
    year: 1939,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Lausanne-Sports 2-0 FC Nordstern。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1939-40',
    season: '1939-40',
    year: 1940,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Grasshopper Club 3-0 FC Grenchen。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '格伦兴',
        remark: '来源名：FC Grenchen。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1940-41',
    season: '1940-41',
    year: 1941,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Grasshopper Club 1-1 2-0 Servette FC。来源备注：1st match aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1941-42',
    season: '1941-42',
    year: 1942,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Grasshopper Club 0-0 3-2 FC Basel。来源备注：1st match aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1942-43',
    season: '1942-43',
    year: 1943,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：Grasshopper Club 2-1 FC Lugano。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1943-44',
    season: '1943-44',
    year: 1944,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：Lausanne-Sports 3-0 FC Basel。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1944-45',
    season: '1944-45',
    year: 1945,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：BSC Young Boys 2-0 FC Sankt Gallen。来源备注：aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '圣加仑',
        remark: '来源名：FC Sankt Gallen。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1945-46',
    season: '1945-46',
    year: 1946,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Grasshopper Club 3-0 Lausanne-Sports。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1946-47',
    season: '1946-47',
    year: 1947,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Basel 3-0 Lausanne-Sports。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1947-48',
    season: '1947-48',
    year: 1948,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC La Chaux-de-Fonds 2-2 2-2 4-0 FC Grenchen。来源备注：1st, 2nd match aet。该届经过两次重赛后决出冠军。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '格伦兴',
        remark: '来源名：FC Grenchen。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1948-49',
    season: '1948-49',
    year: 1949,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Servette FC 3-0 Grasshopper Club。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1949-50',
    season: '1949-50',
    year: 1950,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Lausanne-Sports 1-1 4-0 FC Cantonal Neuchâtel。来源备注：1st match aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1950-51',
    season: '1950-51',
    year: 1951,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC La Chaux-de-Fonds 3-2 FC Locarno。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1951-52',
    season: '1951-52',
    year: 1952,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：Grasshopper Club 2-0 FC Lugano。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1952-53',
    season: '1952-53',
    year: 1953,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：BSC Young Boys 1-1 3-1 Grasshopper Club。来源备注：1st match aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1953-54',
    season: '1953-54',
    year: 1954,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC La Chaux-de-Fonds 2-0 FC Fribourg。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1954-55',
    season: '1954-55',
    year: 1955,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC La Chaux-de-Fonds 3-1 FC Thun。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '图恩',
        remark: '来源名：FC Thun。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1955-56',
    season: '1955-56',
    year: 1956,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Grasshopper Club 1-0 BSC Young Boys。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1956-57',
    season: '1956-57',
    year: 1957,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC La Chaux-de-Fonds 1-1 3-1 Lausanne-Sports。来源备注：1st match aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1957-58',
    season: '1957-58',
    year: 1958,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：BSC Young Boys 1-1 4-1 Grasshopper Club。来源备注：1st match aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1958-59',
    season: '1958-59',
    year: 1959,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Grenchen 1-0 Servette FC。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '格伦兴',
        remark: '来源名：FC Grenchen。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1959-60',
    season: '1959-60',
    year: 1960,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Luzern 1-0 FC Grenchen。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '卢塞恩',
        remark: '来源名：FC Luzern。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '格伦兴',
        remark: '来源名：FC Grenchen。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1960-61',
    season: '1960-61',
    year: 1961,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC La Chaux-de-Fonds 1-0 FC Biel-Bienne。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '比尔',
        remark: '来源名：FC Biel-Bienne。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1961-62',
    season: '1961-62',
    year: 1962,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Lausanne-Sports 4-0 AC Bellinzona。来源备注：aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '贝林佐纳',
        remark: '来源名：AC Bellinzona。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1962-63',
    season: '1962-63',
    year: 1963,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Basel 2-0 Grasshopper Club。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1963-64',
    season: '1963-64',
    year: 1964,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Lausanne-Sports 2-0 FC La Chaux-de-Fonds。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '拉夏德芳',
        remark: '来源名：FC La Chaux-de-Fonds。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1964-65',
    season: '1964-65',
    year: 1965,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Sion 2-1 Servette FC。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1965-66',
    season: '1965-66',
    year: 1966,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Zürich 2-0 Servette FC。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1966-67',
    season: '1966-67',
    year: 1967,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC Basel awd Lausanne-Sports。来源备注：*。比赛在第42分钟因判罚争议中止，最终判巴塞尔3-0获胜；洛桑体育抗议。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1967-68',
    season: '1967-68',
    year: 1968,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Lugano 2-1 FC Winterthur。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '温特图尔',
        remark: '来源名：FC Winterthur。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1968-69',
    season: '1968-69',
    year: 1969,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC Sankt Gallen 2-0 AC Bellinzona。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '圣加仑',
        remark: '来源名：FC Sankt Gallen。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '贝林佐纳',
        remark: '来源名：AC Bellinzona。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1969-70',
    season: '1969-70',
    year: 1970,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC Zürich 4-1 FC Basel。来源备注：aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1970-71',
    season: '1970-71',
    year: 1971,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：Servette FC 2-0 FC Lugano。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1971-72',
    season: '1971-72',
    year: 1972,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Zürich 1-0 FC Basel。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1972-73',
    season: '1972-73',
    year: 1973,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC Zürich 2-0 FC Basel。来源备注：aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1973-74',
    season: '1973-74',
    year: 1974,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Sion 3-2 Neuchâtel-Xamax FC。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel-Xamax FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1974-75',
    season: '1974-75',
    year: 1975,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC Basel 2-1 FC Winterthur。来源备注：aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '温特图尔',
        remark: '来源名：FC Winterthur。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1975-76',
    season: '1975-76',
    year: 1976,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Zürich 1-0 Servette FC。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1976-77',
    season: '1976-77',
    year: 1977,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：BSC Young Boys 1-0 FC Sankt Gallen。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '圣加仑',
        remark: '来源名：FC Sankt Gallen。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1977-78',
    season: '1977-78',
    year: 1978,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Servette FC 2-2 1-0 Grasshopper Club。来源备注：1st match aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1978-79',
    season: '1978-79',
    year: 1979,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Servette FC 1-1 3-2 BSC Young Boys。来源备注：1st match aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1979-80',
    season: '1979-80',
    year: 1980,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Sion 2-1 BSC Young Boys。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1980-81',
    season: '1980-81',
    year: 1981,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Lausanne-Sports 4-3 FC Zürich。来源备注：aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1981-82',
    season: '1981-82',
    year: 1982,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Sion 1-0 FC Basel。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1982-83',
    season: '1982-83',
    year: 1983,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Grasshopper Club 2-2 3-0 Servette FC。来源备注：1st match aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1983-84',
    season: '1983-84',
    year: 1984,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：Servette FC 1-0 Lausanne-Sports。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1984-85',
    season: '1984-85',
    year: 1985,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Aarau 1-0 Neuchâtel-Xamax FC。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '阿劳',
        remark: '来源名：FC Aarau。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel-Xamax FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1985-86',
    season: '1985-86',
    year: 1986,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Sion 3-1 Servette FC。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1986-87',
    season: '1986-87',
    year: 1987,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：BSC Young Boys 4-2 Servette FC。来源备注：aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1987-88',
    season: '1987-88',
    year: 1988,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Grasshopper Club 2-0 FC Schaffhausen。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1988-89',
    season: '1988-89',
    year: 1989,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：Grasshopper Club 2-1 FC Aarau。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '阿劳',
        remark: '来源名：FC Aarau。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1989-90',
    season: '1989-90',
    year: 1990,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Grasshopper Club 2-1 Neuchâtel-Xamax FC。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel-Xamax FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1990-91',
    season: '1990-91',
    year: 1991,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Sion 3-2 BSC Young Boys。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1991-92',
    season: '1991-92',
    year: 1992,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC Luzern 3-1 FC Lugano。来源备注：aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '卢塞恩',
        remark: '来源名：FC Luzern。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1992-93',
    season: '1992-93',
    year: 1993,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Lugano 4-1 Grasshopper Club。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1993-94',
    season: '1993-94',
    year: 1994,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Grasshopper Club 4-0 FC Schaffhausen。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1994-95',
    season: '1994-95',
    year: 1995,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Sion 4-2 Grasshopper Club。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1995-96',
    season: '1995-96',
    year: 1996,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Sion 3-2 Servette FC。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1996-97',
    season: '1996-97',
    year: 1997,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC Sion 3-3 FC Luzern。来源备注：aet, 5-4 pen。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢塞恩',
        remark: '来源名：FC Luzern。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1997-98',
    season: '1997-98',
    year: 1998,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Lausanne-Sports 2-2 FC Sankt Gallen。来源备注：aet, 4-3 pen。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '圣加仑',
        remark: '来源名：FC Sankt Gallen。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1998-99',
    season: '1998-99',
    year: 1999,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Lausanne-Sports 2-0 Grasshopper Club。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '1999-00',
    season: '1999-00',
    year: 2000,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC Zürich 2-2 Lausanne-Sports。来源备注：aet, 3-0 pen。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2000-01',
    season: '2000-01',
    year: 2001,
    quantity: null,
    host: '巴塞尔',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Servette FC 3-0 FC Yverdon-Sports。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2001-02',
    season: '2001-02',
    year: 2002,
    quantity: null,
    host: '巴塞尔',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC Basel 2-1 Grasshopper Club。来源备注：aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2002-03',
    season: '2002-03',
    year: 2003,
    quantity: null,
    host: '巴塞尔',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Basel 6-0 Neuchâtel-Xamax FC。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel-Xamax FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2003-04',
    season: '2003-04',
    year: 2004,
    quantity: null,
    host: '巴塞尔',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Wil 3-2 Grasshopper Club。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2004-05',
    season: '2004-05',
    year: 2005,
    quantity: null,
    host: '巴塞尔',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Zürich 3-1 FC Luzern。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢塞恩',
        remark: '来源名：FC Luzern。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2005-06',
    season: '2005-06',
    year: 2006,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC Sion 1-1 BSC Young Boys。来源备注：aet, 5-3 pen。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2006-07',
    season: '2006-07',
    year: 2007,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Basel 1-0 FC Luzern。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢塞恩',
        remark: '来源名：FC Luzern。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2007-08',
    season: '2007-08',
    year: 2008,
    quantity: null,
    host: '巴塞尔',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Basel 4-1 AC Bellinzona。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '贝林佐纳',
        remark: '来源名：AC Bellinzona。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2008-09',
    season: '2008-09',
    year: 2009,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Sion 3-2 BSC Young Boys。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2009-10',
    season: '2009-10',
    year: 2010,
    quantity: null,
    host: '巴塞尔',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Basel 6-0 Lausanne-Sports。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '洛桑体育',
        remark: '来源名：Lausanne-Sports。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2010-11',
    season: '2010-11',
    year: 2011,
    quantity: null,
    host: '巴塞尔',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Sion 2-0 Neuchâtel-Xamax FC。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '纳沙泰尔萨马克斯',
        remark: '来源名：Neuchâtel-Xamax FC。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2011-12',
    season: '2011-12',
    year: 2012,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC Basel 1-1 FC Luzern。来源备注：aet, 4-2 pen。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢塞恩',
        remark: '来源名：FC Luzern。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2012-13',
    season: '2012-13',
    year: 2013,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Grasshopper Club 1-1 FC Basel。来源备注：aet, 4-3 pen。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '草蜢',
        remark: '来源名：Grasshopper Club。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2013-14',
    season: '2013-14',
    year: 2014,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC Zürich 2-0 FC Basel。来源备注：aet。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2014-15',
    season: '2014-15',
    year: 2015,
    quantity: null,
    host: '巴塞尔',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Sion 3-0 FC Basel。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2015-16',
    season: '2015-16',
    year: 2016,
    quantity: null,
    host: '苏黎世',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Zürich 1-0 FC Lugano。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2016-17',
    season: '2016-17',
    year: 2017,
    quantity: null,
    host: '日内瓦',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Basel 3-0 FC Sion。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '锡永',
        remark: '来源名：FC Sion。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2017-18',
    season: '2017-18',
    year: 2018,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Zürich 2-1 BSC Young Boys。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '苏黎世',
        remark: '来源名：FC Zürich。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2018-19',
    season: '2018-19',
    year: 2019,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Basel 2-1 FC Thun。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '图恩',
        remark: '来源名：FC Thun。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2019-20',
    season: '2019-20',
    year: 2020,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：BSC Young Boys 2-1 FC Basel。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2020-21',
    season: '2020-21',
    year: 2021,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Luzern 3-1 FC Sankt Gallen。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '卢塞恩',
        remark: '来源名：FC Luzern。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '圣加仑',
        remark: '来源名：FC Sankt Gallen。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2021-22',
    season: '2021-22',
    year: 2022,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Lugano 4-1 FC Sankt Gallen。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '圣加仑',
        remark: '来源名：FC Sankt Gallen。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2022-23',
    season: '2022-23',
    year: 2023,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：BSC Young Boys 3-2 FC Lugano。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '伯尔尼年轻人',
        remark: '来源名：BSC Young Boys。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2023-24',
    season: '2023-24',
    year: 2024,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：Servette FC 0-0 FC Lugano。来源备注：aet, 9-8 pen。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '塞尔维特',
        remark: '来源名：Servette FC。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '卢加诺',
        remark: '来源名：FC Lugano。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2024-25',
    season: '2024-25',
    year: 2025,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark: '决赛来源：FC Basel 4-1 FC Biel-Bienne。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '巴塞尔',
        remark: '来源名：FC Basel。'
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        clubName: '比尔',
        remark: '来源名：FC Biel-Bienne。'
      }
    ]
  },
  {
    competitionCode: SWISS_CUP_CODE,
    name: '2025-26',
    season: '2025-26',
    year: 2026,
    quantity: null,
    host: '伯尔尼',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    championGroupKey: null,
    championShare: null,
    externalUrl: SWISS_CUP_FINALS_URL,
    remark:
      '决赛来源：FC Sankt Gallen 3-0 FC Stade Lausanne-Ouchy。仅关联当前库内球队；库外球队保留在本备注。',
    standings: [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        clubName: '圣加仑',
        remark: '来源名：FC Sankt Gallen。'
      }
    ]
  }
];
