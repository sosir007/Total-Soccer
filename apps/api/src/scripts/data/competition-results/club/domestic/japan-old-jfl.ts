import type { CompetitionDataMetadata } from '../../../competition-metadata.js';
import {
  buildJapanHistoricalPatches,
  historicalClubsFor,
  type JapanHistoricalRow
} from './japan-historical-shared.js';

export const JAPAN_OLD_JFL_CODE = 'JAPAN_OLD_JFL';
export const JAPAN_OLD_JFL_URL =
  'https://en.wikipedia.org/wiki/Japan_Football_League_(1992%E2%80%931998)';
export const JAPAN_OLD_JFL_METADATA: CompetitionDataMetadata = {
  competitionCode: JAPAN_OLD_JFL_CODE,
  name: '日本足球联赛（旧JFL）',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-16',
  sources: [
    { label: '旧JFL沿革，1992-93两级、1994起单级', url: JAPAN_OLD_JFL_URL },
    ...Array.from({ length: 7 }, (_, i) => ({
      label: `RSSSF ${1992 + i}旧JFL最终积分榜`,
      url: `https://www.rsssf.org/tablesj/jap${92 + i}.html`
    }))
  ],
  notes: [
    '1992-1998共7季，1992-1993只录全国第二级的JFL Division 1；其Division 2当时属全国第三级，不能套用本赛事二级规则。1994-1998单级仍为全国第二级。',
    '与旧JSL二级、现代J2和1999起新JFL独立；新JFL起初为三级，2014年J3创办后为四级，不与本赛事合并。',
    '最终前三按逐年积分榜，1993季军东芝归札幌，柏仅第五；1994季军藤枝Blux归福冈；1995及1996季军东京燃气归FC东京；1998季军山形山神尚未入库。',
    'CLUB_DOMESTIC_LEVEL_2_LEAGUE，日本系数0.5后普通冠亚季军1/0.4/0.25分。库外名次仅保留备注，dataComplete=false，不新增球队、不自动关联球员奖杯。'
  ]
};
export const JAPAN_OLD_JFL_ROWS: JapanHistoricalRow[] = [
  ['1992', 'Yamaha', 'Hitachi', 'Fujita'],
  ['1993', 'Fujita', 'Jubilo Iwata', 'Toshiba'],
  ['1994', 'Cerezo Osaka', 'Kashiwa Reysol', 'Fujieda Blux'],
  ['1995', 'Fukuoka Blux', 'Kyoto Purple Sanga', 'Tokyo Gas'],
  ['1996', 'Honda FC', 'Vissel Kobe', 'Tokyo Gas'],
  ['1997', 'Consadole Sapporo', 'Tokyo Gas', 'Kawasaki Frontale'],
  ['1998', 'Tokyo Gas', 'Kawasaki Frontale', 'Montedio Yamagata']
];
export const JAPAN_OLD_JFL_PATCHES = buildJapanHistoricalPatches({
  code: JAPAN_OLD_JFL_CODE,
  rows: JAPAN_OLD_JFL_ROWS,
  sourceFor: (season) => `https://www.rsssf.org/tablesj/jap${season.slice(-2)}.html`,
  quantityFor: (season) => (Number(season) <= 1993 ? 10 : 16),
  notes: {
    '1992': '当年第一级JSL结束后另办的旧JFL首季；全国第二级，仅Division 1，不混入Division 2。',
    '1993': '仅Division 1，全国第二级；季军东芝，柏最终第五；不录Division 2的全国第三级冠军。',
    '1994': '藤枝Blux即福冈黄蜂前身，不能误关联鸟栖；全国联赛统一为16队。',
    '1996': 'Honda夺冠、神户亚军；神户升级不等于联赛冠军。',
    '1998': '东京燃气冠军、川崎亚军、山形季军；川崎参加升降级附加赛不改变联赛最终排名。'
  }
});
export const JAPAN_OLD_JFL_CLUBS = historicalClubsFor(JAPAN_OLD_JFL_PATCHES);
