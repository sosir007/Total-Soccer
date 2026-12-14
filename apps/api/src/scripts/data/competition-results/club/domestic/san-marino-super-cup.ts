import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SAN_MARINO_SUPER_CUP_CODE = 'SAN_MARINO_SUPER_CUP';
export const SAN_MARINO_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Super_Coppa_Sammarinese';
const FEDERAL_URL = 'https://en.wikipedia.org/wiki/Trofeo_Federale';
const HISTORY_URL = 'https://www.rsssf.org/tabless/sanmcuphist.html';

export const SAN_MARINO_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: SAN_MARINO_SUPER_CUP_CODE,
  name: '圣马力诺超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-14',
  sources: [
    { label: '联邦杯1986-2011、四队资格及被超级杯接替', url: FEDERAL_URL },
    { label: '现代超级杯2012起历届决赛及双冠替补资格', url: SAN_MARINO_SUPER_CUP_URL },
    { label: 'RSSSF：两阶段分别赛果及40届合计统计', url: HISTORY_URL },
    {
      label: '圣马力诺足协超级杯档案',
      url: 'https://www.fsgc.sm/it/campionato/supercoppa-sammarinese/3',
      remark: '新版总表有缺项和届次年份错位，不直接作为全部历史赛果来源。'
    },
    { label: 'RSSSF：2006联邦杯穆拉塔冠军', url: 'https://www.rsssf.org/tabless/sanm06.html' },
    {
      label: 'RSSSF：2008联邦杯四队及穆拉塔冠军',
      url: 'https://www.rsssf.org/tabless/sanm08.html'
    },
    {
      label: 'RSSSF：2009联邦杯替补资格及穆拉塔冠军',
      url: 'https://www.rsssf.org/tabless/sanm09.html'
    },
    { label: 'RSSSF：2015超级杯穆拉塔亚军', url: 'https://www.rsssf.org/tabless/sanm2015.html' }
  ],
  notes: [
    '按用户确认方案统一建档：1986-2011联邦杯Trofeo Federale共26届，2012-2026现代Super Coppa Sammarinese共14届，合计40届。联邦杯沿革保留在赛事备注中，届次和赛季仅展示年份；不另建联邦杯赛事重复计入。',
    '联邦杯通常由联赛及泰坦杯冠亚军四队参加，现代超级杯由两项冠军参加；资格重叠时按当届规则替补。2008由杯赛半决赛负者补足四队，2009穆拉塔作为联赛半决赛负者递补；不由参赛反推冠亚季荣誉。',
    '国内三级杯赛CLUB_DOMESTIC_LEVEL_3_CUP及FINAL_ONLY，仅冠亚军；基础1/0.5乘默认国家系数0.5，实际0.5/0.25分。四队制不额外折减，不推定季殿军或添加四强荣誉，无频率、规模或冠军分摊。',
    '仅关联库内穆拉塔UID1301133：2006、2008、2009联邦杯冠军和2015超级杯亚军，3冠1亚4条、1.75分。其他库外名次在备注保留来源时名；1997-2001联邦杯亚军未核实留空，不新增俱乐部、不自动关联球员。',
    '按比赛自身自然年归档，联邦杯26届不直接使用RSSSF的上赛季标签作为举办年。2020超级杯未举办，不建空届次；不预录2027，与圣马力诺联赛、泰坦杯独立。2015穆拉塔凭泰坦杯亚军递补双冠球队的对手，超级杯亚军另计。',
    '参赛数仅填写已逐季核实的2006、2008、2009四队及2012起两队，其余联邦杯历史届次暂留空。每届有来源外链，四届穆拉塔荣誉附已核单季决赛链接和日期。',
    '2026冠军Tre Fiori、亚军La Fiorita及加时后2-2结果一致；RSSSF点球4-2与维基4-3有分歧，本批不写死点球比分。足协新版历史表不完整、部分年份错位，按逐季来源与RSSSF交叉核对。完整性标否，待补历史亚军及库外实体。'
  ]
};

export const SAN_MARINO_SUPER_CUP_CLUBS: SeedClub[] = [{ uid: '1301133', name: '穆拉塔' }];

// 自然年、来源冠军/亚军、已核比分；未核亚军不推定。
const FINALS: Array<[number, string, string | null, string?]> = [
  [1986, 'La Fiorita', 'Faetano', '2-0'],
  [1987, 'La Fiorita', 'Libertas', '1-0'],
  [1988, 'Virtus', 'Tre Fiori', '4-3'],
  [1989, 'Libertas', 'Domagnano', '1-0'],
  [1990, 'Domagnano', 'Juvenes', '5-2'],
  [1991, 'Tre Fiori', 'Juvenes', '3-1'],
  [1992, 'Libertas', 'Tre Fiori', '2-2（加时后点球4-2）'],
  [1993, 'Tre Fiori', 'Faetano', '0-0（加时后点球4-1）'],
  [1994, 'Faetano', 'Folgore/Falciano', '2-0（加时）'],
  [1995, 'Cosmos', 'Tre Fiori', '3-2'],
  [1996, 'Libertas', 'La Fiorita', '2-1'],
  [1997, 'Folgore/Falciano', null],
  [1998, 'Cosmos', null],
  [1999, 'Cosmos', null],
  [2000, 'Folgore/Falciano', null],
  [2001, 'Domagnano', null],
  [2002, 'Cailungo', 'Pennarossa', '1-0'],
  [2003, 'Pennarossa', 'Virtus', '3-1'],
  [2004, 'Domagnano', 'Virtus', '5-1'],
  [2005, 'Tre Penne', 'Pennarossa', '2-1'],
  [2006, 'Murata', 'Libertas', '2-1'],
  [2007, 'La Fiorita', 'Tre Fiori', '2-1'],
  [2008, 'Murata', 'Faetano', '4-2（加时）'],
  [2009, 'Murata', 'Domagnano', '1-0'],
  [2010, 'Tre Fiori', 'Tre Penne', '1-0'],
  [2011, 'Tre Fiori', 'Juvenes/Dogana', '2-1（加时）'],
  [2012, 'La Fiorita', 'Tre Penne', '1-0'],
  [2013, 'Tre Penne', 'La Fiorita', '2-1'],
  [2014, 'Libertas', 'La Fiorita', '3-3（点球5-4）'],
  [2015, 'Folgore/Falciano', 'Murata', '2-0'],
  [2016, 'Tre Penne', 'La Fiorita', '2-1'],
  [2017, 'Tre Penne', 'La Fiorita', '4-0'],
  [2018, 'La Fiorita', 'Tre Penne', '1-0'],
  [2019, 'Tre Fiori', 'Tre Penne', '2-1'],
  [2021, 'La Fiorita', 'Folgore/Falciano', '3-2'],
  [2022, 'Tre Fiori', 'La Fiorita', '2-1（加时）'],
  [2023, 'Virtus', 'Tre Penne', '2-0'],
  [2024, 'Virtus', 'La Fiorita', '1-0'],
  [2025, 'Virtus', 'Tre Fiori', '1-0'],
  [2026, 'Tre Fiori', 'La Fiorita', '2-2（加时后点球取胜）']
];

const verifiedFinals: Record<number, { date: string; url: string }> = {
  2006: { date: '2006-09-27', url: 'https://www.rsssf.org/tabless/sanm06.html' },
  2008: { date: '2008-09-16', url: 'https://www.rsssf.org/tabless/sanm08.html' },
  2009: { date: '2009-11-24', url: 'https://www.rsssf.org/tabless/sanm09.html' },
  2015: { date: '2015-10-28', url: 'https://www.rsssf.org/tabless/sanm2015.html' }
};

export const SAN_MARINO_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = FINALS.map(
  ([year, champion, runnerUp, score]) => {
    const isFederal = year <= 2011;
    const phase = isFederal
      ? '圣马力诺联邦杯（Trofeo Federale）'
      : '圣马力诺超级杯（Super Coppa Sammarinese）';
    const names = [champion, runnerUp];
    const labels = ['冠军', '亚军'];
    const displayName = (name: string) => (name === 'Murata' ? '穆拉塔' : name);
    const final = verifiedFinals[year];
    const remark = [
      `${phase}；按${year}自然年归档，与所属联赛/杯赛赛季区分。`,
      names
        .flatMap((name, index) => (name ? [`${labels[index]}${displayName(name)}`] : []))
        .join('，') + '。',
      score && runnerUp
        ? `决赛${final ? final.date : ''}：${displayName(champion)} ${score} ${displayName(runnerUp)}。`
        : null,
      `库外名次留空：${names.flatMap((name, index) => (name && name !== 'Murata' ? [`${labels[index]}${name}`] : [])).join('、')}；保留来源时名，不新增球队。`,
      !runnerUp ? '当届亚军资料未核实留空，不表示没有亚军。' : null,
      year === 2008
        ? '联赛和泰坦杯决赛均为穆拉塔对Juvenes/Dogana，因此杯赛半决赛负者Faetano、Tre Fiori递补，仍为四队。'
        : null,
      year === 2009
        ? 'Juvenes/Dogana同时进入两项决赛，穆拉塔以联赛半决赛负者身份递补；不另记联赛季军。'
        : null,
      year === 2015
        ? 'Folgore/Falciano包揽联赛与泰坦杯冠军，穆拉塔凭泰坦杯亚军递补参加超级杯；两项亚军分别记录。'
        : null,
      year === 2026 ? '点球比分RSSSF记4-2、维基记4-3，本批仅保留一致的2-2及最终冠亚军。' : null,
      isFederal && !final ? '本届参赛总数未逐季核实，暂留空。' : null,
      '国内三级杯赛，仅冠亚军计分；不推定季殿军或四强荣誉，不作频率、规模或冠军分摊。'
    ]
      .filter(Boolean)
      .join(' ');
    return {
      competitionCode: SAN_MARINO_SUPER_CUP_CODE,
      name: `${year}年`,
      season: String(year),
      year,
      quantity: isFederal ? (final ? 4 : null) : 2,
      host: null,
      championGroupKey: null,
      championShare: null,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      externalUrl: final?.url ?? (isFederal ? HISTORY_URL : SAN_MARINO_SUPER_CUP_URL),
      remark,
      standings: names.flatMap((name, index) =>
        name === 'Murata'
          ? [
              {
                placement:
                  index === 0
                    ? CompetitionStandingPlacement.CHAMPION
                    : CompetitionStandingPlacement.RUNNER_UP,
                standingOrder: 0,
                clubName: '穆拉塔',
                remark
              }
            ]
          : []
      )
    };
  }
);
