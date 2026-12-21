import type { SeedClub } from '../helpers/competition-seed.js';
import { MANUAL_CLUB_SEEDS } from './manual-club-seeds.js';

// 瑞典赛事共享库内球队名称，新增球队后各赛事使用同一UID与中文名。
export const SWEDEN_HONOR_CLUBS: SeedClub[] = [
  { uid: '1816', name: '马尔默', englishName: 'Malmö FF' },
  { uid: '1803', name: 'IFK哥德堡', englishName: 'IFK Göteborg' },
  { uid: '1780', name: 'AIK索尔纳', englishName: 'AIK' },
  ...MANUAL_CLUB_SEEDS.filter((club) => club.countryName === '瑞典')
];

export const SWEDEN_SOURCE_CLUB_NAMES: Record<string, string> = Object.fromEntries(
  SWEDEN_HONOR_CLUBS.map((club) => [club.englishName!, club.name])
);
SWEDEN_SOURCE_CLUB_NAMES['Hälsingborgs IF'] = '赫尔辛堡';
