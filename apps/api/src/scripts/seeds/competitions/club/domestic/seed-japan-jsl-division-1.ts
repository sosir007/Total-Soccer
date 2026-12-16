import { runJapanHistoricalSeed } from '../../../../helpers/japan-historical-seed.js';
import {
  JAPAN_JSL_DIVISION_1_CLUBS as clubs,
  JAPAN_JSL_DIVISION_1_METADATA as metadata,
  JAPAN_JSL_DIVISION_1_PATCHES as patches,
  JAPAN_JSL_DIVISION_1_URL as url
} from '../../../../data/competition-results/club/domestic/japan-jsl-division-1.js';

void runJapanHistoricalSeed({
  metadata,
  clubs,
  patches,
  url,
  englishName: 'Japan Soccer League Division 1',
  shortName: 'JSL甲级',
  alias: '日本足球联赛一级、旧日本甲级联赛、JSL1、日本サッカーリーグ1部',
  description:
    '1965年创办、1991-92赛季后停办的日本全国最高级别联赛，1972年增设二级后称JSL一级。企业球队与俱乐部队参加，属于现代J联赛成立前的顶级联赛。与1993年起的现代J1分别统计。',
  level: '一级',
  format: '联赛',
  ruleCode: 'CLUB_DOMESTIC_LEVEL_1_LEAGUE',
  scores: [4, 1.6, 1],
  expected: { editions: 27, standings: 72 }
});
