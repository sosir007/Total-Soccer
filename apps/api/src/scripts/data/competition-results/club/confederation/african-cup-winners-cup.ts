import { expansionAliases, syncExpansionSources } from '../../../club-expansion-sources.js';
import { BRIDGE_CLUB_SEED } from '../../../bridge-club-seed.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const AFRICAN_CUP_WINNERS_CUP_CODE = 'CAF_CUP_WINNERS_CUP';
export const AFRICAN_CUP_WINNERS_CUP_URL =
  'https://en.wikipedia.org/wiki/African_Cup_Winners%27_Cup';
export const AFRICAN_CUP_WINNERS_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: AFRICAN_CUP_WINNERS_CUP_CODE,
  name: '非洲优胜者杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'confederation',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事沿革、国内杯赛冠军资格及球队累计', url: AFRICAN_CUP_WINNERS_CUP_URL },
    {
      label: 'RSSSF：1975至2003历届冠军与两回合决赛',
      url: 'https://www.rsssf.org/tablesa/af2.html'
    },
    {
      label: '维基历届决赛：冠亚军、点球及客场进球交叉核对',
      url: 'https://en.wikipedia.org/wiki/List_of_African_Cup_Winners%27_Cup_finals'
    }
  ],
  notes: [
    '非足联CAF主办、主要面向各会员协会国内杯赛冠军的洲际俱乐部赛事；1975至2003共29届，最后一届冠军为沙希尔星。2004年与旧CAF Cup合并组建CAF Confederation Cup，三项赛事历史荣誉独立，不并入非洲冠军联赛或非洲超级杯。',
    '只关联当前库内7队10冠1亚共11条、50.4分；其余47个冠亚军名次留空，各届保留原始队名及结果。不新增球队、不自动关联球员奖杯，完整性标否。',
    '按用户确认采用CLUB_CONTINENTAL_LEVEL_2_CUP，与欧洲、亚洲优胜者杯同一项目档位；非足联系数0.6，基础冠亚军8/4，实际4.8/2.4分。二级为项目计分权重，不是官方定级，不作频率、规模或冠军分摊。',
    '全部届次以自然年建档，两回合决赛只计一届，FINAL_ONLY仅录最终冠亚军，不推定季殿军。1984开罗国民点球夺冠、1987 Gor Mahia及2002维达德凭客场进球夺冠，均按最终胜者记录。',
    '1978亚军MA Hussein-Dey／Milaha Athletic Hussein-Dey为NA Hussein Dey的历史名称，关联侯赛因德尔胜利竞技UID5360150；卡比利亚1995冠军、马赞姆贝1980冠军、开罗国民四冠、沙希尔星两冠分别关联既有实体。',
    '1989库外亚军RSSSF列Bendel United，维基当前列Esan F.C.，本次按RSSSF保存原名并注明差异，不擅自建立球队或承继关系；各届总参赛数未逐一核实，暂留空，不将决赛两队或首轮32队写成全赛事数量。'
  ]
};

export const AFRICAN_CUP_WINNERS_CUP_CLUBS: SeedClub[] = [
  BRIDGE_CLUB_SEED,
  { uid: '106756', name: '开罗国民', countryName: '埃及' },
  { uid: '131255', name: '沙希尔星', countryName: '突尼斯' },
  { uid: '5341691', name: '马赞姆贝', countryName: '民主刚果' },
  { uid: '5340072', name: '卡比利亚', countryName: '阿尔及利亚' },
  { uid: '106755', name: '扎马雷克', countryName: '埃及' },
  { uid: '1201001', name: '卡萨布兰卡维达德', countryName: '摩洛哥' },
  { uid: '5360150', name: '侯赛因德尔胜利竞技', countryName: '阿尔及利亚' }
];
export const AFRICAN_CUP_WINNERS_CUP_EXPECTED = { editions: 29, standings: 11 };
export const AFRICAN_CUP_WINNERS_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  布里奇: [0, 2],
  开罗国民: [4, 0],
  沙希尔星: [2, 0],
  马赞姆贝: [1, 0],
  卡比利亚: [1, 0],
  扎马雷克: [1, 0],
  卡萨布兰卡维达德: [1, 0],
  侯赛因德尔胜利竞技: [0, 1]
};
const SOURCE_CLUBS: Record<string, string> = {
  'Julius Berger': '布里奇',
  ...expansionAliases('CAF'),
  'Al Ahly': '开罗国民',
  'Etoile du Sahel': '沙希尔星',
  'TP Mazembe': '马赞姆贝',
  'JS Kabylie': '卡比利亚',
  Zamalek: '扎马雷克',
  'Wydad AC Casablanca': '卡萨布兰卡维达德',
  'MA Hussein-Dey': '侯赛因德尔胜利竞技'
};

// 年份、冠军、亚军、决赛结果；保留库外原名供以后补关联，不按相似名称转移荣誉。
const FINALS: Array<[number, string, string, string]> = [
  [1975, 'Tonnerre Yaoundé', 'Stella Club d’Adjamé', '两回合总比分5-1。'],
  [1976, 'Shooting Stars', 'Tonnerre Yaoundé', '两回合总比分4-2。'],
  [1977, 'Enugu Rangers', 'Canon Yaoundé', '两回合总比分5-2。'],
  [
    1978,
    'Horoya AC',
    'MA Hussein-Dey',
    '两回合总比分5-2，Horoya AC客场3-1、主场2-1；MA Hussein-Dey／Milaha Athletic Hussein-Dey为NA Hussein Dey的历史名称。'
  ],
  [1979, 'Canon Yaoundé', 'Gor Mahia', '两回合总比分8-0。'],
  [1980, 'TP Mazembe', 'Africa Sports', '两回合总比分4-1。'],
  [1981, 'Union Douala', 'Stationery Stores', '两回合总比分2-1。'],
  [1982, 'El Mokawloon', 'Power Dynamos', '两回合总比分4-0。'],
  [1983, 'El Mokawloon', 'OC Agaza', '两回合总比分1-0。'],
  [1984, 'Al Ahly', 'Canon Yaoundé', '两回合各自主场1-0，总比分1-1，Al Ahly点球4-2获胜。'],
  [1985, 'Al Ahly', 'Leventis United', '两回合总比分2-1。'],
  [1986, 'Al Ahly', 'AS Sogara', '两回合总比分3-2；Al Ahly连续三届夺冠，次数各计一次。'],
  [1987, 'Gor Mahia', 'ES Tunis', '两回合总比分3-3，Gor Mahia凭客场进球夺冠；不记并列冠军。'],
  [1988, 'CA Bizerte', 'Ranchers Bees', '两回合总比分1-0。'],
  [
    1989,
    'Al-Merrikh',
    'Bendel United',
    '两回合总比分1-0。库外亚军RSSSF列Bendel United，维基当前列Esan F.C.；保留来源差异，不强行判断球队承继。'
  ],
  [1990, 'BCC Lions', 'Club Africain', '两回合总比分4-1。'],
  [1991, 'Power Dynamos', 'BCC Lions', '两回合总比分5-4。'],
  [1992, 'Africa Sports', 'Vital’O', '两回合总比分5-1。'],
  [1993, 'Al Ahly', 'Africa Sports', '两回合总比分2-1，为Al Ahly本赛事第4冠。'],
  [1994, 'DC Motema Pembe', 'Kenya Breweries', '两回合总比分5-2。'],
  [1995, 'JS Kabylie', 'Julius Berger', '两回合总比分3-2，JS Kabylie客场1-1、主场2-1。'],
  [1996, 'El Mokawloon', 'AC Sodigraf', '两回合总比分4-0。'],
  [1997, 'Etoile du Sahel', 'FAR Rabat', '两回合总比分2-1。'],
  [1998, 'ES Tunis', 'Primeiro de Agosto', '两回合总比分4-2。'],
  [1999, 'Africa Sports', 'Club Africain', '两回合总比分2-1。'],
  [2000, 'Zamalek', 'Canon Yaoundé', '两回合总比分4-3，Zamalek主场4-1、客场0-2，仍为最终冠军。'],
  [2001, 'Kaizer Chiefs', 'Interclube', '两回合总比分2-1。'],
  [
    2002,
    'Wydad AC Casablanca',
    'Asante Kotoko',
    '两回合总比分2-2，Wydad主场1-0、客场1-2，凭客场进球夺冠。'
  ],
  [
    2003,
    'Etoile du Sahel',
    'Julius Berger',
    '最后一届，两回合总比分3-2；Etoile du Sahel客场0-2、主场3-0，逆转夺冠。2004不再单独举办。'
  ]
];
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const AFRICAN_CUP_WINNERS_CUP_PATCHES: SeedCompetitionPatch[] = FINALS.map(
  ([year, champion, runnerUp, result]) => {
    const names = [champion, runnerUp];
    const missing = names.flatMap((name, index) =>
      SOURCE_CLUBS[name] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: AFRICAN_CUP_WINNERS_CUP_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: null,
      host: null,
      externalUrl: `https://en.wikipedia.org/wiki/${year}_African_Cup_Winners%27_Cup`,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        `冠军${champion}，亚军${runnerUp}。`,
        result,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        SOURCE_CLUBS[name]
          ? [
              {
                placement: placements[index],
                clubName: SOURCE_CLUBS[name],
                remark: `来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);

syncExpansionSources({
  patches: AFRICAN_CUP_WINNERS_CUP_PATCHES,
  metadata: AFRICAN_CUP_WINNERS_CUP_METADATA,
  clubs: AFRICAN_CUP_WINNERS_CUP_CLUBS,
  expected: AFRICAN_CUP_WINNERS_CUP_EXPECTED,
  counts: AFRICAN_CUP_WINNERS_CUP_EXPECTED_COUNTS
});
AFRICAN_CUP_WINNERS_CUP_METADATA.notes!.push(
  '布里奇（临时UID9000000005，历史名Julius Berger）已补1995、2003亚军，共4.8分。当前库内15队14冠11亚25条、93.6分，33个库外名次留空；前文原始批次汇总以当前数据为准。'
);
