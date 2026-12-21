import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { AUSTRIA_LINZ_HISTORY_REMARK } from './austria-top-flight-shared.js';

export const AUSTRIA_2_LIGA_CODE = 'AUSTRIA_2_LIGA';
export const AUSTRIA_2_LIGA_URL = 'https://en.wikipedia.org/wiki/2._Liga_(Austria)';

export const AUSTRIA_2_LIGA_METADATA: CompetitionDataMetadata = {
  competitionCode: AUSTRIA_2_LIGA_CODE,
  name: '奥地利足球乙级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '奥乙官方积分榜', url: 'https://www.2liga.at/de/tabelle' },
    {
      label: 'RSSSF：历史一、二级联赛逐季积分榜',
      url: 'https://www.rsssf.org/tableso/oosthist.html'
    },
    { label: '奥乙名称沿革与历届冠军汇总', url: AUSTRIA_2_LIGA_URL },
    {
      label: '德文历史附加赛口径（与英文汇总存在分歧）',
      url: 'https://de.wikipedia.org/wiki/2._Liga_(%C3%96sterreich)'
    },
    {
      label: '萨尔茨堡档案：全国二级联赛冠军仅列1977-78',
      url: 'https://wiki.austria-salzburg.at/wiki/Erfolge'
    },
    {
      label: '蓝白林茨官方队史：1991升级、1996以二级冠军升级',
      url: 'https://blauweiss-linz.at/verein/chronik/'
    }
  ],
  notes: [
    '先建1974-75至2025-26现代全国二级联赛52届，统一Nationalliga、2. Division、Erste Division、Erste Liga及2. Liga名称；1974年前维也纳第二等级、国家B级及地区第二级别暂不并入，2026-27未完赛不录。',
    '关联库内十一队22冠13亚14季共49条；已补阿尔特阿赫、里德、格拉茨AK、第一维也纳、瓦克尔因斯布鲁克、WSG蒂罗尔。库外球队名次留空，不自动关联球员，不把二队、列弗宁成绩记给一线队。',
    '44个普通赛季按最终二级联赛积分榜前三；升级附加赛、升级许可和降级处罚不代替最终积分榜，2020-21冠军蓝白林茨未升级仍记完整冠军。',
    '1985-86至1992-93八届为一、二级混合附加赛时期，不直接把秋季、中间附加赛或下组前三认作奥乙冠亚季军。1990-91老林茨秋季第二、混合附加赛第一并升级，正式二级冠军认定待核；本批撤下此前关联的冠军，所有待核名次留空。',
    '萨尔茨堡1986-87冠军在英文联赛及红牛汇总中出现，但德文附加赛表和萨尔茨堡档案不一致；1988-89升级也不自动视作冠军，两届冠军均先留空。',
    '瓦克尔因斯布鲁克UID5603779仅关联2002年新队：2003-04、2009-10、2017-18冠军，2008-09亚军和2015-16季军；不自动合并老Wacker的1979-80、1980-81等成绩。WSG蒂罗尔仅关联其自身2018-19冠军。',
    AUSTRIA_LINZ_HISTORY_REMARK,
    '旧萨尔茨堡1977-78冠军沿用既有分段关联UID16046867，不转给红牛UID158。蓝白林茨合并老队1995-96冠军和1993-94亚军，现队2020-21、2022-23冠军及2021-22季军。',
    '国内二级联赛基础2/0.8/0.5乘奥地利默认系数0.5后为1/0.4/0.25分，每季单冠不折半；不因附加赛或半程积分折半重复折减荣誉分。'
  ]
};

export const AUSTRIA_2_LIGA_CLUBS: SeedClub[] = [
  { uid: '137962', name: '蓝白林茨' },
  { uid: '16046867', name: '奥地利萨尔茨堡' },
  { uid: '154', name: '林茨竞技' },
  { uid: '16034828', name: '沃尔夫斯贝格' },
  { uid: '137947', name: '弗洛里茨多夫' },
  { uid: '137973', name: '阿尔特阿赫' },
  { uid: '159', name: '里德' },
  { uid: '16309710', name: '格拉茨AK' },
  { uid: '101154', name: '第一维也纳' },
  { uid: '5603779', name: '瓦克尔因斯布鲁克' },
  { uid: '16324690', name: 'WSG蒂罗尔' }
];

type LeagueRow = [
  season: string,
  champion: string | null,
  runner: string | null,
  third: string | null
];

const LEAGUE_ROWS: LeagueRow[] = [
  ['1974-75', 'Grazer AK', 'Wiener Sport-Club', 'First Vienna FC'],
  ['1975-76', 'First Vienna FC', '1. Wiener Neustädter SC', 'Wiener Sport-Club/Post'],
  ['1976-77', 'Wiener Sport-Club', 'Donawitzer SV Alpine', '1. Wiener Neustädter SC'],
  ['1977-78', 'SV Austria Salzburg', 'Donawitzer SV Alpine', 'SV Sankt Veit'],
  ['1978-79', 'Linzer ASK', 'Austria Klagenfurt', 'SC Eisenstadt'],
  ['1979-80', 'SC Eisenstadt', 'Wacker Innsbruck', 'SPG Innsbruck'],
  ['1980-81', 'Wacker Innsbruck', 'Austria Klagenfurt', 'First Vienna FC'],
  ['1981-82', 'Austria Klagenfurt', 'SC Eisenstadt', 'First Vienna FC'],
  ['1982-83', 'SV Sankt Veit', 'Favoritner AC', 'Badener AC'],
  ['1983-84', 'SV Spittal/Drau', 'First Vienna FC', 'Donawitzer SV Alpine'],
  ['1984-85', 'Salzburger AK', 'Flavia Solva Wagna', 'Kremser SC'],
  ['1985-86', null, null, null],
  ['1986-87', null, null, null],
  ['1987-88', null, null, null],
  ['1988-89', null, null, null],
  ['1989-90', null, null, null],
  ['1990-91', null, null, null],
  ['1991-92', null, null, null],
  ['1992-93', null, null, null],
  ['1993-94', 'Linzer ASK', 'FC Linz', 'Grazer AK'],
  ['1994-95', 'Grazer AK', 'SV Ried/Innkreis', 'First Vienna FC'],
  ['1995-96', 'FC Linz', 'SV Gerasdorf', 'First Vienna FC'],
  ['1996-97', 'SC Austria Lustenau', 'SK Vorwärts Steyr', 'First Vienna FC'],
  ['1997-98', 'SK Vorwärts Steyr', 'SC Spittal/Drau', 'First Vienna FC'],
  ['1998-99', 'Schwarz-Weiß Bregenz', 'FCN Sankt Pölten', 'VfB Admira/Wacker Mödling'],
  ['1999-00', 'VfB Admira/Wacker Mödling', 'DSV Leoben', 'SV Wörgl'],
  ['2000-01', 'FC Kärnten', 'BSV Bad Bleiberg', 'SC Untersiebenbrunn'],
  ['2001-02', 'SV Pasching', 'SC Austria Lustenau', 'BSV Bad Bleiberg'],
  ['2002-03', 'SV Mattersburg', 'DSV Leoben', 'SC Austria Lustenau'],
  ['2003-04', 'FC Wacker Tirol (Innsbruck)', 'SC Austria Lustenau', 'Kapfenberger SV'],
  ['2004-05', 'SV Ried im Innkreis', 'Kapfenberger SV', 'FC Kärnten'],
  ['2005-06', 'SC Rheindorf Altach', 'LASK Linz', 'SC Austria Lustenau'],
  ['2006-07', 'LASK Linz', 'SC Schwanenstadt', 'DSV Leoben'],
  ['2007-08', 'Kapfenberger SV', 'FC Gratkorn', 'SC Austria Lustenau'],
  ['2008-09', 'FC Magna (Wiener Neustadt)', 'FC Wacker Innsbruck', 'SKS Admira'],
  ['2009-10', 'FC Wacker Innsbruck', 'SKS Admira', 'SC Rheindorf Altach'],
  ['2010-11', 'FC Admira Wacker Mödling', 'SC Rheindorf Altach', 'SC Austria Lustenau'],
  ['2011-12', 'Wolfsberger AC/SK St. Andrä', 'SC Rheindorf Altach', 'LASK Linz'],
  ['2012-13', 'SV Grödig', 'SC Rheindorf Altach', 'SC Austria Lustenau'],
  ['2013-14', 'SC Rheindorf Altach', 'SC Austria Lustenau', 'FC Liefering'],
  ['2014-15', 'SV Mattersburg', 'FC Liefering', 'LASK Linz'],
  ['2015-16', 'SKN Sankt Pölten', 'LASK Linz', 'FC Wacker Innsbruck'],
  ['2016-17', 'LASK Linz', 'FC Liefering', 'SC Austria Lustenau'],
  ['2017-18', 'FC Wacker Innsbruck', 'TSV Hartberg', 'SC Wiener Neustadt'],
  ['2018-19', 'WSG Wattens', 'SV Ried', 'SC Austria Lustenau'],
  ['2019-20', 'SV Ried', 'SK Austria Klagenfurt', 'FC Liefering'],
  ['2020-21', 'FC Blau-Weiß Linz', 'FC Liefering', 'SK Austria Klagenfurt'],
  ['2021-22', 'SC Austria Lustenau', 'Floridsdorfer AC', 'FC Blau-Weiß Linz'],
  ['2022-23', 'FC Blau-Weiß Linz', 'GAK 1902', 'SKN Sankt Pölten'],
  ['2023-24', 'GAK 1902', 'SV Ried', 'First Vienna FC 1894'],
  ['2024-25', 'SV Ried', 'FC Admira Wacker Mödling', 'Kapfenberger SV'],
  ['2025-26', 'SC Austria Lustenau', 'SKN Sankt Pölten', 'FC Admira Wacker Mödling']
];

const aliases: Record<string, string> = {
  'SV Austria Salzburg': '奥地利萨尔茨堡',
  'FC Linz': '蓝白林茨',
  'FC Blau-Weiß Linz': '蓝白林茨',
  'Linzer ASK': '林茨竞技',
  'LASK Linz': '林茨竞技',
  'Wolfsberger AC/SK St. Andrä': '沃尔夫斯贝格',
  'Floridsdorfer AC': '弗洛里茨多夫',
  'SC Rheindorf Altach': '阿尔特阿赫',
  'SV Ried/Innkreis': '里德',
  'SV Ried im Innkreis': '里德',
  'SV Ried': '里德',
  'Grazer AK': '格拉茨AK',
  'GAK 1902': '格拉茨AK',
  'First Vienna FC': '第一维也纳',
  'First Vienna FC 1894': '第一维也纳',
  'FC Wacker Tirol (Innsbruck)': '瓦克尔因斯布鲁克',
  'FC Wacker Innsbruck': '瓦克尔因斯布鲁克',
  'WSG Wattens': 'WSG蒂罗尔'
};

function seasonUrl(season: string) {
  const end = Number(season.slice(0, 4)) + 1;
  if (end <= 1998) return `https://www.rsssf.org/tableso/oosthist.html#${String(end).slice(-2)}`;
  return `https://www.rsssf.org/tableso/oost${end < 2010 ? String(end).slice(-2) : end}.html${end >= 2010 ? '#1liga' : ''}`;
}

export const AUSTRIA_2_LIGA_PATCHES: SeedCompetitionPatch[] = LEAGUE_ROWS.map(
  ([season, champion, runner, third]) => {
    const names = [champion, runner, third];
    const labels = ['冠军', '亚军', '季军'];
    const placements = [
      CompetitionStandingPlacement.CHAMPION,
      CompetitionStandingPlacement.RUNNER_UP,
      CompetitionStandingPlacement.THIRD_PLACE
    ];
    const start = Number(season.slice(0, 4));
    const playoff = start >= 1985 && start <= 1992;
    const missing = names.flatMap((name, index) =>
      name && !aliases[name] ? [`${labels[index]}${name}`] : []
    );
    return {
      competitionCode: AUSTRIA_2_LIGA_CODE,
      name: season,
      season,
      year: start + 1,
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championShare: null,
      championGroupKey: null,
      externalUrl: seasonUrl(season),
      remark: [
        names
          .flatMap((name, index) =>
            name ? [`${labels[index]}${aliases[name] ?? name}（时名${name}）`] : []
          )
          .join('，'),
        missing.length ? `未入库球队对应名次留空：${missing.join('、')}。` : null,
        playoff
          ? '一、二级混合附加赛时期；不以秋季榜、中间附加赛或下组排名直接推导奥乙冠亚季军，未确认名次留空。'
          : '采用本赛季二级联赛最终积分榜前三；升级资格及附加赛结果不替代积分榜名次。',
        season === '1990-91'
          ? '老FC林茨（时名SK VOEST Linz）秋季二级联赛第二，春季一、二级混合附加赛第一并升级；部分汇总列作二级冠军，官方队史仅明确升级，正式冠军认定待核。本批撤下此前关联的冠军，不计荣誉数量和分数，也不将秋季第二误记亚军。'
          : null,
        season === '1986-87' || season === '1988-89'
          ? '萨尔茨堡冠军年份在英文汇总、德文历史表和球队档案之间存在分歧；档案荣誉页仅列1977-78二级冠军，本届先不关联冠军，也不把升级认作冠军。'
          : null,
        names.some((name) => name && aliases[name] === '蓝白林茨') && start < 1997
          ? AUSTRIA_LINZ_HISTORY_REMARK
          : null,
        season === '2020-21'
          ? '蓝白林茨与列弗宁同积63分，按当季净胜球规则夺冠；蓝白未申请升级许可不影响冠军。列弗宁亚军不归萨尔茨堡红牛。'
          : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((sourceName, index) => {
        const clubName = sourceName ? aliases[sourceName] : undefined;
        if (!clubName) return [];
        return [
          {
            clubName,
            placement: placements[index],
            remark:
              clubName === '蓝白林茨' && start < 1997
                ? `时名${sourceName}，老FC林茨时期；按用户确认的历史合并口径关联蓝白林茨UID137962，非同一法律实体或官方继承认定。`
                : `来源时名：${sourceName}。`
          }
        ];
      })
    };
  }
);
