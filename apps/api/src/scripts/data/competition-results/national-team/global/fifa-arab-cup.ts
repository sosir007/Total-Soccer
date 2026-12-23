import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import {
  buildCompetitionResultStandings,
  type CompetitionResult
} from '../../../../helpers/competition-results.js';
import type { SeedCountry, SeedStanding } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const FIFA_ARAB_CUP_CODE = 'FIFA_ARAB_CUP';
export const FIFA_ARAB_CUP_URL = 'https://en.wikipedia.org/wiki/FIFA_Arab_Cup';
export const FIFA_ARAB_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: FIFA_ARAB_CUP_CODE,
  name: '国际足联阿拉伯杯',
  dataKind: 'competition-results',
  target: 'national-team',
  scope: 'custom',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事沿革及1963至2025历届结果', url: FIFA_ARAB_CUP_URL },
    {
      label: 'RSSSF：历届积分、赛果、取消届次及国奥/A′队参赛性质',
      url: 'https://www.rsssf.org/tablesa/arabcup.html'
    },
    {
      label: '2002无季军赛：单届排序与总表并列第三存在差异',
      url: 'https://en.wikipedia.org/wiki/2002_Arab_Cup'
    },
    {
      label: '2025摩洛哥冠军及沙特、阿联酋并列季军裁定',
      url: 'https://en.wikipedia.org/wiki/2025_FIFA_Arab_Cup'
    },
    {
      label: 'FIFA理事会2024决定的2025、2029、2033卡塔尔举办安排',
      url: 'https://www.fifa.com/en/news/articles/key-tournament-decisions-made-by-fifa-council',
      remark:
        '维基引用的官方公告入口；赛事为不进入国际比赛日历的邀请赛事，不因FIFA冠名提高计分档位。'
    }
  ],
  notes: [
    '1963、1964、1966、1985、1988、1992、1998、2002、2012、2021、2025共11届正式完赛赛事，旧Arab Cup、UAFA阶段及2021起FIFA主办阶段统一建档，保留历史名称。2009预选阶段中止无冠军，2029、2033未举办不预录。现行赛事进入1月更新批次。',
    '按用户确认采用国家队其他二级杯赛COUNTRY_OTHER_LEVEL_2_CUP，冠军2分、亚军1分、明确季军0.6分，殿军仅展示。CUSTOM关联亚足联AFC与非足联CAF，无主属足联，不额外套单一足联系数、频率、规模或冠军分摊；FIFA冠名不改变项目权重。',
    '只关联现有14国，11冠11亚11季9殿共42条、39.6分。2002约旦与摩洛哥的季殿军因无季军赛及来源排序分歧暂空，只录冠亚军并保留四强说明，因此dataComplete=false；其他已录名次均完整关联。',
    '1963、1964按五队单循环最终前四，THIRD_PLACE_MATCH仅表示四条名次的存储形态，并非实际有决赛或季军赛。1966阿曼首场后退出且赛果作废，本批quantity按9个有效参赛队，保留10队报名口径，不影响计分。现代2021和2025的16队指决赛圈，不含预选赛。',
    '2025季军赛上半场0-0后因天气中止，资料记载FIFA裁定沙特与阿联酋并列第三，使用DOUBLE_THIRD_PLACE及standingOrder=1/2，各记一次季军并各计0.6分，无殿军；杯赛并列季军沿用项目原口径，不套俱乐部国内联赛的折半。',
    '部分届次不是完整成年A队阵容：1992冠军埃及为国奥队，2012冠军摩洛哥为A′队；1988阿尔及利亚为大学选拔队且未进四强。按已确认的本赛事国家代表队荣誉归档，保留阵容性质，不自动认定成年A队出场或关联球员奖杯。',
    '1992同时为阿拉伯运动会足球赛事且计入阿拉伯杯，本次仅记阿拉伯杯一次冠军；未来录入运动会需避免重复计分。巴勒斯坦国家杯、其他年份阿拉伯运动会、女子及青年阿拉伯杯和阿拉伯俱乐部赛事分别维护。',
    '国家派生荣誉统计仅同步本赛事增量，保留原有赛事汇总取整贡献及附加分；重跑保留届次和名次ID，不重复加分，不改其他国家资料及赛事。'
  ]
};

export const FIFA_ARAB_CUP_COUNTRIES: SeedCountry[] = [
  { uid: '115', name: '伊拉克', confederationCode: 'AFC' },
  { uid: '133', name: '沙特阿拉伯', confederationCode: 'AFC' },
  { uid: '34', name: '摩洛哥', confederationCode: 'CAF' },
  { uid: '51', name: '突尼斯', confederationCode: 'CAF' },
  { uid: '16', name: '埃及', confederationCode: 'CAF' },
  { uid: '5', name: '阿尔及利亚', confederationCode: 'CAF' },
  { uid: '137', name: '叙利亚', confederationCode: 'AFC' },
  { uid: '28', name: '利比亚', confederationCode: 'CAF' },
  { uid: '107', name: '巴林', confederationCode: 'AFC' },
  { uid: '132', name: '卡塔尔', confederationCode: 'AFC' },
  { uid: '117', name: '约旦', confederationCode: 'AFC' },
  { uid: '120', name: '科威特', confederationCode: 'AFC' },
  { uid: '123', name: '黎巴嫩', confederationCode: 'AFC' },
  { uid: '143', name: '阿拉伯联合酋长国', confederationCode: 'AFC' }
];
export const FIFA_ARAB_CUP_EXPECTED_COUNTS: Record<string, [number, number, number, number]> = {
  伊拉克: [4, 0, 1, 0],
  沙特阿拉伯: [2, 1, 2, 1],
  摩洛哥: [2, 0, 0, 0],
  突尼斯: [1, 1, 0, 0],
  埃及: [1, 0, 1, 1],
  阿尔及利亚: [1, 0, 0, 0],
  叙利亚: [0, 3, 0, 1],
  利比亚: [0, 2, 1, 0],
  巴林: [0, 2, 0, 0],
  卡塔尔: [0, 1, 1, 1],
  约旦: [0, 1, 0, 1],
  科威特: [0, 0, 2, 2],
  黎巴嫩: [0, 0, 2, 1],
  阿拉伯联合酋长国: [0, 0, 1, 1]
};

type ArabRow = [number, string, number, string, string, string | null, string | null, string];
const ROWS: ArabRow[] = [
  [
    1963,
    '黎巴嫩贝鲁特',
    5,
    '突尼斯',
    '叙利亚',
    '黎巴嫩',
    '科威特',
    '五队单循环最终前四，无决赛或季军赛。突尼斯四战全胜8分、叙利亚6分、黎巴嫩4分、科威特2分；按最终积分榜，不把小组名次另授荣誉。'
  ],
  [
    1964,
    '科威特',
    5,
    '伊拉克',
    '利比亚',
    '黎巴嫩',
    '科威特',
    '五队单循环最终前四，无决赛或季军赛。伊拉克7分、利比亚6分；黎巴嫩与科威特同积3分，黎巴嫩相互交锋3-2取第三，不因科威特净胜球较高颠倒名次。'
  ],
  [
    1966,
    '伊拉克巴格达等地',
    9,
    '伊拉克',
    '叙利亚',
    '利比亚',
    '黎巴嫩',
    '决赛伊拉克2-1叙利亚，季军赛利比亚6-1黎巴嫩。原有10队报名，阿曼首场后退出、对利比亚0-21作废，quantity记9个有效参赛队；不把取消赛果计入最终排名。'
  ],
  [
    1985,
    '沙特阿拉伯塔伊夫',
    6,
    '伊拉克',
    '巴林',
    '沙特阿拉伯',
    '卡塔尔',
    '决赛伊拉克1-0巴林；季军赛沙特与卡塔尔加时0-0，沙特点球4-1取第三。'
  ],
  [
    1988,
    '约旦安曼',
    10,
    '伊拉克',
    '叙利亚',
    '埃及',
    '约旦',
    '决赛伊拉克与叙利亚加时1-1，伊拉克点球4-3夺冠；季军赛埃及2-0约旦。RSSSF说明阿尔及利亚派大学选拔队，沙特不是同期在澳大利亚的A队，均未进四强；不据国家名自动补球员出场或奖杯。'
  ],
  [
    1992,
    '叙利亚阿勒颇等地',
    6,
    '埃及',
    '沙特阿拉伯',
    '科威特',
    '叙利亚',
    '兼为1992阿拉伯运动会足球赛事并计入阿拉伯杯。埃及国奥队决赛3-2沙特，科威特季军赛2-1叙利亚；冠军归埃及代表队并注明国奥性质，不视为完整A队或自动关联球员，未来录入运动会不重复计分。'
  ],
  [
    1998,
    '卡塔尔',
    12,
    '沙特阿拉伯',
    '卡塔尔',
    '科威特',
    '阿拉伯联合酋长国',
    '决赛沙特3-1卡塔尔，季军赛科威特4-1阿联酋。RSSSF说明埃及、摩洛哥、阿尔及利亚派国奥阵容，均未进四强。'
  ],
  [
    2002,
    '科威特',
    10,
    '沙特阿拉伯',
    '巴林',
    null,
    null,
    '决赛沙特加时1-0巴林。未举行季军赛，半决赛出局队为约旦、摩洛哥；总表列并列第三，单届统计表按赛果排序约旦第三、摩洛哥第四，缺一致名次认定，按用户确认本次仅录冠亚军，季殿军暂空，四强不计分。摩洛哥本届使用国奥队，不自动当成年A队。'
  ],
  [
    2012,
    '沙特阿拉伯吉达、塔伊夫',
    11,
    '摩洛哥',
    '利比亚',
    '伊拉克',
    '沙特阿拉伯',
    '摩洛哥A′队决赛加时1-1利比亚，点球3-1夺冠；季军赛伊拉克1-0沙特。摩洛哥冠军按赛事代表队归档，保留A′性质，不自动关联球员；埃及派U23且小组出局。'
  ],
  [
    2021,
    '卡塔尔',
    16,
    '阿尔及利亚',
    '突尼斯',
    '卡塔尔',
    '埃及',
    'FIFA首次主办届次，决赛阿尔及利亚加时2-0突尼斯；季军赛卡塔尔与埃及加时0-0，卡塔尔点球5-4取第三。16队为决赛圈参赛数，不含资格赛，不从年份覆盖推定球员奖杯。'
  ],
  [
    2025,
    '卡塔尔',
    16,
    '摩洛哥',
    '约旦',
    '沙特阿拉伯',
    '阿拉伯联合酋长国',
    '决赛摩洛哥加时3-2约旦。季军赛沙特对阿联酋上半场0-0后因天气中止，资料记载FIFA裁定两队并列第三，DOUBLE_THIRD_PLACE各记一季各0.6分，无殿军；不根据未完成比赛推定胜负。16队为决赛圈，不含资格赛；2029、2033未赛不预录。'
  ]
];

export const FIFA_ARAB_CUP_RESULTS: CompetitionResult[] = ROWS.map(
  ([year, host, quantity, champion, runnerUp, thirdPlace, fourthPlace, remark]) => {
    const base = {
      name: String(year),
      season: String(year),
      year,
      host,
      quantity,
      champion,
      runnerUp,
      championGroupKey: null,
      championShare: null,
      externalUrl: `https://en.wikipedia.org/wiki/${year}_${year >= 2021 ? 'FIFA_Arab_Cup' : 'Arab_Cup'}`,
      remark
    };
    if (year === 2025)
      return {
        ...base,
        mode: CompetitionEditionStandingMode.DOUBLE_THIRD_PLACE,
        thirdPlaces: [thirdPlace!, fourthPlace!] as [string, string]
      };
    if (thirdPlace && fourthPlace)
      return {
        ...base,
        mode: CompetitionEditionStandingMode.THIRD_PLACE_MATCH,
        thirdPlace,
        fourthPlace
      };
    return { ...base, mode: CompetitionEditionStandingMode.FINAL_ONLY };
  }
);

export function buildFifaArabCupStandings(result: CompetitionResult): SeedStanding[] {
  return buildCompetitionResultStandings(result).map((standing) => ({
    ...standing,
    remark:
      result.year === 1992 && standing.placement === CompetitionStandingPlacement.CHAMPION
        ? '埃及国奥代表队冠军；本届兼为阿拉伯运动会足球赛事，不自动关联球员或认定A队出场。'
        : result.year === 2012 && standing.placement === CompetitionStandingPlacement.CHAMPION
          ? '摩洛哥A′代表队冠军，不自动关联球员。'
          : result.year === 2025 && standing.placement === CompetitionStandingPlacement.THIRD_PLACE
            ? '季军赛天气中止后裁定并列第三，杯赛各计0.6分，无殿军。'
            : null
  }));
}
