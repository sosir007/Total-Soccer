export const CAF_TEAM_AWARD_CODE = 'CAF_MENS_NATIONAL_TEAM_OF_THE_YEAR';
export const CAF_TEAM_AWARD_URL = 'https://en.wikipedia.org/wiki/CAF_National_Team_of_the_Year';
export const CAF_TEAM_AWARD_VERIFIED_AT = '2026-12-18';
export const CAF_TEAM_AWARD_COVERAGE =
  '按确认的维基合并历史名单保存1980–2026共45届45条：1980–2003《法国足球》阶段24届，2004起CAF阶段21届；2020、2021未举办。14国44次成年队获奖各1分，2025摩洛哥U20获主奖仅展示0分。1990、1991依维基收录，RSSSF留空；1992按维基只录科特迪瓦，并注明RSSSF另列尼日利亚共同获奖的分歧。2004–2006两来源的主办阶段表述不同，不重复建届。女足、独立青年队奖、提名不混入，不自动关联球员。';
export const CAF_TEAM_AWARD_RSSSF_URL = 'https://www.rsssf.org/miscellaneous/afr-toy.html';

export const CAF_TEAM_AWARD_COUNTRIES = [
  { name: '尼日利亚', uid: '38' },
  { name: '阿尔及利亚', uid: '5' },
  { name: '科特迪瓦', uid: '24' },
  { name: '乌干达', uid: '52' },
  { name: '埃及', uid: '16' },
  { name: '毛里塔尼亚', uid: '32' },
  { name: '塞内加尔', uid: '41' },
  { name: '摩洛哥', uid: '34' },
  { name: '喀麦隆', uid: '11' },
  { name: '加纳', uid: '21' },
  { name: '突尼斯', uid: '51' },
  { name: '南非', uid: '45' },
  { name: '博茨瓦纳', uid: '8' },
  { name: '赞比亚', uid: '54' }
];

type Result = {
  year: number;
  country: string;
  team: '成年队' | 'U20青年队';
  sourcePath?: string;
};

const historicalWinners: Array<[number, string]> = [
  [1980, '阿尔及利亚'],
  [1981, '阿尔及利亚'],
  [1982, '阿尔及利亚'],
  [1983, '加纳'],
  [1984, '喀麦隆'],
  [1985, '摩洛哥'],
  [1986, '摩洛哥'],
  [1987, '喀麦隆'],
  [1988, '喀麦隆'],
  [1989, '喀麦隆'],
  [1990, '喀麦隆'],
  [1991, '阿尔及利亚'],
  [1992, '科特迪瓦'],
  [1993, '尼日利亚'],
  [1994, '尼日利亚'],
  [1995, '突尼斯'],
  [1996, '南非'],
  [1997, '摩洛哥'],
  [1998, '埃及'],
  [1999, '突尼斯'],
  [2000, '喀麦隆'],
  [2001, '塞内加尔'],
  [2002, '塞内加尔'],
  [2003, '喀麦隆'],
  [2004, '突尼斯'],
  [2005, '突尼斯'],
  [2006, '加纳'],
  [2007, '塞内加尔'],
  [2008, '埃及'],
  [2009, '阿尔及利亚'],
  [2010, '加纳'],
  [2011, '博茨瓦纳'],
  [2012, '赞比亚']
];

export const CAF_TEAM_AWARD_RESULTS: Result[] = [
  ...historicalWinners.map(([year, country]): Result => ({ year, country, team: '成年队' })),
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
  if (row.sourcePath) return `https://www.cafonline.com${row.sourcePath}`;
  return row.year < 2004 && ![1990, 1991, 1992].includes(row.year)
    ? CAF_TEAM_AWARD_RSSSF_URL
    : CAF_TEAM_AWARD_URL;
}

export function cafTeamAwardEditionRemark(row: Result) {
  const stage = row.year < 2004 ? '《法国足球》历史评选阶段' : 'CAF评选阶段';
  const notes = [`${stage}；按已确认的维基合并名单及奖项年份登记；${CAF_TEAM_AWARD_URL}`];
  if ([1990, 1991].includes(row.year))
    notes.push(`本届依维基名单收录；RSSSF本年留空，尚未交叉确认：${CAF_TEAM_AWARD_RSSSF_URL}`);
  if (row.year === 1992)
    notes.push(
      `按维基只录科特迪瓦；RSSSF另列科特迪瓦与尼日利亚共同获奖，保留来源分歧：${CAF_TEAM_AWARD_RSSSF_URL}`
    );
  if (row.year >= 2004 && row.year <= 2006)
    notes.push(
      `主办阶段按维基归CAF；RSSSF仍列为《法国足球》评选，同年同队只保存一次：${CAF_TEAM_AWARD_RSSSF_URL}`
    );
  if (row.team !== '成年队')
    notes.push(`${row.country}${row.team}获主奖；仅展示0分，不计成年队分数，与独立青年队奖区分。`);
  else notes.push('成年队最终获奖，按项目统一历史口径计1分。');
  return notes.join('；');
}
