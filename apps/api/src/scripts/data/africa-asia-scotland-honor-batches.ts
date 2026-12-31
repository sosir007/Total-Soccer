import type { SeedCompetitionPatch } from '../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from './competition-metadata.js';
import * as c0 from './competition-results/club/confederation/caf-champions-league.js';
import * as c1 from './competition-results/club/confederation/african-cup-winners-cup.js';
import * as c2 from './competition-results/club/confederation/caf-super-cup.js';
import * as c3 from './competition-results/club/confederation/afc-champions-league-elite.js';
import * as c4 from './competition-results/club/global/afro-asian-club-championship.js';
import * as c5 from './competition-results/club/global/arab-club-champions-cup.js';
import * as c6 from './competition-results/club/global/arab-cup-winners-cup.js';
import * as c7 from './competition-results/club/global/arab-super-cup.js';
import * as c8 from './competition-results/club/domestic/morocco-botola-pro.js';
import * as c9 from './competition-results/club/domestic/morocco-throne-cup.js';
import * as c10 from './competition-results/club/domestic/scotland-premiership.js';
import * as c11 from './competition-results/club/domestic/scotland-cup.js';
import * as c12 from './competition-results/club/domestic/scotland-league-cup.js';
import * as c13 from './competition-results/club/domestic/scotland-championship.js';
import * as c14 from './competition-results/club/domestic/scotland-challenge-cup.js';
import * as c15 from './competition-results/club/domestic/morocco-super-cup.js';
import * as c16 from './competition-results/club/domestic/morocco-elite-cup.js';
export const AFRICA_ASIA_SCOTLAND_HONOR_BATCHES: Array<{
  code: string;
  patches: SeedCompetitionPatch[];
  metadata: CompetitionDataMetadata;
}> = [
  {
    code: c0.CAF_CHAMPIONS_LEAGUE_CODE,
    patches: c0.CAF_CHAMPIONS_LEAGUE_PATCHES,
    metadata: c0.CAF_CHAMPIONS_LEAGUE_METADATA
  },
  {
    code: c1.AFRICAN_CUP_WINNERS_CUP_CODE,
    patches: c1.AFRICAN_CUP_WINNERS_CUP_PATCHES,
    metadata: c1.AFRICAN_CUP_WINNERS_CUP_METADATA
  },
  {
    code: c2.CAF_SUPER_CUP_CODE,
    patches: c2.CAF_SUPER_CUP_PATCHES,
    metadata: c2.CAF_SUPER_CUP_METADATA
  },
  {
    code: c3.AFC_CHAMPIONS_LEAGUE_ELITE_CODE,
    patches: c3.AFC_CHAMPIONS_LEAGUE_ELITE_PATCHES,
    metadata: c3.AFC_CHAMPIONS_LEAGUE_ELITE_METADATA
  },
  {
    code: c4.AFRO_ASIAN_CLUB_CHAMPIONSHIP_CODE,
    patches: c4.AFRO_ASIAN_CLUB_CHAMPIONSHIP_PATCHES,
    metadata: c4.AFRO_ASIAN_CLUB_CHAMPIONSHIP_METADATA
  },
  {
    code: c5.ARAB_CLUB_CHAMPIONS_CUP_CODE,
    patches: c5.ARAB_CLUB_CHAMPIONS_CUP_PATCHES,
    metadata: c5.ARAB_CLUB_CHAMPIONS_CUP_METADATA
  },
  {
    code: c6.ARAB_CUP_WINNERS_CUP_CODE,
    patches: c6.ARAB_CUP_WINNERS_CUP_PATCHES,
    metadata: c6.ARAB_CUP_WINNERS_CUP_METADATA
  },
  {
    code: c7.ARAB_SUPER_CUP_CODE,
    patches: c7.ARAB_SUPER_CUP_PATCHES,
    metadata: c7.ARAB_SUPER_CUP_METADATA
  },
  {
    code: c8.MOROCCO_BOTOLA_PRO_CODE,
    patches: c8.MOROCCO_BOTOLA_PRO_PATCHES,
    metadata: c8.MOROCCO_BOTOLA_PRO_METADATA
  },
  {
    code: c9.MOROCCO_THRONE_CUP_CODE,
    patches: c9.MOROCCO_THRONE_CUP_PATCHES,
    metadata: c9.MOROCCO_THRONE_CUP_METADATA
  },
  {
    code: c10.SCOTLAND_PREMIERSHIP_CODE,
    patches: c10.SCOTLAND_PREMIERSHIP_PATCHES,
    metadata: c10.SCOTLAND_PREMIERSHIP_METADATA
  },
  {
    code: c11.SCOTLAND_CUP_CODE,
    patches: c11.SCOTLAND_CUP_PATCHES,
    metadata: c11.SCOTLAND_CUP_METADATA
  },
  {
    code: c12.SCOTLAND_LEAGUE_CUP_CODE,
    patches: c12.SCOTLAND_LEAGUE_CUP_PATCHES,
    metadata: c12.SCOTLAND_LEAGUE_CUP_METADATA
  },
  {
    code: c13.SCOTLAND_CHAMPIONSHIP_CODE,
    patches: c13.SCOTLAND_CHAMPIONSHIP_PATCHES,
    metadata: c13.SCOTLAND_CHAMPIONSHIP_METADATA
  },
  {
    code: c14.SCOTLAND_CHALLENGE_CUP_CODE,
    patches: c14.SCOTLAND_CHALLENGE_CUP_PATCHES,
    metadata: c14.SCOTLAND_CHALLENGE_CUP_METADATA
  },
  {
    code: c15.MOROCCO_SUPER_CUP_CODE,
    patches: c15.MOROCCO_SUPER_CUP_PATCHES,
    metadata: c15.MOROCCO_SUPER_CUP_METADATA
  },
  {
    code: c16.MOROCCO_ELITE_CUP_CODE,
    patches: c16.MOROCCO_ELITE_CUP_PATCHES,
    metadata: c16.MOROCCO_ELITE_CUP_METADATA
  }
];
