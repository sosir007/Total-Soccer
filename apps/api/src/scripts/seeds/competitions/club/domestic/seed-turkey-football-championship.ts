import { runTurkeyHistoricalCompetitionSeed } from '../../../../helpers/turkey-historical-competition-seed.js';
import {
  TURKEY_FOOTBALL_CHAMPIONSHIP_CLUBS as clubs,
  TURKEY_FOOTBALL_CHAMPIONSHIP_CODE as code,
  TURKEY_FOOTBALL_CHAMPIONSHIP_EXPECTED_COUNTS as counts,
  TURKEY_FOOTBALL_CHAMPIONSHIP_METADATA as metadata,
  TURKEY_FOOTBALL_CHAMPIONSHIP_PATCHES as patches,
  TURKEY_FOOTBALL_CHAMPIONSHIP_URL as url
} from '../../../../data/competition-results/club/domestic/turkey-football-championship.js';

void runTurkeyHistoricalCompetitionSeed({
  code,
  englishName: 'Turkish Football Championship',
  shortName: '土耳其锦标赛',
  alias: 'Türkiye Futbol Şampiyonası、Türkiye Futbol Birinciliği、土耳其全国足球锦标赛',
  url,
  description:
    '1924-1951年作为土耳其全国顶级冠军赛事举办，共16届，已停办。早期淘汰制，1942起决赛小组制；参照历史全国锦标赛使用国内一级联赛计分档位，仅录明确冠亚军、季军赛胜者或决赛小组第三，1952起业余锦标赛阶段独立。与同期全国联赛、土超及现代土耳其杯分别建档。',
  sortOrder: 7992,
  metadata,
  clubs,
  patches,
  counts,
  expected: { editions: 16, standings: 13 }
});
