import type { SeedEdition } from '../../../../helpers/competition-seed.js';
import { BRAZIL_CHAMPIONS_CUP_PATCH_METADATA } from '../../../competition-patches/club/domestic/brazil-champions-cup.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const BRAZIL_CHAMPIONS_CUP_METADATA: CompetitionDataMetadata = {
  ...BRAZIL_CHAMPIONS_CUP_PATCH_METADATA,
  dataKind: 'competition-results',
  notes: [
    ...(BRAZIL_CHAMPIONS_CUP_PATCH_METADATA.notes ?? []),
    '赛事本体与历届结果由同一个 seed 执行，结果归档在 competition-patches。'
  ]
};

export const BRAZIL_CHAMPIONS_CUP_RESULTS: SeedEdition[] = [];
