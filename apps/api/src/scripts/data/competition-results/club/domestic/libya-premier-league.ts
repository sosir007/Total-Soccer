import {
  LIBYA_EXPANSION_CLUB_SEEDS,
  LIBYA_EXPANSION_SOURCE_CLUBS
} from '../../../greece-libya-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const LIBYA_PREMIER_LEAGUE_CODE = 'LIBYA_PREMIER_LEAGUE';
export const LIBYA_PREMIER_LEAGUE_URL = 'https://en.wikipedia.org/wiki/Libyan_Premier_League';
export const LIBYA_PREMIER_LEAGUE_METADATA: CompetitionDataMetadata = {
  competitionCode: LIBYA_PREMIER_LEAGUE_CODE,
  name: '利比亚足球超级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-29',
  sources: [
    { label: '全国联赛沿革及历届冠军，1978-79与RSSSF有分歧', url: LIBYA_PREMIER_LEAGUE_URL },
    {
      label: 'RSSSF历届全国冠军索引及逐季最终积分榜链接',
      url: 'https://www.rsssf.org/tablesl/libchamp.html'
    },
    {
      label: '1966-68争冠附加赛后Al-Tahaddi冠军、Al-Ittihad亚军',
      url: 'https://www.rsssf.org/tablesl/lib67.html'
    },
    { label: '1972-73争冠附加赛后全国最终前三', url: 'https://www.rsssf.org/tablesl/lib73.html' },
    { label: '1992-93争冠附加赛后Al-Ittihad亚军', url: 'https://www.rsssf.org/tablesl/lib93.html' },
    {
      label: '1993-94仅取全国决赛，不重复计组冠军',
      url: 'https://www.rsssf.org/tablesl/lib94.html'
    },
    {
      label: '1997-98单季维基表冠军与全国冠军索引冲突，本批不据此补亚季',
      url: 'https://en.wikipedia.org/wiki/1997%E2%80%9398_Libyan_Premier_League'
    },
    {
      label: '2000全国决赛；不能把第一阶段榜首当全国冠军',
      url: 'https://www.rsssf.org/tablesl/lib00.html'
    },
    {
      label: '2005-06全国最终Super Division，分区预赛不计荣誉',
      url: 'https://www.rsssf.org/tablesl/lib06.html'
    },
    {
      label: '2025-26决赛冠军As-Swihly，季军赛未进行',
      url: 'https://www.rsssf.org/tablesl/lib2026.html'
    }
  ],
  notes: [
    '2026-12-29按用户UID补入球队并关联已核名次；当前13队51冠41亚25季共117条、294.6分，本批新增90条。已有名次ID及全部球员关联保留，仍不自动关联球员。',
    '1963-64至2025-26共51个明确授冠届次。1963年前地区冠军独立；1978-79争议赛季暂不授冠、不建正式冠军届次，停办、2010-11及2018-19中断、2026-27未完赛均不录最终名次。',
    '采用全国争冠阶段或决赛后的最终名次，不重复计地区、预赛、分区和保级组。1966-68先循环赛再争冠附加赛，Al-Tahaddi 2-0 Al-Ittihad，不能按附加赛前行序倒置冠亚军。1972-73及1992-93同分附加赛采用最终胜者。',
    '1966-68仅一届，不拆两个赛季；1987及2000按来源自然年保存。2015-16与RSSSF的2016为同届，2020-21与RSSSF的2021为同届。未逐届核准的全国参赛总数留空。',
    '1978-79：当前英文维基列达尔内斯经足协投票授冠，RSSSF仍列未完成，缺足协原始裁定，本批暂不计该冠。1997-98维基单季表列Al-Tahaddi冠军、Al-Ittihad第三，与RSSSF及维基总表Al-Mahalla冠军冲突，本批只取一致的Al-Mahalla冠军，亚季留空。',
    '维基汇总的Al-Ittihad七次亚军未列完整年份，逐届仅核实六次：1966-68、1976-77、1992-93、1993-94、2003-04、2013-14；不据总数补造第七条。1987-88至1990-91及1994-95、1995-96等尚缺完整全国亚季，继续留空。',
    '2020-21无已核季军赛，不把半决赛负者自动授并列第三；2025-26第三名赛Al-Ahli Tripoli对Al-Akhdar未进行，也不自行推定或并列授季军。历史淘汰赛未核季军同样留空。',
    '国内一级联赛基础冠亚季8/3.2/2乘默认国家质量系数0.5，实际4/1.6/1分；每届单冠，不作规模、频率或冠军分摊。Al-Ittihad Tripoli与Al-Ittihad Misrata、军队及其他同名俱乐部分开。'
  ]
};

export const LIBYA_PREMIER_LEAGUE_CLUBS: SeedClub[] = [
  { uid: '5341592', name: '的黎波里联合', countryName: '利比亚' },
  ...LIBYA_EXPANSION_CLUB_SEEDS
];
export const LIBYA_PREMIER_LEAGUE_EXPECTED = { editions: 51, standings: 117 };
export const LIBYA_PREMIER_LEAGUE_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  的黎波里联合: [18, 6, 3],
  的黎波里阿赫利: [14, 11, 5],
  班加西阿赫利: [4, 11, 4],
  班加西胜利: [3, 5, 3],
  阿尔塔哈迪: [3, 1, 0],
  玛迪纳: [3, 1, 2],
  阿斯威利: [1, 1, 0],
  阿尔希拉: [0, 3, 5],
  阿克达: [0, 0, 2],
  的黎波里马哈拉: [2, 1, 0],
  奥林匹克阿扎维亚: [1, 0, 1],
  的黎波里达赫拉: [1, 0, 0],
  的黎波里沙特: [1, 1, 0]
};
export const LIBYA_PREMIER_LEAGUE_EXPECTED_SCORES: Record<string, number> = {
  的黎波里联合: 84.6,
  的黎波里阿赫利: 78.6,
  班加西阿赫利: 37.6,
  班加西胜利: 23,
  阿尔塔哈迪: 13.6,
  玛迪纳: 15.6,
  阿斯威利: 5.6,
  阿尔希拉: 9.8,
  阿克达: 2,
  的黎波里马哈拉: 9.6,
  奥林匹克阿扎维亚: 5,
  的黎波里达赫拉: 4,
  的黎波里沙特: 5.6
};

// 只保存已核全国最终名次；未知名次不由地区榜、半决赛或汇总次数推定。
export const LIBYA_PREMIER_LEAGUE_PODIUMS: Array<[string, string, string | null, string | null]> = [
  ['1963-64', 'Al-Ahli Tripoli', 'Al-Ahli Benghazi', null],
  ['1964-65', 'Al-Ittihad Tripoli', 'Al-Hilal Benghazi', null],
  ['1965-66', 'Al-Ittihad Tripoli', 'Darnes', 'Hilal Sabha'],
  ['1966-68', 'Al-Tahaddi', 'Al-Ittihad Tripoli', 'Al-Ahli Sabha'],
  ['1968-69', 'Al-Ittihad Tripoli', 'Al-Ahli Benghazi', 'Al-Ahli Tripoli'],
  ['1969-70', 'Al-Ahli Benghazi', 'Al-Ahli Tripoli', null],
  ['1970-71', 'Al-Ahli Tripoli', 'Al-Ahli Benghazi', 'Al-Nasr Benghazi'],
  ['1971-72', 'Al-Ahli Benghazi', 'Al-Ahli Tripoli', 'Al-Nasr Benghazi'],
  ['1972-73', 'Al-Ahli Tripoli', 'Al-Ahli Benghazi', 'Al-Ittihad Tripoli'],
  ['1973-74', 'Al-Ahli Tripoli', 'Al-Afriqi', 'Al-Nasr Benghazi'],
  ['1974-75', 'Al-Ahli Benghazi', 'Al-Ahli Tripoli', 'Al-Ittihad Tripoli'],
  ['1975-76', 'Al-Madina', 'Al-Ahli Benghazi', 'Al-Korthabea'],
  ['1976-77', 'Al-Tahaddi', 'Al-Ittihad Tripoli', 'Al-Korthabea'],
  ['1977-78', 'Al-Ahli Tripoli', 'Al-Nasr Benghazi', 'Al-Korthabea'],
  ['1982-83', 'Al-Madina', 'Al-Ahli Tripoli', null],
  ['1983-84', 'Al-Ahli Tripoli', 'Al-Nasr Benghazi', null],
  ['1984-85', 'Al-Dhahra', 'Al-Ahli Benghazi', null],
  ['1985-86', 'Al-Ittihad Tripoli', 'Al-Ahli Tripoli', null],
  ['1987', 'Al-Nasr Benghazi', 'Al-Madina', 'Al-Ittihad Tripoli'],
  ['1987-88', 'Al-Ittihad Tripoli', null, null],
  ['1988-89', 'Al-Ittihad Tripoli', null, null],
  ['1989-90', 'Al-Ittihad Tripoli', null, null],
  ['1990-91', 'Al-Ittihad Tripoli', null, null],
  ['1991-92', 'Al-Ahli Benghazi', 'Al-Ahli Tripoli', 'Al-Madina'],
  ['1992-93', 'Al-Ahli Tripoli', 'Al-Ittihad Tripoli', 'Al-Ahli Benghazi'],
  ['1993-94', 'Al-Ahli Tripoli', 'Al-Ittihad Tripoli', null],
  ['1994-95', 'Al-Ahli Tripoli', null, null],
  ['1995-96', 'Al-Shat', null, null],
  ['1996-97', 'Al-Tahaddi', 'Al-Mahalla', null],
  ['1997-98', 'Al-Mahalla', null, null],
  ['1998-99', 'Al-Mahalla', 'Al-Shat', 'Al-Hilal Benghazi'],
  ['2000', 'Al-Ahli Tripoli', 'Al-Hilal Benghazi', null],
  ['2000-01', 'Al-Madina', 'Al-Tahaddi', null],
  ['2001-02', 'Al-Ittihad Tripoli', 'Al-Nasr Benghazi', 'Al-Hilal Benghazi'],
  ['2002-03', 'Al-Ittihad Tripoli', 'Al-Nasr Benghazi', 'Al-Hilal Benghazi'],
  ['2003-04', 'Al-Olympique Azzaweya', 'Al-Ittihad Tripoli', 'Al-Ahli Tripoli'],
  ['2004-05', 'Al-Ittihad Tripoli', 'Al-Uruba', 'Al-Olympique Azzaweya'],
  ['2005-06', 'Al-Ittihad Tripoli', 'Al-Ahli Tripoli', 'Al-Akhdar'],
  ['2006-07', 'Al-Ittihad Tripoli', 'Al-Ahli Tripoli', 'Al-Madina'],
  ['2007-08', 'Al-Ittihad Tripoli', 'Al-Ahli Tripoli', 'Al-Ahli Benghazi'],
  ['2008-09', 'Al-Ittihad Tripoli', 'Al-Ahli Benghazi', 'Al-Ahli Tripoli'],
  ['2009-10', 'Al-Ittihad Tripoli', 'Al-Ahli Benghazi', 'Khaleej Surt'],
  ['2013-14', 'Al-Ahli Tripoli', 'Al-Ittihad Tripoli', 'Al-Hilal Benghazi'],
  ['2015-16', 'Al-Ahli Tripoli', 'Al-Swihli', 'Al-Ahli Benghazi'],
  ['2017-18', 'Al-Nasr Benghazi', 'Al-Ahli Benghazi', 'Al-Ahli Tripoli'],
  ['2020-21', 'Al-Ittihad Tripoli', 'Al-Ahli Tripoli', null],
  ['2021-22', 'Al-Ittihad Tripoli', 'Al-Ahli Tripoli', 'Al-Ahli Benghazi'],
  ['2022-23', 'Al-Ahli Tripoli', 'Al-Ahli Benghazi', 'Al-Hilal Benghazi'],
  ['2023-24', 'Al-Nasr Benghazi', 'Al-Ahli Benghazi', 'Al-Ahli Tripoli'],
  ['2024-25', 'Al-Ahli Tripoli', 'Al-Hilal Benghazi', 'Al-Akhdar'],
  ['2025-26', 'Al-Swihli', 'Al-Nasr Benghazi', null]
];

const SOURCE_NAMES: Record<string, string> = {
  'Al-Ittihad Tripoli': '的黎波里联合',
  'Al-Ahli Tripoli': '的黎波里国民',
  'Al-Ahli Benghazi': '班加西国民',
  'Al-Nasr Benghazi': '班加西胜利',
  'Al-Tahaddi': '班加西挑战',
  'Al-Madina': '的黎波里麦地那',
  'Al-Mahalla': '的黎波里马哈拉',
  'Al-Dhahra': '的黎波里达赫拉',
  'Al-Olympique Azzaweya': '扎维耶奥林匹克',
  'Al-Shat': '的黎波里沙特',
  'Al-Swihli': '米苏拉塔苏维赫利',
  'Al-Hilal Benghazi': '班加西新月',
  ...LIBYA_EXPANSION_SOURCE_CLUBS
};
const knownNames = new Set(LIBYA_PREMIER_LEAGUE_CLUBS.map((club) => club.name));
const SPECIAL_NOTES: Record<string, string> = {
  '1965-66': '循环赛同分后争冠附加赛Al-Ittihad 2-0 Darnes，采用附加赛后冠亚军。',
  '1966-68':
    '同分后1968-04-05争冠附加赛Al-Tahaddi 2-0 Al-Ittihad，后者亚军；不能按附加赛前积分榜行序授冠。整个1966-68只计一届。',
  '1972-73':
    'Al-Ahli Tripoli与Al-Ahli Benghazi同分，争冠附加赛后Tripoli冠军、Benghazi亚军；Al-Ittihad全国第三。',
  '1987': '按RSSSF索引1987自然年保存，亦见1986-87写法，不重复建档。',
  '1992-93': '争冠附加赛Al-Ahli Tripoli 2-0 Al-Ittihad，后者亚军，冠军不按常规赛同分推定。',
  '1997-98':
    'RSSSF与维基总表均列Al-Mahalla冠军；维基单季页面却列Al-Tahaddi冠军、Al-Ittihad第三，存在明显冲突。本批只录一致冠军，亚季暂不授予。',
  '2000':
    '全国决赛Al-Ahli Tripoli 1-0 Al-Hilal，Al-Ittihad仅为第一阶段榜首，不授本届全国冠军或未核名次。',
  '2005-06': '采用最终Super Division积分榜；预赛Al-Olympique第一及Al-Ittihad第二不作为全国冠亚军。',
  '2015-16':
    'RSSSF以2016建档，与本届2015-16为同一赛事；全国争冠组Al-Ahli Tripoli第一、Al-Swihli第二、Al-Ahli Benghazi第三。',
  '2017-18':
    '采用四队全国争冠组，Al-Ittihad最终第四，不能把预赛小组第一或前置CAF资格赛决赛名次计作全国荣誉。',
  '2020-21':
    'RSSSF以2021建档。全国决赛0-0，Al-Ittihad点球6-5胜Al-Ahli Tripoli；未核全国季军，不按半决赛负者推定。',
  '2021-22':
    '争冠组两队同分后全国冠军附加赛Al-Ittihad 2-1 Al-Ahli Tripoli，采用最终冠亚军，Al-Ahli Benghazi第三。',
  '2025-26':
    '全国决赛Al-Swihli 1-1 Al-Nasr，点球4-3夺冠；Al-Ahli Tripoli对Al-Akhdar的季军赛未进行，不自行推定或授并列第三。'
};
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];

function sourceUrl(season: string, year: number) {
  if (['1988-89', '1989-90', '1990-91', '1994-95', '1995-96'].includes(season))
    return 'https://www.rsssf.org/tablesl/libchamp.html';
  return `https://www.rsssf.org/tablesl/lib${season === '1966-68' ? '67' : year < 2010 ? String(year).slice(-2) : year}.html`;
}

export const LIBYA_PREMIER_LEAGUE_PATCHES: SeedCompetitionPatch[] =
  LIBYA_PREMIER_LEAGUE_PODIUMS.map(([season, ...names]) => {
    const year =
      season.length === 4 ? Number(season) : Number(season.slice(0, 2) + season.slice(-2));
    const missing = names.flatMap((name, index) =>
      name && !knownNames.has(SOURCE_NAMES[name])
        ? [`${labels[index]}${SOURCE_NAMES[name] ?? name}（${name}）`]
        : []
    );
    return {
      competitionCode: LIBYA_PREMIER_LEAGUE_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: '利比亚，全国最终争冠阶段；部分决赛阶段在境外举行',
      externalUrl: sourceUrl(season, year),
      standingMode: names[2]
        ? CompetitionEditionStandingMode.LEAGUE_TOP_THREE
        : CompetitionEditionStandingMode.FINAL_ONLY,
      includeInStats: true,
      championShare: null,
      championGroupKey: null,
      remark: [
        names
          .flatMap((name, index) =>
            name ? [`全国${labels[index]}${SOURCE_NAMES[name] ?? name}（${name}）`] : []
          )
          .join('，') + '。',
        missing.length ? `库外已核名次留空：${missing.join('、')}。` : null,
        !names[1] ? '全国亚军资料未核，留空。' : null,
        !names[2] ? '全国季军未确认或没有有效季军赛，留空；不从地区、分组或半决赛成绩推定。' : null,
        '仅全国最终名次，地区及前置分组名次不另计荣誉。',
        SPECIAL_NOTES[season]
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        name && knownNames.has(SOURCE_NAMES[name])
          ? [
              {
                placement: placements[index],
                clubName: SOURCE_NAMES[name],
                remark:
                  name === 'Al-Ittihad Tripoli'
                    ? `全国最终${labels[index]}；来源球队Al-Ittihad (Tripoli)，非同名军队、米苏拉塔或其他俱乐部。`
                    : `来源队名${name}；全国最终${labels[index]}，不与其他城市同名队混同。`
              }
            ]
          : []
      )
    };
  });
