import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedEdition, SeedStanding } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

type CopaInteramericanaResult = SeedEdition & {
  legacyYear: number;
  playedYear: number;
  champion?: string;
  runnerUp?: string;
  rawChampion: string;
  rawRunnerUp: string;
};

type RawCopaInteramericanaResult = {
  year: number;
  legacyYear: number;
  playedYear: number;
  note?: string;
  champion?: string;
  runnerUp?: string;
  rawChampion: string;
  rawRunnerUp: string;
};

export const COPA_INTERAMERICANA_METADATA: CompetitionDataMetadata = {
  competitionCode: 'COPA_INTERAMERICANA',
  name: '美洲洲际杯',
  dataKind: 'competition-results',
  target: 'club',
  scope: 'global',
  sources: [
    {
      label: 'Copa Interamericana - Wikipedia',
      url: 'https://en.wikipedia.org/wiki/Copa_Interamericana',
      remark: '用于核对赛事基础资料、实际举办年份和历届决赛对阵。'
    },
    {
      label: 'Copa Interamericana - RSSSF',
      url: 'https://www.rsssf.org/tablesi/intam.html',
      remark: '用于交叉核对历届冠军、亚军和部分跨年举办口径。'
    }
  ],
  lastVerifiedAt: '2026-12-02',
  notes: [
    '按RSSSF所属届次归档1968至1998共18届，实际比赛年份单独保留在playedYear和备注，不与届次混用。legacyYear仅用于原有混合年份数据的保留ID迁移。',
    '库内22队18冠14亚共32条；1974穆尼斯帕尔、1979 FAS、1985国防军、1994卡塔吉内斯未入库，亚军留空。',
    '西班牙竞技Atlético Español按已确认的历史映射关联内卡萨UID1258，注明时名；洪都拉斯奥林匹亚体育与巴拉圭亚松森奥林匹亚分别关联。',
    '1993、1995届南美参赛队为解放者杯亚军替补；1979奥林匹亚对墨西哥美洲的非官方系列赛不录。',
    '赛事为南美解放者杯冠军与中北美冠军杯冠军之间的跨足联俱乐部赛事，按俱乐部国际四级杯赛处理。',
    '只录入冠军和亚军；应用户要求，standings 只保留本数据库已存在的俱乐部，不自动创建缺失参赛队。',
    'shortName 留空，后续以数据库人工维护为准。'
  ]
};

export const COPA_INTERAMERICANA_REQUIRED_CLUBS: SeedClub[] = [
  {
    uid: '85',
    name: '拉普拉塔大学生',
    countryName: '阿根廷',
    confederationCode: 'CONMEBOL'
  },
  { uid: '1921', name: '乌拉圭国民', countryName: '乌拉圭', confederationCode: 'CONMEBOL' },
  { uid: '1254', name: '蓝十字', countryName: '墨西哥', confederationCode: 'CONCACAF' },
  { uid: '89', name: '独立竞技', countryName: '阿根廷', confederationCode: 'CONMEBOL' },
  { uid: '1253', name: '墨西哥美洲', countryName: '墨西哥', confederationCode: 'CONCACAF' },
  { uid: '82', name: '博卡青年', countryName: '阿根廷', confederationCode: 'CONMEBOL' },
  {
    uid: '102924',
    name: '亚松森奥林匹亚',
    countryName: '巴拉圭',
    confederationCode: 'CONMEBOL'
  },
  { uid: '78', name: '阿根廷青年人', countryName: '阿根廷', confederationCode: 'CONMEBOL' },
  { uid: '94', name: '河床竞技', countryName: '阿根廷', confederationCode: 'CONMEBOL' },
  {
    uid: '1200885',
    name: '阿拉胡埃拉人',
    countryName: '哥斯达黎加',
    confederationCode: 'CONCACAF'
  },
  {
    uid: '427',
    name: '国民竞技',
    countryName: '哥伦比亚',
    confederationCode: 'CONMEBOL'
  },
  { uid: '399', name: '科洛科洛', countryName: '智利', confederationCode: 'CONMEBOL' },
  { uid: '136007', name: '普埃布拉', countryName: '墨西哥', confederationCode: 'CONCACAF' },
  { uid: '403', name: '天主教大学', countryName: '智利', confederationCode: 'CONMEBOL' },
  {
    uid: '102367',
    name: '萨普里萨',
    countryName: '哥斯达黎加',
    confederationCode: 'CONCACAF'
  },
  { uid: '98', name: '萨斯菲尔德', countryName: '阿根廷', confederationCode: 'CONMEBOL' },
  { uid: '1913', name: '华盛顿联', countryName: '美国', confederationCode: 'CONCACAF' },
  {
    uid: '339',
    name: '瓦斯科达伽马',
    countryName: '巴西',
    confederationCode: 'CONMEBOL'
  },
  { uid: '102355', name: '托卢卡体育', countryName: '墨西哥', confederationCode: 'CONCACAF' },
  { uid: '102369', name: '奥林匹亚体育', countryName: '洪都拉斯', confederationCode: 'CONCACAF' },
  { uid: '1260', name: '墨西哥美洲狮', countryName: '墨西哥', confederationCode: 'CONCACAF' },
  { uid: '1258', name: '内卡萨', countryName: '墨西哥', confederationCode: 'CONCACAF' }
];

const RAW_COPA_INTERAMERICANA_RESULTS: RawCopaInteramericanaResult[] = [
  {
    year: 1968,
    legacyYear: 1969,
    playedYear: 1969,
    champion: '拉普拉塔大学生',
    runnerUp: '托卢卡体育',
    rawChampion: 'Estudiantes',
    rawRunnerUp: 'Deportivo Toluca'
  },
  {
    year: 1971,
    legacyYear: 1971,
    playedYear: 1972,
    champion: '乌拉圭国民',
    runnerUp: '蓝十字',
    rawChampion: 'Nacional',
    rawRunnerUp: 'Cruz Azul'
  },
  {
    year: 1972,
    legacyYear: 1973,
    playedYear: 1973,
    champion: '独立竞技',
    runnerUp: '奥林匹亚体育',
    rawChampion: 'Independiente',
    rawRunnerUp: 'Olimpia (Honduras)'
  },
  {
    year: 1974,
    legacyYear: 1974,
    playedYear: 1974,
    champion: '独立竞技',
    rawChampion: 'Independiente',
    rawRunnerUp: 'Municipal'
  },
  {
    year: 1975,
    legacyYear: 1976,
    playedYear: 1976,
    champion: '独立竞技',
    runnerUp: '内卡萨',
    note: '亚军当时名为西班牙竞技（Atlético Español），按已确认历史映射归入内卡萨。',
    rawChampion: 'Independiente',
    rawRunnerUp: 'Atletico Espanol'
  },
  {
    year: 1977,
    legacyYear: 1978,
    playedYear: 1978,
    champion: '墨西哥美洲',
    runnerUp: '博卡青年',
    rawChampion: 'America',
    rawRunnerUp: 'Boca Juniors'
  },
  {
    year: 1979,
    legacyYear: 1979,
    playedYear: 1980,
    champion: '亚松森奥林匹亚',
    rawChampion: 'Olimpia (Paraguay)',
    rawRunnerUp: 'FAS'
  },
  {
    year: 1980,
    legacyYear: 1981,
    playedYear: 1981,
    champion: '墨西哥美洲狮',
    runnerUp: '乌拉圭国民',
    rawChampion: 'UNAM',
    rawRunnerUp: 'Nacional'
  },
  {
    year: 1985,
    legacyYear: 1986,
    playedYear: 1986,
    champion: '阿根廷青年人',
    rawChampion: 'Argentinos Juniors',
    rawRunnerUp: 'Defence Force'
  },
  {
    year: 1986,
    legacyYear: 1987,
    playedYear: 1987,
    champion: '河床竞技',
    runnerUp: '阿拉胡埃拉人',
    rawChampion: 'River Plate',
    rawRunnerUp: 'Alajuelense'
  },
  {
    year: 1988,
    legacyYear: 1989,
    playedYear: 1989,
    champion: '乌拉圭国民',
    runnerUp: '奥林匹亚体育',
    rawChampion: 'Nacional',
    rawRunnerUp: 'Olimpia (Honduras)'
  },
  {
    year: 1989,
    legacyYear: 1990,
    playedYear: 1990,
    champion: '国民竞技',
    runnerUp: '墨西哥美洲狮',
    rawChampion: 'Atletico Nacional',
    rawRunnerUp: 'UNAM'
  },
  {
    year: 1990,
    legacyYear: 1991,
    playedYear: 1991,
    champion: '墨西哥美洲',
    runnerUp: '亚松森奥林匹亚',
    rawChampion: 'America',
    rawRunnerUp: 'Olimpia (Paraguay)'
  },
  {
    year: 1991,
    legacyYear: 1992,
    playedYear: 1992,
    champion: '科洛科洛',
    runnerUp: '普埃布拉',
    rawChampion: 'Colo-Colo',
    rawRunnerUp: 'Puebla'
  },
  {
    year: 1993,
    legacyYear: 1994,
    playedYear: 1994,
    note: '圣保罗未参赛，由1993年解放者杯亚军天主教大学替补参加。',
    champion: '天主教大学',
    runnerUp: '萨普里萨',
    rawChampion: 'Universidad Catolica',
    rawRunnerUp: 'Saprissa'
  },
  {
    year: 1994,
    legacyYear: 1996,
    playedYear: 1996,
    champion: '萨斯菲尔德',
    rawChampion: 'Velez Sarsfield',
    rawRunnerUp: 'Cartagines'
  },
  {
    year: 1995,
    legacyYear: 1997,
    playedYear: 1997,
    note: '格雷米奥未参赛，由1995年解放者杯亚军国民竞技替补参加。',
    champion: '国民竞技',
    runnerUp: '萨普里萨',
    rawChampion: 'Atletico Nacional',
    rawRunnerUp: 'Saprissa'
  },
  {
    year: 1998,
    legacyYear: 1998,
    playedYear: 1998,
    champion: '华盛顿联',
    runnerUp: '瓦斯科达伽马',
    rawChampion: 'D.C. United',
    rawRunnerUp: 'Vasco da Gama'
  }
];

export const COPA_INTERAMERICANA_RESULTS: CopaInteramericanaResult[] =
  RAW_COPA_INTERAMERICANA_RESULTS.map((result) => ({
    ...result,
    name: `${result.year}年`,
    season: String(result.year),
    externalUrl: `https://www.rsssf.org/tablesi/intam${String(result.year).slice(-2)}.html${result.year === 1979 ? '#off' : ''}`,
    host: '美洲洲际杯决赛',
    quantity: 2,
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    remark: [
      `所属届次${result.year}，实际于${result.playedYear}年举行。`,
      `${result.rawChampion} 击败 ${result.rawRunnerUp} 夺冠。`,
      !result.runnerUp ? `库外亚军${result.rawRunnerUp}暂不关联。` : null,
      result.note
    ]
      .filter(Boolean)
      .join(' ')
  }));

export function buildCopaInteramericanaStandings(result: CopaInteramericanaResult): SeedStanding[] {
  const standings: SeedStanding[] = [];

  if (result.champion) {
    standings.push({
      placement: CompetitionStandingPlacement.CHAMPION,
      clubName: result.champion,
      remark: result.rawChampion
    });
  }

  if (result.runnerUp) {
    standings.push({
      placement: CompetitionStandingPlacement.RUNNER_UP,
      clubName: result.runnerUp,
      remark: result.rawRunnerUp
    });
  }

  return standings;
}

type ExistingInteramericanaEdition = {
  id: string;
  name: string;
  standings: Array<{
    placement: CompetitionStandingPlacement;
    standingOrder: number;
    club: { uid: string | null } | null;
  }>;
};

export function planCopaInteramericanaEditionMigration(editions: ExistingInteramericanaEdition[]) {
  const assignedIds = new Set<string>();
  const plans = COPA_INTERAMERICANA_RESULTS.flatMap((result) => {
    const expected = buildCopaInteramericanaStandings(result).map((standing) => ({
      placement: standing.placement,
      uid: COPA_INTERAMERICANA_REQUIRED_CLUBS.find((club) => club.name === standing.clubName)!.uid
    }));
    const candidates = editions.filter(
      (edition) =>
        [result.name, `${result.legacyYear}年`].includes(edition.name) &&
        edition.standings.length > 0 &&
        edition.standings.every(
          (standing) =>
            standing.standingOrder === 0 &&
            expected.some(
              (item) => item.placement === standing.placement && item.uid === standing.club?.uid
            )
        )
    );
    if (candidates.length > 1 || (candidates[0] && assignedIds.has(candidates[0].id))) {
      throw new Error(`美洲洲际杯${result.year}届存在重复或歧义记录，停止迁移。`);
    }
    if (!candidates.length) return [];
    const edition = candidates[0];
    assignedIds.add(edition.id);
    return [{ id: edition.id, fromName: edition.name, toName: result.name! }];
  });
  if (editions.some((edition) => !assignedIds.has(edition.id))) {
    throw new Error('美洲洲际杯存在无法对应冠亚军身份的届次，停止迁移。');
  }
  return plans;
}
