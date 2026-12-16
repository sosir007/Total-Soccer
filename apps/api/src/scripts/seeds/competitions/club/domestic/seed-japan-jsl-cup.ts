import { runJapanHistoricalSeed } from '../../../../helpers/japan-historical-seed.js';
import {
  JAPAN_JSL_CUP_CLUBS as clubs,
  JAPAN_JSL_CUP_METADATA as metadata,
  JAPAN_JSL_CUP_PATCHES as patches,
  JAPAN_JSL_CUP_URL as url
} from '../../../../data/competition-results/club/domestic/japan-jsl-cup.js';

void runJapanHistoricalSeed({
  metadata,
  clubs,
  patches,
  url,
  englishName: 'JSL Cup',
  shortName: 'JSL杯',
  alias: '日本足球联赛杯（JSL）、旧日本联赛杯、JSLカップ、JSLカップ選手権大会',
  description:
    '1976年至1991年举办的日本全国联赛杯，面向JSL一、二级俱乐部，共16届。1973年特别杯为前身；1981年三菱与东芝决赛4-4共享冠军。与1992年起的现代日本联赛杯分别统计。',
  level: '二级',
  format: '杯赛',
  ruleCode: 'CLUB_DOMESTIC_LEVEL_2_CUP',
  scores: [1, 0.5],
  expected: { editions: 16, standings: 28 }
});
