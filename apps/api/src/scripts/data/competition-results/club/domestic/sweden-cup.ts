import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { SWEDEN_HONOR_CLUBS, SWEDEN_SOURCE_CLUB_NAMES } from '../../../sweden-clubs.js';

export const SWEDEN_CUP_CODE = 'SWEDEN_CUP';
export const SWEDEN_CUP_URL = 'https://en.wikipedia.org/wiki/Svenska_Cupen';
const FINALS_URL = 'https://en.wikipedia.org/wiki/List_of_Svenska_Cupen_finals';

export const SWEDEN_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: SWEDEN_CUP_CODE,
  name: '瑞典杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '瑞典杯沿革、现行赛制和俱乐部次数', url: SWEDEN_CUP_URL },
    { label: '历届决赛、结果、场地及赛季外链', url: FINALS_URL },
    {
      label: 'RSSSF：70届决赛、重赛、两回合及前身杯赛分别列示',
      url: 'https://www.rsssf.org/tablesz/zwedcuphist.html'
    }
  ],
  notes: [
    '1941至2025-26共70个已授冠届次，关联库内21支获荣誉球队68冠65亚共133条、150.75分；7条库外名次留空，逐届保留原结果及来源，不自动关联球员奖杯。',
    '1952、1954-1966停办，1968、1991-92、2012无独立授冠届次；2026-27未完赛不录。1990-91与1991是两届独立赛事，同在1991年结束仍分别完整计分，不合并或折半。',
    '自然年与跨年赛季名称保留原口径，year取赛季结束年；重赛、两回合、加时和点球每届只记录一次冠亚军。',
    '早期Svenska Mästerskapet、Rosenska Pokalen、Svenska Fotbollpokalen、地区选拔队Svenska Fotbollsveckan、瑞典超级杯及女子杯赛独立，不并入。1948虽无顶级联赛球队参加，仍保留正式瑞典杯届次。',
    '采用国内一级杯赛及FINAL_ONLY，基础冠亚军3/1.5乘默认国家质量系数0.5，实际1.5/0.75分；不推定季殿军，不作频率、规模或冠军分摊。',
    '1979-80决赛加时比分维基总表记5-5、RSSSF记3-3，两者均确认马尔默点球4-3击败IK Brage；保留分歧，不影响冠亚军。未逐届核实总参赛数，quantity留空，不将现行96队套用于历史，也不填决赛两队。缺少逐季条目的届次使用决赛总表有效外链。'
  ]
};

export const SWEDEN_CUP_CLUBS: SeedClub[] = SWEDEN_HONOR_CLUBS;

export const SWEDEN_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  马尔默: [16, 7],
  IFK哥德堡: [8, 5],
  AIK索尔纳: [8, 8],
  北雪平: [6, 5],
  埃尔夫斯堡: [3, 3],
  哈尔姆斯塔德: [1, 0],
  卡尔马: [3, 3],
  赫根: [4, 2],
  斯莱普纳: [0, 1],
  尤尔加登: [5, 5],
  米亚尔比: [1, 1],
  天狼星: [0, 0],
  厄勒布鲁: [0, 2],
  代格福什: [1, 0],
  哥德堡盖斯: [1, 1],
  奥斯达: [1, 4],
  奥尔格里特: [1, 1],
  兰斯克鲁纳: [1, 4],
  桑德维肯: [0, 1],
  阿特维达堡: [2, 4],
  IFK斯德哥尔摩: [0, 0],
  赫尔辛堡: [5, 3],
  哈马比: [1, 5]
};

const CLUB_NAMES: Record<string, string> = SWEDEN_SOURCE_CLUB_NAMES;

// 赛季、来源时名冠军/亚军、决赛结果、决赛场地。仅关联库内球队。
const FINAL_ROWS: Array<[string, string, string, string, string]> = [
  ['1941', 'Helsingborgs IF', 'IK Sleipner', '3-1', 'Råsunda'],
  ['1942', 'GAIS', 'IF Elfsborg', '2-1', 'Råsunda'],
  ['1943', 'IFK Norrköping', 'AIK', '首场0-0，重赛5-2', 'Råsunda / Idrottsparken'],
  ['1944', 'Malmö FF', 'IFK Norrköping', '加时4-3', 'Råsunda'],
  ['1945', 'IFK Norrköping', 'Malmö FF', '4-1', 'Råsunda'],
  ['1946', 'Malmö FF', 'Åtvidabergs FF', '3-0', 'Råsunda'],
  ['1947', 'Malmö FF', 'AIK', '3-2', 'Råsunda'],
  ['1948', 'Råå IF', 'BK Kenty', '6-0', 'Olympia'],
  ['1949', 'AIK', 'Landskrona BoIS', '1-0', 'Råsunda'],
  ['1950', 'AIK', 'Helsingborgs IF', '3-2', 'Råsunda'],
  ['1951', 'Malmö FF', 'Djurgårdens IF', '2-1', 'Råsunda'],
  ['1953', 'Malmö FF', 'IFK Norrköping', '3-2', 'Råsunda'],
  ['1967', 'Malmö FF', 'IFK Norrköping', '2-0', 'Idrottsparken'],
  ['1968-69', 'IFK Norrköping', 'AIK', '1-0', 'Råsunda'],
  ['1969-70', 'Åtvidabergs FF', 'Sandvikens IF', '2-0', 'Studenternas IP'],
  ['1970-71', 'Åtvidabergs FF', 'Malmö FF', '3-2', 'Malmö Stadion'],
  [
    '1971-72',
    'Landskrona BoIS',
    'IFK Norrköping',
    '首场加时0-0，重赛3-2',
    'Idrottsparken / Landskrona IP'
  ],
  ['1972-73', 'Malmö FF', 'Åtvidabergs FF', '7-0', 'Stadsparksvallen'],
  ['1973-74', 'Malmö FF', 'Östers IF', '2-0', 'Örjans Vall'],
  ['1974-75', 'Malmö FF', 'Djurgårdens IF', '1-0', 'Malmö Stadion'],
  ['1975-76', 'AIK', 'Landskrona BoIS', '第一场1-1，第二场3-0', 'Landskrona IP / Råsunda'],
  ['1976-77', 'Östers IF', 'Hammarby IF', '1-0', 'Söderstadion'],
  ['1977-78', 'Malmö FF', 'Kalmar FF', '加时2-0', 'Strandängen'],
  ['1978-79', 'IFK Göteborg', 'Åtvidabergs FF', '6-1', 'Råsunda'],
  ['1979-80', 'Malmö FF', 'IK Brage', '加时战平，马尔默点球4-3获胜', 'Råsunda'],
  ['1980-81', 'Kalmar FF', 'IF Elfsborg', '4-0', 'Råsunda'],
  ['1981-82', 'IFK Göteborg', 'Östers IF', '3-2', 'Råsunda'],
  ['1982-83', 'IFK Göteborg', 'Hammarby IF', '1-0；RSSSF注明加时', 'Råsunda'],
  ['1983-84', 'Malmö FF', 'Landskrona BoIS', '1-0', 'Olympia'],
  ['1984-85', 'AIK', 'Östers IF', '加时1-1，点球3-2', 'Råsunda'],
  ['1985-86', 'Malmö FF', 'IFK Göteborg', '2-1', 'Råsunda'],
  ['1986-87', 'Kalmar FF', 'GAIS', '2-0', 'Råsunda'],
  ['1987-88', 'IFK Norrköping', 'Örebro SK', '3-1', 'Råsunda'],
  ['1988-89', 'Malmö FF', 'Djurgårdens IF', '3-0', 'Råsunda'],
  ['1989-90', 'Djurgårdens IF', 'BK Häcken', '3-0', 'Råsunda'],
  ['1990-91', 'IFK Norrköping', 'Östers IF', '4-1', 'Råsunda'],
  ['1991', 'IFK Göteborg', 'AIK', '加时3-2', 'Råsunda'],
  ['1992-93', 'Degerfors IF', 'Landskrona BoIS', '3-0', 'Ullevi'],
  ['1993-94', 'IFK Norrköping', 'Helsingborgs IF', '加时4-3', 'Ullevi'],
  ['1994-95', 'Halmstads BK', 'AIK', '3-1', 'Ullevi'],
  ['1995-96', 'AIK', 'Malmö FF', '加时1-0', 'Ullevi'],
  ['1996-97', 'AIK', 'IF Elfsborg', '2-1', 'Ryavallen'],
  ['1997-98', 'Helsingborgs IF', 'Örgryte IS', '两回合各1-1，点球3-0', 'Ullevi / Olympia'],
  ['1998-99', 'AIK', 'IFK Göteborg', '两回合1-0、0-0', 'Råsunda / Ullevi'],
  ['1999-00', 'Örgryte IS', 'AIK', '两回合2-0、0-1', 'Råsunda / Ullevi'],
  ['2000-01', 'IF Elfsborg', 'AIK', '加时1-1，点球9-8', 'Stadsparksvallen'],
  ['2002', 'Djurgårdens IF', 'AIK', '加时1-0', 'Råsunda'],
  ['2003', 'IF Elfsborg', 'Assyriska FF', '2-0', 'Råsunda'],
  ['2004', 'Djurgårdens IF', 'IFK Göteborg', '3-1', 'Råsunda'],
  ['2005', 'Djurgårdens IF', 'Åtvidabergs FF', '2-0', 'Råsunda'],
  ['2006', 'Helsingborgs IF', 'Gefle IF', '2-0', 'Råsunda'],
  ['2007', 'Kalmar FF', 'IFK Göteborg', '3-0', 'Fredriksskans'],
  ['2008', 'IFK Göteborg', 'Kalmar FF', '加时0-0，点球5-4', 'Fredriksskans'],
  ['2009', 'AIK', 'IFK Göteborg', '2-0', 'Råsunda'],
  ['2010', 'Helsingborgs IF', 'Hammarby IF', '1-0', 'Söderstadion'],
  ['2011', 'Helsingborgs IF', 'Kalmar FF', '3-1', 'Olympia'],
  ['2012-13', 'IFK Göteborg', 'Djurgårdens IF', '加时1-1，点球3-1', 'Nationalarenan'],
  ['2013-14', 'IF Elfsborg', 'Helsingborgs IF', '1-0', 'Nationalarenan'],
  ['2014-15', 'IFK Göteborg', 'Örebro SK', '2-1', 'Gamla Ullevi'],
  ['2015-16', 'BK Häcken', 'Malmö FF', '加时2-2，点球6-5', 'Swedbank Stadion'],
  ['2016-17', 'Östersunds FK', 'IFK Norrköping', '4-1', 'Jämtkraft Arena'],
  ['2017-18', 'Djurgårdens IF', 'Malmö FF', '3-0', 'Tele2 Arena'],
  ['2018-19', 'BK Häcken', 'AFC Eskilstuna', '3-0', 'Bravida Arena'],
  ['2019-20', 'IFK Göteborg', 'Malmö FF', '加时2-1', 'Gamla Ullevi'],
  ['2020-21', 'Hammarby IF', 'BK Häcken', '加时0-0，点球5-4', 'Tele2 Arena'],
  ['2021-22', 'Malmö FF', 'Hammarby IF', '加时0-0，点球4-3', 'Tele2 Arena'],
  ['2022-23', 'BK Häcken', 'Mjällby AIF', '4-1', 'Strandvallen'],
  ['2023-24', 'Malmö FF', 'Djurgårdens IF', '加时1-1，点球4-1', 'Eleda Stadion'],
  ['2024-25', 'BK Häcken', 'Malmö FF', '加时0-0，点球4-2', 'Eleda Stadion'],
  ['2025-26', 'Mjällby AIF', 'Hammarby IF', '2-1', 'Nationalarenan']
];

// 来自已读取的总表链接；缺失逐季条目时使用有效总表，不生成红链。
const SEASONS_WITH_PAGES = new Set([
  '1941',
  '1942',
  '1943',
  '1944',
  '1945',
  '1946',
  '1947',
  '1948',
  '1949',
  '1950',
  '1951',
  '1953',
  '1967',
  '1968-69',
  '1969-70',
  '1970-71',
  '1974-75',
  '1986-87',
  '1988-89',
  '1989-90',
  '1993-94',
  '1994-95',
  '1995-96',
  '1996-97',
  '1997-98',
  '2000-01',
  '2002',
  '2003',
  '2004',
  '2005',
  '2006',
  '2007',
  '2008',
  '2009',
  '2010',
  '2011',
  '2012-13',
  '2013-14',
  '2014-15',
  '2015-16',
  '2016-17',
  '2017-18',
  '2018-19',
  '2019-20',
  '2020-21',
  '2021-22',
  '2022-23',
  '2023-24',
  '2024-25',
  '2025-26'
]);
const existingNames = new Set(SWEDEN_CUP_CLUBS.map((club) => club.name));
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const SWEDEN_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, winner, runnerUp, result, venue]) => {
    const start = Number(season.slice(0, 4));
    const sourceNames = [winner, runnerUp];
    const names = sourceNames.map((name) => CLUB_NAMES[name] ?? name);
    const missing = names.flatMap((name, i) =>
      existingNames.has(name) ? [] : [`${labels[i]}${name}`]
    );
    return {
      competitionCode: SWEDEN_CUP_CODE,
      name: season,
      season,
      year: season.includes('-') ? start + 1 : start,
      quantity: null,
      host: venue,
      externalUrl: SEASONS_WITH_PAGES.has(season)
        ? `https://en.wikipedia.org/wiki/${season.replace('-', '%E2%80%93')}_Svenska_Cupen`
        : FINALS_URL,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        `冠军${names[0]}，亚军${names[1]}；决赛${result}。`,
        `来源时名：${winner} / ${runnerUp}。`,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        ['1943', '1971-72', '1975-76', '1997-98', '1998-99', '1999-00'].includes(season)
          ? '决赛含两场比赛，每届只记录一次冠亚军。'
          : null,
        ['1990-91', '1991'].includes(season)
          ? '1990-91与1991为两届独立赛事，虽均在1991年结束，仍分别完整计分。'
          : null,
        season === '1948'
          ? '本届无顶级联赛球队参加，仍为正式瑞典杯；两支决赛球队均来自次级联赛。'
          : null,
        season === '1979-80'
          ? '比分分歧：维基决赛总表记加时5-5，RSSSF记加时3-3；两者均确认马尔默点球4-3获胜，冠亚军一致。'
          : null,
        season === '1941' || season === '1950'
          ? 'Hälsingborgs IF为赫尔辛堡历史拼写，归同一实体。'
          : null
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((clubName, i) =>
        existingNames.has(clubName)
          ? [
              {
                placement: placements[i],
                clubName,
                remark: `决赛${labels[i]}；来源时名${sourceNames[i]}。`
              }
            ]
          : []
      )
    };
  }
);
