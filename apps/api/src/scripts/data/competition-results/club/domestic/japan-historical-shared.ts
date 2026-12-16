import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';

// 仅列已核对 UID 的现有实体，不以相同企业名、城市名推定继承关系。
export const JAPAN_HISTORICAL_CLUBS: SeedClub[] = [
  { uid: '1188', name: '磐田喜悦' },
  { uid: '107313', name: 'FC东京' },
  { uid: '1198', name: '横滨水手' },
  { uid: '106844', name: '神户胜利船' },
  { uid: '1191', name: '名古屋鲸鱼' },
  { uid: '1196', name: '东京绿茵' },
  { uid: '1184', name: '湘南比马' },
  { uid: '1185', name: '大阪樱花' },
  { uid: '1186', name: '大阪钢巴' },
  { uid: '1195', name: '浦和红钻' },
  { uid: '107285', name: '北海道札幌冈萨多' },
  { uid: '1192', name: '京都不死鸟' },
  { uid: '1197', name: '横滨飞翼' },
  { uid: '1187', name: '千叶市原' },
  { uid: '1183', name: '福冈黄蜂' },
  { uid: '107314', name: '甲府风林' },
  { uid: '1189', name: '鹿岛鹿角' },
  { uid: '1193', name: '广岛三箭' },
  { uid: '1190', name: '柏太阳神' },
  { uid: '117296', name: '川崎前锋' }
];

const aliases: Record<string, string> = {
  'Toyo Industries': '广岛三箭',
  東洋工業: '广岛三箭',
  マツダ: '广岛三箭',
  'Furukawa Electric': '千叶市原',
  古河電工: '千叶市原',
  'Mitsubishi Heavy Industries': '浦和红钻',
  三菱重工: '浦和红钻',
  'Yanmar Diesel': '大阪樱花',
  ヤンマー: '大阪樱花',
  'Hitachi SC': '柏太阳神',
  日立製作所: '柏太阳神',
  'Fujita Industries': '湘南比马',
  フジタ工業: '湘南比马',
  フジタ: '湘南比马',
  'Yomiuri SC': '东京绿茵',
  読売クラブ: '东京绿茵',
  'Nissan Motors': '横滨水手',
  日産自動車: '横滨水手',
  'Yamaha Motors': '磐田喜悦',
  ヤマハ発動機: '磐田喜悦',
  ヤマハ: '磐田喜悦',
  'ANA SC': '横滨飞翼',
  全日空横浜: '横滨飞翼',
  全日空クラブ: '横滨飞翼',
  トヨタ自工: '名古屋鲸鱼',
  トヨタ自動車: '名古屋鲸鱼',
  富士通: '川崎前锋',
  住友金属: '鹿岛鹿角',
  東芝堀川町: '北海道札幌冈萨多',
  東芝: '北海道札幌冈萨多',
  松下電器: '大阪钢巴',
  甲府クラブ: '甲府风林',
  京都紫光クラブ: '京都不死鸟',
  Yamaha: '磐田喜悦',
  Hitachi: '柏太阳神',
  Fujita: '湘南比马',
  Toshiba: '北海道札幌冈萨多',
  'Jubilo Iwata': '磐田喜悦',
  'Cerezo Osaka': '大阪樱花',
  'Kashiwa Reysol': '柏太阳神',
  'Fujieda Blux': '福冈黄蜂',
  'Fukuoka Blux': '福冈黄蜂',
  'Kyoto Purple Sanga': '京都不死鸟',
  'Tokyo Gas': 'FC东京',
  'Vissel Kobe': '神户胜利船',
  'Consadole Sapporo': '北海道札幌冈萨多',
  'Kawasaki Frontale': '川崎前锋'
};

const knownNames = new Set(JAPAN_HISTORICAL_CLUBS.map((club) => club.name));
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];

export type JapanHistoricalRow = [
  season: string,
  champion: string,
  runnerUp: string,
  thirdPlace?: string
];

export function buildJapanHistoricalPatches(options: {
  code: string;
  rows: JapanHistoricalRow[];
  cup?: boolean;
  sourceFor: (season: string) => string;
  quantityFor?: (season: string) => number;
  notes?: Record<string, string>;
}): SeedCompetitionPatch[] {
  return options.rows.map(([season, champion, runnerUp, thirdPlace]) => {
    const names = [champion, runnerUp, ...(thirdPlace ? [thirdPlace] : [])];
    const champions = champion.split('|');
    const year = season.includes('-')
      ? Number(season.slice(0, 2) + season.slice(-2))
      : Number(season);
    const missing: string[] = [];
    const standings = names.flatMap((namesAtPlacement, index) =>
      namesAtPlacement
        .split('|')
        .filter(Boolean)
        .flatMap((sourceName, order, all) => {
          const clubName = aliases[sourceName] ?? sourceName;
          if (!knownNames.has(clubName)) {
            missing.push(`${labels[index]}${sourceName}`);
            return [];
          }
          return [
            {
              placement: placements[index],
              clubName,
              standingOrder: all.length > 1 ? order + 1 : 0,
              remark: `来源时名：${sourceName}。${all.length > 1 ? '并列冠军。' : ''}`
            }
          ];
        })
    );
    return {
      competitionCode: options.code,
      name: season,
      season,
      year,
      host: '日本',
      quantity: options.quantityFor?.(season) ?? null,
      externalUrl: options.sourceFor(season),
      standingMode: options.cup
        ? CompetitionEditionStandingMode.FINAL_ONLY
        : CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championShare: champions.length > 1 ? champions.length : null,
      championGroupKey: null,
      remark: [
        names.map((name, i) => `${labels[i]}${name.replaceAll('|', '、') || '未授予'}`).join('，') +
          '。',
        missing.length ? `库外名次留空：${missing.join('、')}；不新增球队。` : null,
        options.notes?.[season],
        options.cup
          ? '只录最终冠亚军，不将四强推定为季军。'
          : '按年度最终前三录入，阶段榜及升级资格不替代最终排名。'
      ]
        .filter(Boolean)
        .join(' '),
      standings
    };
  });
}

export function historicalClubsFor(patches: SeedCompetitionPatch[]) {
  const names = new Set(patches.flatMap((patch) => patch.standings.map((row) => row.clubName)));
  return JAPAN_HISTORICAL_CLUBS.filter((club) => names.has(club.name));
}

export function jslSourceFor(season: string) {
  const title =
    season.includes('-') && season !== '1985-86'
      ? `${season.slice(0, 4)}年-${season.slice(0, 2)}${season.slice(-2)}年のJSL`
      : `${season.slice(0, 4)}年のJSL`;
  return `https://ja.wikipedia.org/wiki/${encodeURIComponent(title)}`;
}
