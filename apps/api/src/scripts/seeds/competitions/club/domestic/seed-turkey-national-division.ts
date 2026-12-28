import { runTurkeyHistoricalCompetitionSeed } from '../../../../helpers/turkey-historical-competition-seed.js';
import {
  TURKEY_NATIONAL_DIVISION_CLUBS as clubs,
  TURKEY_NATIONAL_DIVISION_CODE as code,
  TURKEY_NATIONAL_DIVISION_EXPECTED_COUNTS as counts,
  TURKEY_NATIONAL_DIVISION_METADATA as metadata,
  TURKEY_NATIONAL_DIVISION_PATCHES as patches,
  TURKEY_NATIONAL_DIVISION_URL as url
} from '../../../../data/competition-results/club/domestic/turkey-national-division.js';

void runTurkeyHistoricalCompetitionSeed({
  code,
  englishName: 'Turkish National Division',
  shortName: '土耳其全国联赛',
  alias:
    'Millî Küme、Milli Kume、Maarif Mükâfâtı、Millî Eğitim Kupası、Turkish National Division（1937-1950）',
  url,
  description:
    '1937-1950年由土耳其足协举办的早期全国顶级联赛，共11届，已停办。以全国最终积分榜前三名计荣誉，与同期全国足球锦标赛和1959起的土超分别建档；历史名称Maarif Mükâfâtı、Millî Eğitim Kupası沿用本赛事，不按名称误归普通杯赛。',
  sortOrder: 7991,
  metadata,
  clubs,
  patches,
  counts,
  expected: { editions: 11, standings: 27 }
});
