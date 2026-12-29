import type { SeedClub } from '../helpers/competition-seed.js';

export const PAN_PACIFIC_ADDITIONAL_CLUB_SEEDS: Array<
  SeedClub & { uid: string; countryName: string; confederationCode: string }
> = [
  {
    uid: '1300490',
    name: '悉尼FC',
    englishName: 'Sydney FC',
    countryName: '澳大利亚',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Sydney_FC',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '116403',
    name: '山东泰山',
    englishName: 'Shandong Taishan',
    alias: '山东鲁能泰山',
    countryName: '中国',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Shandong_Taishan_F.C.',
    exists: true,
    visibleInCatalog: false
  }
];
