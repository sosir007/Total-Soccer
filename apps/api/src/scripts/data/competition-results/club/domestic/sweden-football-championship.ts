import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SWEDEN_FOOTBALL_CHAMPIONSHIP_CODE = 'SWEDEN_FOOTBALL_CHAMPIONSHIP';
export const SWEDEN_FOOTBALL_CHAMPIONSHIP_URL =
  'https://en.wikipedia.org/wiki/Svenska_M%C3%A4sterskapet';
const RSSSF_URL = 'https://www.rsssf.org/tablesz/zwedchamp1925.html';

export const SWEDEN_FOOTBALL_CHAMPIONSHIP_METADATA: CompetitionDataMetadata = {
  competitionCode: SWEDEN_FOOTBALL_CHAMPIONSHIP_CODE,
  name: '瑞典足球锦标赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-17',
  sources: [
    {
      label: 'Svenska Mästerskapet：1896-1925沿革及历届冠亚军',
      url: SWEDEN_FOOTBALL_CHAMPIONSHIP_URL
    },
    { label: 'RSSSF：1901及1903-1925逐届淘汰赛、决赛和重赛', url: RSSSF_URL },
    { label: '1898：AIK亚军', url: 'https://en.wikipedia.org/wiki/1898_Svenska_M%C3%A4sterskapet' },
    { label: '1900：AIK首冠', url: 'https://en.wikipedia.org/wiki/1900_Svenska_M%C3%A4sterskapet' }
  ],
  notes: [
    '1896-1925共30届，已停办；淘汰赛决定全国冠军。与瑞超、早期Svenska Serien及1941起瑞典杯分别建档，不将全国冠军头衔再建一套重复计分记录。',
    '按用户确认参照德国足球锦标赛，使用国内一级联赛计分档位及FINAL_ONLY，只录明确冠亚军，不推定季军。基础8/3.2乘瑞典默认国家质量系数0.5为4/1.6分，无频率、规模或冠军分摊。',
    '仅关联库内球队9冠6亚共15条45.6分：AIK索尔纳6冠2亚27.2分、IFK哥德堡3冠12分、赫尔辛堡2亚3.2分、哈马比1亚1.6分、IFK斯德哥尔摩1905亚军1.6分；马尔默无此项荣誉。45条库外名次留空并逐届保留来源，不新增球队，不自动关联球员奖杯。',
    '球队详情按用户确认合并瑞超与本赛事，次数和年份汇总，保留两个赛事入口及原始赛季来源；赛事本体和计分各自独立，不改变瑞超已有名次。',
    '1901AIK因对手Örgryte IS第二队弃权获冠，按正式结果记一次冠军及亚军，第二队不归并为一队。1914和1918的Hälsingborgs IF映射既有赫尔辛堡，1922的Hammarby FF映射哈马比。重赛和加时只记一次荣誉。',
    '未逐届核实参赛总数，quantity留空；有单季条目的使用有效链接，其余使用RSSSF逐年锚点，避免维基红链。1924、1925与瑞超初创期并存，各为独立赛事；该时段瑞超榜首不称全国冠军。'
  ]
};

export const SWEDEN_FOOTBALL_CHAMPIONSHIP_CLUBS: SeedClub[] = [
  { uid: '1816', name: '马尔默' },
  { uid: '1780', name: 'AIK索尔纳' },
  { uid: '1803', name: 'IFK哥德堡' },
  { uid: '1798', name: '赫尔辛堡' },
  { uid: '1797', name: '哈马比' },
  { uid: '9000000005', name: 'IFK斯德哥尔摩' }
];

export const SWEDEN_FOOTBALL_CHAMPIONSHIP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  马尔默: [0, 0],
  AIK索尔纳: [6, 2],
  IFK哥德堡: [3, 0],
  赫尔辛堡: [0, 2],
  哈马比: [0, 1],
  IFK斯德哥尔摩: [0, 1]
};

const CLUB_NAMES: Record<string, string> = {
  AIK: 'AIK索尔纳',
  'IFK Göteborg': 'IFK哥德堡',
  'Hälsingborgs IF': '赫尔辛堡',
  'Hammarby IF': '哈马比',
  'IFK Stockholm': 'IFK斯德哥尔摩'
};

// 自然年、冠军、亚军、明确的决赛说明；二队保留独立来源名，不映射为一队。
const FINAL_ROWS: Array<[number, string, string, string?]> = [
  [1896, 'Örgryte IS', 'IS Idrottens Vänner'],
  [1897, 'Örgryte IS', 'Örgryte IS 2'],
  [1898, 'Örgryte IS', 'AIK', '7月30日，Örgryte IS 3-0 AIK，斯德哥尔摩Gärdet。'],
  [1899, 'Örgryte IS', 'Göteborgs FF'],
  [1900, 'AIK', 'Örgryte IS', '7月29日，AIK 1-0 Örgryte IS，斯德哥尔摩Lindarängen。'],
  [
    1901,
    'AIK',
    'Örgryte IS 2',
    '9月8日，Örgryte IS第二队弃权，AIK获正式冠军；对手亚军保留，二队不归并为一队。'
  ],
  [1902, 'Örgryte IS', 'Jönköpings AIF'],
  [1903, 'Göteborgs IF', 'Göteborgs FF'],
  [1904, 'Örgryte IS', 'Djurgårdens IF'],
  [1905, 'Örgryte IS', 'IFK Stockholm'],
  [1906, 'Örgryte IS', 'Djurgårdens IF'],
  [1907, 'Örgryte IS', 'IFK Uppsala'],
  [1908, 'IFK Göteborg', 'IFK Uppsala', '10月11日，IFK Göteborg 4-3 IFK Uppsala。'],
  [1909, 'Örgryte IS', 'Djurgårdens IF'],
  [1910, 'IFK Göteborg', 'Djurgårdens IF', '10月16日，IFK Göteborg 3-0 Djurgårdens IF。'],
  [1911, 'AIK', 'IFK Uppsala', '10月8日，AIK 3-2 IFK Uppsala。'],
  [
    1912,
    'Djurgårdens IF',
    'Örgryte IS',
    '决赛0-0、首次重赛2-2，第二次重赛Djurgårdens IF 3-1胜出，只计一届。'
  ],
  [1913, 'Örgryte IS', 'Djurgårdens IF'],
  [
    1914,
    'AIK',
    'Hälsingborgs IF',
    '11月1日，AIK 7-2 Hälsingborgs IF；总表现代拼写Helsingborgs IF为同一队。'
  ],
  [1915, 'Djurgårdens IF', 'Örgryte IS'],
  [1916, 'AIK', 'Djurgårdens IF', '10月22日，AIK 3-1 Djurgårdens IF。'],
  [1917, 'Djurgårdens IF', 'AIK', '11月11日，Djurgårdens IF 3-1 AIK。'],
  [
    1918,
    'IFK Göteborg',
    'Hälsingborgs IF',
    '10月6日，IFK Göteborg 5-0 Hälsingborgs IF；总表现代拼写Helsingborgs IF为同一队。'
  ],
  [1919, 'GAIS', 'Djurgårdens IF'],
  [1920, 'Djurgårdens IF', 'IK Sleipner'],
  [1921, 'IFK Eskilstuna', 'IK Sleipner'],
  [1922, 'GAIS', 'Hammarby IF', '10月8日，GAIS 3-1 Hammarby；RSSSF时名Hammarby FF映射既有哈马比。'],
  [1923, 'AIK', 'IFK Eskilstuna', '10月21日，AIK加时5-1 IFK Eskilstuna。'],
  [1924, 'Fässbergs IF', 'IK Sirius'],
  [1925, 'Brynäs IF', 'BK Derby']
];

export const SWEDEN_FOOTBALL_CHAMPIONSHIP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([year, champion, runnerUp, finalRemark]) => {
    const names = [champion, runnerUp];
    const labels = ['冠军', '亚军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP
    ];
    const missing = names.flatMap((name, index) =>
      CLUB_NAMES[name] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: SWEDEN_FOOTBALL_CHAMPIONSHIP_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: null,
      host: '瑞典',
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      externalUrl:
        year <= 1908 || [1912, 1915, 1917, 1920].includes(year)
          ? `https://en.wikipedia.org/wiki/${year}_Svenska_M%C3%A4sterskapet`
          : `${RSSSF_URL}#${String(year).slice(-2)}`,
      remark: [
        names
          .map((name, index) => `${labels[index]}${CLUB_NAMES[name] ?? name}（来源名${name}）`)
          .join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        finalRemark,
        '全国冠军淘汰赛；只记明确冠亚军，不推定季殿军。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        CLUB_NAMES[name]
          ? [
              {
                placement: placements[index],
                clubName: CLUB_NAMES[name],
                remark: `全国锦标赛${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
