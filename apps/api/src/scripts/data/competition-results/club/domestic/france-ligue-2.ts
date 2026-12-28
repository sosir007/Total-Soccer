import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const FRANCE_LIGUE_2_CODE = 'FRANCE_LIGUE_2';
export const FRANCE_LIGUE_2_URL = 'https://en.wikipedia.org/wiki/Ligue_2';
const HISTORY_URL = 'https://www.rsssf.org/tablesf/fran2hist.html';

export const FRANCE_LIGUE_2_METADATA: CompetitionDataMetadata = {
  competitionCode: FRANCE_LIGUE_2_CODE,
  name: '法国足球乙级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-10',
  sources: [
    { label: '法乙赛事资料入口', url: FRANCE_LIGUE_2_URL },
    { label: 'RSSSF：1933-1998逐季积分榜；冠军汇总包含小组冠军，不直接照抄', url: HISTORY_URL },
    {
      label: '历届冠军表与全国冠军决赛，分组时期逐届交叉核对',
      url: 'https://en.wikipedia.org/wiki/List_of_French_second_division_champions'
    },
    {
      label: '1971-72争冠组：斯特拉斯堡3-1色当及最终顺序',
      url: 'https://racingdatabase.eu/fr/match/strasbourg-sedan-3-1-1972-6-9'
    },
    { label: 'RSSSF：2025-26法乙最终积分榜', url: 'https://www.rsssf.org/tablesf/fran2026.html#l2' }
  ],
  notes: [
    'Division interrégionale、National、Division 2与Ligue 2统一为全国第二级别赛事。1933-34至2025-26共87个非战时赛季；1939-40至1944-45不建正常荣誉，2026-27未完赛不预录。',
    '87个非战时赛季共89份届次：62季采用最终全国榜，1970-71、1971-72采用三队争冠组前三，1972-73至1992-93的21季采用全国冠军决赛冠亚军，未确认全国季军留空；1933-34、1945-46各按南北组分别建档，不跨组拼凑名次。',
    '只关联库内30队61冠54亚41季共156条；含甘冈UID840三次亚军和本次补入的40条历史荣誉。缺失球队与身份待核实体名次留空并注明来源。旧图卢兹、旧FC Nancy、旧特鲁瓦不归现代同城队；旧蒙彼利埃沿用本项目法国杯的既有队史关联口径；埃维昂2011冠军暂不归重建后的托农埃维昂。',
    '1937-38取最终升级组前三，不重复录前阶段分组名次；1948-49萨尔布吕肯hors concours不参与正式联赛冠军排名，朗斯冠军。1966-67正式职业乙级冠军为AC Ajaccio，不是业余锦标赛冠军Gazélec Ajaccio。',
    '单组赛季按最终积分榜前三，升级附加赛胜者不自动替代联赛季军。2019-20虽提前结束，最终官方榜及冠军保留；2025-26特鲁瓦、勒芒、圣埃蒂安前三，仅圣埃蒂安已入库。',
    '沿用国内二级联赛规则，基础2/0.8/0.5乘法国系数0.85后为1.7/0.68/0.425。仅1933-34、1945-46南北组各自授冠，沿用比乙双组口径，同季championShare=2各冠0.85，次数及亚季军分不折减，分母包含库外冠军；1970-71起已核全国单冠不折半，不重复计小组冠军。',
    '1971-72英文维基未赛记录与独立比赛档案冲突，采用Racing Database确认的斯特拉斯堡3-1色当和最终顺序；1979-80决赛比分表存在算术矛盾，仅保留与冠军汇总一致的欧塞尔冠军、图尔亚军，不录冲突比分。'
  ]
};

export const FRANCE_LIGUE_2_CLUBS: SeedClub[] = [
  { uid: '855', name: '沙托鲁' },
  { uid: '868', name: '巴黎圣日耳曼' },
  { uid: '840', name: '甘冈' },
  { uid: '844', name: '梅斯' },
  { uid: '888', name: '瓦朗谢讷' },
  { uid: '828', name: '圣埃蒂安' },
  { uid: '871', name: '朗斯' },
  { uid: '856', name: '勒阿弗尔' },
  { uid: '884', name: '雷恩' },
  { uid: '2009', name: '索肖' },
  { uid: '875', name: '昂热' },
  { uid: '862', name: '尼斯' },
  { uid: '851', name: '波尔多' },
  { uid: '860', name: '尼姆' },
  { uid: '825', name: '戛纳' },
  { uid: '865', name: '里昂' },
  { uid: '859', name: '蒙彼利埃' },
  { uid: '826', name: '摩纳哥' },
  { uid: '872', name: '斯特拉斯堡' },
  { uid: '85036458', name: '法国竞技' },
  { uid: '880', name: '色当' },
  { uid: '858', name: '里尔' },
  { uid: '852', name: '格勒诺布尔' },
  { uid: '846', name: '南特' },
  { uid: '2047', name: '兰斯' },
  { uid: '866', name: '马赛' },
  { uid: '876', name: '巴斯蒂亚' },
  { uid: '886', name: '图卢兹' },
  { uid: '854', name: '伊斯特尔' },
  { uid: '2061', name: '布雷斯特' },
  { uid: '824', name: '欧塞尔' }
];

type LeagueRow = [season: string, champion: string, runner: string, third: string];
export const FRANCE_LIGUE_2_CONFIRMED_ROWS: LeagueRow[] = [
  ['1934-35', '梅斯', '瓦朗谢讷', '鲁昂'],
  ['1935-36', '鲁昂', '鲁贝竞技', '圣埃蒂安'],
  ['1936-37', '朗斯', '瓦朗谢讷', '圣埃蒂安'],
  ['1937-38', '勒阿弗尔', '圣埃蒂安', '雷恩'],
  ['1938-39', '红星', '雷恩', '旧南锡FC'],
  ['1946-47', '索肖', '阿莱斯', '昂热'],
  ['1947-48', '尼斯', '科尔马', '勒阿弗尔'],
  ['1948-49', '朗斯', '波尔多', '鲁昂'],
  ['1949-50', '尼姆', '勒阿弗尔', '戛纳'],
  ['1950-51', '里昂', '梅斯', '鲁昂'],
  ['1951-52', '法兰西体育', '蒙彼利埃', '瓦朗谢讷'],
  ['1952-53', '旧图卢兹', '摩纳哥', '斯特拉斯堡'],
  ['1953-54', '里昂', '旧特鲁瓦AS', '法国竞技'],
  ['1954-55', '色当', '红星', '雷恩'],
  ['1955-56', '雷恩', '昂热', '瓦朗谢讷'],
  ['1956-57', '阿莱斯', '旧贝济耶AS', '里尔'],
  ['1957-58', '旧南锡FC', '雷恩', '利摩日'],
  ['1958-59', '勒阿弗尔', '法兰西体育', '土伦'],
  ['1959-60', '格勒诺布尔', '旧南锡FC', '鲁昂'],
  ['1960-61', '蒙彼利埃', '梅斯', '索肖'],
  ['1961-62', '格勒诺布尔', '瓦朗谢讷', '波尔多'],
  ['1962-63', '圣埃蒂安', '南特', '索肖'],
  ['1963-64', '里尔', '索肖', '梅斯'],
  ['1964-65', '尼斯', '红星', '戛纳'],
  ['1965-66', '兰斯', '马赛', '利摩日'],
  ['1966-67', '阿雅克肖AC', '梅斯', '巴斯蒂亚'],
  ['1967-68', '巴斯蒂亚', '尼姆', '兰斯'],
  ['1968-69', '昂热', '昂古莱姆', '南锡AS'],
  ['1969-70', '尼斯', '南锡AS', '阿维尼翁'],
  ['1993-94', '尼斯', '雷恩', '巴斯蒂亚'],
  ['1994-95', '马赛', '甘冈', '格尼翁'],
  ['1995-96', '卡昂', '马赛', '南锡AS'],
  ['1996-97', '沙托鲁', '图卢兹', '马蒂格'],
  ['1997-98', '南锡AS', '洛里昂', '索肖'],
  ['1998-99', '圣埃蒂安', '色当', '特鲁瓦'],
  ['1999-00', '里尔', '甘冈', '图卢兹'],
  ['2000-01', '索肖', '洛里昂', '蒙彼利埃'],
  ['2001-02', '阿雅克肖AC', '斯特拉斯堡', '尼斯'],
  ['2002-03', '图卢兹', '勒芒', '梅斯'],
  ['2003-04', '圣埃蒂安', '卡昂', '伊斯特尔'],
  ['2004-05', '南锡AS', '勒芒', '特鲁瓦'],
  ['2005-06', '瓦朗谢讷', '色当', '洛里昂'],
  ['2006-07', '梅斯', '卡昂', '斯特拉斯堡'],
  ['2007-08', '勒阿弗尔', '南特', '格勒诺布尔'],
  ['2008-09', '朗斯', '蒙彼利埃', '布洛涅'],
  ['2009-10', '卡昂', '布雷斯特', '阿尔勒阿维尼翁'],
  ['2010-11', '旧埃维昂托农盖拉德', '阿雅克肖AC', '第戎'],
  ['2011-12', '巴斯蒂亚', '兰斯', '特鲁瓦'],
  ['2012-13', '摩纳哥', '甘冈', '南特'],
  ['2013-14', '梅斯', '朗斯', '卡昂'],
  ['2014-15', '特鲁瓦', '阿雅克肖加泽莱克', '昂热'],
  ['2015-16', '南锡AS', '第戎', '梅斯'],
  ['2016-17', '斯特拉斯堡', '亚眠', '特鲁瓦'],
  ['2017-18', '兰斯', '尼姆', '阿雅克肖AC'],
  ['2018-19', '梅斯', '布雷斯特', '特鲁瓦'],
  ['2019-20', '洛里昂', '朗斯', '阿雅克肖AC'],
  ['2020-21', '特鲁瓦', '克莱蒙', '图卢兹'],
  ['2021-22', '图卢兹', '阿雅克肖AC', '欧塞尔'],
  ['2022-23', '勒阿弗尔', '梅斯', '波尔多'],
  ['2023-24', '欧塞尔', '昂热', '圣埃蒂安'],
  ['2024-25', '洛里昂', '巴黎FC', '梅斯'],
  ['2025-26', '特鲁瓦', '勒芒', '圣埃蒂安']
];

// 只取全国争冠阶段，不重复计小组冠军或把升级附加赛胜者当作全国季军。
export const FRANCE_LIGUE_2_NATIONAL_FINAL_ROWS: Array<
  [season: string, champion: string, runner: string, third?: string]
> = [
  ['1970-71', '巴黎圣日耳曼', '摩纳哥', '里尔'],
  ['1971-72', '瓦朗谢讷', '斯特拉斯堡', '色当'],
  ['1972-73', '朗斯', '旧特鲁瓦TAF'],
  ['1973-74', '里尔', '红星'],
  ['1974-75', '南锡AS', '瓦朗谢讷'],
  ['1975-76', '昂热', '雷恩'],
  ['1976-77', '斯特拉斯堡', '摩纳哥'],
  ['1977-78', '里尔', '昂热'],
  ['1978-79', '格尼翁', '布雷斯特'],
  ['1979-80', '欧塞尔', '图尔'],
  ['1980-81', '布雷斯特', '蒙彼利埃'],
  ['1981-82', '图卢兹', '鲁昂'],
  ['1982-83', '雷恩', '土伦'],
  ['1983-84', '图尔', '马赛'],
  ['1984-85', '勒阿弗尔', '尼斯'],
  ['1985-86', '法国竞技', '圣埃蒂安'],
  ['1986-87', '蒙彼利埃', '尼奥尔'],
  ['1987-88', '斯特拉斯堡', '索肖'],
  ['1988-89', '里昂', '米卢斯'],
  ['1989-90', '南锡AS', '雷恩'],
  ['1990-91', '勒阿弗尔', '尼姆'],
  ['1991-92', '波尔多', '瓦朗谢讷'],
  ['1992-93', '马蒂格', '昂热']
];

export const FRANCE_LIGUE_2_GROUP_ROWS: Array<
  [season: string, group: '北' | '南', champion: string, runner: string, third: string]
> = [
  ['1933-34', '北', '红星', '鲁昂', '米卢斯'],
  ['1933-34', '南', '阿莱斯', '圣埃蒂安', '摩纳哥'],
  ['1945-46', '北', '旧南锡FC', '法兰西体育', '昂热'],
  ['1945-46', '南', '蒙彼利埃', '旧图卢兹', '阿莱斯']
];

function seasonUrl(season: string) {
  const year = Number(season.slice(0, 4)) + 1;
  if (year <= 1998) return HISTORY_URL;
  const suffix = year < 2010 ? String(year).slice(-2) : String(year);
  return `https://www.rsssf.org/tablesf/fran${suffix}.html${year >= 2010 ? '#l2' : ''}`;
}

const clubNames = new Set(FRANCE_LIGUE_2_CLUBS.map((club) => club.name));
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];

function buildHistoricalPatch(
  season: string,
  names: Array<string | undefined>,
  group?: '北' | '南'
): SeedCompetitionPatch {
  const shared = Boolean(group);
  const finalOnly = !shared && !names[2];
  return {
    competitionCode: FRANCE_LIGUE_2_CODE,
    name: `${season}${group ? ` ${group}组` : ''}`,
    season,
    year: Number(season.slice(0, 4)) + 1,
    quantity: null,
    championShare: shared ? 2 : null,
    championGroupKey: shared ? `${FRANCE_LIGUE_2_CODE}:${season}` : null,
    standingMode: finalOnly
      ? CompetitionEditionStandingMode.FINAL_ONLY
      : CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    externalUrl: shared
      ? HISTORY_URL
      : season === '1971-72'
        ? 'https://racingdatabase.eu/fr/match/strasbourg-sedan-3-1-1972-6-9'
        : `https://en.wikipedia.org/wiki/${season.replace('-', '%E2%80%93')}_French_Division_2#Championship_play-offs`,
    remark: [
      names.flatMap((name, i) => (name ? [`${labels[i]}${name}`] : [])).join('，') + '。',
      names.some((name) => name && !clubNames.has(name))
        ? `未入库或身份待核球队名次留空：${names.flatMap((name, i) => (name && !clubNames.has(name) ? [`${labels[i]}${name}`] : [])).join('、')}。`
        : null,
      shared
        ? `${group}组最终前三，南北组分别授冠，无单一全国总冠军；同季两冠各取1/2冠军分，次数及亚季军分不折减，分母包含库外冠军。`
        : finalOnly
          ? '全国冠军决赛确定冠亚军，未确认全国季军留空；不重复计小组冠军，不将升级附加赛胜者推定为季军。'
          : '三队争冠循环赛最终前三；只计全国单冠，不重复计小组冠军。',
      season === '1970-71' ? '冠军为巴黎圣日耳曼，不关联现代巴黎FC。' : null,
      season === '1971-72'
        ? '采用独立比赛档案确认的斯特拉斯堡3-1色当及最终顺序，不采用英文维基的未赛记载；档案中的现代积分不作为当年积分录入。'
        : null,
      season === '1979-80'
        ? '决赛比分表存在算术矛盾，仅采用与历届冠军汇总一致的冠亚军归属，不录冲突比分。'
        : null,
      season === '1991-92' ? '波尔多决赛4-0、3-2，总比分7-2击败瓦朗谢讷。' : null,
      shared && season === '1945-46' && group === '南'
        ? '旧蒙彼利埃沿用项目既有队史关联，时名Sports Olympiques Montpelliérains；旧图卢兹不归现代图卢兹。'
        : null,
      '只录库内球队，不新增俱乐部、不自动关联球员。'
    ]
      .filter(Boolean)
      .join(' '),
    standings: names.flatMap((name, i) =>
      name && clubNames.has(name)
        ? [
            {
              placement: placements[i],
              clubName: name,
              remark: shared
                ? `${group}组${labels[i]}。${name === '蒙彼利埃' ? '时名Sports Olympiques Montpelliérains，沿用项目既有队史关联。' : ''}`
                : null
            }
          ]
        : []
    )
  };
}

export const FRANCE_LIGUE_2_PATCHES: SeedCompetitionPatch[] = [
  ...FRANCE_LIGUE_2_CONFIRMED_ROWS.map(([season, ...names]) => ({
    competitionCode: FRANCE_LIGUE_2_CODE,
    name: season,
    season,
    year: Number(season.slice(0, 4)) + 1,
    quantity: null,
    championShare: null,
    championGroupKey: null,
    standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
    externalUrl: seasonUrl(season),
    remark: [
      names.map((name, i) => `${labels[i]}${name}`).join('，') + '。',
      names.some((name) => !clubNames.has(name))
        ? `未入库或身份待核球队名次留空：${names.flatMap((name, i) => (!clubNames.has(name) ? [`${labels[i]}${name}`] : [])).join('、')}。`
        : null,
      season === '1937-38' ? '采用第二阶段全国升级组最终前三，不重复计第一阶段分组成绩。' : null,
      season === '1948-49' ? '萨尔布吕肯为hors concours，不参与正式排名；朗斯为正式冠军。' : null,
      season === '1966-67'
        ? 'AC Ajaccio为职业乙级冠军；Gazélec为另一业余赛事球队，不能混同。'
        : null,
      ['1951-52', '1960-61'].includes(season)
        ? '旧蒙彼利埃沿用项目法国杯Sports Olympiques Montpelliérains队史关联口径，保留历史身份说明。'
        : null,
      season === '2010-11'
        ? '旧Evian Thonon Gaillard破产及重建后的荣誉承继尚待核实，暂不关联UID50077211。'
        : null,
      season === '2019-20' ? '疫情提前结束，保留正式确认的最终前三，不视为取消赛季。' : null,
      '按最终联赛积分榜名次，升级附加赛不改写季军；只录库内球队，不自动关联球员。'
    ]
      .filter(Boolean)
      .join(' '),
    standings: names.flatMap((name, i) =>
      clubNames.has(name)
        ? [
            {
              placement: placements[i],
              clubName: name,
              remark:
                ['1951-52', '1960-61'].includes(season) && name === '蒙彼利埃'
                  ? '时名Sports Olympiques Montpelliérains，沿用项目既有队史关联。'
                  : null
            }
          ]
        : []
    )
  })),
  ...FRANCE_LIGUE_2_NATIONAL_FINAL_ROWS.map(([season, ...names]) =>
    buildHistoricalPatch(season, names)
  ),
  ...FRANCE_LIGUE_2_GROUP_ROWS.map(([season, group, ...names]) =>
    buildHistoricalPatch(season, names, group)
  )
].sort((a, b) => a.year! - b.year!);
