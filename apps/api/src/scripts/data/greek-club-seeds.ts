import type { SeedClub } from '../helpers/competition-seed.js';

export const GREEK_ADDITIONAL_CLUB_SEEDS: Array<
  SeedClub & { uid: string; countryName: string; confederationCode: string }
> = [
  {
    uid: '967',
    name: '雅典AEK',
    englishName: 'AEK Athens',
    countryName: '希腊',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/AEK_Athens_F.C.',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '982',
    name: '塞萨洛尼基',
    englishName: 'PAOK',
    alias: '塞萨洛尼基PAOK、帕奥克',
    countryName: '希腊',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/PAOK_FC',
    exists: true,
    visibleInCatalog: false
  }
];
