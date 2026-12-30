import {
  BOSNIA_EXPANSION_CLUB_SEEDS,
  BOSNIA_EXPANSION_SOURCE_NAMES
} from '../../../chile-bosnia-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const BOSNIA_SUPER_CUP_CODE = 'BOSNIA_SUPER_CUP';
export const BOSNIA_SUPER_CUP_URL =
  'https://en.wikipedia.org/wiki/Supercup_of_Bosnia_and_Herzegovina';
export const BOSNIA_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: BOSNIA_SUPER_CUP_CODE,
  name: '波斯尼亚和黑塞哥维那超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事沿革、早期比赛及恢复后的超级杯届次', url: BOSNIA_SUPER_CUP_URL },
    {
      label: 'RSSSF历届超级杯；早期列于Muslim Part，现代列于全国超级杯',
      url: 'https://www.rsssf.org/tablesb/bihcuphist.html'
    },
    { label: '1997两回合及客场进球规则', url: 'https://www.rsssf.org/tablesb/bih97.html' },
    { label: '2000届次回合延期至2001-03-14', url: 'https://www.rsssf.org/tablesb/bih00.html' },
    {
      label: '2024届实际2025-05-22举办，足协确认Zrinjski1-0Borac',
      url: 'https://www.nfsbih.ba/vijesti/nogomet-m/wwin-liga-bih/zrinjski-pobjednik-superkupa/'
    },
    {
      label: '2025届实际2026-03-18举办，足协确认Zrinjski0-0后点球4-1Sarajevo',
      url: 'https://www.nfsbih.ba/vijesti/nogomet-m/wwin-liga-bih/zrinjskom-trofej-superkupa/'
    }
  ],
  notes: [
    '用户本批补齐指定球队后，本赛事关联12条荣誉，6冠6亚；球队实体使用用户正式UID，保留既有记录ID及原计分规则。此前批次范围说明为历史记录，以本条及结构化数据为准。',
    '只录1997、1998、1999、2000、2024、2025六届实际举办的比赛。早期由NSBiH组织，覆盖范围尚未全国统一；恢复后的全国超级杯与早期沿革统一，不并入南斯拉夫超级杯、波黑杯或塞族共和国地方超级杯。',
    '2001年维基统计铁路工人双冠后获超级杯，但尚无已核原始授杯依据；按确认口径仅保留说明，不建届次、不授冠军、不计分。2000届次回合实际2001年举行，仍为2000一届；2002-2023未举办不补造。',
    '2024年决定恢复，2024届实际2025-05-22举行，2025届实际2026-03-18举行。保留超级杯自身届次2024和2025，实际比赛日期写入备注，不另建2026重复届次。RSSSF资格赛季2023/24、2024/25分别对应2024、2025。',
    '仅关联既有萨拉热窝1300153的1冠3亚、萨拉热窝铁路工人1300156的2冠，共6条2.25分。五家库外俱乐部的6个名次只保留来源，不新增球队或无主名次，dataComplete=false；不自动关联球员奖杯。',
    '国内三级杯赛CLUB_DOMESTIC_LEVEL_3_CUP，基础冠亚1/0.5乘默认质量系数0.5，实际0.5/0.25分。FINAL_ONLY仅最终冠亚军，每届2队，两回合只计一届，不授季殿军，无额外频率、规模或冠军分摊。'
  ]
};

export const BOSNIA_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '1300153', name: '萨拉热窝', countryName: '波斯尼亚和黑塞哥维那' },
  { uid: '1300156', name: '萨拉热窝铁路工人', countryName: '波斯尼亚和黑塞哥维那' },
  ...BOSNIA_EXPANSION_CLUB_SEEDS.filter((club) =>
    ['莫斯塔尔日林斯基', '巴尼亚卢卡战士', '泽尼察钢铁', '布罗特尼奥', '波斯纳维索科'].includes(
      club.name
    )
  )
];
export const BOSNIA_SUPER_CUP_EXPECTED = { editions: 6, standings: 12 };
export const BOSNIA_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  萨拉热窝: [1, 3],
  萨拉热窝铁路工人: [2, 0],
  莫斯塔尔日林斯基: [2, 0],
  巴尼亚卢卡战士: [0, 1],
  泽尼察钢铁: [0, 1],
  布罗特尼奥: [0, 1],
  波斯纳维索科: [1, 0]
};
export const BOSNIA_SUPER_CUP_EXPECTED_SCORES: Record<string, number> = {
  萨拉热窝: 1.25,
  萨拉热窝铁路工人: 1,
  莫斯塔尔日林斯基: 1,
  巴尼亚卢卡战士: 0.25,
  泽尼察钢铁: 0.25,
  布罗特尼奥: 0.25,
  波斯纳维索科: 0.5
};

// 超级杯自身届次、冠军、亚军、赛果和延期说明；不将资格赛季当作另一届。
export const BOSNIA_SUPER_CUP_FINALS: Array<[string, string, string, string]> = [
  ['1997', 'Sarajevo', 'Čelik Zenica', '总比分3-3，Sarajevo凭客场进球夺冠。'],
  ['1998', 'Željezničar', 'Sarajevo', '4-0。'],
  ['1999', 'Bosna Visoko', 'Sarajevo', '2-2，点球5-4。'],
  [
    '2000',
    'Željezničar',
    'Brotnjo Čitluk',
    '两回合0-0、3-1，总比分3-1；首回合2000年11月，次回合2001-03-14，只计2000一届。'
  ],
  [
    '2024',
    'Zrinjski Mostar',
    'Borac Banja Luka',
    '1-0；实际2025-05-22在泽尼察Bilino polje球场举行，保留2024届次。'
  ],
  [
    '2025',
    'Zrinjski Mostar',
    'Sarajevo',
    '0-0，点球4-1；实际2026-03-18在莫斯塔尔Stadion pod Bijelim Brijegom球场举行，保留2025届次。'
  ]
];
const SOURCE_NAMES: Record<string, string> = {
  ...BOSNIA_EXPANSION_SOURCE_NAMES,
  Sarajevo: '萨拉热窝',
  Željezničar: '萨拉热窝铁路工人',
  'Čelik Zenica': '泽尼察钢铁',
  'Bosna Visoko': '波斯纳维索科',
  'Brotnjo Čitluk': '布罗特尼奥',
  'Zrinjski Mostar': '莫斯塔尔日林斯基',
  'Borac Banja Luka': '巴尼亚卢卡战士'
};
const clubNames = new Set(BOSNIA_SUPER_CUP_CLUBS.map((club) => club.name));
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];
export const BOSNIA_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = BOSNIA_SUPER_CUP_FINALS.map(
  ([season, champion, runnerUp, result]) => {
    const names = [champion, runnerUp];
    const missing = names.flatMap((name, i) =>
      !clubNames.has(SOURCE_NAMES[name])
        ? [labels[i] + SOURCE_NAMES[name] + '（' + name + '）']
        : []
    );
    return {
      competitionCode: BOSNIA_SUPER_CUP_CODE,
      name: season,
      season,
      year: Number(season),
      quantity: 2,
      host: '波斯尼亚和黑塞哥维那',
      externalUrl:
        Number(season) >= 2024
          ? 'https://en.wikipedia.org/wiki/' + season + '_Supercup_of_Bosnia_and_Herzegovina'
          : 'https://www.rsssf.org/tablesb/bihcuphist.html',
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      includeInStats: true,
      championShare: null,
      championGroupKey: null,
      remark: [
        names.map((name, i) => labels[i] + SOURCE_NAMES[name] + '（' + name + '）').join('，') +
          '。赛果：' +
          result,
        missing.length ? '库外名次留空：' + missing.join('、') + '。' : null,
        Number(season) <= 2000 ? '早期NSBiH赛事覆盖范围尚未全国统一。' : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, i) =>
        clubNames.has(SOURCE_NAMES[name])
          ? [
              {
                placement: placements[i],
                clubName: SOURCE_NAMES[name],
                remark: '超级杯最终' + labels[i] + '；来源球队' + name + '。'
              }
            ]
          : []
      )
    };
  }
);
