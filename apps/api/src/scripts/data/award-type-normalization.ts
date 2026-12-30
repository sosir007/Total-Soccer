import type { AwardType } from '../../awards/award-type.js';

// User-reviewed type changes only; scoring categories and recipients are preserved.
export const AWARD_TYPE_NORMALIZATION: ReadonlyArray<{
  code: string;
  name: string;
  targetType: string;
  category: string | null;
  previousLevel: string | null;
  level: AwardType;
}> = [
  {
    code: 'FRANCE_LIGUE_1_TOP_SCORER',
    name: '法国足球甲级联赛最佳射手',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '专项奖项',
    level: '专项奖项'
  },
  {
    code: 'IFFHS_WORLD_BEST_GOALKEEPER',
    name: 'IFFHS年度世界最佳门将',
    targetType: 'PLAYER',
    category: '国际二级门将专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'BALLON_DOR',
    name: '金球奖',
    targetType: 'PLAYER',
    category: '国际一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'FIFA_WORLD_PLAYER_OF_THE_YEAR',
    name: '国际足联世界足球先生',
    targetType: 'PLAYER',
    category: '国际一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'FIFPRO_WORLD_11',
    name: 'FIFPRO年度最佳阵容',
    targetType: 'PLAYER',
    category: '国际二级阵容奖',
    previousLevel: '二级',
    level: '阵容奖项'
  },
  {
    code: 'IFFHS_MENS_WORLD_TEAM',
    name: 'IFFHS世界年度最佳阵容',
    targetType: 'PLAYER',
    category: '国际二级阵容奖',
    previousLevel: '二级',
    level: '阵容奖项'
  },
  {
    code: 'FIFA_WORLD_CUP_GOLDEN_BALL',
    name: '国际足联世界杯金球奖',
    targetType: 'PLAYER',
    category: '世界杯一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'WORLD_SOCCER_WORLD_XI',
    name: '《世界足球》年度最佳阵容',
    targetType: 'PLAYER',
    category: null,
    previousLevel: null,
    level: '阵容奖项'
  },
  {
    code: 'FIFA_WORLD_CUP_ALL_STAR_TEAM',
    name: '国际足联世界杯最佳阵容',
    targetType: 'PLAYER',
    category: '世界杯二级阵容奖',
    previousLevel: '二级',
    level: '阵容奖项'
  },
  {
    code: 'FIFA_WORLD_CUP_GOLDEN_BOOT',
    name: '国际足联世界杯金靴奖',
    targetType: 'PLAYER',
    category: '世界杯二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'FIFA_WORLD_CUP_BEST_GOALKEEPER',
    name: '国际足联世界杯最佳门将',
    targetType: 'PLAYER',
    category: '世界杯二级门将专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'FIFA_WORLD_CUP_BEST_YOUNG_PLAYER',
    name: '国际足联世界杯最佳年轻球员',
    targetType: 'PLAYER',
    category: '世界杯三级补充奖',
    previousLevel: '三级',
    level: '补充奖项'
  },
  {
    code: 'FIFA_CONFEDERATIONS_CUP_GOLDEN_BALL',
    name: '国际足联联合会杯金球奖',
    targetType: 'PLAYER',
    category: '国家队国际二级赛事综合奖',
    previousLevel: '二级',
    level: '综合奖项'
  },
  {
    code: 'AFRICA_CUP_BEST_PLAYER',
    name: '非洲国家杯最佳球员',
    targetType: 'PLAYER',
    category: '洲际杯一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'AFRICA_CUP_TEAM_OF_THE_TOURNAMENT',
    name: '非洲国家杯最佳阵容',
    targetType: 'PLAYER',
    category: '洲际杯二级阵容奖',
    previousLevel: '二级',
    level: '阵容奖项'
  },
  {
    code: 'COPA_AMERICA_BEST_PLAYER',
    name: '南美足联美洲杯最佳球员',
    targetType: 'PLAYER',
    category: '洲际杯一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'UEFA_EURO_TEAM_OF_THE_TOURNAMENT',
    name: '欧洲杯赛事最佳阵容',
    targetType: 'PLAYER',
    category: '洲际杯二级阵容奖',
    previousLevel: '二级',
    level: '阵容奖项'
  },
  {
    code: 'UEFA_EURO_TOP_SCORER',
    name: '欧洲杯最佳射手',
    targetType: 'PLAYER',
    category: '洲际杯二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'COPA_AMERICA_TOP_SCORER',
    name: '南美足联美洲杯最佳射手',
    targetType: 'PLAYER',
    category: '洲际杯二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'CONCACAF_GOLD_CUP_TOP_SCORER',
    name: '中北美及加勒比海金杯赛最佳射手',
    targetType: 'PLAYER',
    category: '洲际杯二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'SOUTH_AMERICAN_FOOTBALLER_OF_THE_YEAR',
    name: '南美足球先生',
    targetType: 'PLAYER',
    category: '洲际一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'FRANCE_FOOTBALL_AFRICAN_FOOTBALLER_OF_THE_YEAR',
    name: '非洲足球先生',
    targetType: 'PLAYER',
    category: '洲际一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'ONZE_DOR',
    name: "Onze d'Or",
    targetType: 'PLAYER',
    category: '洲际一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'SOUTH_AMERICAN_TEAM_OF_THE_YEAR',
    name: '南美年度最佳阵容',
    targetType: 'PLAYER',
    category: '洲际二级阵容奖',
    previousLevel: '二级',
    level: '阵容奖项'
  },
  {
    code: 'ESM_TEAM_OF_THE_SEASON',
    name: 'ESM年度最佳阵容',
    targetType: 'PLAYER',
    category: '附加分',
    previousLevel: null,
    level: '阵容奖项'
  },
  {
    code: 'EUROPEAN_GOLDEN_SHOE',
    name: '欧洲金靴奖',
    targetType: 'PLAYER',
    category: '洲际二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'FIFA_CLUB_WORLD_CUP_GOLDEN_BALL',
    name: '国际足联俱乐部世界杯金球奖',
    targetType: 'PLAYER',
    category: '俱乐部国际赛事一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'EUROPEAN_SOUTH_AMERICAN_CUP_BEST_PLAYER',
    name: '欧洲/南美洲杯最佳球员',
    targetType: 'PLAYER',
    category: '俱乐部国际赛事一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'EUROPEAN_SOUTH_AMERICAN_CUP_TOP_SCORER',
    name: '欧洲/南美洲杯最佳射手',
    targetType: 'PLAYER',
    category: '俱乐部国际赛事三级专项奖',
    previousLevel: '三级',
    level: '专项奖项'
  },
  {
    code: 'UEFA_CLUB_FOOTBALLER_OF_THE_YEAR',
    name: '欧足联年度最佳俱乐部球员',
    targetType: 'PLAYER',
    category: '洲际一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'UEFA_TEAM_OF_THE_YEAR',
    name: '欧洲足联年度最佳阵容',
    targetType: 'PLAYER',
    category: '洲际二级阵容奖',
    previousLevel: '二级',
    level: '阵容奖项'
  },
  {
    code: 'CONMEBOL_LIBERTADORES_TOP_SCORER',
    name: '南美解放者杯最佳射手',
    targetType: 'PLAYER',
    category: '洲联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'UEFA_CHAMPIONS_LEAGUE_TOP_SCORER',
    name: '欧洲冠军联赛最佳射手',
    targetType: 'PLAYER',
    category: '洲联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'UEFA_EUROPA_LEAGUE_TOP_SCORER',
    name: '欧足联欧洲联赛最佳射手',
    targetType: 'PLAYER',
    category: '洲联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'QATAR_STARS_LEAGUE_TOP_SCORER',
    name: '卡塔尔星级联赛最佳射手',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'UEFA_CLUB_MIDFIELDER_OF_THE_YEAR',
    name: '欧足联俱乐部年度最佳中场',
    targetType: 'PLAYER',
    category: '洲联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'UEFA_CUP_WINNERS_CUP_TOP_SCORER',
    name: '欧洲优胜者杯最佳射手',
    targetType: 'PLAYER',
    category: '洲联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'UEFA_CLUB_GOALKEEPER_OF_THE_YEAR',
    name: '欧足联俱乐部年度最佳门将',
    targetType: 'PLAYER',
    category: '洲联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'UEFA_CHAMPIONS_LEAGUE_SQUAD_OF_THE_SEASON',
    name: '欧洲冠军联赛赛季最佳阵容',
    targetType: 'PLAYER',
    category: '洲联二级阵容奖',
    previousLevel: '二级',
    level: '阵容奖项'
  },
  {
    code: 'ARGENTINE_FOOTBALLER_OF_THE_YEAR',
    name: '阿根廷足球先生',
    targetType: 'PLAYER',
    category: '国家一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'BRAZIL_BOLA_DE_OURO',
    name: '巴西金球奖',
    targetType: 'PLAYER',
    category: '国联一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'NASL_MOST_VALUABLE_PLAYER',
    name: '北美足球联赛最有价值球员',
    targetType: 'PLAYER',
    category: '国联一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'ENGLAND_PREMIER_LEAGUE_PLAYER_OF_THE_SEASON',
    name: '英格兰足球超级联赛赛季最佳球员',
    targetType: 'PLAYER',
    category: '国联一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'ITALY_SERIE_A_PLAYER_OF_THE_YEAR',
    name: '意大利足球甲级联赛年度最佳球员',
    targetType: 'PLAYER',
    category: '国联一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'PFA_PLAYERS_PLAYER_OF_THE_YEAR',
    name: 'PFA年度最佳球员',
    targetType: 'PLAYER',
    category: '国联一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'MEXICO_LIGA_MX_PLAYER_OF_THE_SEASON',
    name: '墨西哥超级联赛赛季最佳球员',
    targetType: 'PLAYER',
    category: '国联一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'FWA_FOOTBALLER_OF_THE_YEAR',
    name: 'FWA年度足球先生',
    targetType: 'PLAYER',
    category: '国联一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'NETHERLANDS_GOLDEN_SHOE',
    name: '荷兰金鞋奖',
    targetType: 'PLAYER',
    category: '国联一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'SFWA_FOOTBALLER_OF_THE_YEAR',
    name: '苏格兰足球记者协会年度最佳球员',
    targetType: 'PLAYER',
    category: '国联一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'BELGIUM_GOLDEN_SHOE',
    name: '比利时金鞋奖',
    targetType: 'PLAYER',
    category: '国联一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'BRAZIL_BOLA_DE_PRATA',
    name: '巴西银球奖',
    targetType: 'PLAYER',
    category: '国联二级阵容奖',
    previousLevel: '二级',
    level: '阵容奖项'
  },
  {
    code: 'NASL_ALL_STAR_TEAM',
    name: '北美足球联赛全明星阵容',
    targetType: 'PLAYER',
    category: '国联二级阵容奖',
    previousLevel: '二级',
    level: '阵容奖项'
  },
  {
    code: 'PFA_ENGLISH_TOP_FLIGHT_TEAM_OF_THE_YEAR',
    name: 'PFA英格兰顶级联赛年度最佳阵容',
    targetType: 'PLAYER',
    category: '国联二级阵容奖',
    previousLevel: '二级',
    level: '阵容奖项'
  },
  {
    code: 'SPAIN_MUNDO_DEPORTIVO_LA_LIGA_TEAM_OF_THE_YEAR',
    name: '《世界体育报》西甲赛季最佳阵容',
    targetType: 'PLAYER',
    category: null,
    previousLevel: '二级',
    level: '阵容奖项'
  },
  {
    code: 'PFA_ENGLISH_SECOND_TIER_TEAM_OF_THE_YEAR',
    name: 'PFA英格兰第二级别联赛年度最佳阵容',
    targetType: 'PLAYER',
    category: '国联二级阵容奖',
    previousLevel: '二级',
    level: '阵容奖项'
  },
  {
    code: 'KICKER_GERMANY_BUNDESLIGA_TEAM_OF_THE_SEASON',
    name: '踢球者德甲赛季最佳阵容',
    targetType: 'PLAYER',
    category: '国联二级阵容奖',
    previousLevel: '二级',
    level: '阵容奖项'
  },
  {
    code: 'BRAZIL_SERIE_A_TOP_SCORER',
    name: '巴西甲级联赛最佳射手',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'ENGLAND_PREMIER_LEAGUE_TOP_SCORER',
    name: '英格兰足球超级联赛最佳射手',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'NASL_ASSISTS_LEADER',
    name: '北美足球联赛助攻王',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'YUGOSLAV_FIRST_LEAGUE_TOP_SCORER',
    name: '南斯拉夫足球甲级联赛最佳射手',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'ENGLAND_FIRST_DIVISION_TOP_SCORER',
    name: '英格兰足球甲级联赛（旧英甲）最佳射手',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'ARGENTINE_PRIMERA_DIVISION_TOP_SCORER',
    name: '阿根廷足球甲级联赛最佳射手',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'ENGLAND_PREMIER_LEAGUE_ASSISTS_LEADER',
    name: '英格兰足球超级联赛助攻王',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'ITALY_SERIE_A_TOP_SCORER',
    name: '意大利足球甲级联赛最佳射手',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'PFA_YOUNG_PLAYER_OF_THE_YEAR',
    name: 'PFA年度最佳年轻球员',
    targetType: 'PLAYER',
    category: '国联三级补充奖',
    previousLevel: '三级',
    level: '补充奖项'
  },
  {
    code: 'SPAIN_LA_LIGA_TOP_SCORER',
    name: '西班牙足球甲级联赛最佳射手（皮奇奇奖）',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'MEXICO_LIGA_MX_TOP_SCORER',
    name: '墨西哥超级联赛最佳射手',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'SPAIN_LA_LIGA_BEST_GOALKEEPER',
    name: '西班牙足球甲级联赛最佳门将（萨莫拉奖）',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'ENGLAND_PREMIER_LEAGUE_GOLDEN_GLOVE',
    name: '英超金手套奖',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'ITALY_SERIE_A_GOALKEEPER_OF_THE_YEAR',
    name: 'AIC意甲年度最佳门将',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'NETHERLANDS_GOALKEEPER_OF_THE_YEAR',
    name: '荷兰年度最佳门将',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'ENGLAND_PREMIER_LEAGUE_PLAYER_OF_THE_MONTH',
    name: '英格兰足球超级联赛月度最佳球员',
    targetType: 'PLAYER',
    category: '国联月度奖',
    previousLevel: '三级',
    level: '综合奖项'
  },
  {
    code: 'ITALY_COPPA_ITALIA_TOP_SCORER',
    name: '意大利杯最佳射手',
    targetType: 'PLAYER',
    category: '国杯一级奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'KICKER_GERMANY_GOALKEEPER_OF_THE_YEAR',
    name: '踢球者年度最佳门将',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'MLS_PLAYER_OF_THE_MONTH',
    name: '美国职业足球大联盟月度最佳球员',
    targetType: 'PLAYER',
    category: '国联月度奖',
    previousLevel: '三级',
    level: '综合奖项'
  },
  {
    code: 'SPAIN_COPA_DEL_REY_TOP_SCORER',
    name: '西班牙国王杯最佳射手',
    targetType: 'PLAYER',
    category: '国杯一级奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'SPAIN_DON_BALON_BEST_FOREIGN_PLAYER',
    name: 'Don Balón最佳外籍球员',
    targetType: 'PLAYER',
    category: null,
    previousLevel: '二级',
    level: '综合奖项'
  },
  {
    code: 'MEXICO_LIGA_MX_BEST_WINGER',
    name: '墨西哥超级联赛最佳边锋',
    targetType: 'PLAYER',
    category: null,
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'SWEDEN_ALLSVENSKAN_TOP_SCORER',
    name: '瑞典足球超级联赛最佳射手',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'CAMPEONATO_PAULISTA_TOP_SCORER',
    name: '保利斯塔锦标赛最佳射手',
    targetType: 'PLAYER',
    category: '二级国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'ENGLAND_PLAYER_OF_THE_YEAR',
    name: '英格兰年度最佳球员',
    targetType: 'PLAYER',
    category: '国家一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'ROMANIAN_FOOTBALLER_OF_THE_YEAR',
    name: '罗马尼亚足球先生',
    targetType: 'PLAYER',
    category: '国家一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'FRANCE_FOOTBALL_FRENCH_PLAYER_OF_THE_YEAR',
    name: '法国年度最佳球员',
    targetType: 'PLAYER',
    category: '国家一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'SWEDEN_GULDBOLLEN',
    name: '瑞典足球先生',
    targetType: 'PLAYER',
    category: '国家一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'CROATIA_FOOTBALLER_OF_THE_YEAR_VECERNJI_LIST',
    name: '克罗地亚足球先生',
    targetType: 'PLAYER',
    category: '国家一级综合奖',
    previousLevel: '一级',
    level: '综合奖项'
  },
  {
    code: 'ENGLAND_LEAGUE_CUP_TOP_SCORER',
    name: '英格兰联赛杯最佳射手',
    targetType: 'PLAYER',
    category: '国杯一级奖',
    previousLevel: '一级',
    level: '专项奖项'
  },
  {
    code: 'SPAIN_LEAGUE_CUP_TOP_SCORER',
    name: '西班牙联赛杯最佳射手',
    targetType: 'PLAYER',
    category: '国杯一级奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'EL_PAIS_URUGUAY_DOMESTIC_PLAYER_OF_THE_YEAR',
    name: '《国家报》乌拉圭国内年度最佳球员',
    targetType: 'PLAYER',
    category: '国联一级综合奖',
    previousLevel: null,
    level: '综合奖项'
  },
  {
    code: 'EL_OBSERVADOR_URUGUAY_PLAYER_OF_THE_SEASON',
    name: '《观察家报》乌拉圭联赛最佳球员',
    targetType: 'PLAYER',
    category: '国联一级综合奖',
    previousLevel: null,
    level: '综合奖项'
  },
  {
    code: 'EL_OBSERVADOR_URUGUAY_ATTACKING_MIDFIELDER_OF_THE_SEASON',
    name: '《观察家报》乌拉圭联赛赛季最佳进攻中场',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: null,
    level: '专项奖项'
  },
  {
    code: 'EL_OBSERVADOR_URUGUAY_TEAM_OF_THE_SEASON',
    name: '《观察家报》乌拉圭联赛赛季最佳阵容',
    targetType: 'PLAYER',
    category: '国联二级阵容奖',
    previousLevel: null,
    level: '阵容奖项'
  },
  {
    code: 'URUGUAY_LIGUILLA_TOP_SCORER',
    name: '乌拉圭联赛杯最佳射手',
    targetType: 'PLAYER',
    category: '国杯一级奖',
    previousLevel: null,
    level: '专项奖项'
  },
  {
    code: 'URUGUAY_PRIMERA_APERTURA_TOP_SCORER',
    name: '乌拉圭甲级联赛Apertura最佳射手',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'CAF_AFRICAN_FOOTBALLER_OF_THE_YEAR',
    name: 'CAF非洲足球先生',
    targetType: 'PLAYER',
    category: '洲际一级综合奖',
    previousLevel: null,
    level: '综合奖项'
  },
  {
    code: 'BBC_AFRICAN_FOOTBALLER_OF_THE_YEAR',
    name: 'BBC非洲足球先生',
    targetType: 'PLAYER',
    category: '附加分',
    previousLevel: null,
    level: '综合奖项'
  },
  {
    code: 'JAPAN_J1_LEAGUE_TOP_SCORER',
    name: '日本职业足球甲级联赛最佳射手',
    targetType: 'PLAYER',
    category: '国联二级专项奖',
    previousLevel: null,
    level: '专项奖项'
  },
  {
    code: 'JAPAN_J1_LEAGUE_TEAM_OF_THE_YEAR',
    name: '日本职业足球甲级联赛最佳阵容',
    targetType: 'PLAYER',
    category: '国联二级阵容奖',
    previousLevel: null,
    level: '阵容奖项'
  },
  {
    code: 'AFRICA_CUP_TOP_SCORER',
    name: '非洲国家杯最佳射手',
    targetType: 'PLAYER',
    category: '洲际杯二级专项奖',
    previousLevel: null,
    level: '专项奖项'
  },
  {
    code: 'TORNEIO_RIO_SAO_PAULO_TOP_SCORER',
    name: '里约-圣保罗锦标赛最佳射手',
    targetType: 'PLAYER',
    category: '国杯一级奖',
    previousLevel: '一级',
    level: '专项奖项'
  },
  {
    code: 'ENGLAND_SECOND_DIVISION_TOP_SCORER',
    name: '英格兰足球乙级联赛（旧英乙）最佳射手',
    targetType: 'PLAYER',
    category: '二级国联二级专项奖',
    previousLevel: '二级',
    level: '专项奖项'
  },
  {
    code: 'IFFHS_WORLD_BEST_CLUB',
    name: 'IFFHS世界最佳俱乐部',
    targetType: 'CLUB',
    category: '年度俱乐部排名',
    previousLevel: '团队附加分',
    level: '团队附加分'
  },
  {
    code: 'LAUREUS_WORLD_TEAM_OF_THE_YEAR_COUNTRY',
    name: '劳伦斯世界年度最佳团队奖（国家队）',
    targetType: 'COUNTRY',
    category: '年度最佳团队',
    previousLevel: '团队附加分',
    level: '团队附加分'
  },
  {
    code: 'LAUREUS_WORLD_TEAM_OF_THE_YEAR_CLUB',
    name: '劳伦斯世界年度最佳团队奖（俱乐部）',
    targetType: 'CLUB',
    category: '年度最佳团队',
    previousLevel: '团队附加分',
    level: '团队附加分'
  },
  {
    code: 'WORLD_SOCCER_TEAM_OF_THE_YEAR_COUNTRY',
    name: '世界足球年度最佳球队（国家队）',
    targetType: 'COUNTRY',
    category: '年度最佳团队',
    previousLevel: '团队附加分',
    level: '团队附加分'
  },
  {
    code: 'WORLD_SOCCER_TEAM_OF_THE_YEAR_CLUB',
    name: '世界足球年度最佳球队（俱乐部）',
    targetType: 'CLUB',
    category: '年度最佳团队',
    previousLevel: '团队附加分',
    level: '团队附加分'
  },
  {
    code: 'GAZZETTA_WORLD_TEAM_OF_THE_YEAR_COUNTRY',
    name: '《米兰体育报》年度世界最佳球队（国家队）',
    targetType: 'COUNTRY',
    category: '年度最佳团队',
    previousLevel: '团队附加分',
    level: '团队附加分'
  },
  {
    code: 'GAZZETTA_WORLD_TEAM_OF_THE_YEAR_CLUB',
    name: '《米兰体育报》年度世界最佳球队（俱乐部）',
    targetType: 'CLUB',
    category: '年度最佳团队',
    previousLevel: '团队附加分',
    level: '团队附加分'
  },
  {
    code: 'FIFA_WORLD_CUP_FAIR_PLAY_TROPHY',
    name: '国际足联世界杯公平竞赛奖',
    targetType: 'COUNTRY',
    category: '公平竞赛奖',
    previousLevel: '团队附加分',
    level: '团队附加分'
  },
  {
    code: 'FIFA_CONFEDERATIONS_CUP_FAIR_PLAY_TROPHY',
    name: '国际足联联合会杯公平竞赛奖',
    targetType: 'COUNTRY',
    category: '公平竞赛奖',
    previousLevel: '团队附加分',
    level: '团队附加分'
  },
  {
    code: 'COPA_AMERICA_FAIR_PLAY_AWARD',
    name: '南美足联美洲杯公平竞赛奖',
    targetType: 'COUNTRY',
    category: '公平竞赛奖',
    previousLevel: '团队附加分',
    level: '团队附加分'
  },
  {
    code: 'AFRICA_CUP_FAIR_PLAY_AWARD',
    name: '非洲国家杯公平竞赛奖',
    targetType: 'COUNTRY',
    category: '公平竞赛奖',
    previousLevel: '团队附加分',
    level: '团队附加分'
  },
  {
    code: 'ONZE_TEAM_OF_THE_YEAR',
    name: '《Onze》年度最佳阵容',
    targetType: 'PLAYER',
    category: '附加分',
    previousLevel: null,
    level: '阵容奖项'
  },
  {
    code: 'GUERIN_SPORTIVO_SERIE_A_TEAM_OF_THE_YEAR',
    name: '《Guerin Sportivo》意甲年度最佳阵容',
    targetType: 'PLAYER',
    category: '附加分',
    previousLevel: null,
    level: '阵容奖项'
  },
  {
    code: 'CORRIERE_DELLO_SPORT_SERIE_A_TEAM_OF_THE_YEAR',
    name: '《罗马体育报》意甲年度最佳阵容',
    targetType: 'PLAYER',
    category: '附加分',
    previousLevel: null,
    level: '阵容奖项'
  },
  {
    code: 'GUERIN_SPORTIVO_WORLD_TEAM_OF_THE_YEAR',
    name: '《Guerin Sportivo》世界年度最佳阵容',
    targetType: 'PLAYER',
    category: '附加分',
    previousLevel: null,
    level: '阵容奖项'
  },
  {
    code: 'TROFEO_EFE',
    name: 'EFE西甲最佳伊比利亚美洲球员',
    targetType: 'PLAYER',
    category: '附加分',
    previousLevel: null,
    level: '综合奖项'
  },
  {
    code: 'SPORTFUNK_MOST_POPULAR_FOOTBALLER',
    name: '《Sportfunk》最受欢迎足球运动员',
    targetType: 'PLAYER',
    category: '附加分',
    previousLevel: null,
    level: '补充奖项'
  },
  {
    code: 'SPORTSCHAU_TEAM_OF_THE_SEASON',
    name: '《Sportschau》赛季最佳阵容',
    targetType: 'PLAYER',
    category: '附加分',
    previousLevel: null,
    level: '阵容奖项'
  },
  {
    code: 'CAF_MENS_NATIONAL_TEAM_OF_THE_YEAR',
    name: '非洲年度最佳国家队',
    targetType: 'COUNTRY',
    category: '年度最佳团队',
    previousLevel: '团队附加分',
    level: '团队附加分'
  },
  {
    code: 'FIFA_BEST_MOVER_OF_THE_YEAR',
    name: '国际足联年度最佳进步奖',
    targetType: 'COUNTRY',
    category: '年度国家队进步奖',
    previousLevel: '团队附加分',
    level: '团队附加分'
  }
];
