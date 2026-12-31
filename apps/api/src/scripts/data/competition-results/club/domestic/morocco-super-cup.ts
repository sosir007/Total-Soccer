import { CompetitionEditionStandingMode } from '@prisma/client';
import { expansionAliases, syncExpansionSources } from '../../../club-expansion-sources.js';
import type { SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const MOROCCO_SUPER_CUP_CODE = 'MOROCCO_SUPER_CUP';
export const MOROCCO_SUPER_CUP_URL = 'https://en.wikipedia.org/wiki/Moroccan_Super_Cup';
export const MOROCCO_SUPER_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: MOROCCO_SUPER_CUP_CODE,
  name: '摩洛哥超级杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    {
      label: 'RSSSF历届决赛：确认1959、1961、1962、1963、1975五届',
      url: 'https://www.rsssf.org/tablesm/marosupcuphist.html'
    },
    {
      label: '英文维基赛事表包含额外争议届次，不能直接全量采用',
      url: MOROCCO_SUPER_CUP_URL
    },
    {
      label: '法文维基：五届一致赛果及1975届延期至1976年3月',
      url: 'https://fr.wikipedia.org/wiki/Supercoupe_du_Maroc_de_football'
    },
    {
      label: '阿文维基：交叉核对一致五届、1960争议及末届延期',
      url: 'https://ar.wikipedia.org/wiki/كأس_السوبر_المغربي'
    }
  ],
  notes: [
    '按用户确认先录各来源赛果一致的1959、1961、1962、1963、1975五届，赛事已停办；联赛冠军对王座杯冠军，单场决胜。历史名称Federal Cup、Youth Cup作为本赛事沿革别名。',
    '五届10个冠亚军名次均为库外球队，本批只建赛事与届次，0条关联、0分；真实球队原名和赛果保留在届次备注，不新增俱乐部、不关联球员、不改变球队缓存。',
    '皇家武装AS FAR四冠：1959、1961、1962、1963；穆罕默迪耶青年SCC Mohammédia夺1975冠。亚军为EJS Casablanca、KAC Kénitra、MC Oujda（两次）、KAC Marrakesh；这些均不映射维达德或拉贾。',
    '1975为所属届次，比赛实际延期至1976年3月在Laâyoune举行；只建1975，不重复建1976。2010及2014恢复计划没有已核实际比赛，不创建届次。',
    '1957、1958、1964、1965、1966仅英文赛事表增列，RSSSF未列或记未赛；1957维达德单队荣誉表还列亚军，与英文赛事页冠军相反。1960英文页列Kénitra冠军、法阿文列MC Oujda冠军、RSSSF记未赛，均暂不录。',
    '维达德单队页的七次Super Cup冠军来自1940、1946、1948、1949、1950、1951、1952独立前时期，不直接并入本批独立后超级杯；联赛杯双冠次数也不当作超级杯冠军。',
    '国内三级杯赛，FINAL_ONLY仅冠亚军；基础1/0.5乘现有默认国家系数0.5，实际0.5/0.25分，不叠加非足联系数、不作规模频率或冠军分摊。已停办只登记历史维护，不进入1月或7月固定更新批次。'
  ]
};

export const MOROCCO_SUPER_CUP_EXPECTED = { editions: 5, standings: 0 };

// 双方本轮均未入库，保留原名，不能自动创建球队或映射到其他卡萨布兰卡球队。
export const MOROCCO_SUPER_CUP_FINALS = [
  { year: 1959, champion: 'AS FAR', runnerUp: 'EJS Casablanca', score: '2-0', host: 'Casablanca' },
  { year: 1961, champion: 'AS FAR', runnerUp: 'KAC Kénitra', score: '1-0', host: 'Rabat' },
  { year: 1962, champion: 'AS FAR', runnerUp: 'MC Oujda', score: '5-3', host: 'Kénitra' },
  { year: 1963, champion: 'AS FAR', runnerUp: 'KAC Marrakesh', score: '4-1', host: 'Rabat' },
  { year: 1975, champion: 'SCC Mohammédia', runnerUp: 'MC Oujda', score: '1-0', host: 'Laâyoune' }
] as const;

export const MOROCCO_SUPER_CUP_PATCHES: SeedCompetitionPatch[] = MOROCCO_SUPER_CUP_FINALS.map(
  (result) => ({
    competitionCode: MOROCCO_SUPER_CUP_CODE,
    name: String(result.year),
    year: result.year,
    season: result.year === 1975 ? '1974-75' : null,
    host: result.host,
    quantity: 2,
    externalUrl: 'https://www.rsssf.org/tablesm/marosupcuphist.html',
    standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
    includeInStats: true,
    championShare: null,
    championGroupKey: null,
    remark: [
      '全国最终冠军：' + result.champion + '；亚军：' + result.runnerUp + '。',
      '决赛冠军' + result.champion + '以' + result.score + '击败' + result.runnerUp + '。',
      '双方均未入库，只保留已核赛果来源，不建立虚构球队或无球队的名次记录。',
      result.year === 1975
        ? '所属1975届，实际1976年3月举行，保留1974-75赛季，不重复创建1976届。'
        : null,
      result.year === 1962
        ? 'RSSSF、英文及阿文列Kénitra；法文场地列Rabat存在差异，以RSSSF保存。'
        : null
    ]
      .filter(Boolean)
      .join(' '),
    standings: [
      { placement: 'CHAMPION' as const, clubName: expansionAliases('摩洛哥')[result.champion] },
      { placement: 'RUNNER_UP' as const, clubName: expansionAliases('摩洛哥')[result.runnerUp] }
    ].filter((row) => Boolean(row.clubName))
  })
);

syncExpansionSources({
  patches: MOROCCO_SUPER_CUP_PATCHES,
  expected: MOROCCO_SUPER_CUP_EXPECTED,
  metadata: MOROCCO_SUPER_CUP_METADATA
});
