import {
  TURKISH_ADDITIONAL_CLUB_SEEDS,
  resolveTurkishClubName
} from '../../../turkish-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const TURKEY_FOOTBALL_CHAMPIONSHIP_CODE = 'TURKEY_FOOTBALL_CHAMPIONSHIP';
export const TURKEY_FOOTBALL_CHAMPIONSHIP_URL =
  'https://en.wikipedia.org/wiki/Turkish_Football_Championship';

export const TURKEY_FOOTBALL_CHAMPIONSHIP_METADATA: CompetitionDataMetadata = {
  competitionCode: TURKEY_FOOTBALL_CHAMPIONSHIP_CODE,
  name: '土耳其足球锦标赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '1924-1951顶级全国锦标赛沿革、冠亚军', url: TURKEY_FOOTBALL_CHAMPIONSHIP_URL },
    {
      label: 'RSSSF：早期季军赛、决赛及1942起决赛小组最终排名',
      url: 'https://www.rsssf.org/tablest/turkhist.html'
    },
    {
      label: 'RSSSF：Harbiye与Harp Okulu历史名称及全国冠军分类',
      url: 'https://www.rsssf.org/tablest/turkchamp.html'
    },
    {
      label: '安卡拉古库1924季军时名Anadolu Turan Sanatkarangücü',
      url: 'https://en.wikipedia.org/wiki/MKE_Ankarag%C3%BCc%C3%BC'
    }
  ],
  notes: [
    '只录1924-1951作为顶级全国锦标赛的16届，已停办；1952起业余锦标赛阶段独立，未举办年份不创建空届次。与Millî Küme全国联赛、土超、现代土耳其杯、1956-1958联合会杯及总理杯分别建档。',
    '历史赛制为早期淘汰赛、1942起决赛小组；参照德国及瑞典全国锦标赛使用国内一级联赛计分档位。1924、1927季军赛明确；1942、1944-1947、1949-1951取最终小组前三。',
    '1932-1935、1940、1941只录明确冠亚军，季军留空，不由唯一或两位半决赛负者推定第三名。全国总参赛数未逐届核实留空，不把决赛小组规模当作赛事参赛总数。',
    '本批关联库内球队9冠9亚7季共25条；保留原有球队记录，补录用户指定球队，库外名次留空，不自动关联球员。',
    '1924冠军Harbiye及1942、1945冠军Harp Okulu为同一陆军军官学校历史实体；1924季军Anadolu Turan Sanatkarangücü归安卡拉古库并保留时名。1927Balıkesir历史队不自动映射现代同城队；Eskişehir Demirspor不与Eskişehirspor混同。',
    '1933决赛中止后重赛费内巴切8-0获胜，只计一届；1951Adana Demirspor与Gençlerbirliği同4分，采用终榜前者第三，不造并列季军。',
    '国内一级联赛规则基础8/3.2/2乘土耳其默认质量系数0.5后为4/1.6/1分；明确季军赛使用THIRD_PLACE_MATCH，决赛小组使用LEAGUE_TOP_THREE，其余FINAL_ONLY，无频率、规模或冠军分摊。'
  ]
};

export const TURKEY_FOOTBALL_CHAMPIONSHIP_CLUBS: SeedClub[] = [
  { uid: '1870', name: '费内巴切' },
  { uid: '1866', name: '贝西克塔斯' },
  { uid: '1871', name: '加拉塔萨雷' },
  ...TURKISH_ADDITIONAL_CLUB_SEEDS.filter((club) =>
    [
      '阿尔泰',
      '哥兹塔比',
      '青年联合',
      'MKE安卡拉力量',
      '阿达纳代米尔体育',
      '梅尔辛伊德曼尤尔杜'
    ].includes(club.name)
  ).map(({ uid, name }) => ({ uid, name }))
];

export const TURKEY_FOOTBALL_CHAMPIONSHIP_EXPECTED_COUNTS: Record<
  string,
  [number, number, number]
> = {
  费内巴切: [3, 2, 0],
  贝西克塔斯: [2, 2, 3],
  加拉塔萨雷: [0, 1, 0],
  阿尔泰: [0, 2, 0],
  哥兹塔比: [1, 1, 0],
  青年联合: [2, 1, 0],
  MKE安卡拉力量: [1, 0, 1],
  阿达纳代米尔体育: [0, 0, 2],
  梅尔辛伊德曼尤尔杜: [0, 0, 1]
};

const SOURCE_NAMES: Record<string, string> = {
  费内巴切: 'Fenerbahçe',
  贝西克塔斯: 'Beşiktaş',
  加拉塔萨雷: 'Galatasaray',
  陆军军官学校: 'Harp Okulu',
  海军军官学校: 'Bahriye',
  安卡拉古库: 'Ankaragücü',
  卫戍力量: 'Muhafızgücü',
  阿特诺度: 'Altınordu',
  '巴勒克埃西尔（历史队）': 'Balıkesir',
  伊斯坦布尔体育: 'İstanbulspor',
  伊兹密尔体育: 'İzmirspor',
  阿尔泰: 'Altay',
  埃斯基谢希尔德米尔体育: 'Eskişehir Demirspor',
  青年联合: 'Gençlerbirliği',
  哥兹泰佩: 'Göztepe',
  梅尔辛伊德曼尤尔杜: 'Mersin İdman Yurdu',
  伊兹米特陆军航空队: 'İzmit Harp Filosu',
  安卡拉德米尔体育: 'Ankara Demirspor',
  阿达纳德米尔体育: 'Adana Demirspor'
};

// 空季军表示缺少明确全国第三名依据，不从半决赛负者推定。
const FINAL_ROWS: Array<[number, string, string, string]> = [
  [1924, '陆军军官学校', '海军军官学校', '安卡拉古库'],
  [1927, '卫戍力量', '阿特诺度', '巴勒克埃西尔（历史队）'],
  [1932, '伊斯坦布尔体育', '阿特诺度', ''],
  [1933, '费内巴切', '伊兹密尔体育', ''],
  [1934, '贝西克塔斯', '阿尔泰', ''],
  [1935, '费内巴切', '阿特诺度', ''],
  [1940, '埃斯基谢希尔德米尔体育', '费内巴切', ''],
  [1941, '青年联合', '贝西克塔斯', ''],
  [1942, '陆军军官学校', '哥兹泰佩', '贝西克塔斯'],
  [1944, '费内巴切', '陆军军官学校', '梅尔辛伊德曼尤尔杜'],
  [1945, '陆军军官学校', '伊兹米特陆军航空队', '贝西克塔斯'],
  [1946, '青年联合', '贝西克塔斯', '埃斯基谢希尔德米尔体育'],
  [1947, '安卡拉德米尔体育', '费内巴切', '阿达纳德米尔体育'],
  [1949, '安卡拉古库', '加拉塔萨雷', '埃斯基谢希尔德米尔体育'],
  [1950, '哥兹泰佩', '青年联合', '贝西克塔斯'],
  [1951, '贝西克塔斯', '阿尔泰', '阿达纳德米尔体育']
];

const existingNames = new Set(TURKEY_FOOTBALL_CHAMPIONSHIP_CLUBS.map((club) => club.name));
const labels = ['冠军', '亚军', '季军'];
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];

export const TURKEY_FOOTBALL_CHAMPIONSHIP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([year, ...names]) => {
    const sourceNames = names.map((name, index) =>
      year === 1924 && index === 0
        ? 'Harbiye'
        : year === 1924 && index === 2
          ? "Anadolu Turan San'atkârangücü"
          : SOURCE_NAMES[name]
    );
    const results = names.flatMap((name, index) =>
      name ? [`${labels[index]}${name}（来源名${sourceNames[index]}）`] : []
    );
    const clubNames = names.map((name) => resolveTurkishClubName(name, year));
    const missing = names.flatMap((name, index) =>
      name && !existingNames.has(resolveTurkishClubName(name, year))
        ? [`${labels[index]}${name}（${sourceNames[index]}）`]
        : []
    );
    return {
      competitionCode: TURKEY_FOOTBALL_CHAMPIONSHIP_CODE,
      name: String(year),
      season: String(year),
      year,
      quantity: null,
      host: '土耳其',
      includeInStats: true,
      standingMode:
        year === 1924 || year === 1927
          ? CompetitionEditionStandingMode.THIRD_PLACE_MATCH
          : year >= 1942
            ? CompetitionEditionStandingMode.LEAGUE_TOP_THREE
            : CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      externalUrl: `https://www.rsssf.org/tablest/tur${String(year).slice(-2)}.html${year >= 1940 ? '#champ' : ''}`,
      remark: [
        results.join('，') + '。',
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        year === 1924
          ? "季军赛Anadolu Turan San'atkârangücü 1-0 Altay；季军归安卡拉古库历史队名。Harbiye为后称Harp Okulu的陆军军官学校。"
          : year === 1927
            ? '季军赛Balıkesir 4-3 Eskişehir Tayyare Yurdu；保留Balıkesir历史队，不归现代同城队。'
            : year >= 1942
              ? '采用全国决赛小组最终前三，地区冠军与资格赛名次不另计。'
              : '仅明确冠亚军，季军未找到明确全国排名依据，留空。',
        year === 1933 ? '决赛中止后重赛费内巴切8-0获胜，仅记一次冠军。' : null,
        year === 1951
          ? '末届顶级阶段；Adana Demirspor与Gençlerbirliği同4分，按终榜前者第三，后者第四。'
          : null,
        '与同期全国联赛、土超及现代土耳其杯分别记录；1952起业余赛事不纳入。'
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        existingNames.has(resolveTurkishClubName(name, year))
          ? [
              {
                placement: placements[index],
                clubName: clubNames[index],
                remark: `全国锦标赛最终${labels[index]}；来源名${sourceNames[index]}。`
              }
            ]
          : []
      )
    };
  }
);
