import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const LIBYA_SECOND_DIVISION_CODE = 'LIBYA_SECOND_DIVISION';
export const LIBYA_SECOND_DIVISION_URL = 'https://en.wikipedia.org/wiki/Libyan_Second_Division';
export const LIBYA_SECOND_DIVISION_METADATA: CompetitionDataMetadata = {
  competitionCode: LIBYA_SECOND_DIVISION_CODE,
  name: '利比亚足球乙级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-29',
  sources: [
    {
      label: '赛事第二级定位及冠军线索；创办年、队数和现任冠军栏目未独立核实',
      url: LIBYA_SECOND_DIVISION_URL
    },
    ...[
      ['99', '1998-99全国最终榜'],
      ['02', '2001-02全国最终榜'],
      ['05', '2004-05全国四队最终组'],
      ['06', '2005-06冠军决赛'],
      ['07', '2006-07独立Title争冠组'],
      ['08', '2007-08三队争冠组'],
      ['09', '2008-09全国八队最终组'],
      ['2010', '2009-10全国最终升级组'],
      ['2018', '2017-18明确冠军，其余升级队不推定亚军'],
      ['2023', '2022-23第二级First Division与第三级Second Division区分'],
      ['2024', '2023-24最终分组及扩军升级不当作全国冠军']
    ].map(([suffix, label]) => ({ label, url: `https://www.rsssf.org/tablesl/lib${suffix}.html` })),
    {
      label: '2008-09赛制与全国最终前三交叉核对',
      url: 'https://en.wikipedia.org/wiki/2008%E2%80%9309_Libyan_Second_Division'
    },
    {
      label: '1998-99联合身份及第二级；未提供最终名次',
      url: 'https://www.national-football-teams.com/club/1498/1998_1/Al_Ittihad_Tripoli.html'
    },
    {
      label: '1998-99阿赫利身份及第二级；未提供最终名次',
      url: 'https://www.national-football-teams.com/club/4287/1998_1/Al_Ahli_Tripoli.html'
    }
  ],
  notes: [
    '按实际第二级别统一Libyan Second Division、First Division及League Division 1等历史名称，由利比亚足协组织，升级至超级联赛。近年名为Second Division的第三级不并入，不按名称字面混同。',
    '只建1998-99、2001-02、2004-05、2005-06、2006-07、2007-08、2008-09、2009-10及2017-18九个已核赛季，关联库内八队4冠2亚2季共8条5.3分；其他15个已核前三名次保留原名及来源，不自动新建球队。',
    'dataComplete=false：仅为已核部分。创办于1963的说法未独立核准，缺资料不等于停办，不补造早期届次。总页39队7组、现任冠军2017-18等栏目不当作现况；未逐季核准参赛总数留空。',
    '国内二级联赛CLUB_DOMESTIC_LEVEL_2_LEAGUE，基础冠亚季2/0.8/0.5乘默认质量系数0.5为1/0.4/0.25分。已建九届均有全国第一，不分摊冠军；不重复录预赛分组、升级资格或保级组名次，不自动关联球员奖杯。',
    '1998-99采用RSSSF明确Second Level最终榜：的黎波里联合20分第一、的黎波里阿赫利18分第二。NFT确认两队该季属第二级但未列排名。RSSSF升级备注未提联合且总净胜球相差1球，原因不详，保留限制，不据升级名单取消最终榜第一，不与同年超级联赛混同。',
    '2007-08三队争冠组阿尔希拉3场7分、警察联合4场5分、阿斯威利3场1分，最后一场阿斯威利对阿尔希拉仅写---；即使阿斯威利取胜仍仅4分，冠亚季已锁定。保留来源缺失，不补造末场比分或完整最终积分，三队均升级不代表共享冠军。',
    '2009-10冠军Darnes和亚军Al-Wahda名次已定，但Al-Harati6分、Al-Jadida5分之间末场未进行，第三名不推定。2017-18只录明确Al-Sadaqa冠军，Abu Salim仅知升级，不推定亚军。',
    '阿克达2002-03只确认升级，的黎波里沙特2003-04进入升级附加赛，均不直接授冠亚季。的黎波里达赫拉2004-05全国第四、2008-09全国第五，2023-24最终分组第六，不记奖牌或重复计预赛冠军。',
    '2022-23及2023-24最终阶段分两组，未核全国冠军决赛，暂仅保留来源，不混成单一全国冠亚；2023-24扩军使最终阶段14队均升级，不授14个冠军。2024-25及2025-26未核第二级完整最终结果，不从升班马倒推冠军。'
  ]
};

export const LIBYA_SECOND_DIVISION_CLUBS: Array<SeedClub & { uid: string }> = [
  { uid: '5341592', name: '的黎波里联合', countryName: '利比亚' },
  { uid: '5340988', name: '的黎波里阿赫利', countryName: '利比亚' },
  { uid: '12012639', name: '班加西阿赫利', countryName: '利比亚' },
  { uid: '5341596', name: '班加西胜利', countryName: '利比亚' },
  { uid: '5341601', name: '阿尔希拉', countryName: '利比亚' },
  { uid: '5341594', name: '阿斯威利', countryName: '利比亚' },
  { uid: '5341602', name: '阿尔塔哈迪', countryName: '利比亚' },
  { uid: '5340976', name: '的黎波里马哈拉', countryName: '利比亚' }
];
export const LIBYA_SECOND_DIVISION_EXPECTED = { editions: 9, standings: 8 };
export const LIBYA_SECOND_DIVISION_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  的黎波里联合: [1, 0, 0],
  的黎波里阿赫利: [0, 1, 0],
  班加西阿赫利: [1, 0, 0],
  班加西胜利: [1, 0, 0],
  阿尔希拉: [1, 0, 0],
  阿斯威利: [0, 0, 1],
  阿尔塔哈迪: [0, 1, 0],
  的黎波里马哈拉: [0, 0, 1]
};
export const LIBYA_SECOND_DIVISION_EXPECTED_SCORES: Record<string, number> = {
  的黎波里联合: 1,
  的黎波里阿赫利: 0.4,
  班加西阿赫利: 1,
  班加西胜利: 1,
  阿尔希拉: 1,
  阿斯威利: 0.25,
  阿尔塔哈迪: 0.4,
  的黎波里马哈拉: 0.25
};
export const LIBYA_SECOND_DIVISION_TOTAL_SCORE = 5.3;

// 只保留已核全国最终名次，库外球队不自动创建，未知季军用null。
export const LIBYA_SECOND_DIVISION_PODIUMS: Array<[string, string, string | null, string | null]> =
  [
    ['1998-99', 'Al-Ittihad Tripoli', 'Al-Ahli Tripoli', 'Al-Heyad'],
    ['2001-02', 'Al-Wahda Tripoli', 'Al-Soukour', 'Khaleej Syrte'],
    ['2004-05', 'Al-Ahli Benghazi', 'Al-Charara', 'Al-Wahda Tripoli'],
    ['2005-06', 'Al-Nasr Benghazi', 'Khaleej Sart', null],
    ['2006-07', 'Al-Wahda Tripoli', 'Al-Jazeera Zuwarah', 'Ngom Egdabya'],
    ['2007-08', 'Al-Hilal Benghazi', 'Ittihad Al-Shurta', 'Al-Swihli'],
    ['2008-09', 'Al-Najma Benghazi', 'Al-Tahaddi', 'Al-Mahala Tripoli'],
    ['2009-10', 'Darnes Darnah', 'Al-Wahda Tripoli', null],
    ['2017-18', 'Al-Sadaqa Shahat', null, null]
  ];
const sourceNames: Record<string, string> = {
  'Al-Ittihad Tripoli': '的黎波里联合',
  'Al-Ahli Tripoli': '的黎波里阿赫利',
  'Al-Ahli Benghazi': '班加西阿赫利',
  'Al-Nasr Benghazi': '班加西胜利',
  'Al-Hilal Benghazi': '阿尔希拉',
  'Al-Swihli': '阿斯威利',
  'Al-Tahaddi': '阿尔塔哈迪',
  'Al-Mahala Tripoli': '的黎波里马哈拉'
};
const notes: Record<string, string> = {
  '1998-99':
    'Second Level全国最终榜联合9场20分、阿赫利9场18分、Al-Heyad17分。NFT确认前两队身份及第二级。RSSSF升级备注只列阿赫利和Al-Heyad而未提联合，且总净胜球差1球；原因未明，保留限制，不倒置名次。',
  '2001-02': 'National Second Division全国最终榜Al-Wahda59分、Al-Soukour57分、Khaleej Syrte53分。',
  '2004-05':
    '全国四队最终组班加西阿赫利6场12分第一，Al-Charara与Al-Wahda均10分、按来源最终顺序分列二三；的黎波里达赫拉1分第四，不录前三。',
  '2005-06':
    '两个预赛组第一进行冠军决赛，2006-03-30班加西胜利2-1 Khaleej Sart；不重复计分组冠军，不推定全国季军。',
  '2006-07':
    '全国Title争冠组Al-Wahda与Al-Jazeera同4分、分别净胜球+3及+1，Ngom Egdabya0分第三。另一个Promotion升级资格组不授全国冠亚季。',
  '2007-08':
    '全国争冠组阿尔希拉3场7分、Ittihad Al-Shurta4场5分、阿斯威利3场1分。末场阿斯威利对阿尔希拉比分缺失，但胜负不能改变前三顺序，冠亚季已锁定；不补造比分和完整最终积分，三队升级不等于共享冠军。',
  '2008-09':
    '八队全国最终争冠组14场：Al-Najma28分冠军、阿尔塔哈迪27分亚军、的黎波里马哈拉25分季军。的黎波里达赫拉18分第五；预赛分组第一不重复授冠。',
  '2009-10':
    '全国最终升级组Darnes19分第一、Al-Wahda17分第二；Al-Harati6分、Al-Jadida5分之间末场未进行，第三未锁定，不照暂时行序授季军。',
  '2017-18':
    'RSSSF明确Al-Sadaqa冠军；Abu Salim只确定升级，原文presumably as runners-up属推测，不录亚军或季军。'
};
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];

export const LIBYA_SECOND_DIVISION_PATCHES: SeedCompetitionPatch[] =
  LIBYA_SECOND_DIVISION_PODIUMS.map(([season, ...names]) => {
    const year = Number(season.slice(0, 4)) + 1;
    const suffix = year < 2010 ? String(year).slice(-2) : String(year);
    const missing = names.flatMap((name, i) =>
      name && !sourceNames[name] ? [`${labels[i]}${name}`] : []
    );
    return {
      competitionCode: LIBYA_SECOND_DIVISION_CODE,
      name: season,
      season,
      year,
      quantity: null,
      host: '利比亚',
      externalUrl: `https://www.rsssf.org/tablesl/lib${suffix}.html`,
      standingMode: names[2]
        ? CompetitionEditionStandingMode.LEAGUE_TOP_THREE
        : CompetitionEditionStandingMode.FINAL_ONLY,
      championShare: null,
      championGroupKey: null,
      includeInStats: true,
      remark: [
        names
          .flatMap((name, i) =>
            name ? [`全国最终${labels[i]}${sourceNames[name] ?? name}（${name}）`] : []
          )
          .join('，') + '。',
        missing.length ? `库外已核名次留空：${missing.join('、')}。` : null,
        notes[season]
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, i) =>
        name && sourceNames[name]
          ? [
              {
                placement: placements[i],
                clubName: sourceNames[name],
                standingOrder: 0,
                remark: `全国最终${labels[i]}；来源球队${name}。`
              }
            ]
          : []
      )
    };
  });
