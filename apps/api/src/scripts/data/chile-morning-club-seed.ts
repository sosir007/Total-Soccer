import type { SeedClub } from '../helpers/competition-seed.js';

export const SANTIAGO_MORNING_CLUB_SEED: SeedClub & {
  uid: string;
  countryName: string;
  confederationCode: string;
  importKey: string;
} = {
  uid: '130779',
  importKey: 'manual-club:santiago-morning',
  name: '圣地亚哥早晨',
  englishName: 'Santiago Morning',
  countryName: '智利',
  confederationCode: 'CONMEBOL',
  externalUrl: 'https://en.wikipedia.org/wiki/Santiago_Morning',
  exists: true,
  visibleInCatalog: false,
  remark:
    '用户提供UID130779，替换原临时UID9000000011并保留原实体。Club de Deportes Santiago Morning，1936年由Santiago FC与Morning Star合并形成；不与圣地亚哥流浪者或圣迭戈FC混同。'
};
