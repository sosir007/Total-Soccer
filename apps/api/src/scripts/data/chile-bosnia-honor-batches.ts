import type { SeedCompetitionPatch, SeedClub } from '../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from './competition-metadata.js';
import * as c0 from './competition-results/club/domestic/chile-primera-division.js';
import * as c1 from './competition-results/club/domestic/chile-second-division.js';
import * as c2 from './competition-results/club/domestic/chile-cup.js';
import * as c3 from './competition-results/club/domestic/chile-super-cup.js';
import * as c4 from './competition-results/club/domestic/chile-champions-cup.js';
import * as c5 from './competition-results/club/domestic/chile-republic-cup.js';
import * as c6 from './competition-results/club/domestic/bosnia-premier-league.js';
import * as c7 from './competition-results/club/domestic/bosnia-cup.js';
import * as c8 from './competition-results/club/domestic/bosnia-super-cup.js';
import * as c9 from './competition-results/club/domestic/bosnia-federation-first-league.js';
import * as c10 from './competition-results/club/domestic/bosnia-republika-srpska-first-league.js';
import * as c11 from './competition-results/club/domestic/yugoslav-cup.js';
import * as c12 from './competition-results/club/confederation/mitropa-cup.js';
import * as c13 from './competition-results/club/domestic/yugoslav-first-league.js';
export const CHILE_BOSNIA_HONOR_BATCHES: Array<{
  code: string;
  patches: SeedCompetitionPatch[];
  clubs: SeedClub[];
  metadata: CompetitionDataMetadata;
  dataComplete: boolean;
}> = [
  {
    code: c0.CHILE_PRIMERA_DIVISION_CODE,
    patches: c0.CHILE_PRIMERA_DIVISION_PATCHES,
    clubs: c0.CHILE_PRIMERA_DIVISION_CLUBS,
    metadata: c0.CHILE_PRIMERA_DIVISION_METADATA,
    dataComplete: false
  },
  {
    code: c1.CHILE_SECOND_DIVISION_CODE,
    patches: c1.CHILE_SECOND_DIVISION_PATCHES,
    clubs: c1.CHILE_SECOND_DIVISION_CLUBS,
    metadata: c1.CHILE_SECOND_DIVISION_METADATA,
    dataComplete: false
  },
  {
    code: c2.CHILE_CUP_CODE,
    patches: c2.CHILE_CUP_PATCHES,
    clubs: c2.CHILE_CUP_CLUBS,
    metadata: c2.CHILE_CUP_METADATA,
    dataComplete: false
  },
  {
    code: c3.CHILE_SUPER_CUP_CODE,
    patches: c3.CHILE_SUPER_CUP_PATCHES,
    clubs: c3.CHILE_SUPER_CUP_CLUBS,
    metadata: c3.CHILE_SUPER_CUP_METADATA,
    dataComplete: true
  },
  {
    code: c4.CHILE_CHAMPIONS_CUP_CODE,
    patches: c4.CHILE_CHAMPIONS_CUP_PATCHES,
    clubs: c4.CHILE_CHAMPIONS_CUP_CLUBS,
    metadata: c4.CHILE_CHAMPIONS_CUP_METADATA,
    dataComplete: true
  },
  {
    code: c5.CHILE_REPUBLIC_CUP_CODE,
    patches: c5.CHILE_REPUBLIC_CUP_PATCHES,
    clubs: c5.CHILE_REPUBLIC_CUP_CLUBS,
    metadata: c5.CHILE_REPUBLIC_CUP_METADATA,
    dataComplete: false
  },
  {
    code: c6.BOSNIA_PREMIER_LEAGUE_CODE,
    patches: c6.BOSNIA_PREMIER_LEAGUE_PATCHES,
    clubs: c6.BOSNIA_PREMIER_LEAGUE_CLUBS,
    metadata: c6.BOSNIA_PREMIER_LEAGUE_METADATA,
    dataComplete: false
  },
  {
    code: c7.BOSNIA_CUP_CODE,
    patches: c7.BOSNIA_CUP_PATCHES,
    clubs: c7.BOSNIA_CUP_CLUBS,
    metadata: c7.BOSNIA_CUP_METADATA,
    dataComplete: true
  },
  {
    code: c8.BOSNIA_SUPER_CUP_CODE,
    patches: c8.BOSNIA_SUPER_CUP_PATCHES,
    clubs: c8.BOSNIA_SUPER_CUP_CLUBS,
    metadata: c8.BOSNIA_SUPER_CUP_METADATA,
    dataComplete: true
  },
  {
    code: c9.BOSNIA_FEDERATION_FIRST_LEAGUE_CODE,
    patches: c9.BOSNIA_FEDERATION_FIRST_LEAGUE_PATCHES,
    clubs: c9.BOSNIA_FEDERATION_FIRST_LEAGUE_CLUBS,
    metadata: c9.BOSNIA_FEDERATION_FIRST_LEAGUE_METADATA,
    dataComplete: false
  },
  {
    code: c10.BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_CODE,
    patches: c10.BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_PATCHES,
    clubs: c10.BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_CLUBS,
    metadata: c10.BOSNIA_REPUBLIKA_SRPSKA_FIRST_LEAGUE_METADATA,
    dataComplete: false
  },
  {
    code: c11.YUGOSLAV_CUP_CODE,
    patches: c11.YUGOSLAV_CUP_PATCHES,
    clubs: c11.YUGOSLAV_CUP_CLUBS,
    metadata: c11.YUGOSLAV_CUP_METADATA,
    dataComplete: false
  },
  {
    code: 'MITROPA_CUP',
    patches: c12.MITROPA_CUP_RESULTS.map((row) => ({
      ...row,
      competitionCode: 'MITROPA_CUP',
      standings: c12.buildMitropaCupStandings(row)
    })),
    clubs: c12.MITROPA_CUP_REQUIRED_CLUBS,
    metadata: c12.MITROPA_CUP_METADATA,
    dataComplete: false
  },
  {
    code: c13.YUGOSLAV_FIRST_LEAGUE_CODE,
    patches: c13.YUGOSLAV_FIRST_LEAGUE_PATCHES,
    clubs: c13.YUGOSLAV_FIRST_LEAGUE_CLUBS,
    metadata: c13.YUGOSLAV_FIRST_LEAGUE_METADATA,
    dataComplete: false
  }
];
