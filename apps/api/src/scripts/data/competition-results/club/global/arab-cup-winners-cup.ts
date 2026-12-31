import { expansionAliases, syncExpansionSources } from '../../../club-expansion-sources.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const ARAB_CUP_WINNERS_CUP_CODE = 'ARAB_CUP_WINNERS_CUP';
export const ARAB_CUP_WINNERS_CUP_URL = 'https://en.wikipedia.org/wiki/Arab_Cup_Winners%27_Cup';
export const ARAB_CUP_WINNERS_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: ARAB_CUP_WINNERS_CUP_CODE,
  name: '阿拉伯杯优胜者杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'custom',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事沿革及冠军统计', url: ARAB_CUP_WINNERS_CUP_URL },
    { label: 'RSSSF历届冠军、决赛及延期年份', url: 'https://www.rsssf.org/tablesa/arabcwc.html' },
    {
      label: '历届决赛及参赛实体交叉核对',
      url: 'https://en.wikipedia.org/wiki/List_of_Arab_Cup_Winners%27_Cup_finals'
    },
    {
      label: '1992届实际1993年11月、亚军为卡塔尔萨德',
      url: 'https://www.rsssf.org/tablesa/arabcwc92.html'
    },
    {
      label: '1993届实际1994年2月、亚军为沙特Al-Qadsiah',
      url: 'https://www.rsssf.org/tablesa/arabcwc93.html'
    },
    {
      label: '1994届实际1995年3月，开罗国民对利雅得青年',
      url: 'https://www.rsssf.org/tablesa/arabcwc94.html'
    },
    {
      label: '2001届于2002年3月10日结束，亚军为苏丹新月而非利雅得新月',
      url: 'https://www.rsssf.org/tablesa/arabcwc01.html'
    },
    {
      label: '加拉法1979年以Al-Ittihad创立、2004年更名及1999年冠军',
      url: 'https://en.wikipedia.org/wiki/Al-Gharafa_SC'
    }
  ],
  notes: [
    'UAFA阿拉伯足联主办，主要由阿拉伯各国国内杯赛优胜俱乐部参加的区域杯赛，跨AFC与CAF。1989至2001共12个授冠届次，1990未举办；末届实际2002年3月结束，此后并入阿拉伯统一俱乐部锦标赛。合并前荣誉独立于阿拉伯俱乐部冠军杯、阿拉伯超级杯和国家队阿拉伯杯。',
    '按用户确认采用CLUB_OTHER_LEVEL_2_CUP，其他二级杯赛，CUSTOM关联AFC与CAF，无单一主属足联；冠军1分、亚军0.5分，不额外乘足联、国家、规模、频率或冠军分摊系数。只录最终冠亚军，不推定季殿军。',
    '只关联现有8家俱乐部，5冠5亚共10条、7.5分；其余14个库外名次保留原始球队名称和国家，不新增俱乐部，不自动关联球员。dataComplete=false，各届全赛事参赛数量未逐一核准留空，不把决赛阶段或现代固定队数套用全部历史。',
    '届次名称和season保留来源标签，year记录实际结束年：1992届于1993年、1993届于1994年、1994届于1995年、2001届于2002年完成；同年结束的两个届次独立保存，不另建重复年份奖杯。',
    '1999年Al-Ittihad (Doha)即现加拉法UID1026831，不归吉达联合。1994与1997亚军Al-Shabab为利雅得青年UID1535；2001亚军Al-Hilal (Omdurman)为苏丹球队，不归利雅得新月。1993亚军Al-Qadsiah为沙特球队，不混同科威特同名队。',
    '卡萨布兰卡奥林匹克1991、1992、1993三冠保留库外原名，不未经确认归给拉贾或维达德。仅登记停办赛事历史维护，不进入1月或7月固定更新批次。'
  ]
};

// 只预检已有实体，不传给通用seed的clubs参数，不创建或改写球队资料。
export const ARAB_CUP_WINNERS_CUP_CLUBS: SeedClub[] = [
  { uid: '106756', name: '开罗国民', countryName: '埃及', confederationCode: 'CAF' },
  { uid: '529013', name: '奥兰穆卢迪亚', countryName: '阿尔及利亚', confederationCode: 'CAF' },
  { uid: '1026831', name: '加拉法', countryName: '卡塔尔', confederationCode: 'AFC' },
  { uid: '102852', name: '利雅得新月', countryName: '沙特阿拉伯', confederationCode: 'AFC' },
  { uid: '102853', name: '萨德', countryName: '卡塔尔', confederationCode: 'AFC' },
  { uid: '1535', name: '利雅得青年', countryName: '沙特阿拉伯', confederationCode: 'AFC' },
  { uid: '131255', name: '沙希尔星', countryName: '突尼斯', confederationCode: 'CAF' },
  { uid: '102862', name: '利雅得胜利', countryName: '沙特阿拉伯', confederationCode: 'AFC' }
];
export const ARAB_CUP_WINNERS_CUP_EXPECTED = { editions: 12, standings: 10 };
export const ARAB_CUP_WINNERS_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  开罗国民: [1, 0],
  奥兰穆卢迪亚: [2, 0],
  加拉法: [1, 0],
  利雅得新月: [1, 0],
  萨德: [0, 1],
  利雅得青年: [0, 2],
  沙希尔星: [0, 1],
  利雅得胜利: [0, 1]
};
export const ARAB_CUP_WINNERS_CUP_EXPECTED_SCORES: Record<string, number> = {
  开罗国民: 1,
  奥兰穆卢迪亚: 2,
  加拉法: 1,
  利雅得新月: 1,
  萨德: 0.5,
  利雅得青年: 1,
  沙希尔星: 0.5,
  利雅得胜利: 0.5
};

type FinalRow = {
  season: string;
  year: number;
  champion: string;
  runnerUp: string;
  host: string;
  score: string;
  note?: string;
};
export const ARAB_CUP_WINNERS_CUP_FINALS: FinalRow[] = [
  {
    season: '1989',
    year: 1989,
    champion: 'Stade Tunisien (Tunisia)',
    runnerUp: 'Kuwait SC (Kuwait)',
    host: '沙特阿拉伯，吉达',
    score: '0-0，点球6-5'
  },
  {
    season: '1991',
    year: 1991,
    champion: 'CO Casablanca (Morocco)',
    runnerUp: 'Al-Mokawloon (Egypt)',
    host: '阿联酋，迪拜',
    score: '1-0'
  },
  {
    season: '1992',
    year: 1993,
    champion: 'CO Casablanca (Morocco)',
    runnerUp: 'Al-Sadd (Qatar)',
    host: '沙特阿拉伯，吉达',
    score: '2-0，加时',
    note: '1992届实际于1993年11月18日至27日举行，保留1992届次。'
  },
  {
    season: '1993',
    year: 1994,
    champion: 'CO Casablanca (Morocco)',
    runnerUp: 'Al-Qadsiah (Saudi Arabia)',
    host: '卡塔尔，多哈',
    score: '1-0',
    note: '1993届实际于1994年2月3日结束；亚军为沙特Al-Qadsiah，不归科威特同名队。'
  },
  {
    season: '1994',
    year: 1995,
    champion: 'Al-Ahly (Cairo)',
    runnerUp: 'Al-Shabab (Riyadh)',
    host: '埃及，开罗',
    score: '1-0',
    note: '1994届实际于1995年3月10日至19日举行，保留1994届次。'
  },
  {
    season: '1995',
    year: 1995,
    champion: 'Club Africain (Tunisia)',
    runnerUp: 'ES Sahel (Tunisia)',
    host: '突尼斯，苏塞',
    score: '1-0，加时'
  },
  {
    season: '1996',
    year: 1996,
    champion: 'OC Khouribga (Morocco)',
    runnerUp: 'Al-Faisaly (Jordan)',
    host: '约旦，安曼',
    score: '3-1'
  },
  {
    season: '1997',
    year: 1997,
    champion: 'MC Oran (Algeria)',
    runnerUp: 'Al-Shabab (Riyadh)',
    host: '埃及，伊斯梅利亚',
    score: '2-0'
  },
  {
    season: '1998',
    year: 1998,
    champion: 'MC Oran (Algeria)',
    runnerUp: 'Al-Jaish (Syria)',
    host: '黎巴嫩，贝鲁特',
    score: '2-1'
  },
  {
    season: '1999',
    year: 1999,
    champion: 'Al-Ittihad (Doha)',
    runnerUp: 'Al-Jaish (Syria)',
    host: '科威特，科威特城',
    score: '2-0',
    note: 'Al-Ittihad (Doha)为2004年更名前的加拉法，保留历史队名，不归吉达联合。'
  },
  {
    season: '2000',
    year: 2000,
    champion: 'Al-Hilal (Riyadh)',
    runnerUp: 'Al-Nassr (Riyadh)',
    host: '沙特阿拉伯，利雅得',
    score: '2-1，加时'
  },
  {
    season: '2001',
    year: 2002,
    champion: 'Stade Tunisien (Tunisia)',
    runnerUp: 'Al-Hilal (Omdurman, Sudan)',
    host: '突尼斯，突尼斯市',
    score: '3-1',
    note: '2001届实际于2002年3月10日结束，为最后一届；苏丹乌姆杜尔曼新月不归利雅得新月。'
  }
];

const SOURCE_CLUBS: Record<string, string> = {
  ...expansionAliases('ALL'),
  'Al-Ahly (Cairo)': '开罗国民',
  'MC Oran (Algeria)': '奥兰穆卢迪亚',
  'Al-Ittihad (Doha)': '加拉法',
  'Al-Hilal (Riyadh)': '利雅得新月',
  'Al-Sadd (Qatar)': '萨德',
  'Al-Shabab (Riyadh)': '利雅得青年',
  'ES Sahel (Tunisia)': '沙希尔星',
  'Al-Nassr (Riyadh)': '利雅得胜利'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const ARAB_CUP_WINNERS_CUP_PATCHES: SeedCompetitionPatch[] = ARAB_CUP_WINNERS_CUP_FINALS.map(
  (row) => {
    const names = [row.champion, row.runnerUp];
    const missing = names.flatMap((name, i) => (SOURCE_CLUBS[name] ? [] : [labels[i] + name]));
    return {
      competitionCode: ARAB_CUP_WINNERS_CUP_CODE,
      name: row.season,
      season: row.season,
      year: row.year,
      quantity: null,
      host: row.host,
      externalUrl: `https://www.rsssf.org/tablesa/arabcwc${row.season.slice(-2)}.html`,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championShare: null,
      championGroupKey: null,
      includeInStats: true,
      remark: [
        `冠军${row.champion}，亚军${row.runnerUp}，决赛${row.score}。`,
        row.note,
        missing.length ? `库外名次留空：${missing.join('、')}；不自动创建或合并球队。` : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, i) =>
        SOURCE_CLUBS[name]
          ? [
              {
                placement: placements[i],
                clubName: SOURCE_CLUBS[name],
                remark: `来源历史队名${name}；${row.season}届${labels[i]}。`
              }
            ]
          : []
      )
    };
  }
);

syncExpansionSources({
  patches: ARAB_CUP_WINNERS_CUP_PATCHES,
  metadata: ARAB_CUP_WINNERS_CUP_METADATA,
  clubs: ARAB_CUP_WINNERS_CUP_CLUBS,
  expected: ARAB_CUP_WINNERS_CUP_EXPECTED,
  counts: ARAB_CUP_WINNERS_CUP_EXPECTED_COUNTS,
  scores: ARAB_CUP_WINNERS_CUP_EXPECTED_SCORES,
  units: [1, 0.5]
});
