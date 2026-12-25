import type { ManualClubSeed } from './manual-club-seeds.js';

export const ROMANIAN_ADDITIONAL_CLUB_SEEDS: ManualClubSeed[] = [
  {
    uid: '57113687',
    name: '阿拉德纺织厂',
    englishName: 'FC UTA Arad',
    shortName: 'UTA阿拉德',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_UTA_Arad',
    exists: true
  },
  {
    uid: '57151160',
    name: '佩特罗鲁',
    englishName: 'FC Petrolul Ploiești',
    alias: '普洛耶什蒂石油',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Petrolul_Ploie%C8%99ti',
    exists: true,
    remark: '承接老Petrolul及迁址前Juventus București的传统成绩；2016年重建后沿用俱乐部历史。'
  },
  {
    uid: '1502',
    name: '阿尔杰什',
    englishName: 'FC Argeș Pitești',
    alias: '阿尔杰什皮特什蒂、阿加斯',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Arge%C8%99_Pite%C8%99ti',
    exists: true
  },
  {
    uid: '2000104441',
    name: '康斯坦察灯塔',
    englishName: 'FCV Farul Constanța',
    externalUrl: 'https://en.wikipedia.org/wiki/FCV_Farul_Constan%C8%9Ba',
    exists: true,
    remark:
      '按用户确认的合并口径，汇总老Farul及2021年合并前Viitorul Constanța的成绩；未来队2016-17罗甲冠军及2018-19季军均归此档案并保留来源队名，不重复建队计分。'
  },
  {
    uid: '57110823',
    name: '阿斯特拉',
    englishName: 'FC Astra Giurgiu',
    alias: '阿斯特拉久尔久',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Astra_Giurgiu',
    exists: false,
    remark: '历史俱乐部，2022年退出联赛后解散；Astra Ploiești等旧名统一。'
  },
  {
    uid: '1515',
    name: '克卢日大学',
    englishName: 'FC Universitatea Cluj',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Universitatea_Cluj',
    exists: true
  },
  {
    uid: '7546743',
    name: '蒂米什瓦拉里彭西亚',
    englishName: 'FC Ripensia Timișoara',
    alias: '蒂米什瓦拉里蓬西亚',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Ripensia_Timi%C8%99oara',
    exists: true,
    remark:
      '1928年创办，1948年停办、2012年重建，按俱乐部传统合并历史成绩；与Chinezul及Politehnica Timișoara分别统计。'
  },
  {
    uid: '7542199',
    name: '乌尔济切尼',
    englishName: 'FC Unirea Urziceni',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Unirea_Urziceni',
    exists: false,
    remark: '历史俱乐部，2011年解散。'
  },
  {
    uid: '7546405',
    name: '布加勒斯特维纳斯',
    englishName: 'AS Venus București',
    externalUrl: 'https://en.wikipedia.org/wiki/AS_Venus_Bucure%C8%99ti',
    exists: true,
    remark:
      '1914年创办，1949年停办、2014年重建；历史成绩按传统合并。按用户确认的当前维基主表口径计7次罗甲冠军及1920-21亚军，RSSSF另将该届计为冠军，分歧记对应届次。'
  },
  {
    uid: '7546756',
    name: '蒂米什瓦拉',
    englishName: 'Chinezul Timișoara',
    externalUrl: 'https://en.wikipedia.org/wiki/Chinezul_Timi%C8%99oara',
    exists: false,
    remark:
      'UID 7546756对应历史Chinezul Timișoara（1910-1946），中文名按用户指定保存；1921-22至1926-27六连冠。不是Politehnica Timișoara，也不是Ripensia；不混入其他蒂米什瓦拉球队的成绩。'
  }
].map((club) => ({
  ...club,
  importKey: `manual:club:${club.uid}`,
  countryName: '罗马尼亚',
  confederationCode: 'UEFA',
  visibleInCatalog: false
}));

// 历史归属按用户确认的FM两队口径；详见romanian-liga-i数据源。
export const ROMANIAN_CLUB_SEEDS: ManualClubSeed[] = [
  {
    uid: '1500',
    importKey: 'manual:club:1500',
    name: '布加勒斯特迪纳摩',
    englishName: 'FC Dinamo București',
    countryName: '罗马尼亚',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Dinamo_Bucure%C8%99ti',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '7540205',
    importKey: 'manual:club:7540205',
    name: 'CFR克卢日',
    englishName: 'CFR Cluj',
    countryName: '罗马尼亚',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/CFR_Cluj',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '57171586',
    importKey: 'manual:club:57171586',
    name: '布加勒斯特快速',
    englishName: 'FC Rapid București',
    countryName: '罗马尼亚',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Rapid_Bucure%C8%99ti',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '57152989',
    importKey: 'manual:club:57152989',
    name: '加拉茨钢铁',
    englishName: 'ASC Oțelul Galați',
    countryName: '罗马尼亚',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/ASC_O%C8%9Belul_Gala%C8%9Bi',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '57111101',
    importKey: 'manual:club:57111101',
    name: '克拉约瓦大学',
    englishName: 'CS Universitatea Craiova',
    countryName: '罗马尼亚',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/CS_Universitatea_Craiova',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '57141891',
    importKey: 'manual:club:57141891',
    name: 'CSA布加勒斯特星',
    englishName: 'CSA Steaua București',
    countryName: '罗马尼亚',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/CSA_Steaua_Bucure%C8%99ti_(football)',
    exists: true,
    visibleInCatalog: false
  },
  ...ROMANIAN_ADDITIONAL_CLUB_SEEDS
];
