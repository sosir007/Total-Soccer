import { CompetitionEditionStandingMode } from '@prisma/client';
import {
  buildCompetitionResultStandings,
  type TopFourCompetitionResult
} from '../../../../helpers/competition-results.js';
import type { SeedCountry, SeedStanding } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const AFRICAN_GAMES_MENS_FOOTBALL_CODE = 'AFRICAN_GAMES_MENS_FOOTBALL';
export const AFRICAN_GAMES_MENS_FOOTBALL_URL =
  'https://en.wikipedia.org/wiki/Football_at_the_African_Games';
export const AFRICAN_GAMES_MENS_FOOTBALL_METADATA: CompetitionDataMetadata = {
  competitionCode: AFRICAN_GAMES_MENS_FOOTBALL_CODE,
  name: '非洲运动会男子足球赛',
  dataKind: 'competition-results',
  target: 'national-team',
  scope: 'confederation',
  lastVerifiedAt: '2026-12-18',
  sources: [
    {
      label: 'RSSSF非洲运动会历届男足及成年/U23/U20沿革',
      url: 'https://www.rsssf.org/tablesa/afrgames.html'
    },
    {
      label: '1965决赛0-0按角球决胜，科特迪瓦季军',
      url: 'https://www.rsssf.org/tablesa/afrgames65.html'
    },
    {
      label: '2011正赛实际6队，决赛及季军赛均点球',
      url: 'https://www.rsssf.org/tablesa/afrgames2011.html'
    },
    { label: '2015埃及赛前退出，实际7队', url: 'https://www.rsssf.org/tablesa/afrgames2015.html' },
    { label: '2019 U20资格及最终四名次', url: 'https://www.rsssf.org/tablesa/afrgames2019.html' },
    {
      label: '2023所属届次实际2024举行：U20、加纳冠军、塞内加尔季军',
      url: 'https://www.rsssf.org/tablesa/afrgames2024.html',
      remark: 'RSSSF按实际举办年列2024；项目保留运动会官方2023届次，实际日期写入备注。'
    },
    {
      label: '赛事与届次百科入口',
      url: AFRICAN_GAMES_MENS_FOOTBALL_URL,
      remark: '链接保留供查阅；本轮页面连接超时，结果取RSSSF逐届档案。'
    }
  ],
  notes: [
    '非洲运动会男子足球项目，旧称全非运动会男足；与非洲杯AFCON、非洲国家足球锦标赛CHAN、非洲友谊运动会前身及女子足球独立。1965、1973、1978、1987、1991、1995、1999、2003、2007、2011、2015、2019、2023共13届，18国13冠13亚13季13殿52条全部关联。',
    '按用户确认参照泛美运动会男足，仅展示：includeInStats=false、其他/杯赛、level=null，不计国家队冠军数、奖牌数及荣誉分，不套国家队其他二级或奥运阶段换算。国家实体用于归档各届代表队成绩，不自动增加球员出场或关联球员奖杯。',
    '1965至1987为成年或业余代表队阶段，各国阵容资格仍需逐人核实；1991至2015为U23国奥阶段，2019及2023为U20。2019改U20因U23非洲杯预选赛延期；资格赛成绩不另授运动会正赛荣誉。',
    '2023届延期于2024年3月在加纳举办，name/season/year按2023保存，实际日期及RSSSF2024标题写备注，不另建2024荣誉；未来未赛届次不预录。2011埃及及马达加斯加赛前退出，实际6队；2015埃及赛前退出，实际7队，其他届次8队决赛圈。',
    '1965决赛刚果与马里0-0，经两段加时后按角球数量判刚果冠军；7-2是所载角球数而非进球数，另有10-1角球记载，差异不改变名次。刚果为布拉柴维尔UID49，不误关联民主刚果。全部届次按实际决赛及季军赛最终名次，点球只确定一方获胜。'
  ]
};

export const AFRICAN_GAMES_MENS_FOOTBALL_COUNTRIES: SeedCountry[] = [
  { uid: '11', name: '喀麦隆', confederationCode: 'CAF' },
  { uid: '16', name: '埃及', confederationCode: 'CAF' },
  { uid: '21', name: '加纳', confederationCode: 'CAF' },
  { uid: '38', name: '尼日利亚', confederationCode: 'CAF' },
  { uid: '9', name: '布基纳法索', confederationCode: 'CAF' },
  { uid: '41', name: '塞内加尔', confederationCode: 'CAF' },
  { uid: '5', name: '阿尔及利亚', confederationCode: 'CAF' },
  { uid: '49', name: '刚果', confederationCode: 'CAF' },
  { uid: '22', name: '几内亚', confederationCode: 'CAF' },
  { uid: '45', name: '南非', confederationCode: 'CAF' },
  { uid: '51', name: '突尼斯', confederationCode: 'CAF' },
  { uid: '25', name: '肯尼亚', confederationCode: 'CAF' },
  { uid: '31', name: '马里', confederationCode: 'CAF' },
  { uid: '52', name: '乌干达', confederationCode: 'CAF' },
  { uid: '54', name: '赞比亚', confederationCode: 'CAF' },
  { uid: '55', name: '津巴布韦', confederationCode: 'CAF' },
  { uid: '24', name: '科特迪瓦', confederationCode: 'CAF' },
  { uid: '30', name: '马拉维', confederationCode: 'CAF' }
];

export const AFRICAN_GAMES_MENS_FOOTBALL_EXPECTED_COUNTS: Record<
  string,
  [number, number, number, number]
> = {
  喀麦隆: [4, 0, 1, 1],
  埃及: [2, 0, 1, 0],
  加纳: [2, 0, 2, 1],
  尼日利亚: [1, 3, 3, 0],
  布基纳法索: [1, 1, 0, 0],
  塞内加尔: [1, 0, 2, 1],
  阿尔及利亚: [1, 0, 0, 1],
  刚果: [1, 0, 0, 2],
  几内亚: [0, 2, 0, 1],
  南非: [0, 1, 1, 0],
  突尼斯: [0, 1, 1, 0],
  肯尼亚: [0, 1, 0, 0],
  马里: [0, 1, 0, 1],
  乌干达: [0, 1, 0, 1],
  赞比亚: [0, 1, 0, 2],
  津巴布韦: [0, 1, 0, 1],
  科特迪瓦: [0, 0, 1, 0],
  马拉维: [0, 0, 1, 1]
};

type GamesRow = [number, string, number, string, string, string, string, string];
const ROWS: GamesRow[] = [
  [
    1965,
    '刚果（布拉柴维尔）',
    8,
    '刚果',
    '马里',
    '科特迪瓦',
    '阿尔及利亚',
    '决赛0-0，两段加时后按角球数量判刚果冠军；RSSSF记角球7-2，另有10-1说法，均非比赛进球。季军赛科特迪瓦2-0阿尔及利亚。'
  ],
  [
    1973,
    '尼日利亚',
    8,
    '尼日利亚',
    '几内亚',
    '埃及',
    '加纳',
    '决赛尼日利亚2-0几内亚；季军赛埃及2-1加纳。'
  ],
  [
    1978,
    '阿尔及利亚',
    8,
    '阿尔及利亚',
    '尼日利亚',
    '加纳',
    '马拉维',
    '决赛阿尔及利亚1-0尼日利亚；季军赛加纳1-0马拉维。'
  ],
  [
    1987,
    '肯尼亚',
    8,
    '埃及',
    '肯尼亚',
    '马拉维',
    '喀麦隆',
    '决赛埃及加时1-0肯尼亚；季军赛马拉维3-1喀麦隆。'
  ],
  [
    1991,
    '埃及',
    8,
    '喀麦隆',
    '突尼斯',
    '尼日利亚',
    '津巴布韦',
    '决赛喀麦隆1-0突尼斯；季军赛尼日利亚3-0津巴布韦。'
  ],
  [
    1995,
    '津巴布韦',
    8,
    '埃及',
    '津巴布韦',
    '尼日利亚',
    '几内亚',
    '决赛埃及3-1津巴布韦；季军赛尼日利亚与几内亚1-1，尼日利亚点球4-1取第三。'
  ],
  [
    1999,
    '南非',
    8,
    '喀麦隆',
    '赞比亚',
    '南非',
    '乌干达',
    '决赛喀麦隆与赞比亚加时0-0，喀麦隆点球4-3夺冠；季军赛南非2-0乌干达。'
  ],
  [
    2003,
    '尼日利亚',
    8,
    '喀麦隆',
    '尼日利亚',
    '加纳',
    '赞比亚',
    '决赛喀麦隆2-0尼日利亚；季军赛加纳与赞比亚2-2，加纳点球4-1取第三。'
  ],
  [
    2007,
    '阿尔及利亚',
    8,
    '喀麦隆',
    '几内亚',
    '突尼斯',
    '赞比亚',
    '决赛喀麦隆1-0几内亚；季军赛突尼斯1-0赞比亚。'
  ],
  [
    2011,
    '莫桑比克',
    6,
    '加纳',
    '南非',
    '喀麦隆',
    '塞内加尔',
    '埃及及马达加斯加均赛前退出，实际6队。决赛加纳与南非加时1-1，加纳点球4-2夺冠；季军赛喀麦隆与塞内加尔加时1-1，喀麦隆点球5-4获第三。'
  ],
  [
    2015,
    '刚果（布拉柴维尔）',
    7,
    '塞内加尔',
    '布基纳法索',
    '尼日利亚',
    '刚果',
    '埃及赛前退出，实际7队。决赛塞内加尔1-0布基纳法索；季军赛尼日利亚与刚果加时0-0，尼日利亚点球5-3取第三。'
  ],
  [
    2019,
    '摩洛哥',
    8,
    '布基纳法索',
    '尼日利亚',
    '塞内加尔',
    '马里',
    '改U20参赛，因U23非洲杯预选赛推迟，改邀请U20非洲杯队伍并以东道主摩洛哥替代尼日尔。决赛布基纳法索2-0尼日利亚；季军赛塞内加尔与马里加时0-0，塞内加尔点球4-3取第三。'
  ],
  [
    2023,
    '加纳',
    8,
    '加纳',
    '乌干达',
    '塞内加尔',
    '刚果',
    '官方2023届延期于2024年3月举行，RSSSF标题按实际年列2024，不另建2024届。U20赛事，以2023 U20非洲杯成绩决定资格，突尼斯赛前退出，实际8队。2024-03-22决赛加纳1-0乌干达，季军赛塞内加尔2-0刚果。'
  ]
];

export const AFRICAN_GAMES_MENS_FOOTBALL_RESULTS: TopFourCompetitionResult[] = ROWS.map(
  ([year, host, quantity, champion, runnerUp, thirdPlace, fourthPlace, remark]) => ({
    name: String(year),
    season: String(year),
    year,
    host,
    quantity,
    champion,
    runnerUp,
    thirdPlace,
    fourthPlace,
    mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
    championGroupKey: null,
    championShare: null,
    externalUrl: `https://www.rsssf.org/tablesa/afrgames${year === 2023 ? '2024' : year < 2010 ? String(year).slice(-2) : year}.html`,
    remark
  })
);

export function buildAfricanGamesMensFootballStandings(
  result: TopFourCompetitionResult
): SeedStanding[] {
  const teamType =
    result.year! >= 2019
      ? 'U20青年代表队'
      : result.year! >= 1991
        ? 'U23国奥代表队'
        : '成年或业余代表队阶段，阵容资格逐人核实';
  return buildCompetitionResultStandings(result).map((standing) => ({
    ...standing,
    remark: `${teamType}；仅展示，不计国家队荣誉数量和积分，不自动关联球员。`
  }));
}
