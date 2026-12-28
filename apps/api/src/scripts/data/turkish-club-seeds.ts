import type { ManualClubSeed } from './manual-club-seeds.js';

export const TURKISH_ADDITIONAL_CLUB_SEEDS: ManualClubSeed[] = [
  { uid: '1878', name: '萨姆松体育', englishName: 'Samsunspor', page: 'Samsunspor' },
  { uid: '1867', name: '布尔萨体育', englishName: 'Bursaspor', page: 'Bursaspor' },
  { uid: '1301257', name: '埃斯基谢希尔体育', englishName: 'Eskişehirspor', page: 'Eskişehirspor' },
  { uid: '1863', name: '阿尔泰', englishName: 'Altay SK', page: 'Altay_S.K.' },
  {
    uid: '130338',
    name: '哥兹塔比',
    englishName: 'Göztepe SK',
    alias: '哥兹泰佩',
    page: 'Göztepe_S.K.'
  },
  { uid: '1873', name: '青年联合', englishName: 'Gençlerbirliği SK', page: 'Gençlerbirliği_S.K.' },
  { uid: '130344', name: '科尼亚体育', englishName: 'Konyaspor', page: 'Konyaspor' },
  { uid: '130382', name: '锡瓦斯体育', englishName: 'Sivasspor', page: 'Sivasspor' },
  { uid: '130354', name: '博卢体育', englishName: 'Boluspor', page: 'Boluspor' },
  { uid: '1862', name: '阿达纳体育', englishName: 'Adanaspor', page: 'Adanaspor' },
  {
    uid: '1872',
    name: '加济安泰普体育',
    englishName: 'Gaziantepspor',
    shortName: '加济安泰普',
    page: 'Gaziantepspor',
    exists: false,
    remark: '历史Gaziantepspor，2020年停止活动；与现代Gaziantep FK分别统计。'
  },
  {
    uid: '130379',
    name: '马拉蒂亚体育',
    englishName: 'Malatyaspor',
    page: 'Malatyaspor',
    remark: '旧Malatyaspor，与Yeni Malatyaspor（新马拉蒂亚体育）分别统计。'
  },
  {
    uid: '450295',
    name: '宗古尔达克体育',
    englishName: 'Zonguldakspor',
    alias: '祖古尔达克',
    shortName: '宗古尔达克',
    page: 'Fenerspor',
    sourceUrl: 'https://www.halkinsesi.com.tr/fenerspor-zonguldakspor-59-yasinda',
    remark:
      '历史Zonguldakspor，后改名Fenerspor；不承接现代Zonguldak Kömürspor／Zonguldakspor FK的成绩。'
  },
  {
    uid: '1864',
    name: 'MKE安卡拉力量',
    englishName: 'MKE Ankaragücü',
    alias: '安卡拉古库',
    page: 'MKE_Ankaragücü'
  },
  { uid: '1876', name: '科贾埃利体育', englishName: 'Kocaelispor', page: 'Kocaelispor' },
  { uid: '130346', name: '萨卡里亚体育', englishName: 'Sakaryaspor', page: 'Sakaryaspor' },
  {
    uid: '1875',
    name: '开塞利体育',
    englishName: 'Kayserispor',
    page: 'Kayserispor',
    remark:
      '按用户确认的实体沿革口径：2004年前来源名Erciyesspor的成绩归本档案；2004年前来源名Kayserispor的成绩归阿辛耶斯堡UID8481880，均保留历史队名。'
  },
  { uid: '455778', name: '阿克希萨尔体育', englishName: 'Akhisarspor', page: 'Akhisarspor' },
  { uid: '1865', name: '安塔利亚体育', englishName: 'Antalyaspor', page: 'Antalyaspor' },
  { uid: '458718', name: '阿拉尼亚体育', englishName: 'Alanyaspor', page: 'Alanyaspor' },
  {
    uid: '450573',
    name: '阿达纳代米尔体育',
    englishName: 'Adana Demirspor',
    alias: '阿达纳德米尔体育',
    shortName: '代米尔',
    page: 'Adana_Demirspor'
  },
  {
    uid: '130345',
    name: '梅尔辛伊德曼尤尔杜',
    englishName: 'Mersin İdman Yurdu',
    shortName: '梅尔辛',
    page: 'Mersin_İdman_Yurdu',
    exists: false,
    remark: '1925年成立、2019年解散的Mersin İdman Yurdu；不合并现代同城球队成绩。'
  },
  {
    uid: '8481880',
    name: '阿辛耶斯堡',
    englishName: 'Kayseri Erciyesspor',
    alias: '开塞利埃尔吉耶斯体育',
    page: 'Kayseri_Erciyesspor',
    exists: false,
    remark:
      '2018年停止活动。按用户确认的实体沿革口径，承接2004年前来源名Kayserispor的成绩；2004年前Erciyesspor成绩归现开塞利体育UID1875，不重复计入。'
  }
].map(({ page, sourceUrl, ...club }) => ({
  ...club,
  countryName: '土耳其',
  confederationCode: 'UEFA',
  externalUrl: sourceUrl ?? `https://en.wikipedia.org/wiki/${encodeURIComponent(page)}`,
  exists: club.exists ?? true,
  visibleInCatalog: false
}));

const sourceNames: Record<string, string> = {
  Trabzonspor: '特拉布宗体育',
  Samsunspor: '萨姆松体育',
  Bursaspor: '布尔萨体育',
  Eskişehirspor: '埃斯基谢希尔体育',
  Altay: '阿尔泰',
  Göztepe: '哥兹塔比',
  哥兹泰佩: '哥兹塔比',
  Gençlerbirliği: '青年联合',
  Konyaspor: '科尼亚体育',
  Sivasspor: '锡瓦斯体育',
  Boluspor: '博卢体育',
  Adanaspor: '阿达纳体育',
  Gaziantepspor: '加济安泰普体育',
  Malatyaspor: '马拉蒂亚体育',
  Zonguldakspor: '宗古尔达克体育',
  旧宗古尔达克体育: '宗古尔达克体育',
  Ankaragücü: 'MKE安卡拉力量',
  'MKE Ankaragücü': 'MKE安卡拉力量',
  安卡拉古库: 'MKE安卡拉力量',
  Kocaelispor: '科贾埃利体育',
  Sakaryaspor: '萨卡里亚体育',
  Kayserispor: '开塞利体育',
  'Kayseri Erciyesspor': '阿辛耶斯堡',
  开塞利埃尔吉耶斯体育: '阿辛耶斯堡',
  Akhisarspor: '阿克希萨尔体育',
  'Akhisar Belediye Gençlik ve Spor': '阿克希萨尔体育',
  Antalyaspor: '安塔利亚体育',
  Alanyaspor: '阿拉尼亚体育',
  'Adana Demirspor': '阿达纳代米尔体育',
  阿达纳德米尔体育: '阿达纳代米尔体育',
  'Mersin İdman Yurdu': '梅尔辛伊德曼尤尔杜'
};

export function resolveTurkishClubName(sourceName: string, year?: number) {
  if (year !== undefined && year <= 2004) {
    if (sourceName === 'Kayserispor' || sourceName === '开塞利体育') return '阿辛耶斯堡';
    if (sourceName === 'Erciyesspor' || sourceName === 'Kayseri Erciyesspor') return '开塞利体育';
  }
  return sourceNames[sourceName] ?? sourceName;
}
