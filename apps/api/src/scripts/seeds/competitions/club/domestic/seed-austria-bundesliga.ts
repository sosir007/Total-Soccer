import { runAustriaTopFlightSeed } from '../../../../helpers/austria-top-flight-seed.js';
import {
  AUSTRIA_BUNDESLIGA_CLUBS,
  AUSTRIA_BUNDESLIGA_CODE,
  AUSTRIA_BUNDESLIGA_PATCHES,
  AUSTRIA_BUNDESLIGA_URL
} from '../../../../data/competition-results/club/domestic/austria-bundesliga.js';

void runAustriaTopFlightSeed({
  code: AUSTRIA_BUNDESLIGA_CODE,
  name: '奥地利足球超级联赛',
  shortName: '奥超',
  englishName: 'Austrian Football Bundesliga',
  alias: '奥地利足球甲级联赛、奥甲、Österreichische Fußball-Bundesliga、1. Division',
  url: AUSTRIA_BUNDESLIGA_URL,
  modern: true,
  clubs: AUSTRIA_BUNDESLIGA_CLUBS,
  patches: AUSTRIA_BUNDESLIGA_PATCHES,
  expected: { editions: 52, standings: 132 }
});
