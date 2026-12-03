import {
  austriaTopFlightMetadata,
  buildAustriaTopFlightData
} from './austria-top-flight-shared.js';

export const AUSTRIA_BUNDESLIGA_CODE = 'AUSTRIA_BUNDESLIGA';
export const AUSTRIA_BUNDESLIGA_URL = 'https://en.wikipedia.org/wiki/Austrian_Football_Bundesliga';
export const AUSTRIA_BUNDESLIGA_METADATA = austriaTopFlightMetadata(
  AUSTRIA_BUNDESLIGA_CODE,
  '奥地利足球超级联赛'
);
const data = buildAustriaTopFlightData(AUSTRIA_BUNDESLIGA_CODE, true);
export const AUSTRIA_BUNDESLIGA_PATCHES = data.patches;
export const AUSTRIA_BUNDESLIGA_CLUBS = data.clubs;
