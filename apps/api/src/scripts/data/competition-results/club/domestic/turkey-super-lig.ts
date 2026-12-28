import {
  TURKISH_ADDITIONAL_CLUB_SEEDS,
  resolveTurkishClubName
} from '../../../turkish-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const TURKEY_SUPER_LIG_CODE = 'TURKEY_SUPER_LIG';
export const TURKEY_SUPER_LIG_URL = 'https://en.wikipedia.org/wiki/S%C3%BCper_Lig';

export const TURKEY_SUPER_LIG_METADATA: CompetitionDataMetadata = {
  competitionCode: TURKEY_SUPER_LIG_CODE,
  name: '土耳其足球超级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '土超沿革、参赛规模与历史名称', url: TURKEY_SUPER_LIG_URL },
    {
      label: '土耳其足协：1959起冠军档案及联合会杯计入累计的说明',
      url: 'https://www.tff.org/default.aspx?pageID=545'
    },
    {
      label: '历届最终前三名，采用1959起土超表，不用跨赛事累计括号数字',
      url: 'https://en.wikipedia.org/wiki/List_of_Turkish_football_champions'
    },
    {
      label: 'RSSSF：土超与早期全国赛事分列，更新至2026',
      url: 'https://www.rsssf.org/tablest/turkchamp.html'
    },
    {
      label: '1959分组及决赛，无全国季军',
      url: 'https://en.wikipedia.org/wiki/1959_Turkish_National_League'
    },
    {
      label: '2011-12争冠附加赛最终排名',
      url: 'https://en.wikipedia.org/wiki/2011%E2%80%9312_S%C3%BCper_Lig'
    },
    {
      label: '2025-26最终积分榜',
      url: 'https://en.wikipedia.org/wiki/2025%E2%80%9326_S%C3%BCper_Lig'
    }
  ],
  notes: [
    '1959至2025-26共68届，Millî Lig、Türkiye 1. Futbol Ligi及Süper Lig历史更名、冠名统一建档；不与当前第二级别TFF 1. Lig混同，2026-27进行中不预录荣誉。',
    '本批关联库内球队68冠68亚67季共203条；保留原有球队记录，补录用户指定球队，库外名次留空，不自动关联球员。',
    '首届按自然年1959，16队分两组后两回合决赛，费内巴切合计4-1加拉塔萨雷；仅冠亚军，不从小组第二推定全国季军。1959-60起通常采用跨年赛季，1962-63及2011-12按最终争冠阶段名次，不重复录阶段荣誉。',
    '1956-57、1957-58联合会杯独立于本赛事，足协虽将贝西克塔斯两冠计入官方冠军累计与星级，本批土超仍只录1959起14冠。加拉塔萨雷亦不并入这两届亚军，土超自身11亚而非含联合会杯13亚。1924-1951锦标赛和1937-1950全国联赛不混入。',
    '2010-11采用足协确认的费内巴切冠军、特拉布宗体育亚军，不因争议另记并列冠军或转移冠军。2011-12争冠组积分折半不折减荣誉分；加拉塔萨雷、费内巴切、特拉布宗体育为最终前三。',
    '全国冠军汇总表中的括号数字包含1959以前赛事，不用于土超次数累计；参赛数按当届全联赛规模，不以争冠组规模代替。',
    '阿达纳体育不同于阿达纳德米尔体育；旧加济安泰普体育不同于现代加济安泰普FK，马拉蒂亚体育不同于新马拉蒂亚体育，旧宗古尔达克体育不自动转给现代同城队。',
    '国内一级联赛LEAGUE_TOP_THREE（1959仅冠亚军FINAL_ONLY），基础8/3.2/2乘土耳其默认国家系数0.5后为4/1.6/1分，不作频率、规模或冠军分摊，每届有来源外链。'
  ]
};

export const TURKEY_SUPER_LIG_CLUBS: SeedClub[] = [
  { uid: '1871', name: '加拉塔萨雷' },
  { uid: '1870', name: '费内巴切' },
  { uid: '1866', name: '贝西克塔斯' },
  { uid: '1879', name: '特拉布宗体育' },
  { uid: '130343', name: '伊斯坦布尔巴萨克赛尔' },
  ...TURKISH_ADDITIONAL_CLUB_SEEDS.map(({ uid, name }) => ({ uid, name }))
];

const FINAL_ROWS: Array<
  [season: string, quantity: number, champion: string, runnerUp: string, thirdPlace: string]
> = [
  ['1959', 16, '费内巴切', '加拉塔萨雷', ''],
  ['1959-60', 20, '贝西克塔斯', '费内巴切', '加拉塔萨雷'],
  ['1960-61', 20, '费内巴切', '加拉塔萨雷', '贝西克塔斯'],
  ['1961-62', 20, '加拉塔萨雷', '费内巴切', '贝西克塔斯'],
  ['1962-63', 22, '加拉塔萨雷', '贝西克塔斯', '费内巴切'],
  ['1963-64', 18, '费内巴切', '贝西克塔斯', '加拉塔萨雷'],
  ['1964-65', 16, '费内巴切', '贝西克塔斯', '加拉塔萨雷'],
  ['1965-66', 16, '贝西克塔斯', '加拉塔萨雷', '青年联合'],
  ['1966-67', 17, '贝西克塔斯', '费内巴切', '加拉塔萨雷'],
  ['1967-68', 17, '费内巴切', '贝西克塔斯', '加拉塔萨雷'],
  ['1968-69', 16, '加拉塔萨雷', '埃斯基谢希尔体育', '贝西克塔斯'],
  ['1969-70', 16, '费内巴切', '埃斯基谢希尔体育', '阿尔泰'],
  ['1970-71', 16, '加拉塔萨雷', '费内巴切', '哥兹泰佩'],
  ['1971-72', 16, '加拉塔萨雷', '埃斯基谢希尔体育', '费内巴切'],
  ['1972-73', 16, '加拉塔萨雷', '费内巴切', '埃斯基谢希尔体育'],
  ['1973-74', 16, '费内巴切', '贝西克塔斯', '博卢体育'],
  ['1974-75', 16, '费内巴切', '加拉塔萨雷', '埃斯基谢希尔体育'],
  ['1975-76', 16, '特拉布宗体育', '费内巴切', '加拉塔萨雷'],
  ['1976-77', 16, '特拉布宗体育', '费内巴切', '阿尔泰'],
  ['1977-78', 16, '费内巴切', '特拉布宗体育', '加拉塔萨雷'],
  ['1978-79', 16, '特拉布宗体育', '加拉塔萨雷', '费内巴切'],
  ['1979-80', 16, '特拉布宗体育', '费内巴切', '旧宗古尔达克体育'],
  ['1980-81', 16, '特拉布宗体育', '阿达纳体育', '加拉塔萨雷'],
  ['1981-82', 17, '贝西克塔斯', '特拉布宗体育', '费内巴切'],
  ['1982-83', 18, '费内巴切', '特拉布宗体育', '加拉塔萨雷'],
  ['1983-84', 18, '特拉布宗体育', '费内巴切', '加拉塔萨雷'],
  ['1984-85', 18, '费内巴切', '贝西克塔斯', '特拉布宗体育'],
  ['1985-86', 19, '贝西克塔斯', '加拉塔萨雷', '萨姆松体育'],
  ['1986-87', 19, '加拉塔萨雷', '贝西克塔斯', '萨姆松体育'],
  ['1987-88', 20, '加拉塔萨雷', '贝西克塔斯', '马拉蒂亚体育'],
  ['1988-89', 19, '费内巴切', '贝西克塔斯', '加拉塔萨雷'],
  ['1989-90', 18, '贝西克塔斯', '费内巴切', '特拉布宗体育'],
  ['1990-91', 16, '贝西克塔斯', '加拉塔萨雷', '特拉布宗体育'],
  ['1991-92', 16, '贝西克塔斯', '费内巴切', '加拉塔萨雷'],
  ['1992-93', 16, '加拉塔萨雷', '贝西克塔斯', '特拉布宗体育'],
  ['1993-94', 16, '加拉塔萨雷', '费内巴切', '特拉布宗体育'],
  ['1994-95', 18, '贝西克塔斯', '特拉布宗体育', '加拉塔萨雷'],
  ['1995-96', 18, '费内巴切', '特拉布宗体育', '贝西克塔斯'],
  ['1996-97', 18, '加拉塔萨雷', '贝西克塔斯', '费内巴切'],
  ['1997-98', 18, '加拉塔萨雷', '费内巴切', '特拉布宗体育'],
  ['1998-99', 18, '加拉塔萨雷', '贝西克塔斯', '费内巴切'],
  ['1999-2000', 18, '加拉塔萨雷', '贝西克塔斯', '加济安泰普体育'],
  ['2000-01', 18, '费内巴切', '加拉塔萨雷', '加济安泰普体育'],
  ['2001-02', 18, '加拉塔萨雷', '费内巴切', '贝西克塔斯'],
  ['2002-03', 18, '贝西克塔斯', '加拉塔萨雷', '青年联合'],
  ['2003-04', 18, '费内巴切', '特拉布宗体育', '贝西克塔斯'],
  ['2004-05', 18, '费内巴切', '特拉布宗体育', '加拉塔萨雷'],
  ['2005-06', 18, '加拉塔萨雷', '费内巴切', '贝西克塔斯'],
  ['2006-07', 18, '费内巴切', '贝西克塔斯', '加拉塔萨雷'],
  ['2007-08', 18, '加拉塔萨雷', '费内巴切', '贝西克塔斯'],
  ['2008-09', 18, '贝西克塔斯', '锡瓦斯体育', '特拉布宗体育'],
  ['2009-10', 18, '布尔萨体育', '费内巴切', '加拉塔萨雷'],
  ['2010-11', 18, '费内巴切', '特拉布宗体育', '布尔萨体育'],
  ['2011-12', 18, '加拉塔萨雷', '费内巴切', '特拉布宗体育'],
  ['2012-13', 18, '加拉塔萨雷', '费内巴切', '贝西克塔斯'],
  ['2013-14', 18, '费内巴切', '加拉塔萨雷', '贝西克塔斯'],
  ['2014-15', 18, '加拉塔萨雷', '费内巴切', '贝西克塔斯'],
  ['2015-16', 18, '贝西克塔斯', '费内巴切', '科尼亚体育'],
  ['2016-17', 18, '贝西克塔斯', '伊斯坦布尔巴萨克赛尔', '费内巴切'],
  ['2017-18', 18, '加拉塔萨雷', '费内巴切', '伊斯坦布尔巴萨克赛尔'],
  ['2018-19', 18, '加拉塔萨雷', '伊斯坦布尔巴萨克赛尔', '贝西克塔斯'],
  ['2019-20', 18, '伊斯坦布尔巴萨克赛尔', '特拉布宗体育', '贝西克塔斯'],
  ['2020-21', 21, '贝西克塔斯', '加拉塔萨雷', '费内巴切'],
  ['2021-22', 20, '特拉布宗体育', '费内巴切', '科尼亚体育'],
  ['2022-23', 19, '加拉塔萨雷', '费内巴切', '贝西克塔斯'],
  ['2023-24', 20, '加拉塔萨雷', '费内巴切', '特拉布宗体育'],
  ['2024-25', 19, '加拉塔萨雷', '费内巴切', '萨姆松体育'],
  ['2025-26', 18, '加拉塔萨雷', '费内巴切', '特拉布宗体育']
];

const existingNames = new Set(TURKEY_SUPER_LIG_CLUBS.map((club) => club.name));

function editionUrl(season: string) {
  if (season === '1959') return 'https://en.wikipedia.org/wiki/1959_Turkish_National_League';
  const start = Number(season.slice(0, 4));
  const suffix =
    start <= 1962 ? 'Turkish_National_League' : start <= 2000 ? '1.Lig' : 'S%C3%BCper_Lig';
  return `https://en.wikipedia.org/wiki/${season.replace('-', '%E2%80%93')}_${suffix}`;
}

export const TURKEY_SUPER_LIG_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, quantity, champion, runnerUp, thirdPlace]) => {
    const year = season === '1959' ? 1959 : Number(season.slice(0, 4)) + 1;
    const names = [champion, runnerUp, thirdPlace].map((name) =>
      resolveTurkishClubName(name, year)
    );
    const labels = ['冠军', '亚军', '季军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP,
      CompetitionStandingPlacement.THIRD_PLACE
    ];
    const missing = names.flatMap((name, index) =>
      name && !existingNames.has(name) ? [`${labels[index]}${name}`] : []
    );
    return {
      competitionCode: TURKEY_SUPER_LIG_CODE,
      name: season,
      season,
      year: season === '1959' ? 1959 : Number(season.slice(0, 4)) + 1,
      quantity,
      standingMode:
        season === '1959'
          ? CompetitionEditionStandingMode.FINAL_ONLY
          : CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championShare: null,
      championGroupKey: null,
      externalUrl: editionUrl(season),
      remark: [
        names.map((name, index) => `${labels[index]}${name || '无明确全国季军，不录'}`).join('，') +
          '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        season === '1959'
          ? '首届16队分红白两组，决赛两回合加拉塔萨雷1-0、费内巴切4-0，费内巴切合计4-1夺冠。按自然年1959归档，不推定全国季军。'
          : null,
        season === '1962-63'
          ? '参赛数22为全联赛规模，采用第二阶段争冠组最终前三，不使用首阶段分组名次。'
          : null,
        season === '2010-11'
          ? '采用土耳其足协最终确认的费内巴切冠军、特拉布宗体育亚军，不因争议转移冠军或另记并列冠军。'
          : null,
        season === '2011-12'
          ? '采用争冠附加赛最终名次；争冠组积分折半不折减荣誉分，常规赛及阶段冠军不重复记。'
          : null,
        season === '2025-26'
          ? '2026年5月17日赛季结束，最终前三积分分别为加拉塔萨雷77、费内巴切74、特拉布宗体育69。'
          : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((clubName, index) =>
        existingNames.has(clubName) ? [{ placement: placements[index], clubName }] : []
      )
    };
  }
);
