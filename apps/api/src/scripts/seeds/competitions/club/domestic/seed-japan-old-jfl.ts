import { runJapanHistoricalSeed } from '../../../../helpers/japan-historical-seed.js';
import {
  JAPAN_OLD_JFL_CLUBS as clubs,
  JAPAN_OLD_JFL_METADATA as metadata,
  JAPAN_OLD_JFL_PATCHES as patches,
  JAPAN_OLD_JFL_URL as url
} from '../../../../data/competition-results/club/domestic/japan-old-jfl.js';

void runJapanHistoricalSeed({
  metadata,
  clubs,
  patches,
  url,
  englishName: 'Japan Football League (1992-1998)',
  shortName: '旧JFL',
  alias:
    'ジャパンフットボールリーグ、旧日本足球联赛、旧JFL一级、Japan Football League Division 1 (1992-1993)',
  description:
    '1992年至1998年举办的日本全国第二级联赛。1992、1993年分两级，其中Division 1为全国第二级、Division 2为第三级；1994年起合并为单级。与1999年成立的新JFL及现代J2分别统计。',
  level: '二级',
  format: '联赛',
  ruleCode: 'CLUB_DOMESTIC_LEVEL_2_LEAGUE',
  scores: [1, 0.4, 0.25],
  expected: { editions: 7, standings: 19 }
});
