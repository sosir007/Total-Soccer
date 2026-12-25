import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const ROMANIAN_CUP_CODE = 'ROMANIAN_CUP';
export const ROMANIAN_CUP_URL = 'https://en.wikipedia.org/wiki/Cupa_Rom%C3%A2niei';
export const ROMANIAN_CUP_FINALS_URL =
  'https://en.wikipedia.org/wiki/List_of_Cupa_Rom%C3%A2niei_finals';
export const ROMANIAN_CUP_RSSSF_URL = 'https://www.rsssf.org/tablesr/roemcuphist.html';
export const ROMANIAN_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: ROMANIAN_CUP_CODE,
  name: '罗马尼亚杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '罗马尼亚杯赛事沿革及球队汇总', url: ROMANIAN_CUP_URL },
    { label: '历届罗马尼亚杯决赛', url: ROMANIAN_CUP_FINALS_URL },
    { label: 'RSSSF历届决赛及1987-88足协授冠说明', url: ROMANIAN_CUP_RSSSF_URL },
    {
      label: '雷希察历史沿革：UDR、Metalul与1954杯赛冠军',
      url: 'https://en.wikipedia.org/wiki/CSM_Re%C8%99i%C8%9Ba'
    },
    {
      label: '足协2022-23起的杯赛改制',
      url: 'https://cuparomaniei.frf.ro/top/cum-va-arata-formatul-cupei-romaniei-betano-incepand-din-noul-sezon/'
    }
  ],
  notes: [
    '1933-34至2025-26共88届正式授冠赛事；1943-44中止、1944-45至1946-47停办，1950-1956保留自然年名称，1957无独立一届，2026-27未完赛不录。更早地区代表队杯赛、战时非正式赛事及联赛杯独立。',
    '仅关联当前库内18家有荣誉球队，75冠50亚共125条、150分；13个冠军及38个亚军库外名次留空，逐届保留原名与来源，不新增球队、不自动关联球员奖杯。',
    '星队沿用用户确认的FM两队口径：截至2002-03的老队及1998-2003 AFC过渡期归CSA布加勒斯特星（21冠7亚）；2003-04起归FCSB（3冠1亚）。AFC时期合并为项目归属，不代表司法判归CSA。',
    '克拉约瓦旧队历史归克拉约瓦大学1948（6冠5亚），2013年新CS队仅收自身成绩（3冠）；灯塔按已确认合并口径收未来队2018-19冠军及旧灯塔2004-05亚军，均保留来源名称，不重复录入。',
    '1987-88按RSSSF所述足协统计保留星队冠军、迪纳摩亚军，注明退赛与1990年退还奖杯；赛事维基汇总表遗漏迪纳摩这届亚军，逐届决赛表及RSSSF均支持其13冠10亚。',
    '1954 Metalul Reșița关联库内雷希察；Dinamo Pitești关联阿尔杰什；Chinezul UID7546756不关联Politehnica或FC Timișoara，Unirea Tricolor、Victoria及其他加拉茨球队不归迪纳摩或加拉茨钢铁。',
    '国内一级杯赛仅决赛冠亚军FINAL_ONLY，基础3/1.5乘默认质量系数0.5，实际1.5/0.75分；无季军或分摊。重赛、加时与点球仍只计一届；2022-23起小组赛改制不另建赛事，参赛总数未核实留空。'
  ]
};

export const ROMANIAN_CUP_CLUBS: SeedClub[] = [
  { uid: '57141891', name: 'CSA布加勒斯特星', countryName: '罗马尼亚' },
  { uid: '1513', name: '布加勒斯特星', countryName: '罗马尼亚' },
  { uid: '1500', name: '布加勒斯特迪纳摩', countryName: '罗马尼亚' },
  { uid: '57171586', name: '布加勒斯特快速', countryName: '罗马尼亚' },
  { uid: '57170797', name: '克拉约瓦大学1948', countryName: '罗马尼亚' },
  { uid: '57111101', name: '克拉约瓦大学', countryName: '罗马尼亚' },
  { uid: '7540205', name: 'CFR克卢日', countryName: '罗马尼亚' },
  { uid: '57151160', name: '佩特罗鲁', countryName: '罗马尼亚' },
  { uid: '7546743', name: '蒂米什瓦拉里彭西亚', countryName: '罗马尼亚' },
  { uid: '57113687', name: '阿拉德纺织厂', countryName: '罗马尼亚' },
  { uid: '1515', name: '克卢日大学', countryName: '罗马尼亚' },
  { uid: '57110823', name: '阿斯特拉', countryName: '罗马尼亚' },
  { uid: '2000104441', name: '康斯坦察灯塔', countryName: '罗马尼亚' },
  { uid: '57131211', name: '雷希察', countryName: '罗马尼亚' },
  { uid: '57152989', name: '加拉茨钢铁', countryName: '罗马尼亚' },
  { uid: '7546405', name: '布加勒斯特维纳斯', countryName: '罗马尼亚' },
  { uid: '1502', name: '阿尔杰什', countryName: '罗马尼亚' },
  { uid: '7542199', name: '乌尔济切尼', countryName: '罗马尼亚' }
];

export const ROMANIAN_CUP_EXPECTED = { editions: 88, standings: 125 };
export const ROMANIAN_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  CSA布加勒斯特星: [21, 7],
  布加勒斯特星: [3, 1],
  布加勒斯特迪纳摩: [13, 10],
  布加勒斯特快速: [13, 6],
  克拉约瓦大学1948: [6, 5],
  克拉约瓦大学: [3, 0],
  CFR克卢日: [5, 1],
  佩特罗鲁: [3, 1],
  蒂米什瓦拉里彭西亚: [2, 2],
  阿拉德纺织厂: [2, 2],
  克卢日大学: [1, 6],
  阿斯特拉: [1, 3],
  康斯坦察灯塔: [1, 1],
  雷希察: [1, 0],
  加拉茨钢铁: [0, 2],
  布加勒斯特维纳斯: [0, 1],
  阿尔杰什: [0, 1],
  乌尔济切尼: [0, 1]
};

// 原始决赛冠军、亚军；保留历史队名，映射时再应用用户确认的实体边界。
const FINAL_ROWS: Array<[string, string, string]> = [
  ['1933-34', 'Ripensia Timișoara', 'Universitatea Cluj'],
  ['1934-35', 'CFR București', 'Ripensia Timișoara'],
  ['1935-36', 'Ripensia Timișoara', 'Unirea Tricolor București'],
  ['1936-37', 'Rapid București', 'Ripensia Timișoara'],
  ['1937-38', 'Rapid București', 'CAM Timișoara'],
  ['1938-39', 'Rapid București', 'Sportul Studențesc București'],
  ['1939-40', 'Rapid București', 'Venus București'],
  ['1940-41', 'Rapid București', 'Unirea Tricolor București'],
  ['1941-42', 'Rapid București', 'Universitatea Cluj-Sibiu'],
  ['1942-43', 'CFR Turnu Severin', 'Sportul Studențesc București'],
  ['1947-48', 'ITA Arad', 'CFR Timișoara'],
  ['1948-49', 'CSCA București', 'CSU Cluj'],
  ['1950', 'CCA București', 'Flamura Roșie Arad'],
  ['1951', 'CCA București', 'Flacăra Mediaș'],
  ['1952', 'CCA București', 'Flacăra Ploiești'],
  ['1953', 'Flamura Roșie Arad', 'CCA București'],
  ['1954', 'Metalul Reșița', 'Dinamo București'],
  ['1955', 'CCA București', 'Progresul Oradea'],
  ['1956', 'Progresul Oradea', 'Energia Câmpia Turzii'],
  ['1957-58', 'Știința Timișoara', 'Progresul București'],
  ['1958-59', 'Dinamo București', 'CSM Baia Mare'],
  ['1959-60', 'Progresul București', 'Dinamo Obor București'],
  ['1960-61', 'Arieșul Turda', 'Rapid București'],
  ['1961-62', 'Steaua București', 'Rapid București'],
  ['1962-63', 'Petrolul Ploiești', 'Siderurgistul Galați'],
  ['1963-64', 'Dinamo București', 'Steaua București'],
  ['1964-65', 'Știința Cluj', 'Dinamo Pitești'],
  ['1965-66', 'Steaua București', 'UTA Arad'],
  ['1966-67', 'Steaua București', 'Foresta Fălticeni'],
  ['1967-68', 'Dinamo București', 'Rapid București'],
  ['1968-69', 'Steaua București', 'Dinamo București'],
  ['1969-70', 'Steaua București', 'Dinamo București'],
  ['1970-71', 'Steaua București', 'Dinamo București'],
  ['1971-72', 'Rapid București', 'Jiul Petroșani'],
  ['1972-73', 'Chimia Râmnicu Vâlcea', 'Constructorul Galați'],
  ['1973-74', 'Jiul Petroșani', 'Politehnica Timișoara'],
  ['1974-75', 'Rapid București', 'Universitatea Craiova'],
  ['1975-76', 'Steaua București', 'CSU Galați'],
  ['1976-77', 'Universitatea Craiova', 'Steaua București'],
  ['1977-78', 'Universitatea Craiova', 'Olimpia Satu Mare'],
  ['1978-79', 'Steaua București', 'Sportul Studențesc București'],
  ['1979-80', 'Politehnica Timișoara', 'Steaua București'],
  ['1980-81', 'Universitatea Craiova', 'Politehnica Timișoara'],
  ['1981-82', 'Dinamo București', 'FC Baia Mare'],
  ['1982-83', 'Universitatea Craiova', 'Politehnica Timișoara'],
  ['1983-84', 'Dinamo București', 'Steaua București'],
  ['1984-85', 'Steaua București', 'Universitatea Craiova'],
  ['1985-86', 'Dinamo București', 'Steaua București'],
  ['1986-87', 'Steaua București', 'Dinamo București'],
  ['1987-88', 'Steaua București', 'Dinamo București'],
  ['1988-89', 'Steaua București', 'Dinamo București'],
  ['1989-90', 'Dinamo București', 'Steaua București'],
  ['1990-91', 'Universitatea Craiova', 'FC Bacău'],
  ['1991-92', 'Steaua București', 'Politehnica Timișoara'],
  ['1992-93', 'Universitatea Craiova', 'Dacia Unirea Brăila'],
  ['1993-94', 'Gloria Bistrița', 'Universitatea Craiova'],
  ['1994-95', 'Petrolul Ploiești', 'Rapid București'],
  ['1995-96', 'Steaua București', 'Gloria Bistrița'],
  ['1996-97', 'Steaua București', 'Național București'],
  ['1997-98', 'Rapid București', 'Universitatea Craiova'],
  ['1998-99', 'AFC Steaua București', 'Rapid București'],
  ['1999-00', 'Dinamo București', 'Universitatea Craiova'],
  ['2000-01', 'Dinamo București', 'Rocar București'],
  ['2001-02', 'Rapid București', 'Dinamo București'],
  ['2002-03', 'Dinamo București', 'Național București'],
  ['2003-04', 'Dinamo București', 'Oțelul Galați'],
  ['2004-05', 'Dinamo București', 'Farul Constanța'],
  ['2005-06', 'Rapid București', 'Național București'],
  ['2006-07', 'Rapid București', 'FCU Poli Timișoara'],
  ['2007-08', 'CFR Cluj', 'Unirea Urziceni'],
  ['2008-09', 'CFR Cluj', 'FC Timișoara'],
  ['2009-10', 'CFR Cluj', 'FC Vaslui'],
  ['2010-11', 'Steaua București', 'Dinamo București'],
  ['2011-12', 'Dinamo București', 'Rapid București'],
  ['2012-13', 'Petrolul Ploiești', 'CFR Cluj'],
  ['2013-14', 'Astra Giurgiu', 'Steaua București'],
  ['2014-15', 'Steaua București', 'Universitatea Cluj'],
  ['2015-16', 'CFR Cluj', 'Dinamo București'],
  ['2016-17', 'FC Voluntari', 'Astra Giurgiu'],
  ['2017-18', 'Universitatea Craiova', 'FC Hermannstadt'],
  ['2018-19', 'Viitorul Constanța', 'Astra Giurgiu'],
  ['2019-20', 'FCSB', 'Sepsi Sfântu Gheorghe'],
  ['2020-21', 'Universitatea Craiova', 'Astra Giurgiu'],
  ['2021-22', 'Sepsi Sfântu Gheorghe', 'FC Voluntari'],
  ['2022-23', 'Sepsi Sfântu Gheorghe', 'Universitatea Cluj'],
  ['2023-24', 'Corvinul Hunedoara', 'Oțelul Galați'],
  ['2024-25', 'CFR Cluj', 'FC Hermannstadt'],
  ['2025-26', 'Universitatea Craiova', 'Universitatea Cluj']
];

const SOURCE_CLUBS: Record<string, string> = {
  'Ripensia Timișoara': '蒂米什瓦拉里彭西亚',
  'CFR București': '布加勒斯特快速',
  'Rapid București': '布加勒斯特快速',
  'Universitatea Cluj': '克卢日大学',
  'Universitatea Cluj-Sibiu': '克卢日大学',
  'CSU Cluj': '克卢日大学',
  'Știința Cluj': '克卢日大学',
  'Venus București': '布加勒斯特维纳斯',
  'ITA Arad': '阿拉德纺织厂',
  'Flamura Roșie Arad': '阿拉德纺织厂',
  'UTA Arad': '阿拉德纺织厂',
  'CSCA București': 'CSA布加勒斯特星',
  'CCA București': 'CSA布加勒斯特星',
  'AFC Steaua București': 'CSA布加勒斯特星',
  FCSB: '布加勒斯特星',
  'Dinamo București': '布加勒斯特迪纳摩',
  'Flacăra Ploiești': '佩特罗鲁',
  'Petrolul Ploiești': '佩特罗鲁',
  'Metalul Reșița': '雷希察',
  'Dinamo Pitești': '阿尔杰什',
  'CFR Cluj': 'CFR克卢日',
  'Oțelul Galați': '加拉茨钢铁',
  'Farul Constanța': '康斯坦察灯塔',
  'Viitorul Constanța': '康斯坦察灯塔',
  'Unirea Urziceni': '乌尔济切尼',
  'Astra Giurgiu': '阿斯特拉'
};

const SPECIAL_NOTES: Record<string, string> = {
  '1933-34': '首届正式全国杯赛；首场3-2结果作废，重赛里彭西亚5-0胜，只计一届。',
  '1939-40': '决赛经历三次重赛，2-2、4-4、2-2后快速2-1胜维纳斯，只计一届。',
  '1941-42': '杯赛在战时继续举办；与非正式Cupa Basarabiei独立，亚军克卢日大学当时在锡比乌比赛。',
  '1942-43': '战时最后一届完赛杯赛；1943-44中止，1944-45至1946-47停办。',
  '1947-48': '战后恢复，ITA Arad为现库内UTA阿拉德历史队名。',
  '1954': '二级联赛球队Metalul Reșița决赛2-0胜迪纳摩；按雷希察历史沿革关联现有档案。',
  '1956': '采用维基主表自然年名称1956；RSSSF索引作1955/56。随后1957无独立杯赛届次。',
  '1972-73': '决赛1-1后重赛Chimia 3-0胜Constructorul，只计一届；两支库外球队不归加拉茨钢铁。',
  '1987-88':
    '争议决赛在1-1时因星队被取消进球而退赛中断，足协随后判星队2-1胜；星队1990年退还奖杯。RSSSF注明足协仍计星队冠军，按该口径录CSA冠军、迪纳摩亚军。维基赛事汇总表漏列这届迪纳摩亚军，逐届决赛表和RSSSF均支持其10次亚军。',
  '1998-99': 'AFC过渡期按已确认项目口径归CSA，不代表法院确认该阶段荣誉归CSA。',
  '2004-05': '旧Farul的亚军按已确认合并口径归康斯坦察灯塔。',
  '2017-18': '2013年成立的新CS克拉约瓦自身冠军，与旧队历史分别统计。',
  '2018-19': '来源冠军Viitorul Constanța按已确认合并口径归康斯坦察灯塔，不另建未来队重复计分。',
  '2022-23': '本届起采用含小组赛的新赛制，仍为同一赛事，只取最终决赛冠亚军。',
  '2023-24': '二级联赛球队Corvinul Hunedoara夺冠，库内加拉茨钢铁为亚军，不因级别改变杯赛档位。',
  '2025-26': '最新完赛届次：新CS克拉约瓦冠军、克卢日大学亚军；2026-27尚未结束，不预录名次。'
};

function resolveClub(source: string, season: string) {
  if (source === 'Steaua București') return season < '2003-04' ? 'CSA布加勒斯特星' : '布加勒斯特星';
  if (source === 'Universitatea Craiova')
    return season < '2013-14' ? '克拉约瓦大学1948' : '克拉约瓦大学';
  return SOURCE_CLUBS[source];
}

const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const ROMANIAN_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp]) => {
    const names = [champion, runnerUp];
    const clubs = names.map((name) => resolveClub(name, season));
    const missing = names.flatMap((name, index) =>
      clubs[index] ? [] : [`${labels[index]}${name}`]
    );
    return {
      competitionCode: ROMANIAN_CUP_CODE,
      name: season,
      season,
      year: Number(season.slice(0, 4)) + (season.includes('-') ? 1 : 0),
      quantity: null,
      host: null,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      externalUrl: ROMANIAN_CUP_FINALS_URL,
      remark: [
        `决赛原始记录：冠军${champion}，亚军${runnerUp}。`,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        names.includes('Universitatea Craiova') && season < '2013-14'
          ? '旧克拉约瓦历史按用户确认口径归克拉约瓦大学1948，不与2013年新CS队重复统计。'
          : null,
        SPECIAL_NOTES[season],
        `交叉来源：${ROMANIAN_CUP_RSSSF_URL}`
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        clubs[index]
          ? [
              {
                placement: placements[index],
                clubName: clubs[index],
                remark: `全国杯赛${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
