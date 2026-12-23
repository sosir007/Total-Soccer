export const CAF_TEAM_AWARD_CODE = 'CAF_MENS_NATIONAL_TEAM_OF_THE_YEAR';
export const CAF_TEAM_AWARD_URL = 'https://en.wikipedia.org/wiki/CAF_National_Team_of_the_Year';
export const CAF_TEAM_AWARD_VERIFIED_AT = '2026-12-18';
export const CAF_TEAM_AWARD_COVERAGE =
  '已逐届核实CAF官方2013–2019、2022–2026男子主奖，共12届；2020、2021未举办。不将《法国足球》的独立历史评选并入CAF官方奖；2012及以前暂未完成官方来源核对。2025摩洛哥U20为主奖获奖者，仅展示0分；独立青年队奖、女足奖、提名不混入，不自动关联球员。';

export const CAF_TEAM_AWARD_COUNTRIES = [
  { name: '尼日利亚', uid: '38' },
  { name: '阿尔及利亚', uid: '5' },
  { name: '科特迪瓦', uid: '24' },
  { name: '乌干达', uid: '52' },
  { name: '埃及', uid: '16' },
  { name: '毛里塔尼亚', uid: '32' },
  { name: '塞内加尔', uid: '41' },
  { name: '摩洛哥', uid: '34' }
];

type Result = {
  year: number;
  country: string;
  team: '成年队' | 'U20青年队';
  sourcePath: string;
};

export const CAF_TEAM_AWARD_RESULTS: Result[] = [
  {
    year: 2013,
    country: '尼日利亚',
    team: '成年队',
    sourcePath: '/news/toure-rules-africa-again/'
  },
  {
    year: 2014,
    country: '阿尔及利亚',
    team: '成年队',
    sourcePath: '/news/algeria-wins-national-team-of-the-year/'
  },
  {
    year: 2015,
    country: '科特迪瓦',
    team: '成年队',
    sourcePath: '/news/cameroon-cote-d-ivoire-are-national-teams-of-the-year/'
  },
  { year: 2016, country: '乌干达', team: '成年队', sourcePath: '/news/awards-winners/' },
  {
    year: 2017,
    country: '埃及',
    team: '成年队',
    sourcePath: '/news/egyptian-salah-crowned-african-player-of-the-year/'
  },
  {
    year: 2018,
    country: '毛里塔尼亚',
    team: '成年队',
    sourcePath: '/news/aiteo-caf-awards-2018-winners/'
  },
  {
    year: 2019,
    country: '阿尔及利亚',
    team: '成年队',
    sourcePath: '/news/mane-oshoala-named-african-footballers-of-2019-at-caf-awards/'
  },
  {
    year: 2022,
    country: '塞内加尔',
    team: '成年队',
    sourcePath:
      '/womens-football/news/mane-oshoala-walk-away-with-caf-men-s-and-women-s-players-of-the-year-top-prize/'
  },
  {
    year: 2023,
    country: '摩洛哥',
    team: '成年队',
    sourcePath: '/news/morocco-crowned-national-team-of-the-year-for-the-first-time/'
  },
  {
    year: 2024,
    country: '科特迪瓦',
    team: '成年队',
    sourcePath:
      '/news/lookman-banda-and-williams-are-big-winners-at-2024-caf-awards-in-marrakech-morocco/'
  },
  {
    year: 2025,
    country: '摩洛哥',
    team: 'U20青年队',
    sourcePath:
      '/news/achraf-hakimi-ghizlane-chebbak-lead-morocco-s-golden-night-at-caf-awards-2025/'
  },
  {
    year: 2026,
    country: '摩洛哥',
    team: '成年队',
    sourcePath:
      '/news/morocco-named-caf-mens-national-team-of-the-year-after-impressive-global-campaign/'
  }
];

export function cafTeamAwardPlacement(row: Result) {
  return row.team === '成年队' ? '获奖' : `获奖（${row.team}，仅展示）`;
}

export function cafTeamAwardSource(row: Result) {
  return `https://www.cafonline.com${row.sourcePath}`;
}
