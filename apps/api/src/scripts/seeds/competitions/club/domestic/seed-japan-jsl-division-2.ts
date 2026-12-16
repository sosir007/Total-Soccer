import { runJapanHistoricalSeed } from '../../../../helpers/japan-historical-seed.js';
import {
  JAPAN_JSL_DIVISION_2_CLUBS as clubs,
  JAPAN_JSL_DIVISION_2_METADATA as metadata,
  JAPAN_JSL_DIVISION_2_PATCHES as patches,
  JAPAN_JSL_DIVISION_2_URL as url
} from '../../../../data/competition-results/club/domestic/japan-jsl-division-2.js';

void runJapanHistoricalSeed({
  metadata,
  clubs,
  patches,
  url,
  englishName: 'Japan Soccer League Division 2',
  shortName: 'JSL乙级',
  alias: '日本足球联赛二级、旧日本乙级联赛、JSL2、日本サッカーリーグ2部',
  description:
    '1972年至1991-92赛季的日本全国第二级联赛。部分年份采用分区前期、上位联赛后期赛制，年度荣誉依据最终排名。其后全国次级联赛由1992-1998旧JFL承接，与1999年起现代J2分别统计。',
  level: '二级',
  format: '联赛',
  ruleCode: 'CLUB_DOMESTIC_LEVEL_2_LEAGUE',
  scores: [1, 0.4, 0.25],
  expected: { editions: 20, standings: 50 }
});
