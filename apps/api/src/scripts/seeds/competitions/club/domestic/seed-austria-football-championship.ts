import { runAustriaTopFlightSeed } from '../../../../helpers/austria-top-flight-seed.js';
import {
  AUSTRIA_FOOTBALL_CHAMPIONSHIP_CLUBS,
  AUSTRIA_FOOTBALL_CHAMPIONSHIP_CODE,
  AUSTRIA_FOOTBALL_CHAMPIONSHIP_PATCHES,
  AUSTRIA_FOOTBALL_CHAMPIONSHIP_URL
} from '../../../../data/competition-results/club/domestic/austria-football-championship.js';

void runAustriaTopFlightSeed({
  code: AUSTRIA_FOOTBALL_CHAMPIONSHIP_CODE,
  name: '奥地利足球锦标赛',
  shortName: '奥地利锦标赛',
  englishName: 'Austrian Football Championship',
  alias: '奥地利历史顶级联赛、1. Klasse、I. Liga、Staatsliga、Nationalliga、Gauliga Ostmark',
  url: AUSTRIA_FOOTBALL_CHAMPIONSHIP_URL,
  modern: false,
  clubs: AUSTRIA_FOOTBALL_CHAMPIONSHIP_CLUBS,
  patches: AUSTRIA_FOOTBALL_CHAMPIONSHIP_PATCHES,
  expected: { editions: 62, standings: 115 }
});
