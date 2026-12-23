import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import { AUSTRIA_TOP_FLIGHT_ROWS } from './austria-top-flight-rows.js';

export const AUSTRIA_LINZ_HISTORY_REMARK =
  '按用户确认的项目历史合并口径，UID137962统一统计老FC林茨（1946-1997，曾用名SV Eisen und Stahl、SK VÖEST Linz、SK VOEST Linz、FC Stahl Linz、FC Linz）与1997年成立的蓝白林茨的荣誉；这是资料库统计约定，不表示两者为同一法律实体或官方荣誉继承。老队时期逐届注明时名，不并入LASK或2013年新成立钢铁林茨的独立比赛成绩。';

const existingClubs: SeedClub[] = [
  { uid: '152', name: '奥地利维也纳' },
  { uid: '155', name: '维也纳快速' },
  { uid: '158', name: '萨尔茨堡红牛' },
  { uid: '16046867', name: '奥地利萨尔茨堡' },
  { uid: '137962', name: '蓝白林茨' },
  { uid: '156', name: '格拉茨风暴' },
  { uid: '154', name: '林茨竞技' },
  { uid: '16034828', name: '沃尔夫斯贝格' },
  { uid: '137947', name: '弗洛里茨多夫' },
  { uid: '137973', name: '阿尔特阿赫' },
  { uid: '159', name: '里德' },
  { uid: '16309710', name: '格拉茨AK' },
  { uid: '101154', name: '第一维也纳' }
];

const aliases: Record<string, string> = {
  'SK Rapid': '维也纳快速',
  'SK Rapid Wien': '维也纳快速',
  'SV Amateure': '奥地利维也纳',
  'FK Austria': '奥地利维也纳',
  'FK Austria Wien': '奥地利维也纳',
  'FK Austria/WAC': '奥地利维也纳',
  'SV Austria Salzburg': '奥地利萨尔茨堡',
  'RB Salzburg': '萨尔茨堡红牛',
  'VÖEST Linz': '蓝白林茨',
  'VOEST Linz': '蓝白林茨',
  'SK Sturm Graz': '格拉茨风暴',
  'Linzer ASK': '林茨竞技',
  'LASK Linz': '林茨竞技',
  'Wolfsberger AC': '沃尔夫斯贝格',
  'Floridsdorfer AC': '弗洛里茨多夫',
  'SC Rheindorf Altach': '阿尔特阿赫',
  'SV Ried': '里德',
  'Grazer AK': '格拉茨AK',
  'First Vienna FC': '第一维也纳'
};

export function buildAustriaTopFlightData(code: string, modern: boolean) {
  const rows = AUSTRIA_TOP_FLIGHT_ROWS.filter(
    (row) => Number(row[0].slice(0, 4)) >= 1974 === modern
  );
  const placements = [
    CompetitionStandingPlacement.CHAMPION,
    CompetitionStandingPlacement.RUNNER_UP,
    CompetitionStandingPlacement.THIRD_PLACE
  ];
  const labels = ['冠军', '亚军', '季军'];
  const patches: SeedCompetitionPatch[] = rows.map(
    ([season, champion, runnerUp, thirdPlace, sourceUrl]) => {
      const names = [champion, runnerUp, thirdPlace];
      const missing = names.flatMap((name, index) =>
        aliases[name] ? [] : [`${labels[index]}${name}`]
      );
      const standings = names.flatMap((sourceName, index) => {
        const clubName = aliases[sourceName];
        if (!clubName) return [];
        return [
          {
            placement: placements[index],
            clubName,
            remark:
              clubName === '蓝白林茨'
                ? `时名${sourceName}，为老FC林茨时期；按用户确认的历史合并口径关联蓝白林茨UID137962，非同一法律实体或官方继承认定。`
                : `来源时名：${sourceName}。${season === '1940-41' && index === 0 ? '本届东部边区冠军保留历史荣誉及次数，仅展示不计分；同赛季1941德国全国冠军正常计分，避免上下级晋级体系重复计分。' : ''}`
          }
        ];
      });
      return {
        competitionCode: code,
        name: season,
        season,
        year: Number(season.slice(0, 4)) + 1,
        standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
        championShare: null,
        championGroupKey: null,
        externalUrl: sourceUrl,
        remark: [
          names
            .map((name, index) => `${labels[index]}${aliases[name] ?? name}（时名${name}）`)
            .join('，') + '。',
          missing.length ? `未入库球队对应名次留空：${missing.join('、')}。` : null,
          names.some((name) => aliases[name] === '蓝白林茨') ? AUSTRIA_LINZ_HISTORY_REMARK : null,
          Number(season.slice(0, 4)) >= 1938 && Number(season.slice(0, 4)) <= 1943
            ? '德奥合并时期地区联赛，沿用奥地利通行历史冠军统计；与德国全国锦标赛头衔分别记录。'
            : null,
          season === '1990-91' || Number(season.slice(0, 4)) >= 2018
            ? '采用赛季最终争冠组排名，不采用秋季或常规赛名次；赛季只有一个联赛冠军，不作折半。'
            : null
        ]
          .filter(Boolean)
          .join(' '),
        standings
      };
    }
  );
  const names = new Set(
    patches.flatMap((patch) => patch.standings.map((standing) => standing.clubName))
  );
  return { patches, clubs: existingClubs.filter((club) => names.has(club.name)) };
}

export function austriaTopFlightMetadata(code: string, name: string): CompetitionDataMetadata {
  return {
    competitionCode: code,
    name,
    dataKind: 'competition-patches',
    target: 'club',
    scope: 'domestic',
    lastVerifiedAt: '2026-12-18',
    sources: [
      {
        label: '奥地利职业联赛官方历史：1911起、1974改制',
        url: 'https://www.oefbl.at/de/geschichte'
      },
      {
        label: 'RSSSF：1911-1998最终积分榜，各阶段严格区分',
        url: 'https://www.rsssf.org/tableso/oosthist.html'
      },
      {
        label: 'RSSSF：历届冠军及后续年度最终积分榜入口',
        url: 'https://www.rsssf.org/tableso/oostchamp.html'
      },
      { label: '老FC林茨历史与荣誉', url: 'https://en.wikipedia.org/wiki/FC_Stahl_Linz_(2013)' },
      { label: '1997成立的蓝白林茨', url: 'https://en.wikipedia.org/wiki/FC_Blau-Wei%C3%9F_Linz' }
    ],
    notes: [
      '两个国内一级联赛阶段：1911-12至1973-74锦标赛，1974-75起Bundesliga。1944-45中止、未授冠军，不录中途排名；2026-27尚未完赛不录。',
      '只关联已核对UID的库内球队，库外名次保留来源时名而不创建球队；不自动关联球员，不创建奥地利杯、二级或地区联赛。',
      code === 'AUSTRIA_BUNDESLIGA'
        ? '现行阶段52届，关联库内十一队132条冠亚季荣誉；已补格拉茨风暴、林茨竞技、沃尔夫斯贝格、阿尔特阿赫、里德、格拉茨AK。'
        : '历史阶段62届，关联库内九队115条冠亚季荣誉；已补格拉茨风暴、林茨竞技、弗洛里茨多夫、格拉茨AK、第一维也纳。',
      AUSTRIA_LINZ_HISTORY_REMARK,
      '萨尔茨堡沿用库内既有历史实体分段：2005年前SV Austria Salzburg关联UID16046867，红牛时期关联UID158；不迁移既有欧联和中欧杯名次，不由相似队名新增继承关系。',
      '按最终积分榜或最终争冠组录前三；基础8/3.2/2乘奥地利默认系数0.5后为4/1.6/1分，不因春秋阶段或常规赛积分折半再折减荣誉分。'
    ]
  };
}
