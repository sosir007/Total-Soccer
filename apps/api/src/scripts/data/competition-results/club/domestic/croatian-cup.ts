import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const CROATIAN_CUP_CODE = 'CROATIAN_CUP';
export const CROATIAN_CUP_URL = 'https://en.wikipedia.org/wiki/Croatian_Football_Cup';
export const CROATIAN_CUP_FINALS_URL = 'https://www.rsssf.org/tablesk/kroacuphist.html';
export const CROATIAN_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: CROATIAN_CUP_CODE,
  name: '克罗地亚杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: 'RSSSF历届杯赛决赛、比分及历史队名', url: CROATIAN_CUP_FINALS_URL },
    { label: 'RSSSF早期决赛完整记录', url: 'https://www.rsssf.org/tablesk/kroacuphistfull.html' },
    {
      label: 'RSSSF 2025-26完整赛果：2026年5月13日迪纳摩2-0里耶卡',
      url: 'https://www.rsssf.org/tablesk/kroa2026.html'
    },
    {
      label: 'RSSSF 2020-21赛果：决赛亚军Istra 1961 Pula',
      url: 'https://www.rsssf.org/tablesk/kroa2021.html'
    }
  ],
  notes: [
    '1992至2025-26共35届；1992自然年首届，不改为1991-92。1941战时杯赛独立，2026-27未完赛不预录。',
    '只关联库内七家有荣誉球队34冠23亚57条、68.25分；13条库外名次保留原名和来源，dataComplete=false；马尔索尼亚无冠亚军。不新增球队，不自动关联球员奖杯。',
    'HAŠK Građanski Zagreb与Croatia Zagreb为现代萨格勒布迪纳摩旧称，NK Zagreb单独关联；战前Građanski Zagreb不并入。Varteks六次亚军属旧瓦拉日丁，不归2012年成立的现队；Uljanik及Istra来源名保留，待未来建队核对身份后关联。',
    '单场、两回合、加时及点球均只计一届冠亚军，不推定季殿军。2003-04迪纳摩、2005-06里耶卡分别以客场进球夺冠；2008-09迪纳摩点球4-3、2014-15点球4-2夺冠。',
    '国内一级杯赛，沿用现有规则基础3/1.5乘默认质量系数0.5，实际冠军1.5、亚军0.75分，无规模、频率换算或冠军分摊；未逐届核实的参赛数留空，不用决赛两队代替全国参赛数。'
  ]
};
export const CROATIAN_CUP_CLUBS: SeedClub[] = [
  { uid: '432', name: '萨格勒布迪纳摩', countryName: '克罗地亚' },
  { uid: '433', name: '哈伊杜克斯普利特', countryName: '克罗地亚' },
  { uid: '9000000008', name: '里耶卡', countryName: '克罗地亚' },
  { uid: '9000000009', name: '奥西耶克', countryName: '克罗地亚' },
  { uid: '9000000010', name: '斯拉文贝鲁波', countryName: '克罗地亚' },
  { uid: '9000000011', name: '萨格勒布火车头', countryName: '克罗地亚' },
  { uid: '444', name: '萨格勒布', countryName: '克罗地亚' },
  { uid: '24024682', name: '马尔索尼亚', countryName: '克罗地亚' }
];
export const CROATIAN_CUP_EXPECTED = { editions: 35, standings: 57 };
export const CROATIAN_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  萨格勒布迪纳摩: [18, 7],
  哈伊杜克斯普利特: [8, 5],
  里耶卡: [7, 4],
  奥西耶克: [1, 1],
  斯拉文贝鲁波: [0, 3],
  萨格勒布火车头: [0, 2],
  萨格勒布: [0, 1],
  马尔索尼亚: [0, 0]
};
const SOURCE_CLUBS: Record<string, string> = {
  'HASK Gradjanski Zagreb': '萨格勒布迪纳摩',
  'Croatia Zagreb': '萨格勒布迪纳摩',
  'Dinamo Zagreb': '萨格勒布迪纳摩',
  'Hajduk Split': '哈伊杜克斯普利特',
  'NK Rijeka': '里耶卡',
  Rijeka: '里耶卡',
  'NK Osijek': '奥西耶克',
  'Slaven Belupo Kopr.': '斯拉文贝鲁波',
  'Lokomotiva Zagreb': '萨格勒布火车头',
  'NK Zagreb': '萨格勒布'
};
// 保存来源原名及冠军视角比分，库外球队不推测UID、不自动建档。
const FINAL_ROWS: Array<[string, string, string, string]> = [
  ['1992', 'Inker Zapresic', 'HASK Gradjanski Zagreb', '1-1、1-0，总比分2-1'],
  ['1992-93', 'Hajduk Split', 'Croatia Zagreb', '4-1、1-2，总比分5-3'],
  ['1993-94', 'Croatia Zagreb', 'NK Rijeka', '2-0、0-1，总比分2-1'],
  ['1994-95', 'Hajduk Split', 'Croatia Zagreb', '3-2、1-0，总比分4-2'],
  ['1995-96', 'Croatia Zagreb', 'Varteks Varazdin', '2-0、1-0，总比分3-0'],
  ['1996-97', 'Croatia Zagreb', 'NK Zagreb', '2-1'],
  ['1997-98', 'Croatia Zagreb', 'Varteks Varazdin', '1-0、2-1，总比分3-1'],
  ['1998-99', 'NK Osijek', 'Cibalia Vinkovci', '2-1，加时赛'],
  ['1999-00', 'Hajduk Split', 'Dinamo Zagreb', '2-0、0-1，总比分2-1'],
  ['2000-01', 'Dinamo Zagreb', 'Hajduk Split', '2-0、1-0，总比分3-0'],
  ['2001-02', 'Dinamo Zagreb', 'Varteks Varazdin', '1-1、1-0，总比分2-1'],
  ['2002-03', 'Hajduk Split', 'Uljanik Pula', '1-0、4-0，总比分5-0'],
  ['2003-04', 'Dinamo Zagreb', 'Varteks Varazdin', '1-1、0-0，总比分1-1，冠军凭客场进球胜出'],
  ['2004-05', 'Rijeka', 'Hajduk Split', '2-1、1-0，总比分3-1'],
  ['2005-06', 'Rijeka', 'Varteks Varazdin', '4-0、1-5，总比分5-5，冠军凭客场进球胜出'],
  ['2006-07', 'Dinamo Zagreb', 'Slaven Belupo Kopr.', '1-0、1-1，总比分2-1'],
  ['2007-08', 'Dinamo Zagreb', 'Hajduk Split', '3-0、0-0，总比分3-0'],
  ['2008-09', 'Dinamo Zagreb', 'Hajduk Split', '3-0、0-3，总比分3-3，加时后冠军点球4-3胜'],
  ['2009-10', 'Hajduk Split', 'Sibenik', '2-1、2-0，总比分4-1'],
  ['2010-11', 'Dinamo Zagreb', 'Varteks Varazdin', '5-1、3-1，总比分8-2'],
  ['2011-12', 'Dinamo Zagreb', 'NK Osijek', '0-0、3-1，总比分3-1'],
  ['2012-13', 'Hajduk Split', 'Lokomotiva Zagreb', '2-1、3-3，总比分5-4'],
  ['2013-14', 'Rijeka', 'Dinamo Zagreb', '1-0、2-0，总比分3-0'],
  ['2014-15', 'Dinamo Zagreb', 'Radnicki Split', '0-0，加时后冠军点球4-2胜'],
  ['2015-16', 'Dinamo Zagreb', 'Slaven Belupo Kopr.', '2-1'],
  ['2016-17', 'Rijeka', 'Dinamo Zagreb', '3-1'],
  ['2017-18', 'Dinamo Zagreb', 'Hajduk Split', '1-0'],
  ['2018-19', 'Rijeka', 'Dinamo Zagreb', '3-1'],
  ['2019-20', 'Rijeka', 'Lokomotiva Zagreb', '1-0'],
  ['2020-21', 'Dinamo Zagreb', 'Istra Pula', '6-3'],
  ['2021-22', 'Hajduk Split', 'Rijeka', '3-1'],
  ['2022-23', 'Hajduk Split', 'Sibenik', '2-0'],
  ['2023-24', 'Dinamo Zagreb', 'Rijeka', '0-0、3-1，总比分3-1'],
  ['2024-25', 'Rijeka', 'Slaven Belupo Kopr.', '1-1、1-0，总比分2-1'],
  ['2025-26', 'Dinamo Zagreb', 'Rijeka', '2-0']
];
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];
export const CROATIAN_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp, score]) => {
    const names = [champion, runnerUp];
    const missing = names.flatMap((name, index) =>
      SOURCE_CLUBS[name] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: CROATIAN_CUP_CODE,
      name: season,
      season,
      year: season === '1992' ? 1992 : Number(season.slice(0, 4)) + 1,
      quantity: null,
      host: season === '2025-26' ? '克罗地亚，奥西耶克' : '克罗地亚，全国杯赛',
      externalUrl: CROATIAN_CUP_FINALS_URL,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        names
          .map((name, index) => `${labels[index]}${SOURCE_CLUBS[name] ?? name}（来源名${name}）`)
          .join('，') + '。',
        `决赛赛果（冠军视角）：${score}；只计一届。`,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        names.includes('Varteks Varazdin') ? 'Varteks为旧瓦拉日丁，不关联2012年成立的现队。' : null,
        season === '2025-26'
          ? '2026年5月13日奥西耶克决赛，迪纳摩2-0里耶卡；来源：https://www.rsssf.org/tablesk/kroa2026.html'
          : null,
        `来源：${CROATIAN_CUP_FINALS_URL}`
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        SOURCE_CLUBS[name]
          ? [
              {
                placement: placements[index],
                clubName: SOURCE_CLUBS[name],
                remark: `全国杯赛${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
