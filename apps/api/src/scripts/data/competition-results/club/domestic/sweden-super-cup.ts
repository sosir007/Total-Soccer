import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { SWEDEN_HONOR_CLUBS, SWEDEN_SOURCE_CLUB_NAMES } from '../../../sweden-clubs.js';

export const SWEDEN_SUPER_CUP_CODE = 'SWEDEN_SUPER_CUP';
export const SWEDEN_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Svenska_Supercupen';

export const SWEDEN_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: SWEDEN_SUPER_CUP_CODE,
  name: '瑞典超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '瑞典超级杯沿革、九届赛果和球队次数', url: SWEDEN_SUPER_CUP_URL },
    {
      label: 'Fotbollskanalen：2012年双冠递补及2013年赛历调整讨论',
      url: 'https://www.fotbollskanalen.se/artiklar/allsvenskan/cupmastare-saknas--elfsborg-kan-fa-mota-hacken-i-supercupen'
    },
    {
      label: '2014决赛：加时2-2、马尔默点球5-4获胜',
      url: 'https://en.wikipedia.org/wiki/2014_Svenska_Supercupen'
    }
  ],
  notes: [
    '2007-2015共九届，已停办；七支获荣誉球队全部入库，9冠9亚共18条、6.75分，冠亚军完整，不自动关联球员奖杯。',
    '2007-2012春季举行，对应上一年联赛及杯赛；2013起改为赛季结束后的秋季比赛。按超级杯实际举办自然年归档，不按资格来源年份倒推荣誉，也不为未举办的2013春季额外赛事创建届次。',
    '联赛冠军对杯赛冠军，双冠由联赛亚军递补；2010的IFK哥德堡及2012的AIK以联赛亚军身份参赛，不能反推其获得杯赛冠军。与瑞超、瑞典杯及女子超级杯分别记录。',
    '每届2队、单场决胜，采用FINAL_ONLY；2014加时2-2、点球5-4只记一次马尔默冠军。国内三级为项目计分档位，基础冠亚军1/0.5乘默认国家质量系数0.5为0.5/0.25分，无频率、规模或冠军分摊，不推定季殿军。'
  ]
};

export const SWEDEN_SUPER_CUP_CLUBS: SeedClub[] = SWEDEN_HONOR_CLUBS;

export const SWEDEN_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  马尔默: [2, 1],
  IFK哥德堡: [1, 4],
  AIK索尔纳: [1, 1],
  北雪平: [1, 0],
  埃尔夫斯堡: [1, 1],
  哈尔姆斯塔德: [0, 0],
  卡尔马: [1, 1],
  赫根: [0, 0],
  斯莱普纳: [0, 0],
  尤尔加登: [0, 0],
  米亚尔比: [0, 0],
  天狼星: [0, 0],
  厄勒布鲁: [0, 0],
  代格福什: [0, 0],
  哥德堡盖斯: [0, 0],
  奥斯达: [0, 0],
  奥尔格里特: [0, 0],
  兰斯克鲁纳: [0, 0],
  桑德维肯: [0, 0],
  阿特维达堡: [0, 0],
  IFK斯德哥尔摩: [0, 0],
  赫尔辛堡: [2, 1],
  哈马比: [0, 0]
};

const CLUB_NAMES: Record<string, string> = SWEDEN_SOURCE_CLUB_NAMES;

// 举办年、来源时名冠军/亚军、冠军视角比分及实际场地。
const FINAL_ROWS: Array<[number, string, string, string, string]> = [
  [2007, 'IF Elfsborg', 'Helsingborgs IF', '1-0', 'Borås Arena'],
  [2008, 'IFK Göteborg', 'Kalmar FF', '3-1', 'Ullevi'],
  [2009, 'Kalmar FF', 'IFK Göteborg', '1-0', 'Fredriksskans'],
  [2010, 'AIK', 'IFK Göteborg', '1-0', 'Råsunda'],
  [2011, 'Helsingborgs IF', 'Malmö FF', '2-1', 'Swedbank Stadion'],
  [2012, 'Helsingborgs IF', 'AIK', '2-0', 'Olympia'],
  [2013, 'Malmö FF', 'IFK Göteborg', '3-2', 'Swedbank Stadion'],
  [2014, 'Malmö FF', 'IF Elfsborg', '加时2-2，点球5-4', 'Malmö Stadion'],
  [2015, 'IFK Norrköping', 'IFK Göteborg', '3-0', 'Nya Parken']
];

export const SWEDEN_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([year, champion, runnerUp, score, venue]) => {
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
      competitionCode: SWEDEN_SUPER_CUP_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: 2,
      host: `瑞典，${venue}`,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      externalUrl: `https://en.wikipedia.org/wiki/${year}_Svenska_Supercupen`,
      remark: [
        names
          .map((name, index) => `${labels[index]}${CLUB_NAMES[name] ?? name}（来源名${name}）`)
          .join('，') + '。',
        `决赛${score}。`,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        year <= 2012
          ? `春季举办，参赛资格来自${year - 1}年联赛及杯赛。`
          : '赛历调整后于当年秋季举办。',
        year === 2010 ? 'AIK获2009年联赛及杯赛双冠，IFK哥德堡以联赛亚军递补。' : null,
        year === 2012 ? '赫尔辛堡获2011年联赛及杯赛双冠，AIK以联赛亚军递补。' : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        CLUB_NAMES[name]
          ? [
              {
                placement: placements[index],
                clubName: CLUB_NAMES[name],
                remark: `超级杯${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
