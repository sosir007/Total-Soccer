import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const ROMANIAN_LIGA_II_CODE = 'ROMANIAN_LIGA_II';
export const ROMANIAN_LIGA_II_URL = 'https://en.wikipedia.org/wiki/Liga_II';
export const ROMANIAN_LIGA_II_HISTORY_URL = 'https://www.rsssf.org/tablesr/roem2hist.html';
export const ROMANIAN_LIGA_II_METADATA: CompetitionDataMetadata = {
  competitionCode: ROMANIAN_LIGA_II_CODE,
  name: '罗马尼亚乙级联赛',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: 'Liga II历史沿革及历届分组冠亚军', url: ROMANIAN_LIGA_II_URL },
    { label: 'RSSSF历史第二级别逐组最终积分榜', url: ROMANIAN_LIGA_II_HISTORY_URL },
    ...Array.from({ length: 26 }, (_, i) => ({
      label: `RSSSF ${2001 + i}年结束赛季最终积分榜`,
      url: sourceUrl(`${2000 + i}-${String((2001 + i) % 100).padStart(2, '0')}`)
    }))
  ],
  notes: [
    '1934-35至2025-26的正式第二级别赛季统一维护；历史平行分组分别归档，2016-17起全国单组。1992-93至1996-97虽称Divizia A仍是第二级，2006-07起Liga II；战时非正式英雄杯、1957春季杯及2026-27未完赛排除。',
    '仅关联库内14家俱乐部48冠29亚31季共108条；库外及独立B队保留原始前三名但不新建、不归母队，dataComplete=false，不自动关联球员奖杯。',
    '国内二级联赛基础2/0.8/0.5乘默认质量系数0.5，普通冠亚季1/0.4/0.25分；历史分组冠军按同季全部组数分摊，亚季不分摊。每条按现行规则保留两位再汇总。',
    '佩特罗鲁1953冠军沿用逐届表和RSSSF，修正维基汇总表1954的误写；迁址前Juventus Bucuresti成绩归佩特罗鲁，2016-17的另一家Juventus不归入。',
    '按已确认项目口径，老克拉约瓦1960-61亚军和1963-64冠军及旧FC后续归克拉约瓦大学1948，新CS仅收2013-14自身冠军；灯塔合并未来队2011-12亚军并注明来源。',
    'CSA收2022-23及2024-25亚军，未获升级资格不改变最终名次；迪纳摩2022-23最终第四不因升级计季军，历史Dinamo B、Dinamo Orasul Stalin不归迪纳摩一队。',
    '库内Chinezul与Politehnica、Ripensia分别统计；SSM/Muncitorul Resita不归老UDR/Metalul/CSM雷希察，2013-17从Damila迁入的另一家Metalul Resita亦不归库内雷希察。',
    '争冠组取最终表，不重复常规赛、保级组及升级附加赛。2015-16 UTA最终亚军不是常规赛第三；2020-21灯塔及佩特罗鲁保级组第一不算冠军；早期组间升级决赛不重复增加冠军。参赛数量未逐届核实留空。'
  ]
};

export const ROMANIAN_LIGA_II_CLUBS: SeedClub[] = [
  ['57151160', '佩特罗鲁'],
  ['57171586', '布加勒斯特快速'],
  ['1515', '克卢日大学'],
  ['1502', '阿尔杰什'],
  ['2000104441', '康斯坦察灯塔'],
  ['57113687', '阿拉德纺织厂'],
  ['57131211', '雷希察'],
  ['57170797', '克拉约瓦大学1948'],
  ['57152989', '加拉茨钢铁'],
  ['7540205', 'CFR克卢日'],
  ['57110823', '阿斯特拉'],
  ['57111101', '克拉约瓦大学'],
  ['57141891', 'CSA布加勒斯特星'],
  ['7542199', '乌尔济切尼']
].map(([uid, name]) => ({ uid, name, countryName: '罗马尼亚' }));

export const ROMANIAN_LIGA_II_EXPECTED_COUNTS: Record<string, [number, number, number]> = {
  佩特罗鲁: [9, 1, 7],
  布加勒斯特快速: [6, 4, 1],
  克卢日大学: [6, 3, 6],
  阿尔杰什: [5, 1, 2],
  康斯坦察灯塔: [5, 3, 0],
  阿拉德纺织厂: [4, 6, 3],
  雷希察: [4, 5, 6],
  克拉约瓦大学1948: [3, 1, 0],
  加拉茨钢铁: [2, 0, 4],
  CFR克卢日: [2, 1, 2],
  阿斯特拉: [1, 1, 0],
  克拉约瓦大学: [1, 0, 0],
  CSA布加勒斯特星: [0, 2, 0],
  乌尔济切尼: [0, 1, 0]
};

// 使用逐届来源原名，精确映射，避免同城、同名球队及B队误关联。
const SOURCE_CLUBS: Record<string, string> = {
  'Juventus Bucuresti': '佩特罗鲁',
  'Flacara Ploiesti': '佩特罗鲁',
  'Petrolul Ploiesti': '佩特罗鲁',
  'F.C. Petrolul Ploiesti': '佩特罗鲁',
  'FC Petrolul Ploieşti': '佩特罗鲁',
  'ACS Petrolul 52 Ploiești': '佩特罗鲁',
  'Locomotiva G.R. Bucuresti': '布加勒斯特快速',
  'Locomotiva Bucuresti': '布加勒斯特快速',
  'Rapid Bucuresti': '布加勒斯特快速',
  'SC FC Rapid SA București': '布加勒斯特快速',
  'Fotbal Club Rapid': '布加勒斯特快速',
  'Stiinta Cluj': '克卢日大学',
  'Universitatea Cluj': '克卢日大学',
  'CFM Universitatea Cluj': '克卢日大学',
  'AS FC Universitatea Cluj': '克卢日大学',
  'Dinamo Pitesti': '阿尔杰什',
  'F.C. Arges Pitesti': '阿尔杰什',
  'FC 2005 Piteşti SA': '阿尔杰什',
  'ACS Campionii FC Argeș': '阿尔杰什',
  'Locomotiva Constanta': '康斯坦察灯塔',
  'Farul Constanta': '康斯坦察灯塔',
  'F.C. Constanta': '康斯坦察灯塔',
  'Viitorul Constanţa': '康斯坦察灯塔',
  'U.T. Arad': '阿拉德纺织厂',
  'ACS UTA Bătrâna Doamnă': '阿拉德纺织厂',
  'AFC UTA Arad': '阿拉德纺织厂',
  'U.D. Resita': '雷希察',
  'Metalochimic Resita': '雷希察',
  'Metalul Resita': '雷希察',
  'C.S.M. Resita': '雷希察',
  'F.C.M. Resita': '雷希察',
  'CSM Resita': '雷希察',
  'Stiinta Craiova': '克拉约瓦大学1948',
  'Universitatea Craiova': '克拉约瓦大学1948',
  'U Craiova 1948 SA': '克拉约瓦大学1948',
  'Otelul Galati': '加拉茨钢铁',
  'ACS Suporter C. Oțelul Galați': '加拉茨钢铁',
  'C.F.R. Cluj': 'CFR克卢日',
  'C.F.R. Cluj-Napoca': 'CFR克卢日',
  'Locomotiva Cluj': 'CFR克卢日',
  'Clujeana Cluj': 'CFR克卢日',
  'CFR Ecomax Cluj': 'CFR克卢日',
  'Astra Ploiesti': '阿斯特拉',
  'CSM Ploieşti': '阿斯特拉',
  'CS Universitatea Craiova SA': '克拉约瓦大学',
  'CSA Steaua București': 'CSA布加勒斯特星',
  'Unirea Valahorum Urziceni': '乌尔济切尼'
};

// 赛季|来源组名|最终第一|最终第二|最终第三。
// 早期表来自RSSSF历史页；2000-01起来自对应年终逐季页。
// 所有平行组均保留，分摊分母不能只取库内球队所在的组。
const PODIUM_DATA = `
1934-35|Seria I|Macabi Bucuresti|A.C.F.R. Brasov|Elpis Constanta
1934-35|Seria a II-a|Jiul Petrosani|I.L.S.A. Timisoara|Vulturii textila Lugoj
1934-35|Seria a III-a|Phoenix Baia Mare|Tricolor Baia Mare|Staruinta Oradea
1934-35|Seria a IV-a|S.G. Sibiu|C.F.R. Simeria|Muresul Târgu Mures
1934-35|Seria a V-a|Dacia Unirea Braila|Franco Româna Braila|Jahn Cernauti
1935-36|Seria I|Victoria Constanta|A.C.F.R. Brasov|Macabi Bucuresti
1935-36|Seria a II-a|I.L.S.A. Timisoara|Rovine Grivita Craiova|Jiul Petrosani
1935-36|Seria a III-a|Phoenix Baia Mare|Olympia C.F.R. Satu Mare|Victoria Carei
1935-36|Seria a IV-a|I.A.R. Brasov|Soimii Sibiu|Unirea M.V. Alba Iulia
1935-36|Seria a V-a|Franco Româna Braila|Dacia Unirea Braila|Jahn Cernauti
1936-37|Seria Est|Sportul Studentesc Bucuresti|A.C.F.R. Brasov|D.U.I.G. Braila
1936-37|Seria Vest|Phoenix Baia Mare|Jiul Petrosani|Vulturii Textila Lugoj
1937-38|Seria I|Tricolor Ploiesti|Victoria Constanta|Franco Româna Braila
1937-38|Seria a II-a|U.D. Resita|C.A.M. Timisoara|Muresul Târgu Mures
1938-39|Seria Est. Grupa Sud|Unirea Tricolor Bucuresti|Macabi Bucuresti|Prahova Ploiesti
1938-39|Seria Est. Grupa Nord|Gloria C.F.R. Galati|Dacia V.A. Galati|Dragos Voda Cernauti
1938-39|Seria Vest. Grupa Sud|C.A.M. Timisoara|C.A. Oradea|Jiul Petrosani
1938-39|Seria Vest. Grupa Nord|Muresul Târgu Mures|Industria Sârmei Câmpia Turzii|Universitatea Cluj
1939-40|Seria Municipiilor (I)|F.C. Ploiesti|Muresul Târgu Mures|F.C. Craiova
1939-40|Seria a II-a|Mica Brad|Minerul Lupeni|Electrica Timisoara
1939-40|Seria a III-a|Crisana Oradea|Universitatea Cluj|S.S.M. Resita
1939-40|Seria a IV-a|Franco Româna Braila|Feroemail Ploiesti|Macabi Bucuresti
1940-41|Seria I|C.F.R. Turnu Severin|S.S.M. Resita|Electrica Timisoara
1940-41|Seria a II-a|Jiul Petrosani|Industria Sârmei Câmpia Turzii|A.C.F.R. Brasov
1940-41|Seria a III-a|Juventus Bucuresti|Franco Româna Braila|A.S. Constanta
1946-47|Seria I|Unirea Tricolor Bucuresti|A.M.M.E.F. Arad|Politehnica Timisoara
1946-47|Seria II|F.C. Ploiesti|Textila Sfântu Gheorghe|Textila Buhusi
1946-47|Seria III|Dermata Cluj|Karres Medias|Phoenix Baia Mare
1947-48|Seria I|Desrobirea Constanta|Soimii C.F.R. Sibiu|Socec Lafayette Bucuresti
1947-48|Seria a II-a|Metalochimic Bucuresti|Concordia Ploiesti|Textila Sfântu Gheorghe
1947-48|Seria a III-a|Politehnica Timisoara|C.A.M. Timisoara|Mica Brad
1947-48|Seria a IV-a|Phoenix Baia Mare|Industria Sârmei Câmpia Turzii|Crisana C.F.R. Oradea
1948-49|Seria I|C.F.R. Sibiu|A.R.L.U.S. Bacau|Textila Sfântu Gheorghe
1948-49|Seria a II-a|Dinamo B Bucuresti|Metalochimic Resita|C.S.M. Baia Mare
1950|Seria I|Dinamo Orasul Stalin|Metalul Bucuresti|Partizanul Moreni
1950|Seria a II-a|Stiinta Cluj|C.S. Armata Cluj|Partizanul Medias
1951|Seria I|C.S.A. Câmpulung Moldovenesc|Flacara Moreni|Flacara Ploiesti
1951|Seria a II-a|Metalul Câmpia Turzii|Metalul Sibiu|Flacara Medias
1952|Seria I|Locomotiva G.R. Bucuresti|Locomotiva Iasi|Spartac Bucuresti
1952|Seria a II-a|Stiinta Timisoara|Flacara Medias|Locomotiva Arad
1953|Seria I|Flacara Ploiesti|Spartac Bucuresti|Metalul Câmpina
1953|Seria a II-a|Metalul Hunedoara|Metalul Câmpia Turzii|Locomotiva Cluj
1954|Seria I|Progresul FB Bucuresti|Progresul Sibiu|Vointa Bucuresti
1954|Seria a II-a|Avîntul Reghin|Flacara Medias|Flamura Rosie Cluj
1954|Seria a III-a|Locomotiva Constanta|Dinamo Bacau|Locomotiva Iasi
1955|Seria I|Locomotiva Bucuresti|Progresul Sibiu|Met. Tractorul Brasov
1955|Seria a II-a|Progresul Oradea|Metalul Cîmpia Turzii|Metalul Resita
1955|Seria a III-a|Dinamo Bacau|Flacara Cîmpina|Flacara 1 Mai Ploiesti
1956|Seria I|Recolta Tîrgu Mures|Energia Hunedoara|Energia Cîmpia Turzii
1956|Seria a II-a|Metalul Steagul Rosu Brasov|Progresul C.P.C.S. Bucuresti|Energia 1 Mai Ploiesti
1957-58|Seria I|Stiinta Cluj|Corvinul Hunedoara|Industria Sîrmei Cîmpia Turzii
1957-58|Seria a II-a|Farul Constanta|Dinamo Bacau|Rapid II Bucuresti
1958-59|Seria I|Minerul Lupeni|C.F.R. Timisoara|C.S.A. Sibiu
1958-59|Seria a II-a|TAROM Bucuresti|Metalul Titanii Bucuresti|Flacara Moreni
1959-60|Seria I|C.S.M.S.Iasi|Dinamo Galati|Prahova Ploiesti
1959-60|Seria a II-a|Stiinta Timisoara|Dinamo Obor Bucuresti|Dinamo Pitesti
1959-60|Seria a III-a|Corvinul Hunedoara|C.S.M. Baia Mare|C.S. Oradea
1960-61|Seria I|Metalul Tîrgoviste|Dinamo Galati|Flacara Moreni
1960-61|Seria a II-a|Dinamo Pitesti|Stiinta Craiova|Stiinta Bucuresti
1960-61|Seria a III-a|Jiul Petrosani|C.S.M. Baia Mare|Industria Sîrmei Cîmpia Turzii
1961-62|Seria I|C.S.M.S. Iasi|Poiana Cîmpina|Prahova Ploiesti
1961-62|Seria a II-a|Farul Constanta|C.S.M. Resita|Dinamo Obor Bucuresti
1961-62|Seria a III-a|C.S.M. Crisana Oradea|Industria Sîrmei Cîmpia Turzii|Muresul Tîrgu Mures
1962-63|Seria I|Siderurgistul Galati|Metalul Tîrgoviste|Foresta Falticeni
1962-63|Seria a II-a|Dinamo Pitesti|C.S.M. Resita|C.S.M. Sibiu
1962-63|Seria a III-a|Crisul Oradea|C.F.R. Timisoara|Minerul Baia Mare
1963-64|Seria I|Stiinta Craiova|Metalul Tîrgoviste|Poiana Cîmpina
1963-64|Seria a II-a|Minerul Baia Mare|C.S.M. Resita|C.F.R. Timisoara
1964-65|Seria I|Siderurgistul Galati|Dinamo Bacau|Flacara Moreni
1964-65|Seria a II-a|Stiinta Timisoara|Industria Sîrmei Cîmpia Turzii|Clujeana Cluj
1965-66|Seria I|Progresul Bucuresti|Stiinta Bucuresti|Metalurgistul Bucuresti
1965-66|Seria a II-a|Jiul Petrila|Minerul Baia Mare|Vagonul Arad
1966-67|Seria I|Dinamo Bacau|Siderurgistul Galati|Chimia Suceava
1966-67|Seria a II-a|A.S.A. Tîrgu Mures|Minerul Baia Mare|Vagonul Arad
1967-68|Seria I|Politehnica Iasi|Politehnica Galati|Electronica Obor Bucuresti
1967-68|Seria a II-a|Vagonul Arad|Crisul Oradea|C.F.R. Timisoara
1968-69|Seria I|Steagul Rosu Brasov|Politehnica Galati|Metalul Bucuresti
1968-69|Seria a II-a|C.F.R. Cluj|C.S.M. Resita|Olimpia Oradea
1969-70|Seria I|Progresul Bucuresti|Metalul Tîrgoviste|Politehnica Galati
1969-70|Seria a II-a|C.F.R. Timisoara|C.S.M. Sibiu|Minerul Baia Mare
1970-71|Seria I|A.S.A. Tg.Mures|Sportul Studentesc Bucuresti|Metalul Tîrgoviste
1970-71|Seria a II-a|Crisul Oradea|Politehnica Timisoara|C.S.M. Sibiu
1971-72|Seria I|Sportul Studentesc Bucuresti|Progresul Bucuresti|S.N. Oltenita
1971-72|Seria a II-a|C.S.M. Resita|Minerul Baia Mare|Politehnica Timisoara
1972-73|Seria I|Politehnica Iasi|Metalul Bucuresti|Gloria Buzau
1972-73|Seria a II-a|Politehnica Timisoara|F.C. Bihor Oradea|Olimpia Satu Mare
1973-74|Seria I|F.C. Galati|Gloria Buzau|Stiinta Bacau
1973-74|Seria a II-a|Chimia Rîmnicu Vîlcea|Soimii Sibiu|Dinamo Slatina
1973-74|Seria a III-a|Olimpia Satu Mare|F.C. Bihor Oradea|U.M. Timisoara
1974-75|Seria I|S.C. Bacau|Progresul Braila|Gloria Buzau
1974-75|Seria a II-a|Rapid Bucuresti|Progresul Bucuresti|C.S. Tîrgoviste
1974-75|Seria a III-a|F.C. Bihor Oradea|Soimii Sibiu|Minerul Baia Mare
1975-76|Seria I|F.C.M. Galati|F.C. Braila|Petrolul Ploiesti
1975-76|Seria a II-a|Progresul Bucuresti|Dinamo Slatina|Steagul Rosu Brasov
1975-76|Seria a III-a|Corvinul Hunedoara|Soimii Sibiu|F.C. Baia Mare
1976-77|Seria I|Petrolul Ploiesti|Gloria Buzau|Relonul Savinesti
1976-77|Seria a II-a|C.S. Tîrgoviste|Steagul Rosu Brasov|Chimia Rîmnicu Vîlcea
1976-77|Seria a III-a|Olimpia Satu Mare|Gloria Bistrita|F.C. Baia Mare
1977-78|Seria I|Gloria Buzau|F.C.M. Galati|I.C.I.M. Brasov
1977-78|Seria a II-a|Chimia Rîmnicu Vîlcea|Dinamo Slatina|Metalul Plopeni
1977-78|Seria a III-a|F.C. Baia Mare|C.F.R. Cluj-Napoca|Universitatea Cluj
1978-79|Seria I|F.C.M. Galati|Steagul Rosu Brasov|C.S.M. Suceava
1978-79|Seria a II-a|Viitorul Scornicesti|Metalul Bucuresti|Metalul Plopeni
1978-79|Seria a III-a|Universitatea Cluj|Gloria Bistrita|F.C.M. Resita
1979-80|Seria I|F.C.M. Brasov|F.C. Constanta|C.S. Botosani
1979-80|Seria a II-a|Progresul Vulcan Bucuresti|Rapid Bucuresti|Petrolul Ploiesti
1979-80|Seria a III-a|Corvinul Hunedoara|F.C. Bihor Oradea|U.T. Arad
1980-81|Seria I|F.C. Constanta|Gloria Bistrita|Unirea Dinamo Focsani
1980-81|Seria a II-a|C.S. Tîrgoviste|F.C. Petrolul Ploiesti|Rapid Bucuresti
1980-81|Seria a III-a|U.T. Arad|F.C. Olimpia Satu Mare|Înfratirea Oradea
1981-82|Seria I|Politehnica Iasi|Gloria Bistrita|Unirea Dinamo Focsani
1981-82|Seria a II-a|F.C. Petrolul Ploiesti|Rapid Bucuresti|Unirea Alexandria
1981-82|Seria a III-a|F.C. Bihor Oradea|F.C. Baia Mare|Aurul Brad
1982-83|Seria I|Dunarea C.S.U. Galati|Gloria Buzau|Otelul Galati
1982-83|Seria a II-a|Rapid Bucuresti|Dinamo Victoria Bucuresti|I.P. Aluminiu Slatina
1982-83|Seria a III-a|F.C. Baia Mare|U.T. Arad|Universitatea Cluj
1983-84|Seria I|Gloria Buzau|Gloria Bistrita|Partizanul Bacau
1983-84|Seria a II-a|F.C.M. Brasov|Soimii I.P.A. Sibiu|Dinamo Victoria Bucuresti
1983-84|Seria a III-a|Politehnica Timisoara|Universitatea Cluj|C.S.M. Resita
1984-85|Seria I|F.C. Petrolul Ploiesti|Dunarea C.S.U. Galati|Otelul Galati
1984-85|Seria a II-a|Dinamo Victoria Bucuresti|Soimii Sibiu|Progresul Vulcan Bucuresti
1984-85|Seria a III-a|Universitatea Cluj|Gloria Bistrita|C.S.M. Resita
1985-86|Seria I|Otelul Galati|Politehnica Iasi|Dunarea C.S.U. Galati
1985-86|Seria a II-a|Flacara Moreni|Progresul Vulcan Bucuresti|C.S. Tîrgoviste
1985-86|Seria a III-a|Jiul Petrosani|F.C.M. Baia Mare|Gloria Bistrita
1986-87|Seria I|C.S.M. Suceava|Politehnica Iasi|F.C.M. Progresul Braila
1986-87|Seria a II-a|A.S.A. Tîrgu Mures|Progresul Vulcan Bucuresti|Electroputere Craiova
1986-87|Seria a III-a|Politehnica Timisoara|F.C. MaraMures Baia Mare|F.C. Bihor Oradea
1987-88|Seria I|F.C. Constanta|Politehnica Iasi|F.C.M. Progresul Braila
1987-88|Seria a II-a|F.C. Inter Sibiu|Jiul Petrosani|Gloria Pandurii Tîrgu Jiu
1987-88|Seria III|F.C. Bihor Oradea|Gloria Bistrita|U.T. Arad
1988-89|Seria I|F.C. Petrolul Ploiesti|F.C.M. Progresul Braila|Unirea Focsani
1988-89|Seria a II-a|Jiul Petrosani|Chimia Rîmnicu Vîlcea|ElectroMures Tîrgu Mures
1988-89|Seria a III-a|Politehnica Timisoara|U.T. Arad|Olimpia Satu Mare
1989-90|Seria I|F.C.M. Progresul Braila|Gloria Buzau|Otelul Galati
1989-90|Seria a II-a|Rapid Bucuresti|A.S. Drobeta Turnu Severin|Unirea Alba Iulia
1989-90|Seria a III-a|Gloria Bistrita|U.T. Arad|F.C. MaraMures Baia Mare
1990-91|Seria I|Otelul Galati|Gloria Buzau|Ceahlaul Piatra Neamt
1990-91|Seria a II-a|Electroputere Craiova|Chimia Rîmnicu Vîlcea|C.S. Tîrgoviste
1990-91|Seria a III-a|A.S.A. ElectroMures Tg. Mures|C.F.R. Timisoara|Olimpia Satu Mare
1991-92|Seria I|Progresul Bucuresti|Gloria C.F.R. Galati|Autobuzul Bucuresti
1991-92|Seria a II-a|C.S.M. Resita|U.T. Arad|Jiul Petrosani
1991-92|Seria a III-a|Universitatea Cluj|F.C.M. Baia Mare|Ceahlaul Piatra Neamt
1992-93|Seria I|Ceahlaul Piatra Neamt|Steaua Mizil|F.C. Arges Pitesti
1992-93|Seria a II-a|U.T. Arad|F.C. Bihor Oradea|Jiul Petrosani
1993-94|Seria I|F.C. Arges Pitesti|Politehnica Iasi|Steaua Mizil
1993-94|Seria a II-a|F.C. MaraMures Baia Mare|Unirea Alba Iulia|C.S.M. Resita
1994-95|Seria I|F.C. Selena Bacau|Dacia Unirea Braila|Politehnica Iasi
1994-95|Seria a II-a|Politehnica Timisoara|Corvinul Hunedoara|C.F.R. Timisoara
1995-96|Seria I|Otelul Tîrgoviste|Dacia Unirea Braila|Metrom Brasov
1995-96|Seria a II-a|Jiul Petrosani|Foresta Falticeni|A.S.A. Tîrgu Mures
1996-97|Seria I|Foresta Falticeni|Precizia Sacele|Dacia Unirea Braila
1996-97|Seria a II-a|C.S.M. Resita|Electroputere Craiova|Gaz Metan Medias
1997-98|Seria I|Astra Ploiesti|F.C. Onesti|F.C. Brasov
1997-98|Seria a II-a|Olimpia Satu Mare|Electroputere Craiova|F.C. MaraMures Baia Mare
1998-99|Seria I|F.C. Brasov|Rocar Bucuresti|Cimentul Fieni
1998-99|Seria a II-a|Extensiv Craiova|U.T. Arad|A.R.O. Cîmpulung
1999-00|Seria I|Foresta Falticeni|A.S. Midia Navodari|Sportul Studentesc Bucuresti
1999-00|Seria a II-a|Gaz Metan Medias|A.R.O. Câmpulung|Corvinul Hunedoara
2000-01|Seria I|Sportul Studentesc Bucuresti|Farul Constanta|AS Midia Navodari
2000-01|Seria II|U.M. Timisoara|FC Baia Mare|CSM Resita
2001-02|Seria I|Fulgerul/AEK Bucuresti|Cimentul Fieni|Electromagnetica Bucuresti
2001-02|Seria II|U.T. Arad|FC Baia Mare|Extensiv Craiova
2002-03|Seria I|Petrolul Ploiesti|Gloria Buzau|FC Onesti
2002-03|Seria II|Apullum Alba Iulia|FC Oradea|Gaz Metan Medias
2003-04|Seria I|Poli Unirea Iasi|FC Vaslui|Dacia Unirea Braila
2003-04|Seria II|Sportul Studentesc Bucuresti|Pandurii Lignitul Tg.Jiu|Dacia Mioveni
2003-04|Seria III|CFR Ecomax Cluj|Jiul Petrosani|Olimpia Satu Mare
2004-05|Seria I|FC Vaslui|CS Midia Navodari|Dunarea Galati
2004-05|Seria II|Pandurii Lignitul Tg.Jiu|FC Sibiu|CS Otopeni
2004-05|Seria III|Jiul Petrosani|Gaz Metan Medias|FC Oradea
2005-06|Seria I|Ceahlaul Piatra Neamt|Forex Brasov|FC Brasov
2005-06|Seria II|Universitatea Craiova|Unirea Valahorum Urziceni|Petrolul Ploiesti
2005-06|Seria III|CF Liberty Salonta|FC Bihor Oradea|Universitatea Cluj
2006-07|Seria I|FC Delta Tulcea|Gloria Buzău|FC Petrolul Ploieşti
2006-07|Seria II|Universitatea Cluj|Dacia Mioveni|CSM Râmnicu Vâlcea
2007-08|Seria I|FC Braşov|CS Otopeni|FC Petrolul Ploieşti
2007-08|Seria II|FC 2005 Piteşti SA|CS Gaz Metan Mediaş|CSM Râmnicu Vâlcea
2008-09|Seria I|FC Ceahlăul Piatra Neamţ|CSM Ploieşti|FC Delta Tulcea
2008-09|Seria II|FC Unirea Alba Iulia|FC Internaţional Curtea Argeş|FCM Târgu Mureş
2009-10|Seria I|FC Victoria Brăneşti|Sportul Studenţesc Bucureşti|FC Petrolul Ploieşti
2009-10|Seria II|FCM Târgu Mureş|CFM Universitatea Cluj|CS Dacia Mioveni
2010-11|Seria I|FC Ceahlăul Piatra Neamţ|CS Concordia Chiajna|AFC Săgeata Năvodari
2010-11|Seria II|FC Petrolul Ploieşti|FC Bihor Oradea|CS Mioveni
2011-12|Seria I|CSMS Iaşi|Viitorul Constanţa|Delta Tulcea
2011-12|Seria II|Politehnica Timişoara|Gloria Bistriţa|Gaz Metan Severin
2012-13|Seria I|FC Botoşani|Săgeata Năvodari|Delta Tulcea
2012-13|Seria II|Corona Braşov|ACS Poli Timişoara|Damila Măciuca
2013-14|Seria I|CS Municipal Studenţesc Iaşi|SC FC Rapid SA București|AFC Unirea 04 Slobozia
2013-14|Seria II|CS Universitatea Craiova SA|AS FC ASA Târgu Mureş 2013|CSM Râmnicu Vâlcea
2014-15|Seria I|SC FC Voluntari SA|ACS FC Academica Argeș|FC Gloria Buzău
2014-15|Seria II|ACS Poli Timișoara|CS Mioveni|CS Metalul Reșița SA
2015-16|Seria I|SC FC Rapid SA București|AFC Dunărea 2005 Călărași|ACS Dacia Unirea Brăila
2015-16|Seria II|CS Gaz Metan Mediaș|ACS UTA Bătrâna Doamnă|FC Chindia Târgoviște
2016-17||CS Juventus București|Sepsi OSK Sfântu Gheorghe|ACS UTA Bătrâna Doamnă
2017-18||AFC Dunărea 2005 Călărași|AFC Hermannstadt (Sibiu)|AFC Chindia Târgoviște
2018-19||AFC Chindia Târgoviște|ACS FC Academica Clinceni|AS FC Universitatea Cluj
2019-20||AFC UTA Arad|ACS Campionii FC Argeș|CS Mioveni
2020-21||U Craiova 1948 SA|Fotbal Club Rapid|CS Mioveni
2021-22||ACS Petrolul 52 Ploiești|AFC Hermannstadt (Sibiu)|AS FC Universitatea Cluj
2022-23||ACSM Politehnica Iași|CSA Steaua București|ACS Suporter C. Oțelul Galați
2023-24||AFC Unirea 04 Slobozia|CS Corvinul 1921 Hunedoara|CS Comunal 1599 Șelimbăr
2024-25||ACS Campionii FC Argeș|CSA Steaua București|AFK Csíkszereda (Mierc. Ciuc)
2025-26||CS Corvinul 1921 Hunedoara|Sepsi OSK Sfântu Gheorghe|SC FC Voluntari SA
`;

export const ROMANIAN_LIGA_II_PODIUMS: Array<[string, string, string[]]> = PODIUM_DATA.trim()
  .split('\n')
  .map((line) => {
    const [season, group, ...names] = line.split('|');
    if (names.length !== 3 || names.some((name) => !name))
      throw new Error(`罗乙来源前三名格式错误：${line}`);
    return [season, group, names];
  });

function sourceUrl(season: string) {
  const year = Number(season.slice(0, 4)) + (season.includes('-') ? 1 : 0);
  if (year <= 2000) return `${ROMANIAN_LIGA_II_HISTORY_URL}#${String(year % 100).padStart(2, '0')}`;
  return `https://www.rsssf.org/tablesr/roem${year < 2010 ? String(year).slice(-2) : year}.html${year >= 2010 ? '#liga2' : ''}`;
}

const groupNames: Record<string, string> = {
  'Seria I': '第一组',
  'Seria Municipiilor (I)': '第一组',
  'Seria a II-a': '第二组',
  'Seria II': '第二组',
  'Seria a III-a': '第三组',
  'Seria III': '第三组',
  'Seria a IV-a': '第四组',
  'Seria a V-a': '第五组',
  'Seria Est': '东组',
  'Seria Vest': '西组',
  'Seria Est. Grupa Sud': '东区南组',
  'Seria Est. Grupa Nord': '东区北组',
  'Seria Vest. Grupa Sud': '西区南组',
  'Seria Vest. Grupa Nord': '西区北组'
};
const placements = [
  CompetitionStandingPlacement.CHAMPION,
  CompetitionStandingPlacement.RUNNER_UP,
  CompetitionStandingPlacement.THIRD_PLACE
];
const labels = ['冠军', '亚军', '季军'];
const seasonNotes: Record<string, string> = {
  '1934-35': '保留五组最终名次，组间升级决赛及升降级附加赛不重复记奖。',
  '1935-36': '保留五组最终名次，组间升级决赛及对甲级队附加赛不另计荣誉。',
  '1938-39': '四个平行组分别统计，西区北组第三为克卢日大学，不写成全国季军。',
  '1939-40': 'SSM Resita为独立Muncitorul球队，不归库内UDR/Metalul雷希察。',
  '1940-41': 'Juventus Bucuresti是佩特罗鲁前身；SSM Resita不归库内雷希察。',
  '1948-49': 'Dinamo B Bucuresti不归迪纳摩一队，Metalochimic Resita亚军归库内雷希察。',
  '1950': 'Dinamo Orasul Stalin为另一家历史球队，不归布加勒斯特迪纳摩。',
  '1953': '佩特罗鲁旧名Flacara Ploiesti本年冠军，维基汇总误写1954，以逐届最终表为准。',
  '1957-58': '不含1957春季过渡杯；Rapid II第三不归快速一队。',
  '1960-61': 'Stiinta Craiova亚军按项目口径归克拉约瓦大学1948。',
  '1963-64': 'Stiinta Craiova冠军按项目口径归克拉约瓦大学1948，不归2013年新CS队。',
  '2005-06': '旧FC克拉约瓦冠军、乌尔济切尼亚军取第二组最终榜；升级附加赛不重复计奖。',
  '2011-12': 'Viitorul Constanţa亚军按项目合并口径归康斯坦察灯塔，保留原队名。',
  '2013-14': '采用争冠组最终榜，新CS克拉约瓦冠军；不采用常规赛排名。',
  '2014-15': '采用争冠组最终榜；第三CS Metalul Resita SA来自Damila迁址，与库内雷希察分开。',
  '2015-16': '采用争冠组最终榜，UTA第二组亚军，不取常规赛第三。',
  '2016-17': '全国单组；本届CS Juventus Bucuresti为后来的Daco-Getica，不是佩特罗鲁前身。',
  '2019-20': '疫情后采用争冠附加赛最终表，UTA冠军、阿尔杰什亚军、Mioveni第三。',
  '2020-21': '采用争冠组最终表；灯塔与佩特罗鲁保级组第一不另记冠军。',
  '2022-23': 'CSA最终亚军，即使无升级资格也不改变名次；钢铁第三、迪纳摩第四不调换。',
  '2023-24': '争冠组第三为Selimbar，Gloria Buzau第四不因升级改记季军。',
  '2024-25': '阿尔杰什冠军、CSA亚军、Csikszereda第三；CSA无升级资格不改变名次。',
  '2025-26': '采用争冠组最终榜，Corvinul冠军、Sepsi亚军、Voluntari第三；保级组不另计前三。'
};

export const ROMANIAN_LIGA_II_PATCHES: SeedCompetitionPatch[] = ROMANIAN_LIGA_II_PODIUMS.map(
  ([season, sourceGroup, names]) => {
    const group = sourceGroup ? groupNames[sourceGroup] : '';
    if (sourceGroup && !group) throw new Error(`未知罗乙分组：${sourceGroup}`);
    const groups = ROMANIAN_LIGA_II_PODIUMS.filter(([s]) => s === season).length;
    const groupNote = group
      ? `本届为${group}（${sourceGroup}）最终名次，同季共${groups}组，冠军分按1/${groups}计，亚季不分摊。`
      : '本届为全国单组最终名次。';
    const missing = names.flatMap((name, i) => (SOURCE_CLUBS[name] ? [] : [`${labels[i]}${name}`]));
    return {
      competitionCode: ROMANIAN_LIGA_II_CODE,
      name: `${season}${group ? ` ${group}` : ''}`,
      season,
      year: Number(season.slice(0, 4)) + (season.includes('-') ? 1 : 0),
      quantity: null,
      host: null,
      externalUrl: sourceUrl(season),
      standingMode: CompetitionEditionStandingMode.LEAGUE_TOP_THREE,
      championGroupKey: group ? `${ROMANIAN_LIGA_II_CODE}:${season}` : null,
      championShare: group ? groups : null,
      remark: [
        `来源名次：${names.map((name, i) => `${labels[i]}${name}`).join('；')}。`,
        missing.length ? `库外或独立球队名次留空：${missing.join('、')}。` : null,
        groupNote,
        seasonNotes[season],
        `来源：${sourceUrl(season)}`
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((sourceName, index) =>
        SOURCE_CLUBS[sourceName]
          ? [
              {
                placement: placements[index],
                clubName: SOURCE_CLUBS[sourceName],
                remark: `来源名${sourceName}；${group || '全国'}最终${labels[index]}。${groupNote}${seasonNotes[season] || ''}`
              }
            ]
          : []
      )
    };
  }
);

export const ROMANIAN_LIGA_II_EXPECTED = { editions: 204, standings: 108 };
export const ROMANIAN_LIGA_II_EXPECTED_SCORES: Record<string, number> = {
  佩特罗鲁: 6.3,
  布加勒斯特快速: 4.17,
  克卢日大学: 5.19,
  阿尔杰什: 3.56,
  康斯坦察灯塔: 3.02,
  阿拉德纺织厂: 5.48,
  雷希察: 5.33,
  克拉约瓦大学1948: 2.23,
  加拉茨钢铁: 1.66,
  CFR克卢日: 1.73,
  阿斯特拉: 0.9,
  克拉约瓦大学: 0.5,
  CSA布加勒斯特星: 0.8,
  乌尔济切尼: 0.4
};
