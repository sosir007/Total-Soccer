import {
  TURKISH_ADDITIONAL_CLUB_SEEDS,
  resolveTurkishClubName
} from '../../../turkish-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const TURKEY_PRIME_MINISTERS_CUP_CODE = 'TURKEY_PRIME_MINISTERS_CUP';
export const TURKEY_PRIME_MINISTERS_CUP_URL =
  'https://en.wikipedia.org/wiki/Prime_Minister%27s_Cup_(Turkey)';
const HISTORY_URL = 'https://www.rsssf.org/tablest/turkvarcuphist.html';

export const TURKEY_PRIME_MINISTERS_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: TURKEY_PRIME_MINISTERS_CUP_CODE,
  name: '土耳其总理杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '总理杯沿革、三阶段资格、历届决赛及逐队次数', url: TURKEY_PRIME_MINISTERS_CUP_URL },
    { label: 'RSSSF：总理杯历届决赛，与阿塔图尔克杯分别列出', url: HISTORY_URL }
  ],
  notes: [
    '1944创办、1998停办，共35届：1944-1947、1950、1966-1981、1985-1998；1948、1949、1951-1965及1982-1984未举办，不建荣誉。总理杯与总统杯/超级杯、土耳其杯及1998、2000阿塔图尔克杯分别建档，不合并。',
    '1944-1950主要由土耳其足球锦标赛与全国联赛Millî Küme冠军对阵；1966-1970由第二级别联赛与全国业余锦标赛冠军对阵；1971起主要由顶级联赛和杯赛亚军对阵，存在递补及资格例外，不能由参赛反推其他赛事名次。三阶段沿用同一赛事。',
    '本批关联库内球队34冠28亚0季共62条；保留原有球队记录，补录用户指定球队，库外名次留空，不自动关联球员。',
    '按用户确认的项目权重归国内三级杯赛CLUB_DOMESTIC_LEVEL_3_CUP，并非足协官方等级。FINAL_ONLY仅冠亚军，基础1/0.5乘土耳其默认国家系数0.5后为0.5/0.25分；无频率、规模或冠军分摊，不推定季殿军。',
    '1976、1987、1995点球比分在维基与RSSSF之间冲突，但冠亚军一致；只保留常规/加时后比分及点球获胜事实，不写死点球具体比分，不据冲突转移冠军。1969按弃赛判胜保留正式冠亚军。',
    '特拉布宗伊德曼奥贾（Trabzon İdman Ocağı）不自动映射特拉布宗体育；阿达纳德米尔体育与阿达纳体育不同，安卡拉德米尔体育也不与阿达纳德米尔体育混同。',
    '按赛事自然年归档，每届两队单场；早期1944-1947、1950附RSSSF逐年详情，其余附含明确年份的总理杯历史结果页。'
  ]
};

export const TURKEY_PRIME_MINISTERS_CUP_CLUBS: SeedClub[] = [
  { uid: '1870', name: '费内巴切' },
  { uid: '1866', name: '贝西克塔斯' },
  { uid: '1879', name: '特拉布宗体育' },
  { uid: '1871', name: '加拉塔萨雷' },
  ...TURKISH_ADDITIONAL_CLUB_SEEDS.map(({ uid, name }) => ({ uid, name }))
];

const FINALS: Array<[year: number, champion: string, runnerUp: string, result: string]> = [
  [1944, '贝西克塔斯', '费内巴切', '4-1'],
  [1945, '费内巴切', '陆军军官学校', '3-2'],
  [1946, '费内巴切', '青年联合', '4-0'],
  [1947, '贝西克塔斯', '安卡拉德米尔体育', '4-0'],
  [1950, '费内巴切', '哥兹泰佩', '2-1（加时）'],
  [1966, '埃斯基谢希尔体育', '特拉布宗伊德曼奥贾', '1-0'],
  [1967, '梅尔辛伊德曼尤尔杜', '伊兹密尔海军', '2-0'],
  [1968, '伊兹密尔海军', '伊兹密尔体育', '2-0'],
  [1969, '安卡拉古库', '阿克恰阿巴特塞巴特', '3-0（弃赛判胜）'],
  [1970, '博卢体育', '卫戍力量', '8-1'],
  [1971, '布尔萨体育', '费内巴切', '1-0'],
  [1972, '埃斯基谢希尔体育', '阿尔泰', '2-0'],
  [1973, '费内巴切', '安卡拉古库', '5-2'],
  [1974, '贝西克塔斯', '布尔萨体育', '3-2'],
  [1975, '加拉塔萨雷', '特拉布宗体育', '1-0'],
  [1976, '特拉布宗体育', '费内巴切', '2-2，特拉布宗体育点球获胜'],
  [1977, '贝西克塔斯', '费内巴切', '2-1'],
  [1978, '特拉布宗体育', '阿达纳德米尔体育', '2-1'],
  [1979, '加拉塔萨雷', '阿尔泰', '1-0'],
  [1980, '费内巴切', '加拉塔萨雷', '1-0'],
  [1981, '博卢体育', '阿达纳体育', '3-1'],
  [1985, '特拉布宗体育', '开塞利体育', '7-2'],
  [1986, '加拉塔萨雷', '阿尔泰', '8-1'],
  [1987, '埃斯基谢希尔体育', '贝西克塔斯', '2-2，埃斯基谢希尔体育点球获胜'],
  [1988, '贝西克塔斯', '萨姆松体育', '3-2'],
  [1989, '费内巴切', '加拉塔萨雷', '3-2'],
  [1990, '加拉塔萨雷', '特拉布宗体育', '1-0'],
  [1991, '安卡拉古库', '特拉布宗体育', '3-1'],
  [1992, '布尔萨体育', '费内巴切', '3-1'],
  [1993, '费内巴切', '特拉布宗体育', '1-0'],
  [1994, '特拉布宗体育', '费内巴切', '4-3'],
  [1995, '加拉塔萨雷', '费内巴切', '1-1，加拉塔萨雷点球获胜'],
  [1996, '特拉布宗体育', '贝西克塔斯', '4-0'],
  [1997, '贝西克塔斯', '特拉布宗体育', '4-3'],
  [1998, '费内巴切', '特拉布宗体育', '1-0']
];

const existingNames = new Set(TURKEY_PRIME_MINISTERS_CUP_CLUBS.map((club) => club.name));

export const TURKEY_PRIME_MINISTERS_CUP_PATCHES: SeedCompetitionPatch[] = FINALS.map(
  ([year, champion, runnerUp, result]) => {
    const podium = [
      {
        placement: CompetitionStandingPlacement.CHAMPION,
        label: '冠军',
        name: resolveTurkishClubName(champion, year)
      },
      {
        placement: CompetitionStandingPlacement.RUNNER_UP,
        label: '亚军',
        name: resolveTurkishClubName(runnerUp, year)
      }
    ];
    const missing = podium.filter((row) => !existingNames.has(row.name));
    return {
      competitionCode: TURKEY_PRIME_MINISTERS_CUP_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: 2,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championShare: null,
      championGroupKey: null,
      externalUrl:
        year <= 1950
          ? `https://www.rsssf.org/tablest/tur${String(year).slice(-2)}.html#pmc`
          : HISTORY_URL,
      remark: [
        `冠军${champion}，亚军${runnerUp}；决赛${result}。`,
        missing.length
          ? `库外名次留空：${missing.map((row) => `${row.label}${row.name}`).join('、')}。`
          : null,
        year <= 1950
          ? '早期主要为土耳其足球锦标赛与全国联赛Millî Küme冠军之间的比赛。'
          : year <= 1970
            ? '本阶段主要为第二级别联赛与全国业余锦标赛冠军之间的比赛。'
            : '本阶段主要由顶级联赛与土耳其杯亚军参加，存在递补及资格例外，不由本赛参赛反推其他赛事名次。',
        [1976, 1987, 1995].includes(year)
          ? '维基与RSSSF的点球具体比分冲突，冠亚军一致；暂不写死点球比分。'
          : null,
        year === 1966
          ? '亚军来源时名Trabzon İdman Ocağı，独立于特拉布宗体育，不自动映射或转移荣誉。'
          : null,
        year === 1969 ? '按正式弃赛判胜结果保留冠亚军。' : null,
        '只录最终冠亚军，与总统杯/超级杯及阿塔图尔克杯分别记录，不自动关联球员。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: podium.flatMap((row) =>
        existingNames.has(row.name)
          ? [
              {
                placement: row.placement,
                clubName: row.name,
                ...(row.name !== champion && row.name !== runnerUp
                  ? {
                      remark: `来源队名：${row.placement === CompetitionStandingPlacement.CHAMPION ? champion : runnerUp}。`
                    }
                  : {})
              }
            ]
          : []
      )
    };
  }
);
