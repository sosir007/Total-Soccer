import { CHILE_BOSNIA_CLUB_SEEDS } from './chile-bosnia-club-seeds.js';
import { BRIDGE_CLUB_SEED } from './bridge-club-seed.js';
import { AFRICA_ASIA_SCOTLAND_CLUB_SEEDS } from './africa-asia-scotland-club-seeds.js';
import { QATAR_BALKAN_CLUB_SEEDS } from './qatar-balkan-club-seeds.js';
import { ROMANIAN_CLUB_SEEDS } from './romanian-club-seeds.js';
import { TURKISH_ADDITIONAL_CLUB_SEEDS } from './turkish-club-seeds.js';
import { GREEK_ADDITIONAL_CLUB_SEEDS } from './greek-club-seeds.js';
import { PAN_PACIFIC_ADDITIONAL_CLUB_SEEDS } from './pan-pacific-club-seeds.js';
import { SANTIAGO_MORNING_CLUB_SEED } from './chile-morning-club-seed.js';
import {
  GREECE_EXPANSION_CLUB_SEEDS,
  LIBYA_EXPANSION_CLUB_SEEDS
} from './greece-libya-club-seeds.js';
import type { SeedClub } from '../helpers/competition-seed.js';

export type ManualClubSeed = Omit<SeedClub, 'uid'> & {
  uid: string;
  importKey?: string;
  countryName: string;
  confederationCode: string;
};

export const MANUAL_CLUB_SEEDS: ManualClubSeed[] = [
  BRIDGE_CLUB_SEED,
  {
    uid: '9000000102',
    importKey: 'manual-club:quick-boys',
    name: '快客男孩',
    englishName: 'Quick Boys',
    alias: '快男队、快速男孩、KVV Quick Boys',
    countryName: '荷兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false,
    externalUrl: 'https://en.wikipedia.org/wiki/Quick_Boys',
    remark: '用户授权临时UID，非FM UID。业余赛事荣誉未建赛事，不映射为荷甲、荷乙或荷兰杯。'
  },
  ...AFRICA_ASIA_SCOTLAND_CLUB_SEEDS,
  ...CHILE_BOSNIA_CLUB_SEEDS.filter((club) => club.name !== '圣地亚哥早晨'),
  SANTIAGO_MORNING_CLUB_SEED,
  ...GREECE_EXPANSION_CLUB_SEEDS,
  ...LIBYA_EXPANSION_CLUB_SEEDS,
  ...PAN_PACIFIC_ADDITIONAL_CLUB_SEEDS,
  ...GREEK_ADDITIONAL_CLUB_SEEDS,
  {
    uid: '855',
    name: '沙托鲁',
    englishName: 'LB Châteauroux',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: true,
    externalUrl: 'https://en.wikipedia.org/wiki/LB_Ch%C3%A2teauroux'
  },
  {
    uid: '5341592',
    name: '的黎波里联合',
    englishName: 'Al-Ittihad Tripoli',
    alias: '的黎波里伊蒂哈德',
    countryName: '利比亚',
    confederationCode: 'CAF',
    visibleInCatalog: true,
    externalUrl: 'https://en.wikipedia.org/wiki/Al-Ittihad_Club_(Tripoli)'
  },
  ...TURKISH_ADDITIONAL_CLUB_SEEDS,
  ...QATAR_BALKAN_CLUB_SEEDS,
  ...ROMANIAN_CLUB_SEEDS,
  {
    uid: '441',
    importKey: 'manual-club:hnk-rijeka',
    name: '里耶卡',
    englishName: 'HNK Rijeka',
    countryName: '克罗地亚',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/HNK_Rijeka',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '440',
    importKey: 'manual-club:nk-osijek',
    name: '奥西耶克',
    englishName: 'NK Osijek',
    countryName: '克罗地亚',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/NK_Osijek',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '106749',
    importKey: 'manual-club:nk-slaven-belupo',
    name: '斯拉文贝鲁波',
    englishName: 'NK Slaven Belupo',
    countryName: '克罗地亚',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/NK_Slaven_Belupo',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '129859',
    importKey: 'manual-club:nk-lokomotiva-zagreb',
    name: '萨格勒布火车头',
    englishName: 'NK Lokomotiva Zagreb',
    countryName: '克罗地亚',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/NK_Lokomotiva_Zagreb',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '5100066',
    name: '沃克索普镇',
    englishName: 'Worksop Town',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    externalUrl: 'https://www.worksoptownfc.com/',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '727',
    name: '托基联',
    englishName: 'Torquay United',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Torquay_United_F.C.',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '514173',
    name: '图恩',
    englishName: 'FC Thun',
    countryName: '瑞士',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Thun',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '5340072',
    importKey: 'manual-club:js-kabylie',
    name: '卡比利亚',
    englishName: 'JS Kabylie',
    countryName: '阿尔及利亚',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/JS_Kabylie',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '5340073',
    importKey: 'manual-club:mc-alger',
    name: '阿尔及尔穆卢迪亚',
    englishName: 'MC Alger',
    shortName: 'MC阿尔及尔',
    alias: '阿尔及尔莫罗迪亚',
    countryName: '阿尔及利亚',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/MC_Alger',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '5340078',
    importKey: 'manual-club:cr-belouizdad',
    name: '贝鲁扎达',
    englishName: 'CR Belouizdad',
    alias: 'CR比罗达特',
    countryName: '阿尔及利亚',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/CR_Belouizdad',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '5340079',
    importKey: 'manual-club:es-setif',
    name: '塞蒂夫',
    englishName: 'ES Sétif',
    countryName: '阿尔及利亚',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/ES_S%C3%A9tif',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '5340080',
    importKey: 'manual-club:usm-alger',
    name: 'USM阿尔及尔',
    englishName: 'USM Alger',
    alias: '阿尔及尔联合',
    countryName: '阿尔及利亚',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/USM_Alger',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '529013',
    importKey: 'manual-club:mc-oran',
    name: '奥兰穆卢迪亚',
    englishName: 'MC Oran',
    shortName: 'MC奥兰',
    alias: '奥兰莫罗迪亚',
    countryName: '阿尔及利亚',
    confederationCode: 'CAF',
    externalUrl: 'https://en.wikipedia.org/wiki/MC_Oran',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '106813',
    name: '水原三星蓝翼',
    englishName: 'Suwon Samsung Bluewings',
    shortName: '水原三星',
    alias: '水原三星、Suwon Bluewings',
    countryName: '韩国',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Suwon_Samsung_Bluewings',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1535',
    name: '利雅得青年',
    englishName: 'Al-Shabab FC',
    shortName: '利雅得青年',
    alias: '利雅得沙巴布、Al-Shabab (Riyadh)',
    countryName: '沙特阿拉伯',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Al_Shabab_FC_(Riyadh)',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1860',
    importKey: 'manual-club:thai-farmers-bank',
    name: '泰国农民银行',
    englishName: 'Thai Farmers Bank FC',
    shortName: '泰国农民银行',
    alias: 'Thai Farmers Bank、Kasikornbank FC',
    countryName: '泰国',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Thai_Farmers_Bank_F.C.',
    remark: '已解散的泰国历史俱乐部；UID1860为用户指定的站内编号。',
    exists: false,
    visibleInCatalog: false
  },
  {
    uid: '156',
    name: '格拉茨风暴',
    englishName: 'SK Sturm Graz',
    shortName: '格拉茨风暴',
    alias: 'Sturm Graz',
    countryName: '奥地利',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/SK_Sturm_Graz',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '154',
    name: '林茨竞技',
    englishName: 'LASK',
    shortName: '林茨竞技',
    alias: 'LASK林茨、LASK Linz、Linzer ASK',
    countryName: '奥地利',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/LASK',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '16034828',
    name: '沃尔夫斯贝格',
    englishName: 'Wolfsberger AC',
    shortName: '沃尔夫斯贝格',
    alias: 'Wolfsberger AC/SK St. Andrä',
    countryName: '奥地利',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Wolfsberger_AC',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '137947',
    name: '弗洛里茨多夫',
    englishName: 'Floridsdorfer AC',
    shortName: '弗洛里茨多夫',
    alias: 'FAC',
    countryName: '奥地利',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Floridsdorfer_AC',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '137973',
    name: '阿尔特阿赫',
    englishName: 'SC Rheindorf Altach',
    shortName: '阿尔特阿赫',
    alias: '阿尔塔奇、SCR Altach、Altach',
    countryName: '奥地利',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/SCR_Altach',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '159',
    name: '里德',
    englishName: 'SV Ried',
    shortName: '里德',
    alias: 'SV Ried im Innkreis、SV Ried/Innkreis',
    countryName: '奥地利',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/SV_Ried',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '16309710',
    name: '格拉茨AK',
    englishName: 'Grazer AK',
    shortName: '格拉茨AK',
    alias: 'GAK、GAK 1902、Grazer AK',
    countryName: '奥地利',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Grazer_AK',
    remark: '2014年经母协会认可延续原格拉茨AK传统，统一统计重建前后的历史成绩。',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '101154',
    name: '第一维也纳',
    englishName: 'First Vienna FC',
    shortName: '第一维也纳',
    alias: '维也纳第一、First Vienna、First Vienna FC 1894',
    countryName: '奥地利',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/First_Vienna_FC',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '5603779',
    name: '瓦克尔因斯布鲁克',
    englishName: 'FC Wacker Innsbruck',
    shortName: '瓦克尔因斯布鲁克',
    alias: 'FC Wacker Tirol、Wacker Innsbruck',
    countryName: '奥地利',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Wacker_Innsbruck_(2002)',
    remark:
      'UID5603779对应2002年成立的FC Wacker Innsbruck；不自动继承老Wacker Innsbruck、FC Tirol Innsbruck等历史实体荣誉。',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '16324690',
    name: 'WSG蒂罗尔',
    englishName: 'WSG Tirol',
    shortName: 'WSG蒂罗尔',
    alias: '瓦滕斯、WSG Wattens、Wattens',
    countryName: '奥地利',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/WSG_Tirol',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1806',
    name: '北雪平',
    englishName: 'IFK Norrköping',
    shortName: '北雪平',
    alias: 'IFK Norrkoping',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/IFK_Norrk%C3%B6ping',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1802',
    name: '埃尔夫斯堡',
    englishName: 'IF Elfsborg',
    shortName: '埃尔夫斯堡',
    alias: '艾尔夫斯堡',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/IF_Elfsborg',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1796',
    name: '哈尔姆斯塔德',
    englishName: 'Halmstads BK',
    shortName: '哈尔姆斯塔德',
    alias: '哈姆斯塔德',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Halmstads_BK',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1809',
    name: '卡尔马',
    englishName: 'Kalmar FF',
    shortName: '卡尔马',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Kalmar_FF',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1783',
    name: '赫根',
    englishName: 'BK Häcken',
    shortName: '赫根',
    alias: 'BK Hacken',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/BK_H%C3%A4cken',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '2165',
    name: '斯莱普纳',
    englishName: 'IK Sleipner',
    shortName: '斯莱普纳',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/IK_Sleipner',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1787',
    name: '尤尔加登',
    englishName: 'Djurgårdens IF',
    shortName: '尤尔加登',
    alias: '佐加顿斯、Djurgårdens IF Fotboll',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Djurg%C3%A5rdens_IF_Fotboll',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1817',
    name: '米亚尔比',
    englishName: 'Mjällby AIF',
    shortName: '米亚尔比',
    alias: '米约尔比',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Mj%C3%A4llby_AIF',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '2164',
    name: '天狼星',
    englishName: 'IK Sirius',
    shortName: '天狼星',
    alias: 'IK Sirius Fotboll',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/IK_Sirius_Fotboll',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1842',
    name: '厄勒布鲁',
    englishName: 'Örebro SK',
    shortName: '厄勒布鲁',
    alias: 'Orebro SK',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/%C3%96rebro_SK',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1786',
    name: '代格福什',
    englishName: 'Degerfors IF',
    shortName: '代格福什',
    alias: '迪格弗斯',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Degerfors_IF',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '2153',
    name: '哥德堡盖斯',
    englishName: 'GAIS',
    shortName: '哥德堡盖斯',
    alias: '加尔斯',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/GAIS',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1844',
    name: '奥斯达',
    englishName: 'Östers IF',
    shortName: '奥斯达',
    alias: '厄斯特什、厄斯特',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/%C3%96sters_IF',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1843',
    name: '奥尔格里特',
    englishName: 'Örgryte IS',
    shortName: '奥尔格里特',
    alias: '奥基迪',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/%C3%96rgryte_IS',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1811',
    name: '兰斯克鲁纳',
    englishName: 'Landskrona BoIS',
    shortName: '兰斯克鲁纳',
    alias: '兰斯干拿',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Landskrona_BoIS',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1825',
    name: '桑德维肯',
    englishName: 'Sandvikens IF',
    shortName: '桑德维肯',
    alias: '桑德维根',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Sandvikens_IF',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1841',
    name: '阿特维达堡',
    englishName: 'Åtvidabergs FF',
    shortName: '阿特维达堡',
    alias: '阿特维达贝里',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/%C3%85tvidabergs_FF',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '130495',
    name: '安郅马哈奇卡拉',
    englishName: 'FC Anzhi Makhachkala',
    shortName: '安郅',
    alias: '安致马哈奇卡拉、Anji Makhachkala、Анжи Махачкала',
    countryName: '俄罗斯',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Anzhi_Makhachkala',
    remark:
      '2022年失去职业参赛资格并停止职业队运营；2025年获品牌授权的业余球队以安郅名义恢复参赛。“是否存在”按品牌球队仍在活动记录，不代表原职业俱乐部法律主体延续。复出公告：https://t.me/fc_anji_ru/323',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '20040260',
    name: '迈阿密戴德',
    englishName: 'Miami Dade',
    shortName: '迈阿密戴德',
    alias: 'Miami Dade FC',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    externalUrl: 'https://www.miamidadefc.com/',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1300153',
    name: '萨拉热窝',
    englishName: 'FK Sarajevo',
    shortName: '萨拉热窝',
    alias: 'Fudbalski klub Sarajevo',
    countryName: '波斯尼亚和黑塞哥维那',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FK_Sarajevo',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1300156',
    name: '萨拉热窝铁路工人',
    englishName: 'FK Željezničar Sarajevo',
    shortName: '萨拉热窝铁路工人',
    alias: 'Željezničar、Zeljeznicar Sarajevo、萨拉热窝泽列兹尼察',
    countryName: '波斯尼亚和黑塞哥维那',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FK_%C5%BDeljezni%C4%8Dar_Sarajevo',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '3503604',
    name: '奥比利奇',
    englishName: 'FK Obilić',
    shortName: '奥比利奇',
    alias: 'Obilic、Obilić Belgrade',
    countryName: '塞尔维亚',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FK_Obili%C4%87',
    exists: false,
    visibleInCatalog: false
  },
  {
    uid: '1957',
    name: '伏伊伏丁那',
    englishName: 'FK Vojvodina',
    shortName: '伏伊伏丁那',
    alias: 'Vojvodina Novi Sad',
    countryName: '塞尔维亚',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FK_Vojvodina',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '2096',
    name: '马拉加',
    englishName: 'Málaga CF',
    shortName: '马拉加',
    formerName: 'Club Atlético Malagueño',
    alias: 'Málaga Club de Fútbol、Malaga CF',
    countryName: '西班牙',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/M%C3%A1laga_CF',
    remark:
      '现俱乐部源自1948年成立的Club Atlético Malagueño，1994年更名Málaga CF；与1992年解散的CD Málaga分别统计，旧CD Málaga的联赛名次不归入本队。',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '432278',
    name: '克赖斯特彻奇联',
    englishName: 'Christchurch United',
    shortName: '克赖斯特彻奇联',
    alias: '基督城联、Christchurch United FC',
    countryName: '新西兰',
    confederationCode: 'OFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Christchurch_United',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '29130446',
    name: '达灵顿',
    englishName: 'Darlington FC',
    shortName: '达灵顿',
    formerName: 'Darlington 1883',
    alias: 'Darlington F.C.',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Darlington_F.C.',
    remark:
      '球队传统始于1883年，2012年重建后曾使用Darlington 1883名称，2017年恢复Darlington FC；本档案按俱乐部传统保留重建前后的赛季资料。',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '2581',
    name: 'IFK斯德哥尔摩',
    englishName: 'IFK Stockholm',
    shortName: 'IFK斯德哥尔摩',
    alias: 'IFK斯德哥尔摩足球俱乐部',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    visibleInCatalog: false,
    remark:
      '哈姆林1972年球员生涯末段效力球队，联赛10场5球；不与AIK或其他斯德哥尔摩球队合并。来源：https://it.wikipedia.org/wiki/Kurt_Hamrin；https://web.archive.org/web/20160314000519/http://www.aik.se/fotboll/historik/500aikare/kurthamr.html'
  },
  {
    uid: '91200468',
    name: '巴姆贝克',
    englishName: 'HSV Barmbek-Uhlenhorst',
    shortName: '巴姆贝克',
    alias: '巴姆贝克-乌伦霍斯特、Hamburger Sportverein Barmbek-Uhlenhorst von 1923 e.V.、BU',
    countryName: '德国',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/HSV_Barmbek-Uhlenhorst',
    remark:
      '1923年成立于德国汉堡的俱乐部。主要地方荣誉：1963、1966年汉堡业余联赛冠军，2014-15赛季汉堡杯冠军；汉堡杯是地区协会杯，不是德国足协杯。布雷默曾在本队青训及成年队效力。来源：https://www.hsv-bu.de/historie；https://en.wikipedia.org/wiki/HSV_Barmbek-Uhlenhorst',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1026',
    name: '诺德韦克',
    englishName: 'VV Noordwijk',
    shortName: '诺德韦克',
    alias: 'Voetbalvereniging Noordwijk、Noordwijk、诺德维克、诺尔德韦克',
    countryName: '荷兰',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/VV_Noordwijk',
    remark:
      '1933年3月4日成立于荷兰南荷兰省诺德韦克的业余足球俱乐部，主场为Sportpark Duinwetering。荷兰业余联赛的Eerste Klasse、Tweede Klasse等名称不等于职业荷乙Eerste Divisie、荷兰第二级别联赛。',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1798',
    name: '赫尔辛堡',
    englishName: 'Helsingborgs IF',
    shortName: '赫尔辛堡',
    formerName: 'Hälsingborgs IF',
    alias: 'Helsingborg、希尔星堡',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Helsingborgs_IF',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1797',
    name: '哈马比',
    englishName: 'Hammarby IF',
    shortName: '哈马比',
    alias: 'Hammarby Fotboll、Hammarby IF Fotboll、哈玛比',
    countryName: '瑞典',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Hammarby_Fotboll',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1300301',
    name: '俄斯特拉发矿工',
    englishName: 'Baník Ostrava',
    shortName: '俄斯特拉发矿工',
    alias: 'FC Baník Ostrava、Banik Ostrava、俄斯特拉发巴尼克',
    countryName: '捷克',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Ban%C3%ADk_Ostrava',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '468',
    name: '亚布洛内茨',
    englishName: 'Jablonec',
    shortName: '亚布洛内茨',
    formerName: 'FK Jablonec 97、FK Baumit Jablonec',
    alias: 'FK Jablonec',
    countryName: '捷克',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FK_Jablonec',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '136156',
    name: '博莱斯拉夫',
    englishName: 'Mladá Boleslav',
    shortName: '博莱斯拉夫',
    alias: 'FK Mladá Boleslav、Mlada Boleslav',
    countryName: '捷克',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FK_Mlad%C3%A1_Boleslav',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1300309',
    name: '特普利采',
    englishName: 'Teplice',
    shortName: '特普利采',
    formerName: 'Ingstav Teplice、Union Teplice、Sklo Union Teplice',
    alias: 'FK Teplice',
    countryName: '捷克',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FK_Teplice',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '465',
    name: '布尔诺',
    englishName: 'Zbrojovka Brno',
    shortName: '布尔诺',
    formerName: 'SK Židenice、Spartak ZJŠ Brno、Boby Brno、1. FC Brno',
    alias: 'FC Zbrojovka Brno、Zbrojovka、布尔诺兵工厂',
    countryName: '捷克',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Zbrojovka_Brno',
    remark:
      '与LeRK Brno、Artis Brno分别统计，不按同城名称合并荣誉。1958米特罗帕杯亚军来源为1962年合并前的Rudá Hvězda Brno，本批不自动转归本队。',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '473',
    name: '奥洛莫茨',
    englishName: 'Sigma Olomouc',
    shortName: '奥洛莫茨',
    alias: 'SK Sigma Olomouc、奥洛穆茨',
    countryName: '捷克',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/SK_Sigma_Olomouc',
    remark: '与1. HFK Olomouc分别统计，Sigma Olomouc B的成绩不归一队。',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '466',
    name: '德诺维茨',
    englishName: '1. FK Drnovice',
    shortName: '德诺维茨',
    formerName: 'FC Petra Drnovice、FK Drnovice',
    alias: '德尔诺维采、Drnovice',
    countryName: '捷克',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/1._FK_Drnovice',
    remark: '1932年成立、2006年解散的老职业队；不与2007年重建的地区球队自动合并。',
    exists: false,
    visibleInCatalog: false
  },
  {
    uid: '478',
    name: '日兹科夫胜利',
    englishName: 'Viktoria Žižkov',
    shortName: '日兹科夫胜利',
    alias: '维克托里亚济科夫、济日科夫维多利亚、FK Viktoria Žižkov、Viktoria Zizkov',
    countryName: '捷克',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FK_Viktoria_%C5%BDi%C5%BEkov',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '5640780',
    name: '布拉格杜克拉',
    englishName: 'FK Dukla Prague',
    shortName: '布拉格杜克拉',
    formerName: 'Dukla Dejvice',
    alias: 'FK Dukla Praha、Dukla Prague、杜克拉布拉格',
    countryName: '捷克',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FK_Dukla_Prague',
    exists: true,
    visibleInCatalog: false,
    remark:
      '现布拉格杜克拉，延续留在布拉格的青训、名称与传统，与普日布拉姆分别建档。按用户确认的项目口径及FM截图，将1996-97过渡赛季的捷克乙级冠军、捷克杯亚军和现杜克拉自身成绩归本队；1996年以前老杜克拉荣誉及1997年迁址后的普日布拉姆成绩归普日布拉姆，不重复计分。捷克乙级联赛已入库，相关荣誉按最终名次录入。UID来源：https://fmtransferupdate.com/clubs/5640780；队史：https://www.fkdukla.cz/historie。'
  },
  {
    uid: '131288',
    name: '普日布拉姆',
    englishName: 'FK Příbram',
    shortName: '普日布拉姆',
    formerName:
      'FC Portál Příbram、FC Dukla、FC Dukla Příbram、FK Marila Příbram、1. FK Příbram、FK Viagem Příbram',
    alias: '普里布拉姆、FK Pribram、1. FK Pribram、Marila Příbram、普利布兰',
    countryName: '捷克',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FK_P%C5%99%C3%ADbram',
    exists: true,
    visibleInCatalog: false,
    remark:
      '1928年成立的本地球队与老布拉格杜克拉于1996年合并，成年队1997年迁至普日布拉姆。按用户确认的项目口径，1996年以前老杜克拉荣誉及1997年迁址后本队成绩归本队；1996-97过渡赛季的捷克乙级冠军、捷克杯亚军及现杜克拉自身成绩归布拉格杜克拉5640780，不重复计分。老杜克拉捷克斯洛伐克甲级联赛11冠7亚3季已录入；捷克斯洛伐克杯8冠2亚已录入；本队捷克乙级成绩已按最终名次录入。UID 131288由用户提供，已替换原站内临时编号。来源：https://en.wikipedia.org/wiki/FK_P%C5%99%C3%ADbram；https://en.wikipedia.org/wiki/Dukla_Prague；https://www.fkdukla.cz/historie。'
  },
  {
    uid: '477',
    name: '比尔森胜利',
    englishName: 'Viktoria Plzeň',
    shortName: '比尔森胜利',
    alias: 'FC Viktoria Plzeň、Viktoria Plzen',
    countryName: '捷克',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Viktoria_Plze%C5%88',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '474',
    name: '布拉格斯拉维亚',
    englishName: 'Slavia Prague',
    shortName: '布拉格斯拉维亚',
    alias: 'SK Slavia Praha、SK Slavia Prague',
    countryName: '捷克',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/SK_Slavia_Prague',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '475',
    name: '利贝雷茨',
    englishName: 'Slovan Liberec',
    shortName: '利贝雷茨',
    alias: 'FC Slovan Liberec',
    countryName: '捷克',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Slovan_Liberec',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1494',
    name: '吉马良斯',
    englishName: 'Vitória SC',
    shortName: '吉马良斯',
    alias: 'Vitória de Guimarães、Vitoria Guimaraes',
    countryName: '葡萄牙',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Vit%C3%B3ria_S.C.',
    remark: '与塞图巴尔（Vitória FC）分别建档。',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1481',
    name: '吉尔维森特',
    englishName: 'Gil Vicente',
    shortName: '吉尔维森特',
    alias: 'Gil Vicente FC、吉维森特',
    countryName: '葡萄牙',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Gil_Vicente_F.C.',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '2390',
    name: '埃斯托里尔',
    englishName: 'Estoril Praia',
    shortName: '埃斯托里尔',
    alias: 'GD Estoril Praia、艾斯杜里',
    countryName: '葡萄牙',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/G.D._Estoril_Praia',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '2397',
    name: '法马利康',
    englishName: 'Famalicão',
    shortName: '法马利康',
    alias: 'FC Famalicão、Famalicao',
    countryName: '葡萄牙',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/F.C._Famalic%C3%A3o',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '2383',
    name: '里奥阿维',
    englishName: 'Rio Ave',
    shortName: '里奥阿维',
    alias: '阿维河、Rio Ave FC',
    countryName: '葡萄牙',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Rio_Ave_F.C.',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1584',
    name: '马瑟韦尔',
    englishName: 'Motherwell',
    shortName: '马瑟韦尔',
    alias: 'Motherwell FC、马瑟威尔',
    countryName: '苏格兰',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Motherwell_F.C.',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1573',
    name: '哈茨',
    englishName: 'Heart of Midlothian',
    shortName: '哈茨',
    alias: 'Hearts、Heart of Midlothian FC、赫茨',
    countryName: '苏格兰',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Heart_of_Midlothian_F.C.',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1575',
    name: '希伯尼安',
    englishName: 'Hibernian',
    shortName: '希伯尼安',
    alias: 'Hibs、Hibernian FC',
    countryName: '苏格兰',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Hibernian_F.C.',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1580',
    name: '基尔马诺克',
    englishName: 'Kilmarnock',
    shortName: '基尔马诺克',
    alias: 'Killie、Kilmarnock FC',
    countryName: '苏格兰',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Kilmarnock_F.C.',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1563',
    name: '福尔柯克',
    englishName: 'Falkirk',
    shortName: '福尔柯克',
    alias: 'Falkirk FC、法尔科克',
    countryName: '苏格兰',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Falkirk_F.C.',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1555',
    name: '邓迪FC',
    englishName: 'Dundee FC',
    shortName: '邓迪FC',
    alias: 'Dundee、邓迪',
    countryName: '苏格兰',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Dundee_F.C.',
    remark: '与邓迪联（Dundee United，UID 1556）分别建档，不合并荣誉。',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1591',
    name: '女王公园',
    englishName: "Queen's Park",
    shortName: '女王公园',
    alias: "Queen's Park FC、昆士柏",
    countryName: '苏格兰',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Queen%27s_Park_F.C.',
    remark: '苏格兰女王公园，与英格兰女王公园巡游者（Queens Park Rangers）分别建档。',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1198',
    name: '横滨水手',
    englishName: 'Yokohama F. Marinos',
    shortName: '横滨水手',
    formerName: '横滨马里诺斯（Yokohama Marinos）',
    alias: '横滨F·水手、横滨F水手',
    countryName: '日本',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Yokohama_F._Marinos',
    remark: '1999合并后沿用横滨水手自身J1历史；不自动承接横滨飞翼的独立名次。',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1194',
    name: '清水心跳',
    englishName: 'Shimizu S-Pulse',
    shortName: '清水心跳',
    alias: '清水鼓动',
    countryName: '日本',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Shimizu_S-Pulse',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1192',
    name: '京都不死鸟',
    englishName: 'Kyoto Sanga FC',
    shortName: '京都不死鸟',
    formerName: 'Kyoto Purple Sanga',
    alias: '京都桑加、京都紫桑加、京都サンガF.C.',
    countryName: '日本',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Kyoto_Sanga_FC',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1197',
    name: '横滨飞翼',
    englishName: 'Yokohama Flügels',
    shortName: '横滨飞翼',
    formerName: '全日空足球俱乐部（All Nippon Airways SC）',
    alias: 'Yokohama Flugels、横浜フリューゲルス',
    countryName: '日本',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Yokohama_Fl%C3%BCgels',
    remark:
      '历史俱乐部，1999年并入横滨水手后解散；独立保存飞翼及其前身荣誉，不将其名次合并到横滨水手。',
    exists: false,
    visibleInCatalog: false
  },
  {
    uid: '788837',
    name: '町田泽维亚',
    englishName: 'FC Machida Zelvia',
    shortName: '町田泽维亚',
    alias: 'Machida Zelvia、町田泽维雅、FC町田ゼルビア',
    countryName: '日本',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Machida_Zelvia',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '107283',
    name: '仙台七夕',
    englishName: 'Vegalta Sendai',
    shortName: '仙台七夕',
    formerName: '东北电力（Tohoku Electric Power SC）',
    alias: '仙台维加泰、ベガルタ仙台',
    countryName: '日本',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Vegalta_Sendai',
    remark: '不承接1933年天皇杯亚军仙台足球俱乐部（仙台サッカークラブ）的荣誉。',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1187',
    name: '千叶市原',
    englishName: 'JEF United Ichihara Chiba',
    shortName: '千叶市原',
    formerName: '古河电工（Furukawa Electric SC）、JEF United Ichihara',
    alias: 'JEF United Chiba、市原联、千叶联、ジェフユナイテッド市原・千葉',
    countryName: '日本',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/JEF_United_Chiba',
    remark:
      '古河电工、市原联及千叶市原沿用同一队史；1964天皇杯为并列冠军，次数记一次，按两队分摊计分。',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1183',
    name: '福冈黄蜂',
    englishName: 'Avispa Fukuoka',
    shortName: '福冈黄蜂',
    formerName: 'Fukuoka Blux',
    alias: '福冈布鲁克斯、アビスパ福岡',
    countryName: '日本',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Avispa_Fukuoka',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '107280',
    name: '新泻天鹅',
    englishName: 'Albirex Niigata',
    shortName: '新泻天鹅',
    alias: '新潟天鹅、新潟天鵝、アルビレックス新潟',
    countryName: '日本',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Albirex_Niigata',
    remark: '日本新潟俱乐部，与新加坡新潟天鹅（Albirex Niigata Singapore）分别建档。',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '107314',
    name: '甲府风林',
    englishName: 'Ventforet Kofu',
    shortName: '甲府风林',
    formerName: '甲府俱乐部（Kofu Club）',
    alias: 'ヴァンフォーレ甲府',
    countryName: '日本',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Ventforet_Kofu',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '840',
    name: '甘冈',
    englishName: 'En Avant Guingamp',
    shortName: '甘冈',
    alias: 'EA Guingamp、En Avant de Guingamp、Guingamp、甘岗',
    countryName: '法国',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/En_Avant_Guingamp',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1866',
    name: '贝西克塔斯',
    englishName: 'Beşiktaş JK',
    alias: 'Besiktas、Beşiktaş、贝希克塔什',
    countryName: '土耳其',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/Be%C5%9Fikta%C5%9F_J.K.',
    visibleInCatalog: false
  },
  {
    uid: '9000000002',
    name: '圣迭戈袜队',
    englishName: 'San Diego Sockers',
    alias: '圣地亚哥袜队、San Diego Sockers (1978-1996)',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    externalUrl: 'https://en.wikipedia.org/wiki/San_Diego_Sockers_(1978%E2%80%931996)',
    exists: false,
    visibleInCatalog: false,
    remark:
      '历史俱乐部，圣迭戈袜队时期为1978-1996年，1996年解散；特许经营前身可追溯至1974年巴尔的摩彗星。与2001-2004、2009年起同名球队及现代San Diego FC分别建档，不自动继承其成绩。乌戈·桑切斯1979、1980年夏季由墨西哥美洲狮租借参加室外NASL。2026-12-16用户指定站内UID 9000000002，非已核实的FM官方UID；室内足球荣誉不混入十一人制荣誉计分，本次仅录球队与租借经历，不录荣誉。'
  },
  {
    uid: '88',
    name: '飓风',
    englishName: 'Club Atlético Huracán',
    countryName: '阿根廷',
    confederationCode: 'CONMEBOL',
    externalUrl: 'https://en.wikipedia.org/wiki/Club_Atl%C3%A9tico_Hurac%C3%A1n',
    visibleInCatalog: false
  },
  {
    uid: '419',
    name: '巴兰基亚青年',
    englishName: 'Junior de Barranquilla',
    alias: 'Atlético Junior',
    countryName: '哥伦比亚',
    confederationCode: 'CONMEBOL',
    externalUrl: 'https://en.wikipedia.org/wiki/Atl%C3%A9tico_Junior',
    visibleInCatalog: false
  },
  {
    uid: '317',
    name: '布拉甘蒂诺红牛',
    englishName: 'Red Bull Bragantino',
    formerName: '布拉甘蒂诺、Clube Atlético Bragantino',
    countryName: '巴西',
    confederationCode: 'CONMEBOL',
    externalUrl: 'https://en.wikipedia.org/wiki/Red_Bull_Bragantino',
    remark: '沿用布拉甘蒂诺的历史荣誉；不合并另一实体红牛巴西（现布拉甘蒂诺红牛二队）的成绩。',
    visibleInCatalog: false
  },
  {
    uid: '104750',
    name: '福塔莱萨',
    englishName: 'Fortaleza Esporte Clube',
    countryName: '巴西',
    confederationCode: 'CONMEBOL',
    externalUrl: 'https://en.wikipedia.org/wiki/Fortaleza_Esporte_Clube',
    visibleInCatalog: false
  },
  {
    uid: '136021',
    name: '蒂华纳',
    englishName: 'Club Tijuana',
    countryName: '墨西哥',
    confederationCode: 'CONCACAF',
    externalUrl: 'https://en.wikipedia.org/wiki/Club_Tijuana',
    visibleInCatalog: false
  },
  {
    uid: '331',
    name: '派桑杜',
    englishName: 'Paysandu Sport Club',
    countryName: '巴西',
    confederationCode: 'CONMEBOL',
    externalUrl: 'https://en.wikipedia.org/wiki/Paysandu_Sport_Club',
    visibleInCatalog: false
  },
  {
    uid: '1188',
    name: '磐田喜悦',
    englishName: 'Júbilo Iwata',
    countryName: '日本',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/J%C3%BAbilo_Iwata',
    visibleInCatalog: false
  },
  {
    uid: '107313',
    name: 'FC东京',
    englishName: 'FC Tokyo',
    countryName: '日本',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Tokyo',
    visibleInCatalog: false
  },
  {
    uid: '1184',
    name: '湘南比马',
    englishName: 'Shonan Bellmare',
    alias: '湘南海洋',
    countryName: '日本',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Shonan_Bellmare',
    visibleInCatalog: false
  },
  {
    uid: '107303',
    name: '大分三神',
    englishName: 'Oita Trinita',
    countryName: '日本',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Oita_Trinita',
    visibleInCatalog: false
  },
  {
    uid: '1185',
    name: '大阪樱花',
    englishName: 'Cerezo Osaka',
    countryName: '日本',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Cerezo_Osaka',
    visibleInCatalog: false
  },
  {
    uid: '338',
    name: '累西腓体育',
    englishName: 'Sport Club do Recife',
    countryName: '巴西',
    confederationCode: 'CONMEBOL',
    externalUrl: 'https://en.wikipedia.org/wiki/Sport_Club_do_Recife',
    visibleInCatalog: false
  },
  {
    uid: '1742',
    name: '皇家社会',
    englishName: 'Real Sociedad',
    countryName: '西班牙',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1728',
    name: '桑坦德竞技',
    englishName: 'Racing Santander',
    countryName: '西班牙',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1741',
    name: '皇家奥维耶多',
    englishName: 'Real Oviedo',
    countryName: '西班牙',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '814089',
    name: '赫罗纳',
    englishName: 'Girona',
    countryName: '西班牙',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '102029',
    name: '阿雷纳斯',
    englishName: 'Arenas Club de Getxo',
    alias: '格乔',
    countryName: '西班牙',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1772',
    name: '拉斯帕尔马斯',
    englishName: 'Las Palmas',
    countryName: '西班牙',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1726',
    name: '皇家马略卡',
    englishName: 'Real Mallorca',
    shortName: '马略卡',
    alias: '马洛卡',
    countryName: '西班牙',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1746',
    name: '皇家伊伦联',
    englishName: 'Real Unión',
    alias: '皇家联合',
    countryName: '西班牙',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1724',
    name: '维戈塞尔塔',
    englishName: 'Celta Vigo',
    countryName: '西班牙',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1685',
    name: '奥萨苏纳',
    englishName: 'Osasuna',
    countryName: '西班牙',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1747',
    name: '巴拉多利德',
    englishName: 'Real Valladolid',
    countryName: '西班牙',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1710',
    name: '赫塔费',
    englishName: 'Getafe',
    alias: '赫塔菲',
    countryName: '西班牙',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1714',
    name: '格拉纳达',
    englishName: 'Granada',
    countryName: '西班牙',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1707',
    name: '埃尔切',
    englishName: 'Elche',
    countryName: '西班牙',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1690',
    name: '卡斯特利翁',
    englishName: 'Castellón',
    countryName: '西班牙',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '2201',
    name: '维罗纳',
    englishName: 'Hellas Verona',
    countryName: '意大利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '2206',
    name: '利沃诺',
    englishName: 'Livorno',
    alias: '里窝那',
    countryName: '意大利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1147',
    name: '摩德纳',
    englishName: 'Modena',
    countryName: '意大利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1178',
    name: '乌迪内斯',
    englishName: 'Udinese',
    countryName: '意大利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1166',
    name: '维琴察',
    englishName: 'L.R. Vicenza',
    countryName: '意大利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1157',
    name: '佩鲁贾',
    englishName: 'Perugia',
    countryName: '意大利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1102',
    name: '亚历山德里亚',
    englishName: 'Alessandria',
    countryName: '意大利',
    confederationCode: 'UEFA',
    visibleInCatalog: true
  },
  {
    uid: '852',
    name: '格勒诺布尔',
    englishName: 'Grenoble',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '2193',
    name: '卡塔尼亚',
    englishName: 'Catania',
    countryName: '意大利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1856',
    name: '洛桑体育',
    englishName: 'Lausanne-Sport',
    countryName: '瑞士',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1847',
    name: '伯尔尼年轻人',
    englishName: 'Young Boys',
    countryName: '瑞士',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1857',
    name: '纳沙泰尔萨马克斯',
    englishName: 'Neuchâtel Xamax',
    shortName: '纳沙泰尔',
    countryName: '瑞士',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1854',
    name: '苏黎世',
    englishName: 'FC Zürich',
    shortName: '苏黎世',
    alias: 'FC Zurich',
    countryName: '瑞士',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Z%C3%BCrich',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1853',
    name: '圣加仑',
    englishName: 'FC St. Gallen',
    shortName: '圣加仑',
    alias: 'St. Gallen、FC St. Gallen 1879',
    countryName: '瑞士',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_St._Gallen',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '725',
    name: '斯温登镇',
    englishName: 'Swindon Town',
    shortName: '斯温登镇',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '721',
    name: '斯托克城',
    englishName: 'Stoke City',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '677',
    name: '卢顿镇',
    englishName: 'Luton Town',
    shortName: '卢顿',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '658',
    name: '格林斯比镇',
    englishName: 'Grimsby Town',
    shortName: '格林斯比',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '674',
    name: '莱顿东方',
    englishName: 'Leyton Orient',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '689',
    name: '北安普顿镇',
    englishName: 'Northampton Town',
    shortName: '北安普顿',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '626',
    name: '卡莱尔联',
    englishName: 'Carlisle United',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '618',
    name: '布莱顿',
    englishName: 'Brighton & Hove Albion',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '724',
    name: '斯旺西城',
    englishName: 'Swansea City',
    shortName: '斯旺西',
    countryName: '威尔士',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '695',
    name: '牛津联',
    englishName: 'Oxford United',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '5110769',
    name: 'AFC温布尔登',
    englishName: 'Wimbledon',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '686',
    name: '米尔沃尔',
    englishName: 'Millwall',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '702',
    name: '雷丁',
    englishName: 'Reading',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '606',
    name: '巴恩斯利',
    englishName: 'Barnsley',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '737',
    name: '维冈竞技',
    englishName: 'Wigan Athletic',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '665',
    name: '赫尔城',
    englishName: 'Hull City',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '600',
    name: '伯恩茅斯',
    englishName: 'Bournemouth',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '617',
    name: '布伦特福德',
    englishName: 'Brentford',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '741',
    name: '雷克瑟姆',
    englishName: 'Wrexham',
    countryName: '威尔士',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '697',
    name: '普利茅斯',
    englishName: 'Plymouth Argyle',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '704',
    name: '罗瑟汉姆',
    englishName: 'Rotherham United',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '703',
    name: '罗奇代尔',
    englishName: 'Rochdale',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '620',
    name: '布里斯托尔流浪者',
    englishName: 'Bristol Rovers',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '4002013',
    name: '布拉德福德公园大道',
    englishName: 'Bradford Park Avenue',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1474',
    name: '贝伦人',
    englishName: 'Belenenses',
    countryName: '葡萄牙',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '2194',
    name: '巴勒莫',
    englishName: 'Palermo',
    countryName: '意大利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1104',
    name: '安科纳',
    englishName: 'Ancona',
    countryName: '意大利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1119',
    name: '卡坦扎罗',
    englishName: 'Catanzaro',
    countryName: '意大利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1153',
    name: '诺瓦拉',
    englishName: 'Novara',
    countryName: '意大利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '2220',
    name: '斯帕尔',
    englishName: 'SPAL',
    countryName: '意大利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '101345',
    name: '瓦多',
    englishName: 'Vado',
    countryName: '意大利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '700173',
    name: '瓦雷泽',
    englishName: 'Varese',
    countryName: '意大利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '691',
    name: '诺维奇城',
    englishName: 'Norwich City',
    shortName: '诺维奇',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '722',
    name: '桑德兰',
    englishName: 'Sunderland AFC',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '708',
    name: '谢菲尔德联',
    englishName: 'Sheffield United',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '614',
    name: '博尔顿',
    englishName: 'Bolton Wanderers',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '613',
    name: '布莱克浦',
    englishName: 'Blackpool',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '628',
    name: '查尔顿竞技',
    englishName: 'Charlton Athletic',
    shortName: '查尔顿',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '625',
    name: '卡迪夫城',
    englishName: 'Cardiff City',
    countryName: '威尔士',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '694',
    name: '奥尔德姆竞技',
    englishName: 'Oldham Athletic',
    shortName: '奥尔德姆',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '619',
    name: '布里斯托尔城',
    englishName: 'Bristol City',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '732',
    name: '沃特福德',
    englishName: 'Watford',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '933',
    name: '杜伊斯堡',
    englishName: 'MSV Duisburg',
    countryName: '德国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '2237',
    name: '布伦瑞克',
    englishName: 'Eintracht Braunschweig',
    countryName: '德国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '900',
    name: '亚琛',
    englishName: 'Alemannia Aachen',
    countryName: '德国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '902',
    name: '乌丁根05',
    englishName: 'KFC Uerdingen 05',
    alias: '乌尔丁根05',
    countryName: '德国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '91013388',
    name: 'RB莱比锡',
    englishName: 'RB Leipzig',
    alias: '莱比锡红牛',
    countryName: '德国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '879226',
    name: '霍芬海姆',
    englishName: 'TSG Hoffenheim',
    countryName: '德国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1060',
    name: 'MTK布达佩斯',
    englishName: 'MTK Budapest',
    countryName: '匈牙利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1452',
    name: '扎布热矿工',
    englishName: 'Górnik Zabrze',
    countryName: '波兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '2233',
    name: '马格德堡',
    englishName: '1. FC Magdeburg',
    countryName: '德国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1055',
    name: '费伦茨瓦罗斯',
    englishName: 'Ferencváros',
    countryName: '匈牙利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '942',
    name: '卡尔蔡司耶拿',
    englishName: 'Carl Zeiss Jena',
    countryName: '德国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '892',
    name: '第比利斯迪纳摩',
    englishName: 'Dinamo Tbilisi',
    countryName: '格鲁吉亚',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '3600077',
    name: '莱比锡火车头',
    englishName: '1. FC Lokomotive Leipzig',
    formerName: 'VfB莱比锡',
    alias: 'VfB Leipzig、VfB莱比锡、Lokomotive Leipzig',
    countryName: '德国',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/1._FC_Lokomotive_Leipzig',
    remark:
      '沿用库内历史延续口径关联VfB Leipzig时期；潘采夫1994年租借效力时使用VfB Leipzig名称，不与RB莱比锡混同。',
    visibleInCatalog: false
  },
  {
    uid: '1852',
    importKey: 'manual-club:fc-sion',
    name: '锡永',
    englishName: 'FC Sion',
    shortName: '锡永',
    alias: 'Sion、Football Club de Sion',
    countryName: '瑞士',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Sion',
    remark: '瑞士历史俱乐部；UID1852为用户指定的俱乐部UID。',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1850',
    name: '卢加诺',
    englishName: 'FC Lugano',
    shortName: '卢加诺',
    alias: 'Lugano',
    countryName: '瑞士',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Lugano',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '137909',
    name: '拉夏德芳',
    englishName: 'FC La Chaux-de-Fonds',
    shortName: '拉夏德芳',
    alias: '拉绍德封、La Chaux-de-Fonds',
    countryName: '瑞士',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_La_Chaux-de-Fonds',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1200101',
    name: '温特图尔',
    englishName: 'FC Winterthur',
    shortName: '温特图尔',
    alias: 'Winterthur',
    countryName: '瑞士',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Winterthur',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '137924',
    name: '比尔',
    englishName: 'FC Biel-Bienne',
    shortName: '比尔',
    alias: 'Biel-Bienne、比尔比恩',
    countryName: '瑞士',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Biel-Bienne',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '1101431',
    name: '贝林佐纳',
    englishName: 'AC Bellinzona',
    shortName: '贝林佐纳',
    alias: 'Bellinzona',
    countryName: '瑞士',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/AC_Bellinzona',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '5727277',
    name: '布吕尔',
    englishName: 'SC Brühl',
    shortName: '布吕尔',
    alias: 'Brühl Sankt Gallen',
    countryName: '瑞士',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/SC_Br%C3%BChl',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '5724406',
    name: '格伦兴',
    englishName: 'FC Grenchen',
    shortName: '格伦兴',
    alias: 'Grenchen',
    countryName: '瑞士',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Grenchen',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '137936',
    name: '基亚索',
    englishName: 'FC Chiasso',
    shortName: '基亚索',
    alias: 'Chiasso',
    countryName: '瑞士',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Chiasso',
    exists: true,
    visibleInCatalog: false
  },
  {
    uid: '609',
    name: '伯明翰城',
    englishName: 'Birmingham City',
    countryName: '英格兰',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '1064',
    name: '新佩斯',
    englishName: 'Újpest',
    alias: '乌伊佩斯特',
    countryName: '匈牙利',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '858',
    name: '里尔',
    englishName: 'Lille OSC',
    alias: '里尔奥林匹克',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '865',
    name: '里昂',
    englishName: 'Olympique Lyonnais',
    alias: '奥林匹克里昂',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '2009',
    name: '索肖',
    englishName: 'Sochaux-Montbéliard',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '824',
    name: '欧塞尔',
    englishName: 'Auxerre',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '872',
    name: '斯特拉斯堡',
    englishName: 'Strasbourg',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '859',
    name: '蒙彼利埃',
    englishName: 'Montpellier HSC',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '2000282946',
    name: '塞特',
    englishName: 'FC Sète',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '860',
    name: '尼姆',
    englishName: 'Nîmes Olympique',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '886',
    name: '图卢兹',
    englishName: 'Toulouse FC',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '888',
    name: '瓦朗谢讷',
    englishName: 'Valenciennes FC',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '880',
    name: '色当',
    englishName: 'CS Sedan',
    alias: '色当阿登',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '2061',
    name: '布雷斯特',
    englishName: 'Stade Brestois 29',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '856',
    name: '勒阿弗尔',
    englishName: 'Le Havre AC',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '875',
    name: '昂热',
    englishName: 'Angers SCO',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '825',
    name: '戛纳',
    englishName: 'AS Cannes',
    countryName: '法国',
    confederationCode: 'UEFA',
    visibleInCatalog: false
  },
  {
    uid: '104360',
    name: '新莱昂自治大学老虎',
    englishName: 'Tigres UANL',
    alias: '墨西哥老虎',
    countryName: '墨西哥',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '1260',
    name: '墨西哥美洲狮',
    englishName: 'Pumas UNAM',
    shortName: '美洲狮',
    alias: '国立自治大学美洲狮',
    countryName: '墨西哥',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '1257',
    name: '蒙特雷',
    englishName: 'CF Monterrey',
    countryName: '墨西哥',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '1255',
    name: '瓜达拉哈拉',
    englishName: 'Guadalajara',
    countryName: '墨西哥',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '1259',
    name: '莱昂',
    englishName: 'Club León',
    countryName: '墨西哥',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '102355',
    name: '托卢卡体育',
    englishName: 'Deportivo Toluca F.C.',
    shortName: '托卢卡',
    countryName: '墨西哥',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '106029',
    name: '桑托斯拉古纳',
    englishName: 'Santos Laguna',
    countryName: '墨西哥',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '106028',
    name: '莫雷利亚',
    englishName: 'Atlético Morelia',
    formerName: 'Monarcas Morelia',
    countryName: '墨西哥',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '5661084',
    name: '瓜达拉哈拉大学',
    englishName: 'Leones Negros UdeG',
    countryName: '墨西哥',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '102369',
    name: '奥林匹亚体育',
    englishName: 'C.D. Olimpia',
    shortName: 'CD奥林匹亚',
    countryName: '洪都拉斯',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '1905',
    name: '达拉斯FC',
    englishName: 'FC Dallas',
    shortName: '达拉斯',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: true
  },
  {
    uid: '72041885',
    name: '纽约城FC',
    englishName: 'New York City FC',
    shortName: '纽约城',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: true
  },
  {
    uid: '1903',
    name: '科罗拉多急流',
    englishName: 'Colorado Rapids',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '72023746',
    name: '堪萨斯城体育',
    englishName: 'Sporting Kansas City',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '1910',
    name: '圣何塞地震',
    englishName: 'San Jose Earthquakes',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '1909',
    name: '新英格兰革命',
    englishName: 'New England Revolution',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '72000160',
    name: '纽约红牛',
    englishName: 'New York Red Bulls',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '980543',
    name: '皇家盐湖城',
    englishName: 'Real Salt Lake',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '975489',
    name: '波特兰伐木者',
    englishName: 'Portland Timbers',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '72014006',
    name: '西雅图海湾人',
    englishName: 'Seattle Sounders FC',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '72000789',
    name: '多伦多FC',
    englishName: 'Toronto FC',
    shortName: '多伦多',
    countryName: '加拿大',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '72047296',
    name: '亚特兰大联',
    englishName: 'Atlanta United FC',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '72049313',
    name: '洛杉矶FC',
    englishName: 'Los Angeles FC',
    shortName: '洛杉矶',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '72019000',
    name: '费城联合',
    englishName: 'Philadelphia Union',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '72052048',
    name: '迈阿密国际',
    englishName: 'Inter Miami CF',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '4400014',
    name: '温哥华白浪',
    englishName: 'Vancouver Whitecaps FC',
    countryName: '加拿大',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '72053036',
    name: '奥斯汀FC',
    englishName: 'Austin FC',
    shortName: '奥斯汀',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '2000152066',
    name: '蒙特利尔CF',
    englishName: 'CF Montréal',
    shortName: '蒙特利尔',
    countryName: '加拿大',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '20041327',
    name: '辛辛那提FC',
    englishName: 'FC Cincinnati',
    shortName: '辛辛那提',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '20030048',
    name: '明尼苏达联',
    englishName: 'Minnesota United FC',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '20046403',
    name: '纳什维尔SC',
    englishName: 'Nashville SC',
    shortName: '纳什维尔',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '72014193',
    name: '奥兰多城',
    englishName: 'Orlando City SC',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '9000000001',
    name: '圣地亚哥FC',
    englishName: 'San Diego FC',
    shortName: '圣地亚哥',
    alias: '圣迭戈FC',
    countryName: '美国',
    confederationCode: 'CONCACAF',
    visibleInCatalog: false
  },
  {
    uid: '9000000003',
    name: '广东队',
    englishName: 'Guangdong',
    countryName: '中国',
    confederationCode: 'AFC',
    exists: false,
    visibleInCatalog: false
  },
  {
    uid: '9000000004',
    name: '里奥布兰科',
    englishName: 'Rio Branco Atlético Clube',
    alias: 'Rio Branco-ES、里奥布兰科竞技',
    countryName: '巴西',
    confederationCode: 'CONMEBOL',
    externalUrl: 'https://en.wikipedia.org/wiki/Rio_Branco_Atl%C3%A9tico_Clube',
    exists: true,
    visibleInCatalog: false,
    remark:
      '巴西圣埃斯皮里图州维多利亚都会区的Rio Branco Atlético Clube（Rio Branco-ES），1913年成立，主场位于卡里亚西卡；与阿克里州、圣保罗州等同名俱乐部分别建档。2026-12-16用户指定站内UID 9000000004，非已核实的FM官方UID。阿尔代尔2005年短期效力记录待用户确认后补录，本次仅创建俱乐部。来源：https://en.wikipedia.org/wiki/Rio_Branco_Atl%C3%A9tico_Clube；https://ge.globo.com/es/futebol/times/rio-branco-es/noticia/ha-13-anos-rio-branco-es-quebrava-jejum-e-conquistava-a-serie-b-capixaba.ghtml'
  },
  {
    uid: '2010',
    name: '图尔',
    englishName: 'Tours FC',
    countryName: '法国',
    confederationCode: 'UEFA',
    externalUrl: 'https://en.wikipedia.org/wiki/FC_Tours',
    exists: true,
    visibleInCatalog: false,
    remark: '与图恩（FC Thun）不是同一俱乐部。'
  },
  {
    uid: '5624425',
    name: '卡塔尔体育',
    englishName: 'Qatar SC',
    shortName: '卡塔尔SC',
    formerName: 'Al-Esteqlal',
    alias: 'Qatar Sports Club、卡塔尔体育俱乐部、Al-Esteqlal',
    countryName: '卡塔尔',
    confederationCode: 'AFC',
    externalUrl: 'https://en.wikipedia.org/wiki/Qatar_SC',
    exists: true,
    visibleInCatalog: false,
    remark: 'Al-Esteqlal于1981年更名为Qatar SC，赛事历史荣誉按同一俱乐部关联。'
  }
];
