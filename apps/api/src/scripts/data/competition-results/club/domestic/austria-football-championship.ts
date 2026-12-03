import {
  austriaTopFlightMetadata,
  buildAustriaTopFlightData
} from './austria-top-flight-shared.js';

export const AUSTRIA_FOOTBALL_CHAMPIONSHIP_CODE = 'AUSTRIA_FOOTBALL_CHAMPIONSHIP';
export const AUSTRIA_FOOTBALL_CHAMPIONSHIP_URL =
  'https://en.wikipedia.org/wiki/List_of_Austrian_football_champions';
export const AUSTRIA_FOOTBALL_CHAMPIONSHIP_METADATA = austriaTopFlightMetadata(
  AUSTRIA_FOOTBALL_CHAMPIONSHIP_CODE,
  '奥地利足球锦标赛'
);
const data = buildAustriaTopFlightData(AUSTRIA_FOOTBALL_CHAMPIONSHIP_CODE, false);
export const AUSTRIA_FOOTBALL_CHAMPIONSHIP_PATCHES = data.patches;
export const AUSTRIA_FOOTBALL_CHAMPIONSHIP_CLUBS = data.clubs;
