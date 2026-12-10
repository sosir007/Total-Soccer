import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const FRANCE_LIGUE_1_CODE = 'FRANCE_LIGUE_1';
export const FRANCE_LIGUE_1_URL = 'https://en.wikipedia.org/wiki/Ligue_1';

export const FRANCE_LIGUE_1_METADATA: CompetitionDataMetadata = {
  competitionCode: FRANCE_LIGUE_1_CODE,
  name: '法国足球甲级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-09',
  sources: [
    { label: '法甲沿革、历年参赛规模及职业时代荣誉', url: FRANCE_LIGUE_1_URL },
    {
      label: '历届最终冠亚季军及赛季链接',
      url: 'https://en.wikipedia.org/wiki/List_of_French_football_champions',
      remark:
        '按逐届表核对；不直接采用合并旧里尔奥林匹克后的现代里尔汇总次数。1932-33季军存疑，暂不采用。'
    },
    {
      label: 'RSSSF：法国历届冠军，区分现代里尔与旧里尔奥林匹克',
      url: 'https://www.rsssf.org/tablesf/franchamp.html'
    },
    {
      label: '1932-33：两组联赛及全国冠亚决赛，无已确认全国季军',
      url: 'https://en.wikipedia.org/wiki/1932%E2%80%9333_French_Division_1'
    },
    {
      label: '2025-26最终积分榜：巴黎圣日耳曼、朗斯、里尔',
      url: 'https://www.rsssf.org/tablesf/fran2026.html'
    }
  ],
  notes: [
    '1932-33至2025-26共88届，National、Division 1、Ligue 1及商业冠名统一建档；仅关联库内28队85冠85亚86季共256条，不新增俱乐部、不自动关联球员。',
    '1894-1929业余时代不并入本赛事，马赛1928-29业余冠军不计入职业法甲九冠。1939-40至1944-45战时比赛不获LFP和FFF认可，不建正常荣誉；2026-27进行中不预录。',
    '1992-93马赛冠军撤销且未递补，冠军留空，巴黎圣日耳曼亚军、摩纳哥季军；2019-20疫情提前结束后正式确认巴黎圣日耳曼冠军、马赛亚军、雷恩季军，保留完整荣誉。',
    '1932-33汇总表所列RC Paris仅为A组第三，当届只确认全国冠亚决赛，本批全国季军留空，不按小组第三推定；法国竞技保留另外五次已核季军。',
    '现代里尔仅计1944年成立后的四冠六亚六季；不承接Olympique Lillois的1932-33冠军和1935-36亚军，也不承接SC Fives的1933-34亚军。现代图卢兹不承接旧Toulouse FC (1937)的1954-55亚军。CO Roubaix-Tourcoing未入库，1946-47冠军和1945-46季军留空并备注。',
    '1969-70第三名RC Paris-Sedan为色当历史名称，不误归法国竞技。摩纳哥参加法国联赛，赛事按法国范围及系数计分。',
    '沿用国内一级联赛规则，基础8/3.2/2乘法国国家系数0.85后为6.8/2.72/1.7分，无频率、规模或冠军分摊；参赛数按当届顶级联赛规模记录。'
  ]
};

export const FRANCE_LIGUE_1_CLUBS: SeedClub[] = [
  { uid: '868', name: '巴黎圣日耳曼' },
  { uid: '828', name: '圣埃蒂安' },
  { uid: '866', name: '马赛' },
  { uid: '826', name: '摩纳哥' },
  { uid: '846', name: '南特' },
  { uid: '865', name: '里昂' },
  { uid: '851', name: '波尔多' },
  { uid: '2047', name: '兰斯' },
  { uid: '858', name: '里尔' },
  { uid: '862', name: '尼斯' },
  { uid: '2009', name: '索肖' },
  { uid: '2000282946', name: '塞特' },
  { uid: '85036458', name: '法国竞技' },
  { uid: '871', name: '朗斯' },
  { uid: '824', name: '欧塞尔' },
  { uid: '872', name: '斯特拉斯堡' },
  { uid: '859', name: '蒙彼利埃' },
  { uid: '860', name: '尼姆' },
  { uid: '844', name: '梅斯' },
  { uid: '825', name: '戛纳' },
  { uid: '886', name: '图卢兹' },
  { uid: '880', name: '色当' },
  { uid: '888', name: '瓦朗谢讷' },
  { uid: '856', name: '勒阿弗尔' },
  { uid: '876', name: '巴斯蒂亚' },
  { uid: '2061', name: '布雷斯特' },
  { uid: '875', name: '昂热' },
  { uid: '884', name: '雷恩' }
];

// 冠/亚/季，独立于逐年表保留已核次数，用于预检与落库回读。
export const FRANCE_LIGUE_1_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  巴黎圣日耳曼: [14, 9, 3],
  圣埃蒂安: [10, 3, 2],
  马赛: [9, 14, 6],
  摩纳哥: [8, 8, 15],
  南特: [8, 7, 2],
  里昂: [7, 5, 9],
  波尔多: [6, 9, 4],
  兰斯: [6, 3, 4],
  里尔: [4, 6, 6],
  尼斯: [4, 3, 1],
  索肖: [2, 3, 4],
  塞特: [2, 0, 1],
  法国竞技: [1, 2, 5],
  朗斯: [1, 6, 2],
  欧塞尔: [1, 0, 5],
  斯特拉斯堡: [1, 1, 3],
  蒙彼利埃: [1, 0, 1],
  尼姆: [0, 4, 1],
  梅斯: [0, 1, 1],
  戛纳: [0, 1, 0],
  图卢兹: [0, 0, 2],
  色当: [0, 0, 2],
  瓦朗谢讷: [0, 0, 2],
  勒阿弗尔: [0, 0, 1],
  巴斯蒂亚: [0, 0, 1],
  布雷斯特: [0, 0, 1],
  昂热: [0, 0, 1],
  雷恩: [0, 0, 1]
};

// 库外旧实体保留真实名称；空名次分别表示未授冠或全国季军待核。
const PODIUM_ROWS: Array<[season: string, champion: string, runnerUp: string, thirdPlace: string]> =
  [
    ['1932-33', '旧里尔奥林匹克', '戛纳', ''],
    ['1933-34', '塞特', '旧菲韦', '马赛'],
    ['1934-35', '索肖', '斯特拉斯堡', '法国竞技'],
    ['1935-36', '法国竞技', '旧里尔奥林匹克', '斯特拉斯堡'],
    ['1936-37', '马赛', '索肖', '法国竞技'],
    ['1937-38', '索肖', '马赛', '塞特'],
    ['1938-39', '塞特', '马赛', '法国竞技'],
    ['1945-46', '里尔', '圣埃蒂安', '鲁贝图尔宽'],
    ['1946-47', '鲁贝图尔宽', '兰斯', '斯特拉斯堡'],
    ['1947-48', '马赛', '里尔', '兰斯'],
    ['1948-49', '兰斯', '里尔', '马赛'],
    ['1949-50', '波尔多', '里尔', '兰斯'],
    ['1950-51', '尼斯', '里尔', '勒阿弗尔'],
    ['1951-52', '尼斯', '波尔多', '里尔'],
    ['1952-53', '兰斯', '索肖', '波尔多'],
    ['1953-54', '里尔', '兰斯', '波尔多'],
    ['1954-55', '兰斯', '旧图卢兹', '朗斯'],
    ['1955-56', '尼斯', '朗斯', '摩纳哥'],
    ['1956-57', '圣埃蒂安', '朗斯', '兰斯'],
    ['1957-58', '兰斯', '尼姆', '摩纳哥'],
    ['1958-59', '尼斯', '尼姆', '法国竞技'],
    ['1959-60', '兰斯', '尼姆', '法国竞技'],
    ['1960-61', '摩纳哥', '法国竞技', '兰斯'],
    ['1961-62', '兰斯', '法国竞技', '尼姆'],
    ['1962-63', '摩纳哥', '兰斯', '色当'],
    ['1963-64', '圣埃蒂安', '摩纳哥', '朗斯'],
    ['1964-65', '南特', '波尔多', '瓦朗谢讷'],
    ['1965-66', '南特', '波尔多', '瓦朗谢讷'],
    ['1966-67', '圣埃蒂安', '南特', '昂热'],
    ['1967-68', '圣埃蒂安', '尼斯', '索肖'],
    ['1968-69', '圣埃蒂安', '波尔多', '梅斯'],
    ['1969-70', '圣埃蒂安', '马赛', '色当'],
    ['1970-71', '马赛', '圣埃蒂安', '南特'],
    ['1971-72', '马赛', '尼姆', '索肖'],
    ['1972-73', '南特', '尼斯', '马赛'],
    ['1973-74', '圣埃蒂安', '南特', '里昂'],
    ['1974-75', '圣埃蒂安', '马赛', '里昂'],
    ['1975-76', '圣埃蒂安', '尼斯', '索肖'],
    ['1976-77', '南特', '朗斯', '巴斯蒂亚'],
    ['1977-78', '摩纳哥', '南特', '斯特拉斯堡'],
    ['1978-79', '斯特拉斯堡', '南特', '圣埃蒂安'],
    ['1979-80', '南特', '索肖', '圣埃蒂安'],
    ['1980-81', '圣埃蒂安', '南特', '波尔多'],
    ['1981-82', '摩纳哥', '圣埃蒂安', '索肖'],
    ['1982-83', '南特', '波尔多', '巴黎圣日耳曼'],
    ['1983-84', '波尔多', '摩纳哥', '欧塞尔'],
    ['1984-85', '波尔多', '南特', '摩纳哥'],
    ['1985-86', '巴黎圣日耳曼', '南特', '波尔多'],
    ['1986-87', '波尔多', '马赛', '图卢兹'],
    ['1987-88', '摩纳哥', '波尔多', '蒙彼利埃'],
    ['1988-89', '马赛', '巴黎圣日耳曼', '摩纳哥'],
    ['1989-90', '马赛', '波尔多', '摩纳哥'],
    ['1990-91', '马赛', '摩纳哥', '欧塞尔'],
    ['1991-92', '马赛', '摩纳哥', '巴黎圣日耳曼'],
    ['1992-93', '', '巴黎圣日耳曼', '摩纳哥'],
    ['1993-94', '巴黎圣日耳曼', '马赛', '欧塞尔'],
    ['1994-95', '南特', '里昂', '巴黎圣日耳曼'],
    ['1995-96', '欧塞尔', '巴黎圣日耳曼', '摩纳哥'],
    ['1996-97', '摩纳哥', '巴黎圣日耳曼', '南特'],
    ['1997-98', '朗斯', '梅斯', '摩纳哥'],
    ['1998-99', '波尔多', '马赛', '里昂'],
    ['1999-2000', '摩纳哥', '巴黎圣日耳曼', '里昂'],
    ['2000-01', '南特', '里昂', '里尔'],
    ['2001-02', '里昂', '朗斯', '欧塞尔'],
    ['2002-03', '里昂', '摩纳哥', '马赛'],
    ['2003-04', '里昂', '巴黎圣日耳曼', '摩纳哥'],
    ['2004-05', '里昂', '里尔', '摩纳哥'],
    ['2005-06', '里昂', '波尔多', '里尔'],
    ['2006-07', '里昂', '马赛', '图卢兹'],
    ['2007-08', '里昂', '波尔多', '马赛'],
    ['2008-09', '波尔多', '马赛', '里昂'],
    ['2009-10', '马赛', '里昂', '欧塞尔'],
    ['2010-11', '里尔', '马赛', '里昂'],
    ['2011-12', '蒙彼利埃', '巴黎圣日耳曼', '里尔'],
    ['2012-13', '巴黎圣日耳曼', '马赛', '里昂'],
    ['2013-14', '巴黎圣日耳曼', '摩纳哥', '里尔'],
    ['2014-15', '巴黎圣日耳曼', '里昂', '摩纳哥'],
    ['2015-16', '巴黎圣日耳曼', '里昂', '摩纳哥'],
    ['2016-17', '摩纳哥', '巴黎圣日耳曼', '尼斯'],
    ['2017-18', '巴黎圣日耳曼', '摩纳哥', '里昂'],
    ['2018-19', '巴黎圣日耳曼', '里尔', '里昂'],
    ['2019-20', '巴黎圣日耳曼', '马赛', '雷恩'],
    ['2020-21', '里尔', '巴黎圣日耳曼', '摩纳哥'],
    ['2021-22', '巴黎圣日耳曼', '马赛', '摩纳哥'],
    ['2022-23', '巴黎圣日耳曼', '朗斯', '马赛'],
    ['2023-24', '巴黎圣日耳曼', '摩纳哥', '布雷斯特'],
    ['2024-25', '巴黎圣日耳曼', '马赛', '摩纳哥'],
    ['2025-26', '巴黎圣日耳曼', '朗斯', '里尔']
  ];

const historicalNames: Record<string, string> = {
  旧里尔奥林匹克: 'Olympique Lillois，不自动归现代里尔',
  旧菲韦: 'SC Fives，不自动归现代里尔',
  鲁贝图尔宽: 'CO Roubaix-Tourcoing，库外历史实体',
  旧图卢兹: 'Toulouse FC (1937)，非现代图卢兹'
};
const existingNames = new Set(FRANCE_LIGUE_1_CLUBS.map((club) => club.name));

// 按Ligue 1总页Format逐阶段记录；分组制首届20队也按总参赛数计。
function quantityFor(start: number) {
  if (start === 1932) return 20;
  if (start === 1933) return 14;
  if (start < 1939) return 16;
  if (start === 1945) return 18;
  if (start === 1946) return 20;
  if (start < 1958) return 18;
  if (start < 1963) return 20;
  if (start < 1965) return 18;
  if (start < 1968) return 20;
  if (start < 1970) return 18;
  if (start < 1997) return 20;
  if (start < 2002) return 18;
  return start < 2023 ? 20 : 18;
}

export const FRANCE_LIGUE_1_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, champion, runnerUp, thirdPlace]) => {
    const names = [champion, runnerUp, thirdPlace];
    const labels = ['冠军', '亚军', '季军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP,
      CompetitionStandingPlacement.THIRD_PLACE
    ];
    const start = Number(season.slice(0, 4));
    const missing = names.flatMap((name, index) =>
      name && !existingNames.has(name)
        ? [`${labels[index]}${name}（${historicalNames[name]}）`]
        : []
    );
    const specialRemark =
      season === '1932-33'
        ? '首届20队分两组，戛纳替代被取消决赛资格的昂蒂布参加全国决赛。RC Paris仅为A组第三，未确认全国季军，季军留空。'
        : season === '1992-93'
          ? '马赛因贿赂案被撤销冠军，未递补冠军；巴黎圣日耳曼仍为亚军，摩纳哥仍为季军。'
          : season === '2019-20'
            ? '疫情提前结束，2020年4月30日按场均积分确认最终名次，正式授冠保留。'
            : season === '1969-70'
              ? '第三名来源时名RC Paris-Sedan，对应色当，不是法国竞技。'
              : null;
    return {
      competitionCode: FRANCE_LIGUE_1_CODE,
      name: season,
      season,
      year: start + 1,
      host: start === 1932 ? '法国，分组联赛及全国决赛' : '法国联赛体系，主客场联赛',
      quantity: quantityFor(start),
      externalUrl: `https://en.wikipedia.org/wiki/${season.replace('-', '%E2%80%93')}_${start < 2002 ? 'French_Division_1' : 'Ligue_1'}`,
      standingMode:
        start === 1932
          ? CompetitionEditionStandingMode.FINAL_ONLY
          : CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: null,
      championShare: null,
      remark: [
        names
          .map(
            (name, index) => `${labels[index]}${name || (index === 0 ? '未授予' : '待核，留空')}`
          )
          .join('，') + '。',
        missing.length ? `库外或未承继名次留空：${missing.join('、')}。` : null,
        specialRemark
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((clubName, index) =>
        existingNames.has(clubName)
          ? [
              {
                placement: placements[index],
                clubName,
                remark: `赛季最终${labels[index]}。${season === '1969-70' && index === 2 ? '来源时名：RC Paris-Sedan。' : ''}`
              }
            ]
          : []
      )
    };
  }
);
