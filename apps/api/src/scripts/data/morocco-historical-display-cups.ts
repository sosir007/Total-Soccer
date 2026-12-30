import {
  MOROCCO_ELITE_CUP_CODE,
  MOROCCO_ELITE_CUP_METADATA,
  MOROCCO_ELITE_CUP_PATCHES,
  MOROCCO_ELITE_CUP_URL
} from './competition-results/club/domestic/morocco-elite-cup.js';
import {
  MOROCCO_INDEPENDENCE_CUP_CODE,
  MOROCCO_INDEPENDENCE_CUP_METADATA,
  MOROCCO_INDEPENDENCE_CUP_PATCHES,
  MOROCCO_INDEPENDENCE_CUP_URL
} from './competition-results/club/domestic/morocco-independence-cup.js';

export const MOROCCO_HISTORICAL_DISPLAY_CUPS = [
  {
    code: MOROCCO_ELITE_CUP_CODE,
    metadata: MOROCCO_ELITE_CUP_METADATA,
    patches: MOROCCO_ELITE_CUP_PATCHES,
    expectedEditions: 6,
    expectedStandings: 4,
    profile: {
      name: '摩洛哥精英杯',
      shortName: '摩洛精英杯',
      englishName: 'Moroccan Elite Cup',
      alias: 'Coupe d’élite du Maroc、Coupe Léopold Sauvaire',
      externalUrl: MOROCCO_ELITE_CUP_URL,
      description:
        '1940年代至1956年的历史精英杯，成年赛身份和赛事连续性尚有资料缺口，按用户要求仅展示。1948-49 U14届不作为成年俱乐部荣誉，2024年Excellence Cup为另一赛事。'
    }
  },
  {
    code: MOROCCO_INDEPENDENCE_CUP_CODE,
    metadata: MOROCCO_INDEPENDENCE_CUP_METADATA,
    patches: MOROCCO_INDEPENDENCE_CUP_PATCHES,
    expectedEditions: 1,
    expectedStandings: 1,
    profile: {
      name: '摩洛哥独立杯',
      shortName: '摩洛独立杯',
      englishName: 'Independence Cup (Morocco)',
      alias: 'Coupe de l’Indépendance du Maroc',
      externalUrl: MOROCCO_INDEPENDENCE_CUP_URL,
      description:
        '1956年摩洛哥独立纪念赛事，维达德夺冠。参赛范围及联赛分级作用存在不同记述，按用户要求仅展示、不计分，与其他摩洛哥国内赛事分开。'
    }
  }
];
export const MOROCCO_DISPLAY_CUP_SETTINGS = {
  targetType: 'CLUB',
  scopeType: 'COUNTRY',
  category: '其他',
  level: '三级',
  format: '杯赛',
  lifecycleStatus: 'DISCONTINUED',
  enabled: true,
  includeInStats: false,
  dataComplete: false,
  sortOrder: 285
} as const;
