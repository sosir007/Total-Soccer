import {
  LIBYA_EXPANSION_CLUB_SEEDS,
  LIBYA_EXPANSION_SOURCE_CLUBS
} from '../../../greece-libya-club-seeds.js';
import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const LIBYA_SUPER_CUP_CODE = 'LIBYA_SUPER_CUP';
export const LIBYA_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Libyan_SuperCup';
export const LIBYA_SUPER_CUP_RSSSF_URL = 'https://www.rsssf.org/tablesl/libsupcuphist.html';
export const LIBYA_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: LIBYA_SUPER_CUP_CODE,
  name: '利比亚超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-29',
  sources: [
    { label: '赛事名称链接；本轮未以维基页面作为逐届赛果依据', url: LIBYA_SUPER_CUP_URL },
    {
      label: 'RSSSF历届决赛、延期日期、判罚与1997两回合；2025行存在分歧',
      url: LIBYA_SUPER_CUP_RSSSF_URL
    },
    {
      label: '2018届实际2021-05-31班加西胜利1-0联合',
      url: 'https://www.rsssf.org/tablesl/lib2018.html'
    },
    {
      label: '2024联合点球6-5国民，明确为第十一冠',
      url: 'https://www.rsssf.org/tablesl/lib2024.html'
    },
    {
      label: '当地媒体2024联合第十一冠赛后报道',
      url: 'https://libyaobserver.ly/inbrief/al-ittihad-beats-al-ahly-tripoli-win-libyan-super-cup'
    },
    {
      label: '2025逐年赛果：12月8日国民点球4-3班加西国民',
      url: 'https://www.rsssf.org/tablesl/lib2025.html'
    },
    {
      label: '2025足协赛程公告转述，明确双方为的黎波里国民和班加西国民，原定12月7日',
      url: 'https://libyaobserver.ly/inbrief/football-federation-libyan-cup-final-and-super-cup-be-held-egypt'
    }
  ],
  notes: [
    '2026-12-29按用户UID补入球队并关联已核名次；当前12队18冠16亚共34条、13分，本批新增22条。已有名次ID及全部球员关联保留，仍不自动关联球员。',
    '1997年首届，联赛与杯赛冠军之间的全国超级杯，与利比亚超和利比亚杯分别维护。1997至2025已核18届36个冠亚军，当前现行；停办及未核授杯年份不补造，2026无已核赛果不预录。',
    '1997两回合1-0、0-0合计班加西挑战夺冠，只计一届。1999届实际2000-01-16、2006届实际2007-01-17、2007届实际2008-02-09、2016届实际2017-08-23、2018届实际2021-05-31，name/season/year仍保留原届次，实际日期写备注，不在举办年重复建档。',
    '2000苏维赫利未出赛，判国民2-0获杯；2016新月退场后判国民3-0获杯，保留明确冠亚军，不虚构实际比赛或重复授杯。每届两队、FINAL_ONLY无季殿军。',
    '2025采用RSSSF更新较晚的逐年赛果：2025-12-08开罗，的黎波里国民0-0班加西国民，点球4-3。当地媒体转述足协赛前公告也明确这两家对阵，原定12月7日。RSSSF超级杯总表却写6月8日对联合，保留分歧；不据其错位行给联合加2025亚军，不拆成同年两届。',
    '2024联合点球6-5国民，逐年页及当地媒体明确其第十一冠。部分俱乐部页面额列2022冠军却缺独立比赛依据，不补造；采用逐届11冠及2018亚军。',
    '采用CLUB_DOMESTIC_LEVEL_3_CUP国内三级杯赛，三级为项目权重，基础冠亚1/0.5乘默认国家质量系数0.5后0.5/0.25分，无频率、规模或冠军分摊。'
  ]
};

export const LIBYA_SUPER_CUP_CLUBS: SeedClub[] = [
  { uid: '5341592', name: '的黎波里联合', countryName: '利比亚' },
  ...LIBYA_EXPANSION_CLUB_SEEDS.filter((club) => club.uid !== '5341600')
];
export const LIBYA_SUPER_CUP_EXPECTED = { editions: 18, standings: 34 };
export const LIBYA_SUPER_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  的黎波里联合: [11, 1],
  的黎波里阿赫利: [3, 3],
  班加西阿赫利: [0, 1],
  班加西胜利: [1, 3],
  阿尔塔哈迪: [1, 0],
  玛迪纳: [1, 0],
  阿斯威利: [0, 1],
  阿尔希拉: [0, 2],
  阿克达: [0, 2],
  的黎波里马哈拉: [1, 1],
  奥林匹克阿扎维亚: [0, 1],
  的黎波里沙特: [0, 1]
};
export const LIBYA_SUPER_CUP_EXPECTED_SCORES: Record<string, number> = {
  的黎波里联合: 5.75,
  的黎波里阿赫利: 2.25,
  班加西阿赫利: 0.25,
  班加西胜利: 1.25,
  阿尔塔哈迪: 0.5,
  玛迪纳: 0.5,
  阿斯威利: 0.25,
  阿尔希拉: 0.5,
  阿克达: 0.5,
  的黎波里马哈拉: 0.75,
  奥林匹克阿扎维亚: 0.25,
  的黎波里沙特: 0.25
};

// 届次、冠军、亚军、赛果、实际比赛日期；延期日期不改写所属届次。
export const LIBYA_SUPER_CUP_FINALS: Array<[string, string, string, string, string]> = [
  ['1997', 'Al-Tahaddi', 'Al-Nasr Benghazi', '两回合1-0、0-0，总比分1-0', '1997-10-24、1997-10-27'],
  ['1998', 'Al-Mahalla', 'Al-Shat', '3-1', '1998-11-24'],
  ['1999', 'Al-Ittihad Tripoli', 'Al-Mahalla', '加时0-0，点球12-11', '2000-01-16'],
  ['2000', 'Al-Ahli Tripoli', 'Al-Swihli', '判2-0，苏维赫利未出赛', '2000-12-31'],
  ['2001', 'Al-Madina', 'Al-Ahli Tripoli', '2-1', '2001-09-11'],
  ['2002', 'Al-Ittihad Tripoli', 'Al-Hilal Benghazi', '1-0', '2002-08-02'],
  ['2003', 'Al-Ittihad Tripoli', 'Al-Nasr Benghazi', '3-0', '2003-08-29'],
  ['2004', 'Al-Ittihad Tripoli', 'Al-Olympique Azzaweya', '5-2', '2004-08-27'],
  ['2005', 'Al-Ittihad Tripoli', 'Al-Akhdar', '1-0', '2005-09-18'],
  ['2006', 'Al-Ittihad Tripoli', 'Al-Ahli Tripoli', '1-0', '2007-01-17'],
  ['2007', 'Al-Ittihad Tripoli', 'Al-Akhdar', '加时3-1', '2008-02-09'],
  ['2008', 'Al-Ittihad Tripoli', 'Khaleej Sirte', '4-0', '2008-10-15'],
  ['2009', 'Al-Ittihad Tripoli', 'Al-Tirsana', '3-2', '2009-09-22'],
  ['2010', 'Al-Ittihad Tripoli', 'Al-Nasr Benghazi', '3-0', '2010-08-06'],
  ['2016', 'Al-Ahli Tripoli', 'Al-Hilal Benghazi', '判3-0，新月退场', '2017-08-23'],
  ['2018', 'Al-Nasr Benghazi', 'Al-Ittihad Tripoli', '1-0', '2021-05-31'],
  ['2024', 'Al-Ittihad Tripoli', 'Al-Ahli Tripoli', '1-1，点球6-5', '2024-04-05'],
  ['2025', 'Al-Ahli Tripoli', 'Al-Ahli Benghazi', '0-0，点球4-3', '2025-12-08']
];
const SOURCE_NAMES: Record<string, string> = {
  'Al-Ittihad Tripoli': '的黎波里联合',
  'Al-Ahli Tripoli': '的黎波里国民',
  'Al-Ahli Benghazi': '班加西国民',
  'Al-Nasr Benghazi': '班加西胜利',
  'Al-Mahalla': '的黎波里马哈拉',
  'Al-Madina': '的黎波里麦地那',
  'Al-Tahaddi': '班加西挑战',
  'Al-Hilal Benghazi': '班加西新月',
  'Al-Akhdar': '贝达阿赫达尔',
  'Al-Olympique Azzaweya': '扎维耶奥林匹克',
  'Khaleej Sirte': '苏尔特海湾',
  'Al-Tirsana': '的黎波里兵工厂',
  'Al-Shat': '的黎波里沙特',
  'Al-Swihli': '米苏拉塔苏维赫利',
  ...LIBYA_EXPANSION_SOURCE_CLUBS
};
const knownNames = new Set(LIBYA_SUPER_CUP_CLUBS.map((club) => club.name));
const SPECIAL_NOTES: Record<string, string> = {
  '1997': '首届采用两回合，挑战1-0、0-0胜班加西胜利，只建一个届次、各一条冠亚军。',
  '2000': '苏维赫利未参加比赛，明确判国民2-0获杯，保留冠亚军；同年利比亚杯为独立荣誉。',
  '2016': '新月退场后判国民3-0获杯，采用授杯结果。虽然实际2017年举行，仍归2016届。',
  '2018': '延期至2021-05-31，在贝尼纳举行；班加西胜利1-0联合。2021不另建超级杯届次。',
  '2024':
    '的黎波里国际体育场，联合点球6-5胜国民，逐年赛果及当地媒体明确是联合第十一冠，不额加无比赛依据的2022冠军。',
  '2025':
    '采用RSSSF逐年赛果：2025-12-08开罗，国民点球4-3胜班加西国民；足协赛前公告转述也明确这两家对阵、原定12月7日。超级杯总表写6月8日对联合，与上述证据冲突，保留分歧，不给联合加亚军、不拆成两届。'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const LIBYA_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = LIBYA_SUPER_CUP_FINALS.map(
  ([season, champion, runnerUp, result, playedAt]) => {
    const names = [champion, runnerUp];
    const missing = names.flatMap((name, index) =>
      !knownNames.has(SOURCE_NAMES[name])
        ? [`${labels[index]}${SOURCE_NAMES[name]}（${name}）`]
        : []
    );
    return {
      competitionCode: LIBYA_SUPER_CUP_CODE,
      name: season,
      season,
      year: Number(season),
      quantity: 2,
      host:
        season === '2025'
          ? '埃及，开罗国际体育场'
          : season === '2024'
            ? '利比亚，的黎波里国际体育场'
            : season === '2018'
              ? '利比亚，贝尼纳'
              : '利比亚',
      externalUrl: ['2024', '2025'].includes(season)
        ? `https://www.rsssf.org/tablesl/lib${season}.html`
        : season === '2018'
          ? 'https://www.rsssf.org/tablesl/lib2018.html'
          : LIBYA_SUPER_CUP_RSSSF_URL,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      includeInStats: true,
      championGroupKey: null,
      championShare: null,
      remark: [
        `冠军${SOURCE_NAMES[champion]}（${champion}），亚军${SOURCE_NAMES[runnerUp]}（${runnerUp}）。赛果：${champion} ${result} ${runnerUp}；实际比赛日期${playedAt}。`,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        !playedAt.startsWith(season) ? `延期比赛仍归${season}届，不在实际举办年重复建档。` : null,
        '每届两队，仅最终冠亚军；加时、点球、判罚和两回合每届只计一次。',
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
                    ? `超级杯最终${labels[index]}；来源Al-Ittihad (Tripoli)，非米苏拉塔、军队或其他同名俱乐部。`
                    : `来源队名${name}；全国最终${labels[index]}，不与其他城市同名队混同。`
              }
            ]
          : []
      )
    };
  }
);
