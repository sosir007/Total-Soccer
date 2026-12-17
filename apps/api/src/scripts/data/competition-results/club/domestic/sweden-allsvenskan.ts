import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SWEDEN_ALLSVENSKAN_CODE = 'SWEDEN_ALLSVENSKAN';
export const SWEDEN_ALLSVENSKAN_URL = 'https://en.wikipedia.org/wiki/Allsvenskan';
export const SWEDEN_ALLSVENSKAN_METADATA: CompetitionDataMetadata = {
  competitionCode: SWEDEN_ALLSVENSKAN_CODE,
  name: '瑞典足球超级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-17',
  sources: [
    { label: '瑞超沿革、赛制与常规赛榜首统计', url: SWEDEN_ALLSVENSKAN_URL },
    {
      label: '最终全国冠军、季后赛决赛及1993年起前三',
      url: 'https://en.wikipedia.org/wiki/List_of_Swedish_football_champions'
    },
    {
      label: 'RSSSF：历史积分榜及1982-1992争冠结果',
      url: 'https://www.rsssf.org/tablesz/zwedhist.html'
    },
    {
      label: '1937-38按进失球比排序，赫尔辛堡亚军、兰斯克鲁纳季军',
      url: 'https://en.wikipedia.org/wiki/1937%E2%80%9338_Allsvenskan'
    },
    { label: 'RSSSF：2026最终积分榜', url: 'https://www.rsssf.org/tablesz/zwed2026.html' }
  ],
  notes: [
    '1924-25至2026共102个完赛赛季，库内5队53冠56亚46季共155条，142条已知库外名次留空并保留结果和来源。2027未赛不录。',
    '1924-25至1929-30保留联赛冠军，但不称全国冠军；早期Svenska Mästerskapet及Svenska Serien独立，不并入。',
    '1982-1990采用季后赛最终冠亚军，四强只在届次备注展示，不推定唯一或并列季军；1991-1992采用冠军组最终前三。常规赛榜首不另授冠，不重复计分。',
    '1957-58为33轮过渡长赛季，只计一届；1959起自然年赛季。按名次记冠亚季，瑞典第四名铜牌不误作季军。',
    '马尔默24冠、IFK哥德堡15冠、AIK索尔纳6冠、赫尔辛堡7冠、哈马比1冠；与常规赛榜首次数、包含早期杯赛的全国冠军总数分别统计。',
    '国内一级联赛，基础冠亚季8/3.2/2乘默认国家质量系数0.5，实际4/1.6/1分；每季单冠，不作频率、规模或冠军分摊，不自动关联球员奖杯。'
  ]
};

export const SWEDEN_ALLSVENSKAN_CLUBS: SeedClub[] = [
  { uid: '1816', name: '马尔默' },
  { uid: '1803', name: 'IFK哥德堡' },
  { uid: '1780', name: 'AIK索尔纳' },
  { uid: '1798', name: '赫尔辛堡' },
  { uid: '1797', name: '哈马比' }
];

export const SWEDEN_ALLSVENSKAN_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  马尔默: [24, 16, 8],
  IFK哥德堡: [15, 12, 14],
  AIK索尔纳: [6, 15, 12],
  赫尔辛堡: [7, 8, 8],
  哈马比: [1, 5, 4]
};

const CLUB_NAMES: Record<string, string> = {
  'Malmö FF': '马尔默',
  'IFK Göteborg': 'IFK哥德堡',
  AIK: 'AIK索尔纳',
  'Helsingborgs IF': '赫尔辛堡',
  'Hammarby IF': '哈马比',
  'IFK Norrköping': '北雪平',
  'Djurgårdens IF': '尤尔加登',
  'IF Elfsborg': '埃尔夫斯堡',
  GAIS: '哥德堡盖斯',
  'Östers IF': '厄斯特',
  'Örgryte IS': '奥尔格里特',
  'Halmstads BK': '哈尔姆斯塔德',
  'Kalmar FF': '卡尔马',
  'Åtvidabergs FF': '阿特维达堡',
  'BK Häcken': '赫根',
  'Örebro SK': '厄勒布鲁',
  'Degerfors IF': '代格福什',
  'IK Sleipner': '斯莱普纳',
  'Mjällby AIF': '米亚尔比',
  'IK Sirius': '天狼星',
  'Landskrona BoIS': '兰斯克鲁纳',
  'Sandvikens IF': '桑德维肯',
  'IFK Malmö': '马尔默IFK',
  'Jönköpings Södra IF': '延雪平南区',
  'Råå IF': 'Råå IF'
};

// 前57届由RSSSF积分榜核对；1937-38按当时的进失球比纠正其页面行序。
// 1982年起由全国冠军表核对，1991、1992第三名取RSSSF冠军组。
const PODIUM_ROWS: Array<[string, string, string, string | null]> = [
  ['1924-25', 'GAIS', 'IFK Göteborg', 'Örgryte IS'],
  ['1925-26', 'Örgryte IS', 'GAIS', 'IFK Göteborg'],
  ['1926-27', 'GAIS', 'IFK Göteborg', 'Helsingborgs IF'],
  ['1927-28', 'Örgryte IS', 'Helsingborgs IF', 'GAIS'],
  ['1928-29', 'Helsingborgs IF', 'Örgryte IS', 'IFK Göteborg'],
  ['1929-30', 'Helsingborgs IF', 'IFK Göteborg', 'IK Sleipner'],
  ['1930-31', 'GAIS', 'AIK', 'IFK Göteborg'],
  ['1931-32', 'AIK', 'Örgryte IS', 'GAIS'],
  ['1932-33', 'Helsingborgs IF', 'GAIS', 'IFK Göteborg'],
  ['1933-34', 'Helsingborgs IF', 'GAIS', 'IFK Göteborg'],
  ['1934-35', 'IFK Göteborg', 'AIK', 'IF Elfsborg'],
  ['1935-36', 'IF Elfsborg', 'AIK', 'Sandvikens IF'],
  ['1936-37', 'AIK', 'IK Sleipner', 'Örgryte IS'],
  ['1937-38', 'IK Sleipner', 'Helsingborgs IF', 'Landskrona BoIS'],
  ['1938-39', 'IF Elfsborg', 'AIK', 'Malmö FF'],
  ['1939-40', 'IF Elfsborg', 'IFK Göteborg', 'Helsingborgs IF'],
  ['1940-41', 'Helsingborgs IF', 'Degerfors IF', 'AIK'],
  ['1941-42', 'IFK Göteborg', 'GAIS', 'IFK Norrköping'],
  ['1942-43', 'IFK Norrköping', 'IF Elfsborg', 'Helsingborgs IF'],
  ['1943-44', 'Malmö FF', 'IF Elfsborg', 'AIK'],
  ['1944-45', 'IFK Norrköping', 'IF Elfsborg', 'Malmö FF'],
  ['1945-46', 'IFK Norrköping', 'Malmö FF', 'IFK Göteborg'],
  ['1946-47', 'IFK Norrköping', 'AIK', 'Malmö FF'],
  ['1947-48', 'IFK Norrköping', 'Malmö FF', 'AIK'],
  ['1948-49', 'Malmö FF', 'Helsingborgs IF', 'GAIS'],
  ['1949-50', 'Malmö FF', 'Jönköpings Södra IF', 'Helsingborgs IF'],
  ['1950-51', 'Malmö FF', 'Råå IF', 'Degerfors IF'],
  ['1951-52', 'IFK Norrköping', 'Malmö FF', 'Helsingborgs IF'],
  ['1952-53', 'Malmö FF', 'IFK Norrköping', 'Djurgårdens IF'],
  ['1953-54', 'GAIS', 'Helsingborgs IF', 'Degerfors IF'],
  ['1954-55', 'Djurgårdens IF', 'Halmstads BK', 'AIK'],
  ['1955-56', 'IFK Norrköping', 'Malmö FF', 'Djurgårdens IF'],
  ['1956-57', 'IFK Norrköping', 'Malmö FF', 'Helsingborgs IF'],
  ['1957-58', 'IFK Göteborg', 'IFK Norrköping', 'Djurgårdens IF'],
  ['1959', 'Djurgårdens IF', 'IFK Norrköping', 'IFK Göteborg'],
  ['1960', 'IFK Norrköping', 'IFK Malmö', 'Örgryte IS'],
  ['1961', 'IF Elfsborg', 'IFK Norrköping', 'IFK Göteborg'],
  ['1962', 'IFK Norrköping', 'Djurgårdens IF', 'IFK Göteborg'],
  ['1963', 'IFK Norrköping', 'Degerfors IF', 'AIK'],
  ['1964', 'Djurgårdens IF', 'Malmö FF', 'Örgryte IS'],
  ['1965', 'Malmö FF', 'IF Elfsborg', 'AIK'],
  ['1966', 'Djurgårdens IF', 'IFK Norrköping', 'IF Elfsborg'],
  ['1967', 'Malmö FF', 'Djurgårdens IF', 'Helsingborgs IF'],
  ['1968', 'Östers IF', 'Malmö FF', 'IFK Norrköping'],
  ['1969', 'IFK Göteborg', 'Malmö FF', 'Djurgårdens IF'],
  ['1970', 'Malmö FF', 'Åtvidabergs FF', 'Djurgårdens IF'],
  ['1971', 'Malmö FF', 'Åtvidabergs FF', 'IFK Norrköping'],
  ['1972', 'Åtvidabergs FF', 'AIK', 'Östers IF'],
  ['1973', 'Åtvidabergs FF', 'Östers IF', 'Djurgårdens IF'],
  ['1974', 'Malmö FF', 'AIK', 'Östers IF'],
  ['1975', 'Malmö FF', 'Östers IF', 'Djurgårdens IF'],
  ['1976', 'Halmstads BK', 'Malmö FF', 'Östers IF'],
  ['1977', 'Malmö FF', 'IF Elfsborg', 'Kalmar FF'],
  ['1978', 'Östers IF', 'Malmö FF', 'IFK Göteborg'],
  ['1979', 'Halmstads BK', 'IFK Göteborg', 'IF Elfsborg'],
  ['1980', 'Östers IF', 'Malmö FF', 'IFK Göteborg'],
  ['1981', 'Östers IF', 'IFK Göteborg', 'IFK Norrköping'],
  ['1982', 'IFK Göteborg', 'Hammarby IF', null],
  ['1983', 'IFK Göteborg', 'Östers IF', null],
  ['1984', 'IFK Göteborg', 'IFK Norrköping', null],
  ['1985', 'Örgryte IS', 'IFK Göteborg', null],
  ['1986', 'Malmö FF', 'AIK', null],
  ['1987', 'IFK Göteborg', 'Malmö FF', null],
  ['1988', 'Malmö FF', 'Djurgårdens IF', null],
  ['1989', 'IFK Norrköping', 'Malmö FF', null],
  ['1990', 'IFK Göteborg', 'IFK Norrköping', null],
  ['1991', 'IFK Göteborg', 'IFK Norrköping', 'Örebro SK'],
  ['1992', 'AIK', 'IFK Norrköping', 'Östers IF'],
  ['1993', 'IFK Göteborg', 'IFK Norrköping', 'AIK'],
  ['1994', 'IFK Göteborg', 'Örebro SK', 'Malmö FF'],
  ['1995', 'IFK Göteborg', 'Helsingborgs IF', 'Halmstads BK'],
  ['1996', 'IFK Göteborg', 'Malmö FF', 'Helsingborgs IF'],
  ['1997', 'Halmstads BK', 'IFK Göteborg', 'Malmö FF'],
  ['1998', 'AIK', 'Helsingborgs IF', 'Hammarby IF'],
  ['1999', 'Helsingborgs IF', 'AIK', 'Halmstads BK'],
  ['2000', 'Halmstads BK', 'Helsingborgs IF', 'AIK'],
  ['2001', 'Hammarby IF', 'Djurgårdens IF', 'AIK'],
  ['2002', 'Djurgårdens IF', 'Malmö FF', 'Örgryte IS'],
  ['2003', 'Djurgårdens IF', 'Hammarby IF', 'Malmö FF'],
  ['2004', 'Malmö FF', 'Halmstads BK', 'IFK Göteborg'],
  ['2005', 'Djurgårdens IF', 'IFK Göteborg', 'Kalmar FF'],
  ['2006', 'IF Elfsborg', 'AIK', 'Hammarby IF'],
  ['2007', 'IFK Göteborg', 'Kalmar FF', 'Djurgårdens IF'],
  ['2008', 'Kalmar FF', 'IF Elfsborg', 'IFK Göteborg'],
  ['2009', 'AIK', 'IFK Göteborg', 'IF Elfsborg'],
  ['2010', 'Malmö FF', 'Helsingborgs IF', 'Örebro SK'],
  ['2011', 'Helsingborgs IF', 'AIK', 'IF Elfsborg'],
  ['2012', 'IF Elfsborg', 'BK Häcken', 'Malmö FF'],
  ['2013', 'Malmö FF', 'AIK', 'IFK Göteborg'],
  ['2014', 'Malmö FF', 'IFK Göteborg', 'AIK'],
  ['2015', 'IFK Norrköping', 'IFK Göteborg', 'AIK'],
  ['2016', 'Malmö FF', 'AIK', 'IFK Norrköping'],
  ['2017', 'Malmö FF', 'AIK', 'Djurgårdens IF'],
  ['2018', 'AIK', 'IFK Norrköping', 'Malmö FF'],
  ['2019', 'Djurgårdens IF', 'Malmö FF', 'Hammarby IF'],
  ['2020', 'Malmö FF', 'IF Elfsborg', 'BK Häcken'],
  ['2021', 'Malmö FF', 'AIK', 'Djurgårdens IF'],
  ['2022', 'BK Häcken', 'Djurgårdens IF', 'Hammarby IF'],
  ['2023', 'Malmö FF', 'IF Elfsborg', 'BK Häcken'],
  ['2024', 'Malmö FF', 'Hammarby IF', 'AIK'],
  ['2025', 'Mjällby AIF', 'Hammarby IF', 'GAIS'],
  ['2026', 'IK Sirius', 'Hammarby IF', 'Djurgårdens IF']
];

const PLAYOFF_CONTEXT: Record<string, [string, string, string]> = {
  '1982': ['IFK哥德堡', '马尔默', '埃尔夫斯堡'],
  '1983': ['AIK索尔纳', 'AIK索尔纳', '马尔默'],
  '1984': ['IFK哥德堡', '哈马比', '布拉格（IK Brage）'],
  '1985': ['马尔默', '卡尔马', '马尔默'],
  '1986': ['马尔默', 'IFK哥德堡', '北雪平'],
  '1987': ['马尔默', '北雪平', '厄斯特'],
  '1988': ['马尔默', 'IFK哥德堡', '奥尔格里特'],
  '1989': ['马尔默', '哥德堡盖斯', '厄勒布鲁'],
  '1990': ['IFK哥德堡', '厄勒布鲁', '厄斯特']
};
const existingNames = new Set(SWEDEN_ALLSVENSKAN_CLUBS.map((club) => club.name));
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];

export const SWEDEN_ALLSVENSKAN_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, ...podium]) => {
    const start = Number(season.slice(0, 4));
    const names = podium.map((club) => {
      if (!club) return null;
      if (!CLUB_NAMES[club]) throw new Error(`${season}缺少球队名称映射：${club}`);
      return CLUB_NAMES[club];
    });
    const missing = names.flatMap((name, i) =>
      name && !existingNames.has(name) ? [`${labels[i]}${name}`] : []
    );
    const playoff = PLAYOFF_CONTEXT[season];
    const context = playoff
      ? `采用季后赛决赛结果；常规赛榜首${playoff[0]}不另授冠；四强出局${playoff[1]}、${playoff[2]}仅在备注展示，不推定季军。`
      : start === 1991 || start === 1992
        ? `采用六队冠军组最终前三；常规赛榜首${start === 1991 ? 'IFK哥德堡' : '北雪平'}不另授冠。`
        : start < 1930
          ? '本届为联赛冠军，当时尚不授予瑞典全国冠军身份；早期全国锦标赛独立。'
          : null;
    const page = playoff
      ? `${season}_Allsvenskan_play-offs`
      : start === 1991 || start === 1992
        ? `${season}_M%C3%A4sterskapsserien`
        : `${season.replace('-', '%E2%80%93')}_Allsvenskan`;
    return {
      competitionCode: SWEDEN_ALLSVENSKAN_CODE,
      name: season,
      season,
      year: season.includes('-') ? start + 1 : start,
      quantity:
        start >= 2008
          ? 16
          : start >= 1993
            ? 14
            : start >= 1991
              ? 10
              : start >= 1982
                ? 12
                : start >= 1973
                  ? 14
                  : 12,
      host: '瑞典，主客场联赛',
      externalUrl: `https://en.wikipedia.org/wiki/${page}`,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: null,
      championShare: null,
      remark: [
        names.flatMap((name, i) => (name ? [`${labels[i]}${name}`] : [])).join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        context,
        season === '1937-38' ? '同分按当时进失球比排序，赫尔辛堡亚军、兰斯克鲁纳季军。' : null,
        season === '1957-58' ? '33轮过渡长赛季，1957年秋至1958年秋，只计一届。' : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((clubName, i) =>
        clubName && existingNames.has(clubName)
          ? [{ placement: placements[i], clubName, remark: `赛季最终${labels[i]}。` }]
          : []
      )
    };
  }
);
