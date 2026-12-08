import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { LIERSE_LEGACY_CLUB, LIERSE_LEGACY_IDENTITY_REMARK } from './belgium-pro-league.js';

export const BELGIUM_SUPER_CUP_CODE = 'BELGIUM_SUPER_CUP';
export const BELGIUM_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Belgian_Super_Cup';
const HISTORY_URL = 'https://www.rsssf.org/tablesb/belgsupcuphist.html';
const BEVEREN_REMARK =
  '来源时名KSK Beveren，按用户确认合并队史至贝弗伦UID539089；旧队注册号2300、现队4068，并非同一注册实体。';

export const BELGIUM_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: BELGIUM_SUPER_CUP_CODE,
  name: '比利时超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-07',
  sources: [
    { label: '比利时超级杯沿革、历届结果及特殊资格', url: BELGIUM_SUPER_CUP_URL },
    { label: 'RSSSF：历届决赛及逐队统计，更新至2026', url: HISTORY_URL },
    {
      label: '2026届详情：圣吉罗斯联合点球5-4布鲁日',
      url: 'https://en.wikipedia.org/wiki/2026_Belgian_Super_Cup'
    },
    {
      label: 'Sporza：2026年7月31日决赛报道',
      url: 'https://sporza.be/nl/matches/voetbal/volkswagen-supercup/2026/finale/01/club-brugge-union-union-wint-de-supercup-brusselaars-kloppen-club-brugge-na-penalty-s-nieuwkomer-tsawa-mist-als-enige~1781001601060/'
    },
    { label: '贝弗伦官网：历史及2022年共享标识协议', url: 'https://www.skbeveren.be/geschiedenis' }
  ],
  notes: [
    '1979创办；1979-2026共46个已授冠届次，1989、2020未举办不建正常荣誉，2027未赛不录。按比赛自身自然年归档，不根据上季参赛资格回填年份。',
    '仅关联库内九队43冠33亚共76条。库外名次保留来源名称但关联留空，不创建球队、不自动关联球员。',
    '贝弗伦按用户确认合并旧队1979、1984冠军和1980、1983亚军，逐条说明不同注册实体；利尔斯按库内原有外链关联旧Lierse SK两冠；旧比尔肖特VAC、赫米纳尔埃克伦/赫米纳尔比尔肖特不挂现代同名球队。旧瓦勒海姆不与聚尔特瓦勒海姆混同。',
    '1980、1982由杯赛亚军贝弗伦、旧瓦勒海姆递补业余杯赛冠军沃特舍伊；1994、1996、2023双冠时杯赛亚军递补。不能根据超级杯参赛反推杯赛冠军。',
    '通常单场；1987两回合合计3-1仅算一届，不折半。2006暴雨中断后于同年12月20日重赛，只记一届。',
    '2026已完赛，圣吉罗斯联合1-1布鲁日、点球5-4；赛事总页统计暂落后于逐届详情、RSSSF及Sporza，采用已核最终结果。',
    '国内三级杯赛FINAL_ONLY，仅冠亚军，基础1/0.5乘比利时默认国家系数0.5后为0.5/0.25分；不作频率、规模或冠军分摊，不推定季殿军。2025起Volkswagen冠名不拆赛事。'
  ]
};

export const BELGIUM_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '186', name: '布鲁日' },
  { uid: '256', name: '安德莱赫特' },
  { uid: '250', name: '标准列日' },
  { uid: '258', name: '亨克' },
  { uid: '539089', name: '贝弗伦' },
  { uid: '168', name: '根特' },
  { uid: '262', name: '安特卫普' },
  { uid: '232', name: '梅赫伦' },
  LIERSE_LEGACY_CLUB
];

const FINALS: Array<[year: number, champion: string, runnerUp: string, result: string]> = [
  [1979, '贝弗伦', '旧比尔肖特VAC', '1-1，点球3-2'],
  [1980, '布鲁日', '贝弗伦', '1-1，点球4-3'],
  [1981, '标准列日', '安德莱赫特', '0-0，点球3-1'],
  [1982, '旧瓦勒海姆', '标准列日', '3-2'],
  [1983, '标准列日', '贝弗伦', '1-1，点球5-4'],
  [1984, '贝弗伦', '根特', '5-1'],
  [1985, '安德莱赫特', '色格拉布鲁日', '2-1'],
  [1986, '布鲁日', '安德莱赫特', '1-0'],
  [1987, '安德莱赫特', '梅赫伦', '两回合1-1、2-0，合计3-1'],
  [1988, '布鲁日', '安德莱赫特', '1-0'],
  [1990, '布鲁日', '列日', '2-2，点球7-6'],
  [1991, '布鲁日', '安德莱赫特', '3-3，点球6-5'],
  [1992, '布鲁日', '安特卫普', '1-1，点球4-1'],
  [1993, '安德莱赫特', '标准列日', '3-0'],
  [1994, '布鲁日', '安德莱赫特', '3-1'],
  [1995, '安德莱赫特', '布鲁日', '2-1'],
  [1996, '布鲁日', '色格拉布鲁日', '5-2'],
  [1997, '利尔斯', '赫米纳尔埃克伦', '1-0'],
  [1998, '布鲁日', '亨克', '2-1'],
  [1999, '利尔斯', '亨克', '3-1'],
  [2000, '安德莱赫特', '亨克', '3-1'],
  [2001, '安德莱赫特', '韦斯特洛', '4-1'],
  [2002, '布鲁日', '亨克', '2-0'],
  [2003, '布鲁日', '拉卢维耶尔', '1-1，点球5-4'],
  [2004, '布鲁日', '安德莱赫特', '2-0'],
  [2005, '布鲁日', '赫米纳尔比尔肖特', '1-1，点球4-2'],
  [2006, '安德莱赫特', '聚尔特瓦勒海姆', '重赛3-1'],
  [2007, '安德莱赫特', '布鲁日', '3-1'],
  [2008, '标准列日', '安德莱赫特', '3-1'],
  [2009, '标准列日', '亨克', '2-0'],
  [2010, '安德莱赫特', '根特', '1-0'],
  [2011, '亨克', '标准列日', '1-0'],
  [2012, '安德莱赫特', '旧洛克伦', '3-2'],
  [2013, '安德莱赫特', '亨克', '1-0'],
  [2014, '安德莱赫特', '旧洛克伦', '2-1'],
  [2015, '根特', '布鲁日', '1-0'],
  [2016, '布鲁日', '标准列日', '2-1'],
  [2017, '安德莱赫特', '聚尔特瓦勒海姆', '2-1'],
  [2018, '布鲁日', '标准列日', '2-1'],
  [2019, '亨克', '梅赫伦', '3-0'],
  [2021, '布鲁日', '亨克', '3-2'],
  [2022, '布鲁日', '根特', '1-0'],
  [2023, '安特卫普', '梅赫伦', '1-1，点球5-4'],
  [2024, '圣吉罗斯联合', '布鲁日', '2-1'],
  [2025, '布鲁日', '圣吉罗斯联合', '2-1'],
  [2026, '圣吉罗斯联合', '布鲁日', '1-1，点球5-4']
];

export const BELGIUM_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = FINALS.map(
  ([year, champion, runnerUp, result]) => {
    const podium = [
      { placement: CompetitionStandingPlacement.CHAMPION, label: '冠军', name: champion },
      { placement: CompetitionStandingPlacement.RUNNER_UP, label: '亚军', name: runnerUp }
    ];
    const missing = podium.filter(
      (row) => !BELGIUM_SUPER_CUP_CLUBS.some((club) => club.name === row.name)
    );
    return {
      competitionCode: BELGIUM_SUPER_CUP_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: 2,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championShare: null,
      championGroupKey: null,
      externalUrl:
        year >= 1997 ? `https://en.wikipedia.org/wiki/${year}_Belgian_Super_Cup` : HISTORY_URL,
      remark: [
        `冠军${champion}，亚军${runnerUp}；决赛${result}。`,
        missing.length
          ? `库外或未承继历史球队名次留空：${missing.map((row) => `${row.label}${row.name}`).join('、')}。`
          : null,
        podium.some((row) => row.name === '贝弗伦') ? BEVEREN_REMARK : null,
        podium.some((row) => row.name === '利尔斯') ? LIERSE_LEGACY_IDENTITY_REMARK : null,
        year === 1980 || year === 1982
          ? '沃特舍伊以业余球队身份获杯赛冠军但无超级杯资格，由杯赛亚军递补；不据此反推递补队为杯赛冠军。'
          : null,
        [1994, 1996, 2023].includes(year) ? '联赛冠军兼获杯赛冠军，由杯赛亚军递补参赛。' : null,
        year === 1987 ? '两回合仅记一届，名次和荣誉分均不折半。' : null,
        year === 2006
          ? '原定7月22日比赛因暴雨在半场0-0时中断，12月20日重赛，仍只记2006一届。'
          : null,
        year === 2026
          ? '2026年7月31日完赛；主赛事汇总尚未更新，采用逐届详情、RSSSF和Sporza一致的最终结果。'
          : null,
        '只录最终冠亚军，无季殿军；不因资格来自上赛季而改变归档年份。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: podium.flatMap((row) =>
        BELGIUM_SUPER_CUP_CLUBS.some((club) => club.name === row.name)
          ? [
              {
                placement: row.placement,
                clubName: row.name,
                remark:
                  row.name === '贝弗伦'
                    ? BEVEREN_REMARK
                    : row.name === '利尔斯'
                      ? LIERSE_LEGACY_IDENTITY_REMARK
                      : null
              }
            ]
          : []
      )
    };
  }
);
