import { expansionAliases, syncExpansionSources } from '../../../club-expansion-sources.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const ARAB_SUPER_CUP_CODE = 'ARAB_SUPER_CUP';
export const ARAB_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Arab_Super_Cup';
export const ARAB_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: ARAB_SUPER_CUP_CODE,
  name: '阿拉伯超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'custom',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '常规超级杯1995至2001七届、资格及循环赛名次', url: ARAB_SUPER_CUP_URL },
    { label: 'RSSSF总表及1992届非正式性质说明', url: 'https://www.rsssf.org/tablesa/arabsup.html' },
    {
      label: '1992早期精英杯完整赛果，四队循环赛',
      url: 'https://www.rsssf.org/tablesa/arabsup92.html'
    },
    {
      label: '1996实际只有三队参赛，取最终前二',
      url: 'https://www.rsssf.org/tablesa/arabsup96.html'
    },
    {
      label: '1997最终积分表，非开罗国民对胡里卜盖单场决赛',
      url: 'https://www.rsssf.org/tablesa/arabsup97.html'
    },
    { label: '2001三队同分后的最终名次', url: 'https://www.rsssf.org/tablesa/arabsup01.html' },
    {
      label: '同期报纸1992-04-13报道维达德2-1阿拉伯建筑，佐证实际年份',
      url: 'https://archive.assafir.com/ssr/641627.html'
    },
    {
      label: '早期精英杯页面，1990标签与实际1992年份区分',
      url: 'https://en.wikipedia.org/wiki/Arab_Elite_Cup'
    }
  ],
  notes: [
    'UAFA阿拉伯足联的区域俱乐部超级杯，主要由阿拉伯俱乐部冠军杯及阿拉伯杯优胜者杯的冠亚军参加，循环赛按最终积分排序，并非固定两队单场决赛。常规赛事1995至2001连续七届，现已停办；与阿拉冠、阿拉伯优胜者杯和国家队阿拉伯杯独立，不重复合并奖杯。',
    '按用户确认常规七届使用CLUB_OTHER_LEVEL_2_CUP：其他二级杯赛，CUSTOM关联AFC与CAF，无单一主属足联；冠军1分、亚军0.5分，无额外足联、国家、规模、频率或冠军分摊。只录最终冠亚军，不扩录季殿军。',
    '1992早期精英杯按用户确认放在本赛事历史届次中，仅展示、不计分，届次includeInStats=false。关联维达德冠军、利雅得新月亚军，不增加任何球队的积分、冠军数或奖杯数；RSSSF记载该届似已被视为非正式，未认定与1995起常规赛事完全相同的正式地位。',
    '早期精英杯部分队页及页面标签写1990，但参赛资格包括1991优胜者杯冠亚军，RSSSF记1992，同期1992-04-13报纸亦报道赛果；本库只建1992，不另建1990或重复计奖。',
    '常规七届只关联现有五队6冠2亚8条、7分；加上1992两条仅展示，共六队10条关联。其余六个常规库外冠亚军保留来源，不创建或自动合并俱乐部，不自动关联球员；完整性标否。',
    '1992、1995、1997至2001实际四队，1996只有三队；参赛数量按实际循环赛队数录入。2001利雅得新月、胜利和叙利亚陆军同为5分，以来源最终名次记新月冠军、胜利亚军；不以循环赛相互比赛冒充决赛比分。',
    '1996亚军Al-Riyadh SC为利雅得体育，不是利雅得新月或青年；1999亚军Al-Jaish为叙利亚球队，不归其他国家军队队。1992卡萨布兰卡奥林匹克不自动合并拉贾或维达德。已停办只维护历史，不进入1月或7月固定更新批次。'
  ]
};

// 只预检现有俱乐部，不传给通用seed创建或改写球队。
export const ARAB_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '1535', name: '利雅得青年', countryName: '沙特阿拉伯', confederationCode: 'AFC' },
  { uid: '102852', name: '利雅得新月', countryName: '沙特阿拉伯', confederationCode: 'AFC' },
  { uid: '106756', name: '开罗国民', countryName: '埃及', confederationCode: 'CAF' },
  { uid: '529013', name: '奥兰穆卢迪亚', countryName: '阿尔及利亚', confederationCode: 'CAF' },
  { uid: '102862', name: '利雅得胜利', countryName: '沙特阿拉伯', confederationCode: 'AFC' },
  { uid: '1201001', name: '卡萨布兰卡维达德', countryName: '摩洛哥', confederationCode: 'CAF' }
];
export const ARAB_SUPER_CUP_EXPECTED = { editions: 8, standings: 10 };
// 计分及计数只含1995至2001常规七届。
export const ARAB_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  利雅得青年: [2, 0],
  利雅得新月: [1, 1],
  开罗国民: [2, 0],
  奥兰穆卢迪亚: [1, 0],
  利雅得胜利: [0, 1],
  卡萨布兰卡维达德: [0, 0]
};
export const ARAB_SUPER_CUP_EXPECTED_SCORES: Record<string, number> = {
  利雅得青年: 2,
  利雅得新月: 1.5,
  开罗国民: 2,
  奥兰穆卢迪亚: 1,
  利雅得胜利: 0.5,
  卡萨布兰卡维达德: 0
};
export const ARAB_SUPER_CUP_EXPECTED_DISPLAY_COUNTS: Record<string, [number, number]> = {
  ...ARAB_SUPER_CUP_EXPECTED_COUNTS,
  利雅得新月: [1, 2],
  卡萨布兰卡维达德: [1, 0]
};

type EditionRow = {
  year: number;
  champion: string;
  runnerUp: string;
  quantity: number;
  host: string;
  includeInStats: boolean;
  note?: string;
};
export const ARAB_SUPER_CUP_EDITIONS: EditionRow[] = [
  {
    year: 1992,
    champion: 'WAC Casablanca (Morocco)',
    runnerUp: 'Al-Hilal (Riyadh)',
    quantity: 4,
    host: '摩洛哥，卡萨布兰卡',
    includeInStats: false,
    note: '早期阿拉伯精英杯仅展示、不计分。维达德3场4分冠军（两分制），新月与卡萨布兰卡奥林匹克同为3分，依来源列新月亚军。RSSSF注明该届似被视为非正式；实际年份据RSSSF及1992-04-13同期报纸，不另建1990冠军。'
  },
  {
    year: 1995,
    champion: 'Al-Shabab (Riyadh)',
    runnerUp: 'Al-Hilal (Riyadh)',
    quantity: 4,
    host: '沙特阿拉伯，利雅得',
    includeInStats: true,
    note: '1995年12月举行，青年7分、新月4分列前二。'
  },
  {
    year: 1996,
    champion: 'Espérance Tunis (Tunisia)',
    runnerUp: 'Al-Riyadh SC (Saudi Arabia)',
    quantity: 3,
    host: '突尼斯，突尼斯市',
    includeInStats: true,
    note: '实际仅三队，突尼斯希望4分、利雅得体育2分、利雅得新月1分；只取前二，不把库内新月第三另计荣誉。'
  },
  {
    year: 1997,
    champion: 'Al-Ahly (Cairo)',
    runnerUp: 'OC Khouribga (Morocco)',
    quantity: 4,
    host: '摩洛哥，卡萨布兰卡',
    includeInStats: true,
    note: '最终开罗国民6分、胡里卜盖5分；国民循环赛2-3负胡里卜盖不改变最终冠军，不把该场当决赛。'
  },
  {
    year: 1998,
    champion: 'Al-Ahly (Cairo)',
    runnerUp: 'Club Africain (Tunisia)',
    quantity: 4,
    host: '突尼斯，突尼斯市',
    includeInStats: true,
    note: '1998年4月1日至5日举行，开罗国民7分、非洲俱乐部5分。'
  },
  {
    year: 1999,
    champion: 'MC Oran (Algeria)',
    runnerUp: 'Al-Jaish (Syria)',
    quantity: 4,
    host: '叙利亚，大马士革',
    includeInStats: true,
    note: '奥兰穆卢迪亚7分、叙利亚陆军6分；Al-Jaish不归其他国家同名俱乐部。'
  },
  {
    year: 2000,
    champion: 'Al-Shabab (Riyadh)',
    runnerUp: 'Al-Faisaly (Jordan)',
    quantity: 4,
    host: '约旦，安曼',
    includeInStats: true,
    note: '青年7分、东道主费萨里4分；2000年Al-Ittihad参赛队为卡塔尔加拉法旧名且最终第四，不关联吉达联合或授予冠亚军。'
  },
  {
    year: 2001,
    champion: 'Al-Hilal (Riyadh)',
    runnerUp: 'Al-Nassr (Riyadh)',
    quantity: 4,
    host: '叙利亚，大马士革、拉塔基亚',
    includeInStats: true,
    note: '新月、胜利、叙利亚陆军同为5分，来源最终榜按5-2、5-3、4-3进失球分别列一二三名，仅记录前二；无单独决赛。'
  }
];

const SOURCE_CLUBS: Record<string, string> = {
  ...expansionAliases('ALL'),
  'WAC Casablanca (Morocco)': '卡萨布兰卡维达德',
  'Al-Shabab (Riyadh)': '利雅得青年',
  'Al-Hilal (Riyadh)': '利雅得新月',
  'Al-Ahly (Cairo)': '开罗国民',
  'MC Oran (Algeria)': '奥兰穆卢迪亚',
  'Al-Nassr (Riyadh)': '利雅得胜利'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const ARAB_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = ARAB_SUPER_CUP_EDITIONS.map((row) => {
  const names = [row.champion, row.runnerUp];
  const missing = names.flatMap((name, i) => (SOURCE_CLUBS[name] ? [] : [labels[i] + name]));
  return {
    competitionCode: ARAB_SUPER_CUP_CODE,
    name: String(row.year),
    season: String(row.year),
    year: row.year,
    quantity: row.quantity,
    host: row.host,
    externalUrl: `https://www.rsssf.org/tablesa/arabsup${String(row.year).slice(-2)}.html`,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    includeInStats: row.includeInStats,
    championShare: null,
    championGroupKey: null,
    remark: [
      `最终冠军${row.champion}，亚军${row.runnerUp}；循环赛最终排名，无单独决赛。`,
      row.note,
      missing.length ? `库外名次留空：${missing.join('、')}；不自动创建俱乐部。` : null
    ]
      .filter(Boolean)
      .join(' '),
    standings: names.flatMap((name, i) =>
      SOURCE_CLUBS[name]
        ? [
            {
              placement: placements[i],
              clubName: SOURCE_CLUBS[name],
              remark: `来源名${name}；${row.year}最终${labels[i]}。${row.includeInStats ? '' : '早期精英杯仅展示、不计分，不计冠军数和奖杯数。'}`
            }
          ]
        : []
    )
  };
});

syncExpansionSources({
  patches: ARAB_SUPER_CUP_PATCHES,
  metadata: ARAB_SUPER_CUP_METADATA,
  clubs: ARAB_SUPER_CUP_CLUBS,
  expected: ARAB_SUPER_CUP_EXPECTED,
  counts: ARAB_SUPER_CUP_EXPECTED_COUNTS,
  displayCounts: ARAB_SUPER_CUP_EXPECTED_DISPLAY_COUNTS,
  scores: ARAB_SUPER_CUP_EXPECTED_SCORES,
  units: [1, 0.5]
});
