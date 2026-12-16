import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import {
  buildJapanHistoricalPatches,
  historicalClubsFor,
  jslSourceFor,
  type JapanHistoricalRow
} from './japan-historical-shared.js';

export const JAPAN_JSL_DIVISION_1_CODE = 'JAPAN_JSL_DIVISION_1';
export const JAPAN_JSL_DIVISION_1_URL = 'https://en.wikipedia.org/wiki/Japan_Soccer_League';
export const JAPAN_JSL_DIVISION_1_METADATA: CompetitionDataMetadata = {
  competitionCode: JAPAN_JSL_DIVISION_1_CODE,
  name: '日本足球甲级联赛（JSL）',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-16',
  sources: [
    { label: 'JSL沿革与前身俱乐部', url: JAPAN_JSL_DIVISION_1_URL },
    {
      label: '逐届最终前三与跨年赛季',
      url: 'https://en.wikipedia.org/wiki/List_of_Japanese_football_champions'
    },
    {
      label: '日文逐年榜，引用日本サッカーリーグ全史',
      url: 'https://ja.wikipedia.org/wiki/日本サッカーリーグ'
    },
    {
      label: 'RSSSF历史最终榜辅助核对；1982存在球队错位，采用日文逐年榜',
      url: 'https://www.rsssf.org/tablesj/japhist.html'
    },
    {
      label: '柏太阳神官方前身历史',
      url: 'https://www.reysol.co.jp/club/history/chronology/1995.php'
    }
  ],
  notes: [
    '1965至1991-92共27季，旧JSL全国顶级联赛独立建档，不混入1993起现代J1。1965-1971未分级时期同属本赛事。',
    '仅关联当前库内俱乐部，冠军、亚军、季军均按年度最终排名；库外名称保留备注，dataComplete=false，不新增球队、不自动给球员关联奖杯。',
    '1985年赛季跨年至1986年结束，英文资料写1985-86，日文官方届名为1985；统一保存1985-86并注明，不重复建1985届。',
    '1982最终前三为三菱、洋马、古河，日立第六；RSSSF汇总表部分球队名称错位，不采用其错误映射。',
    '三菱归浦和、古河归千叶、洋马归大阪樱花、东洋/马自达归广岛、读卖归东京绿茵、日产归水手、全日空归飞翼、雅马哈归磐田、藤田归湘南、日立归柏。',
    'CLUB_DOMESTIC_LEVEL_1_LEAGUE，日本系数0.5后普通冠亚季军4/1.6/1分；不作频率、规模或冠军分摊。'
  ]
};

export const JAPAN_JSL_DIVISION_1_ROWS: JapanHistoricalRow[] = [
  ['1965', 'Toyo Industries', 'Yawata Steel', 'Furukawa Electric'],
  ['1966', 'Toyo Industries', 'Yawata Steel', 'Furukawa Electric'],
  ['1967', 'Toyo Industries', 'Furukawa Electric', 'Mitsubishi Heavy Industries'],
  ['1968', 'Toyo Industries', 'Yanmar Diesel', 'Mitsubishi Heavy Industries'],
  ['1969', 'Mitsubishi Heavy Industries', 'Toyo Industries', 'Yawata Steel'],
  ['1970', 'Toyo Industries', 'Mitsubishi Heavy Industries', 'Hitachi SC'],
  ['1971', 'Yanmar Diesel', 'Mitsubishi Heavy Industries', 'Nippon Steel'],
  ['1972', 'Hitachi SC', 'Yanmar Diesel', 'Toyo Industries'],
  ['1973', 'Mitsubishi Heavy Industries', 'Hitachi SC', 'Yanmar Diesel'],
  ['1974', 'Yanmar Diesel', 'Mitsubishi Heavy Industries', 'Hitachi SC'],
  ['1975', 'Yanmar Diesel', 'Mitsubishi Heavy Industries', 'Hitachi SC'],
  ['1976', 'Furukawa Electric', 'Mitsubishi Heavy Industries', 'Fujita Industries'],
  ['1977', 'Fujita Industries', 'Mitsubishi Heavy Industries', 'Hitachi SC'],
  ['1978', 'Mitsubishi Heavy Industries', 'Yanmar Diesel', 'Fujita Industries'],
  ['1979', 'Fujita Industries', 'Yomiuri SC', 'Hitachi SC'],
  ['1980', 'Yanmar Diesel', 'Fujita Industries', 'Furukawa Electric'],
  ['1981', 'Fujita Industries', 'Yomiuri SC', 'Mitsubishi Heavy Industries'],
  ['1982', 'Mitsubishi Heavy Industries', 'Yanmar Diesel', 'Furukawa Electric'],
  ['1983', 'Yomiuri SC', 'Nissan Motors', 'Fujita Industries'],
  ['1984', 'Yomiuri SC', 'Nissan Motors', 'Yamaha Motors'],
  ['1985-86', 'Furukawa Electric', 'NKK SC', 'Honda Motors'],
  ['1986-87', 'Yomiuri SC', 'NKK SC', 'Mitsubishi Heavy Industries'],
  ['1987-88', 'Yamaha Motors', 'NKK SC', 'Mitsubishi Heavy Industries'],
  ['1988-89', 'Nissan Motors', 'ANA SC', 'Yamaha Motors'],
  ['1989-90', 'Nissan Motors', 'Yomiuri SC', 'ANA SC'],
  ['1990-91', 'Yomiuri SC', 'Nissan Motors', 'Honda Motors'],
  ['1991-92', 'Yomiuri SC', 'Nissan Motors', 'Yamaha Motors']
];
export const JAPAN_JSL_DIVISION_1_PATCHES = buildJapanHistoricalPatches({
  code: JAPAN_JSL_DIVISION_1_CODE,
  rows: JAPAN_JSL_DIVISION_1_ROWS,
  sourceFor: jslSourceFor,
  quantityFor: (season) =>
    Number(season.slice(0, 4)) <= 1972 ? 8 : Number(season.slice(0, 4)) <= 1984 ? 10 : 12,
  notes: {
    '1982': '日立最终第六，不是亚军；RSSSF汇总表名称错位，采用日文逐年积分榜。',
    '1985-86':
      '日文原届名1985，实际1985-09-06至1986-03-26；英文作1985-86，统一此赛季，不另建1985届。'
  }
});
export const JAPAN_JSL_DIVISION_1_CLUBS = historicalClubsFor(JAPAN_JSL_DIVISION_1_PATCHES);
