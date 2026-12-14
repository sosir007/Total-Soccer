import type { CompetitionStandingPlacement } from '@/services/types/competitions';
import type { LifecycleStatus } from '@/services/types/common';

export interface SemanticTagTheme {
  text: string;
  border: string;
  background: string;
}

export interface SemanticColorToken {
  name: string;
  variant: SemanticTagVariant;
  description: string;
  vars: SemanticTagTheme;
}

export interface SemanticColorGroup {
  key: string;
  label: string;
  description: string;
  colors: SemanticColorToken[];
}

export interface ChartColorToken {
  key: string;
  name: string;
  value: string;
  varName: string;
  description: string;
}

export interface ChartColorGroup {
  key: string;
  label: string;
  description: string;
  colors: ChartColorToken[];
}

export type TextColorToken = Pick<ChartColorToken, 'key' | 'name' | 'varName' | 'description'>;

export interface TextColorGroup {
  key: string;
  label: string;
  description: string;
  colors: TextColorToken[];
}

const countryTagDefinitions = {
  'country-england': { name: '英格兰', aliases: ['英格兰', 'England'], color: '樱粉' },
  'country-spain': { name: '西班牙', aliases: ['西班牙', 'Spain'], color: '赭金' },
  'country-germany': { name: '德国', aliases: ['德国', 'Germany'], color: '石墨灰' },
  'country-italy': { name: '意大利', aliases: ['意大利', 'Italy'], color: '蔚蓝' },
  'country-france': { name: '法国', aliases: ['法国', 'France'], color: '紫罗兰' },
  'country-netherlands': { name: '荷兰', aliases: ['荷兰', 'Netherlands'], color: '橙色' },
  'country-portugal': { name: '葡萄牙', aliases: ['葡萄牙', 'Portugal'], color: '墨绿' },
  'country-brazil': { name: '巴西', aliases: ['巴西', 'Brazil'], color: '黄绿' },
  'country-argentina': { name: '阿根廷', aliases: ['阿根廷', 'Argentina'], color: '天青' },
  'country-china': {
    name: '中国',
    aliases: [
      '中国',
      '中华人民共和国',
      'China',
      '中国香港',
      '香港',
      'Hong Kong',
      'Hong Kong, China',
      'Hong Kong (China)',
      '中国台北',
      '台北',
      'Chinese Taipei',
      '中国澳门',
      '澳门',
      'Macau',
      'Macao',
      'Macau, China',
      'Macao, China'
    ],
    color: '正红'
  },
  'country-usa': { name: '美国', aliases: ['美国', 'United States', 'USA'], color: '钢蓝灰' },
  'country-japan': { name: '日本', aliases: ['日本', 'Japan'], color: '靛蓝' },
  'country-belgium': { name: '比利时', aliases: ['比利时', 'Belgium'], color: '铜棕' },
  'country-scotland': { name: '苏格兰', aliases: ['苏格兰', 'Scotland'], color: '雾蓝' },
  'country-switzerland': { name: '瑞士', aliases: ['瑞士', 'Switzerland'], color: '淡粉' },
  'country-mexico': { name: '墨西哥', aliases: ['墨西哥', 'Mexico'], color: '青绿' },
  'country-uruguay': { name: '乌拉圭', aliases: ['乌拉圭', 'Uruguay'], color: '天空蓝' },
  'country-saudi-arabia': {
    name: '沙特阿拉伯',
    aliases: ['沙特阿拉伯', '沙特', 'Saudi Arabia'],
    color: '森林绿'
  },
  'country-austria': { name: '奥地利', aliases: ['奥地利', 'Austria'], color: '浅炭灰' },
  'country-croatia': { name: '克罗地亚', aliases: ['克罗地亚', 'Croatia'], color: '陶土棕' },
  'country-turkey': { name: '土耳其', aliases: ['土耳其', 'Turkey', 'Türkiye'], color: '深红' },
  'country-russia': { name: '俄罗斯', aliases: ['俄罗斯', 'Russia'], color: '烟紫' },
  'country-sweden': { name: '瑞典', aliases: ['瑞典', 'Sweden'], color: '浅金黄' },
  'country-south-korea': {
    name: '韩国',
    aliases: ['韩国', '大韩民国', 'South Korea', 'Korea Republic'],
    color: '淡红'
  },
  'country-serbia': { name: '塞尔维亚', aliases: ['塞尔维亚', 'Serbia'], color: '蓝紫' },
  'country-chile': { name: '智利', aliases: ['智利', 'Chile'], color: '深海蓝' },
  'country-greece': { name: '希腊', aliases: ['希腊', 'Greece'], color: '爱琴蓝' },
  'country-czechoslovakia': {
    name: '捷克斯洛伐克',
    aliases: [
      '捷克斯洛伐克',
      '捷克',
      '斯洛伐克',
      'Czechoslovakia',
      'Czechia',
      'Czech Republic',
      'Slovakia'
    ],
    color: '鼠尾草绿'
  },
  'country-other-africa': { name: '其他非洲国家', aliases: [], color: '沙棕' },
  'country-other-europe': { name: '其他欧洲国家', aliases: [], color: '淡薰衣草紫' },
  'country-other-asia': { name: '其他亚洲国家', aliases: [], color: '灰紫' },
  'country-other-americas': { name: '其他美洲国家', aliases: [], color: '灰青' },
  'country-other-oceania': { name: '其他大洋洲国家', aliases: [], color: '淡海蓝绿' }
};

export type CountryTagVariant = keyof typeof countryTagDefinitions;

export type HairColorTagVariant =
  | 'hair-unknown'
  | 'hair-blond'
  | 'hair-light-brown'
  | 'hair-dark-brown'
  | 'hair-red'
  | 'hair-black'
  | 'hair-grey'
  | 'hair-bald';

export type PreferredFootTagVariant =
  | 'foot-right-only'
  | 'foot-left-only'
  | 'foot-right-preferred'
  | 'foot-left-preferred'
  | 'foot-both';

export type EthnicityTagVariant =
  | 'ethnicity-unknown'
  | 'ethnicity-northern'
  | 'ethnicity-mediterranean'
  | 'ethnicity-north-african'
  | 'ethnicity-african'
  | 'ethnicity-asian'
  | 'ethnicity-southeast'
  | 'ethnicity-pacific'
  | 'ethnicity-native-american'
  | 'ethnicity-native-australian'
  | 'ethnicity-mixed'
  | 'ethnicity-east-asian';

export type SemanticTagVariant =
  | 'neutral'
  | 'boolean-yes'
  | 'boolean-no'
  | 'confed-afc'
  | 'confed-uefa'
  | 'confed-conmebol'
  | 'confed-caf'
  | 'confed-concacaf'
  | 'confed-ofc'
  | CountryTagVariant
  | HairColorTagVariant
  | PreferredFootTagVariant
  | EthnicityTagVariant
  | 'position-forward'
  | 'position-midfield'
  | 'position-backfield'
  | 'position-goalkeeper'
  | PositionTagVariant
  | 'competition-category-international'
  | 'competition-category-continental'
  | 'competition-category-domestic'
  | 'competition-category-other'
  | 'competition-level-primary'
  | 'competition-level-secondary'
  | 'competition-level-tertiary'
  | 'competition-level-quaternary'
  | 'status-enabled'
  | 'status-disabled'
  | 'status-current'
  | 'status-discontinued'
  | 'status-included'
  | 'status-excluded'
  | 'status-active'
  | 'status-retired'
  | 'status-living'
  | 'status-deceased'
  | 'status-success'
  | 'status-failed'
  | 'status-representative'
  | 'status-loan'
  | 'status-legend'
  | 'status-top-award'
  | 'object-country'
  | 'object-club'
  | 'object-player'
  | 'object-competition'
  | 'object-award'
  | 'source-media'
  | PlacementTagVariant
  | AbilityTagVariant;

export type PlacementTagVariant =
  | 'placement-champion'
  | 'placement-runner-up'
  | 'placement-third-place'
  | 'placement-fourth-place'
  | 'placement-semi-finalist';

export type AbilityTagVariant =
  | 'ability-legend'
  | 'ability-elite'
  | 'ability-superstar'
  | 'ability-first-class'
  | 'ability-excellent'
  | 'ability-starter'
  | 'ability-rotation'
  | 'ability-prospect'
  | 'ability-normal'
  | 'ability-basic'
  | 'ability-muted';

export type PositionTagVariant =
  | 'position-st'
  | 'position-aml'
  | 'position-amr'
  | 'position-amc'
  | 'position-mc'
  | 'position-dmc'
  | 'position-ml'
  | 'position-mr'
  | 'position-wbl'
  | 'position-wbr'
  | 'position-dl'
  | 'position-dc'
  | 'position-dr'
  | 'position-gk';

export const semanticTagThemes: Record<SemanticTagVariant, SemanticTagTheme> = {
  neutral: tagVars('neutral'),
  'boolean-yes': tagVars('boolean-yes'),
  'boolean-no': tagVars('boolean-no'),
  'hair-unknown': tagVars('hair-unknown'),
  'hair-blond': tagVars('hair-blond'),
  'hair-light-brown': tagVars('hair-light-brown'),
  'hair-dark-brown': tagVars('hair-dark-brown'),
  'hair-red': tagVars('hair-red'),
  'hair-black': tagVars('hair-black'),
  'hair-grey': tagVars('hair-grey'),
  'hair-bald': tagVars('hair-bald'),
  'foot-right-only': tagVars('foot-right-only'),
  'foot-left-only': tagVars('foot-left-only'),
  'foot-right-preferred': tagVars('foot-right-preferred'),
  'foot-left-preferred': tagVars('foot-left-preferred'),
  'foot-both': tagVars('foot-both'),
  'ethnicity-unknown': tagVars('ethnicity-unknown'),
  'ethnicity-northern': tagVars('ethnicity-northern'),
  'ethnicity-mediterranean': tagVars('ethnicity-mediterranean'),
  'ethnicity-north-african': tagVars('ethnicity-north-african'),
  'ethnicity-african': tagVars('ethnicity-african'),
  'ethnicity-asian': tagVars('ethnicity-asian'),
  'ethnicity-southeast': tagVars('ethnicity-southeast'),
  'ethnicity-pacific': tagVars('ethnicity-pacific'),
  'ethnicity-native-american': tagVars('ethnicity-native-american'),
  'ethnicity-native-australian': tagVars('ethnicity-native-australian'),
  'ethnicity-mixed': tagVars('ethnicity-mixed'),
  'ethnicity-east-asian': tagVars('ethnicity-east-asian'),
  'confed-afc': tagVars('confed-afc'),
  'confed-uefa': tagVars('confed-uefa'),
  'confed-conmebol': tagVars('confed-conmebol'),
  'confed-caf': tagVars('confed-caf'),
  'confed-concacaf': tagVars('confed-concacaf'),
  'confed-ofc': tagVars('confed-ofc'),
  ...(Object.fromEntries(
    Object.keys(countryTagDefinitions).map((variant) => [variant, tagVars(variant)])
  ) as Record<CountryTagVariant, SemanticTagTheme>),
  'position-forward': tagVars('position-forward'),
  'position-midfield': tagVars('position-midfield'),
  'position-backfield': tagVars('position-backfield'),
  'position-goalkeeper': tagVars('position-goalkeeper'),
  'position-st': tagVars('position-st'),
  'position-aml': tagVars('position-aml'),
  'position-amr': tagVars('position-amr'),
  'position-amc': tagVars('position-amc'),
  'position-mc': tagVars('position-mc'),
  'position-dmc': tagVars('position-dmc'),
  'position-ml': tagVars('position-ml'),
  'position-mr': tagVars('position-mr'),
  'position-wbl': tagVars('position-wbl'),
  'position-wbr': tagVars('position-wbr'),
  'position-dl': tagVars('position-dl'),
  'position-dc': tagVars('position-dc'),
  'position-dr': tagVars('position-dr'),
  'position-gk': tagVars('position-gk'),
  'competition-category-international': tagVars('competition-category-international'),
  'competition-category-continental': tagVars('competition-category-continental'),
  'competition-category-domestic': tagVars('competition-category-domestic'),
  'competition-category-other': tagVars('competition-category-other'),
  'competition-level-primary': tagVars('competition-level-primary'),
  'competition-level-secondary': tagVars('competition-level-secondary'),
  'competition-level-tertiary': tagVars('competition-level-tertiary'),
  'competition-level-quaternary': tagVars('competition-level-quaternary'),
  'status-enabled': tagVars('status-enabled'),
  'status-disabled': tagVars('status-disabled'),
  'status-current': tagVars('status-current'),
  'status-discontinued': tagVars('status-discontinued'),
  'status-included': tagVars('status-included'),
  'status-excluded': tagVars('status-excluded'),
  'status-active': tagVars('status-active'),
  'status-retired': tagVars('status-retired'),
  'status-living': tagVars('status-living'),
  'status-deceased': tagVars('status-deceased'),
  'status-success': tagVars('status-success'),
  'status-failed': tagVars('status-failed'),
  'status-representative': tagVars('status-representative'),
  'status-loan': tagVars('status-loan'),
  'status-legend': tagVars('status-legend'),
  'status-top-award': tagVars('status-top-award'),
  'object-country': tagVars('object-country'),
  'object-club': tagVars('object-club'),
  'object-player': tagVars('object-player'),
  'object-competition': tagVars('object-competition'),
  'object-award': tagVars('object-award'),
  'source-media': tagVars('source-media'),
  'placement-champion': tagVars('placement-champion'),
  'placement-runner-up': tagVars('placement-runner-up'),
  'placement-third-place': tagVars('placement-third-place'),
  'placement-fourth-place': tagVars('placement-fourth-place'),
  'placement-semi-finalist': tagVars('placement-semi-finalist'),
  'ability-legend': tagVars('ability-legend'),
  'ability-elite': tagVars('ability-elite'),
  'ability-superstar': tagVars('ability-superstar'),
  'ability-first-class': tagVars('ability-first-class'),
  'ability-excellent': tagVars('ability-excellent'),
  'ability-starter': tagVars('ability-starter'),
  'ability-rotation': tagVars('ability-rotation'),
  'ability-prospect': tagVars('ability-prospect'),
  'ability-normal': tagVars('ability-normal'),
  'ability-basic': tagVars('ability-basic'),
  'ability-muted': tagVars('ability-muted')
};

export const abilityLevelLabels: Record<AbilityTagVariant, string> = {
  'ability-legend': '传奇',
  'ability-elite': '顶级',
  'ability-superstar': '巨星',
  'ability-first-class': '一流',
  'ability-excellent': '优秀',
  'ability-starter': '主力',
  'ability-rotation': '轮换',
  'ability-prospect': '潜力/合格',
  'ability-normal': '普通',
  'ability-basic': '基础',
  'ability-muted': '未分'
};

export const semanticColorGroups: SemanticColorGroup[] = [
  {
    key: 'base',
    label: '基础',
    description: '通用中性色和布尔值配色，用于兜底信息及是/否展示。',
    colors: [
      colorToken('neutral', '中性', '默认标签、未知值、低强调信息。'),
      colorToken('boolean-yes', '是', '布尔值为真、确认或具备某项属性。'),
      colorToken('boolean-no', '否', '布尔值为假、否定或不具备某项属性。')
    ]
  },
  {
    key: 'confederation',
    label: '足联',
    description: '六大足联标签配色，用于国家、俱乐部、球员和荣誉矩阵中的足联展示。',
    colors: [
      colorToken('confed-afc', '亚足联', 'AFC / 亚洲相关对象。'),
      colorToken('confed-uefa', '欧足联', 'UEFA / 欧洲相关对象。'),
      colorToken('confed-conmebol', '南美足联', 'CONMEBOL / 南美相关对象。'),
      colorToken('confed-caf', '非足联', 'CAF / 非洲相关对象。'),
      colorToken('confed-concacaf', '中北美足联', 'CONCACAF / 中北美及加勒比相关对象。'),
      colorToken('confed-ofc', '大洋足联', 'OFC / 大洋洲相关对象。')
    ]
  },
  {
    key: 'country',
    label: '国家',
    description: '荣誉清单的俱乐部按所属国家配色；未单列国家按洲归类，南北美共用一色。',
    colors: Object.entries(countryTagDefinitions).map(([variant, definition]) =>
      colorToken(
        variant as CountryTagVariant,
        definition.name,
        `${definition.color}；${
          variant === 'country-china'
            ? '中国、中国香港、中国台北和中国澳门共用。'
            : variant === 'country-czechoslovakia'
              ? '捷克斯洛伐克、捷克和斯洛伐克共用。'
              : `${definition.name}所属俱乐部。`
        }`
      )
    )
  },
  {
    key: 'hair-color',
    label: '发色',
    description: '球员发色按字典编码配色，未绑定时显示短横线。',
    colors: [
      colorToken('hair-unknown', '未知/随机', '浅雾紫；发色编码0。'),
      colorToken('hair-blond', '金色', '柔和麦金；发色编码1。'),
      colorToken('hair-light-brown', '浅棕色', '奶茶棕；发色编码2。'),
      colorToken('hair-dark-brown', '咖啡色', '咖啡棕；深棕色/咖啡色，发色编码3。'),
      colorToken('hair-red', '红色', '鲜红；发色编码4。'),
      colorToken('hair-black', '黑色', '石墨黑；发色编码5。'),
      colorToken('hair-grey', '灰色', '银灰；发色编码6。'),
      colorToken('hair-bald', '光头', '暖米肤色；发色编码7。')
    ]
  },
  {
    key: 'ethnicity',
    label: '种族',
    description: '球员种族按已有字典关联配色，只作分类标识。',
    colors: [
      colorToken('ethnicity-unknown', '未知/随机', '浅雾紫；种族编码-1。'),
      colorToken('ethnicity-northern', '北欧', '冰蓝；种族编码0。'),
      colorToken('ethnicity-mediterranean', '地中海/西班牙裔', '陶橙；种族编码1。'),
      colorToken('ethnicity-north-african', '北非/中东', '沙金；种族编码2。'),
      colorToken('ethnicity-african', '非洲/加勒比', '翠绿；种族编码3。'),
      colorToken('ethnicity-asian', '亚洲', '青碧；种族编码4。'),
      colorToken('ethnicity-southeast', '东南亚', '橄榄绿；种族编码5。'),
      colorToken('ethnicity-pacific', '太平洋岛民', '湖蓝；种族编码6。'),
      colorToken('ethnicity-native-american', '美洲原住民', '莓红；种族编码7。'),
      colorToken('ethnicity-native-australian', '澳大利亚原住民', '岩棕；种族编码8。'),
      colorToken('ethnicity-mixed', '白人/黑人混血', '兰花紫；种族编码9。'),
      colorToken('ethnicity-east-asian', '东亚', '靛紫；种族编码10。')
    ]
  },
  {
    key: 'preferred-foot',
    label: '惯用脚',
    description: '惯用脚五类配色；数值顺序为左脚/右脚，双脚均衡暂按20/20。',
    colors: [
      colorToken('foot-right-only', '仅右脚', '靛蓝；惯用脚编码0，弱脚1–9或明确仅右脚。'),
      colorToken('foot-left-only', '仅左脚', '玫瑰粉；惯用脚编码1，弱脚1–9或明确仅左脚。'),
      colorToken('foot-right-preferred', '惯用右脚', '柔蓝；惯用脚编码2，右脚较强、弱脚10–19。'),
      colorToken('foot-left-preferred', '惯用左脚', '青绿；惯用脚编码3，左脚较强、弱脚10–19。'),
      colorToken('foot-both', '双脚均衡', '紫罗兰；惯用脚编码4，数值暂仅20/20，或明确双脚。')
    ]
  },
  {
    key: 'position',
    label: '位置',
    description: '球员位置组和具体位置配色，用于选择器、阵容和球员列表中的位置识别。',
    colors: [
      colorToken('position-forward', '前场', '前锋、边锋等前场球员。'),
      colorToken('position-midfield', '中场', '中前卫、后腰、前腰等中场球员。'),
      colorToken('position-backfield', '后场', '中卫、边卫等后场球员。'),
      colorToken('position-goalkeeper', '门将', '守门员。'),
      colorToken('position-st', 'ST', '中锋，归属前场。'),
      colorToken('position-aml', 'AML', '左边锋 / 左前场，归属前场。'),
      colorToken('position-amr', 'AMR', '右边锋 / 右前场，归属前场。'),
      colorToken('position-amc', 'AMC', '前腰，归属中场。'),
      colorToken('position-mc', 'MC', '中前卫，归属中场。'),
      colorToken('position-dmc', 'DMC', '后腰，归属中场。'),
      colorToken('position-ml', 'ML', '左中场，归属中场。'),
      colorToken('position-mr', 'MR', '右中场，归属中场。'),
      colorToken('position-wbl', 'WBL', '左翼卫，归属中场。'),
      colorToken('position-wbr', 'WBR', '右翼卫，归属中场。'),
      colorToken('position-dl', 'DL', '左后卫，归属后场。'),
      colorToken('position-dc', 'DC', '中后卫，归属后场。'),
      colorToken('position-dr', 'DR', '右后卫，归属后场。'),
      colorToken('position-gk', 'GK', '门将。')
    ]
  },
  {
    key: 'competition-category',
    label: '赛事分类',
    description: '赛事管理和详情中的分类标签。',
    colors: [
      colorToken('competition-category-international', '国际', '全球性国际赛事。'),
      colorToken('competition-category-continental', '洲际', '洲际赛事。'),
      colorToken('competition-category-domestic', '国内', '国内联赛和杯赛。'),
      colorToken('competition-category-other', '其他', '无法归入以上分类的赛事。')
    ]
  },
  {
    key: 'competition-level',
    label: '赛事级别',
    description: '赛事管理、规则和详情中的级别标签。',
    colors: [
      colorToken('competition-level-primary', '一级', '最高级别赛事。'),
      colorToken('competition-level-secondary', '二级', '第二级别赛事。'),
      colorToken('competition-level-tertiary', '三级', '第三级别赛事。'),
      colorToken('competition-level-quaternary', '四级', '第四级别赛事。')
    ]
  },
  {
    key: 'status',
    label: '状态',
    description: '启停、统计纳入、人物状态和操作结果等状态标签。',
    colors: [
      colorToken('status-enabled', '启用', '配置或规则启用。'),
      colorToken('status-disabled', '停用', '配置或规则停用。'),
      colorToken('status-current', '现行', '赛事目前仍按周期正常举办。'),
      colorToken('status-discontinued', '停办', '赛事已停止举办但保留历史数据。'),
      colorToken('status-included', '纳入统计', '赛事或对象纳入统计。'),
      colorToken('status-excluded', '排除统计', '赛事或对象不纳入统计。'),
      colorToken('status-active', '现役', '球员现役状态。'),
      colorToken('status-retired', '退役', '球员退役状态。'),
      colorToken('status-living', '在世', '球员在世状态。'),
      colorToken('status-deceased', '已故', '球员已故状态。'),
      colorToken('status-success', '成功', '成功结果或审计记录。'),
      colorToken('status-failed', '失败', '失败结果或异常记录。'),
      colorToken('status-representative', '代表', '代表人物、代表阵容等。'),
      colorToken('status-loan', '租借', '球员某一段俱乐部经历属于租借。'),
      colorToken('status-legend', '传奇', '传奇、名宿、重点标识。'),
      colorToken('status-top-award', '顶级奖项', '顶级奖项和重要荣誉标签。')
    ]
  },
  {
    key: 'object',
    label: '对象类型',
    description: '国家队、俱乐部、球员、赛事和奖项等对象标签。',
    colors: [
      colorToken('object-country', '国家队', '国家队对象。'),
      colorToken('object-club', '俱乐部', '俱乐部对象。'),
      colorToken('object-player', '球员', '球员对象。'),
      colorToken('object-competition', '赛事', '赛事对象。'),
      colorToken('object-award', '奖项', '奖项对象。')
    ]
  },
  {
    key: 'honor-source',
    label: '荣誉来源',
    description: '标明荣誉的评选来源，不代表计分范围或赛事级别。',
    colors: [colorToken('source-media', '媒体', '杂志、报刊等媒体评选的荣誉。')]
  },
  {
    key: 'placement',
    label: '名次',
    description: '冠军、亚军、季军、殿军和四强的名次强调色。',
    colors: [
      colorToken('placement-champion', '冠军', '冠军名次、年份和统计数字。'),
      colorToken('placement-runner-up', '亚军', '亚军名次、年份和统计数字。'),
      colorToken('placement-third-place', '季军', '季军名次、年份和统计数字。'),
      colorToken('placement-fourth-place', '殿军', '殿军名次、年份和统计数字。'),
      colorToken('placement-semi-finalist', '四强', '无三四名赛时的半决赛负者。')
    ]
  },
  {
    key: 'ability',
    label: 'PA/CA',
    description: '球员 PA/CA 能力值区间徽标。',
    colors: [
      colorToken('ability-legend', '传奇', 'PA/CA 190-200。'),
      colorToken('ability-elite', '顶级', 'PA/CA 180-189。'),
      colorToken('ability-superstar', '巨星', 'PA/CA 170-179。'),
      colorToken('ability-first-class', '一流', 'PA/CA 160-169。'),
      colorToken('ability-excellent', '优秀', 'PA/CA 150-159。'),
      colorToken('ability-starter', '主力', 'PA/CA 140-149。'),
      colorToken('ability-rotation', '轮换', 'PA/CA 130-139。'),
      colorToken('ability-prospect', '潜力/合格', 'PA/CA 120-129。'),
      colorToken('ability-normal', '普通', 'PA/CA 111-119。'),
      colorToken('ability-basic', '基础', 'PA/CA 100-110。'),
      colorToken('ability-muted', '未分', '小于 100、空值或非法值。')
    ]
  }
];

export const numberColorGroups: TextColorGroup[] = [
  {
    key: 'number-change',
    label: '数值变化',
    description: '列表数字相对基准的上升和下降颜色，不表示成功或失败。',
    colors: [
      {
        key: 'number-increase',
        name: '数值上升',
        varName: '--color-number-increase',
        description: '所有列表数字高于比较基准时的统一文字色；相同或区间包含基准时不变色。'
      },
      {
        key: 'number-decrease',
        name: '数值下降',
        varName: '--color-number-decrease',
        description: '所有列表数字低于比较基准时的统一文字色；与成功状态色分开维护。'
      }
    ]
  }
];

export const chartColorGroups: ChartColorGroup[] = [
  {
    key: 'chart',
    label: '图表',
    description: 'ECharts series 调色板，用于折线、柱状、饼图等数据可视化。',
    colors: [
      chartColorToken('chart-series-blue', '鲜蓝', '#5470c6', '默认主序列、核心指标。'),
      chartColorToken('chart-series-green', '明绿', '#91cc75', '第二序列、正向或增长数据。'),
      chartColorToken('chart-series-gold', '亮金', '#fac858', '第三序列、重点对比数据。'),
      chartColorToken('chart-series-coral', '珊瑚', '#ee6666', '第四序列、变化或警示数据。'),
      chartColorToken('chart-series-sky', '天蓝', '#73c0de', '第五序列、结构分布。'),
      chartColorToken('chart-series-emerald', '翠绿', '#3ba272', '第六序列、补充分类。'),
      chartColorToken('chart-series-orange', '橙色', '#fc8452', '第七序列、暖色补充。'),
      chartColorToken('chart-series-violet', '紫色', '#9a60b4', '第八序列、多分类补充。'),
      chartColorToken('chart-series-pink', '粉紫', '#ea7ccc', '第九序列、醒目补充。'),
      chartColorToken('chart-series-mauve', '灰紫', '#6e7079', '第十序列、中性数据。')
    ]
  }
];

const chartCategoricalPalette = chartColorGroups[0].colors.map((color) => color.value);

export const chartPalette = {
  primary: ['#5470c6'],
  accent: ['#fac858'],
  categorical: chartCategoricalPalette,
  compactCategorical: chartCategoricalPalette.slice(0, 5),
  neutral: ['#6e7079']
};

export function getSemanticTagStyle(variant?: string | null) {
  const theme = semanticTagThemes[normalizeSemanticVariant(variant)];

  return {
    color: theme.text,
    borderColor: theme.border,
    background: theme.background
  };
}

export function normalizeSemanticVariant(variant?: string | null): SemanticTagVariant {
  if (variant && variant in semanticTagThemes) {
    return variant as SemanticTagVariant;
  }

  return 'neutral';
}

export function getConfederationVariant(value?: string | null): SemanticTagVariant {
  if (/亚足联|亚洲|AFC/i.test(value ?? '')) return 'confed-afc';
  if (/欧足联|欧洲|UEFA/i.test(value ?? '')) return 'confed-uefa';
  if (/南美|CONMEBOL/i.test(value ?? '')) return 'confed-conmebol';
  if (/中北美|北中美|加勒比|CONCACAF/i.test(value ?? '')) return 'confed-concacaf';
  if (/非足联|非洲|CAF/i.test(value ?? '')) return 'confed-caf';
  if (/大洋足联|大洋洲|OFC/i.test(value ?? '')) return 'confed-ofc';

  return 'neutral';
}

export function getCountryVariant(
  country?: { name?: string | null; shortName?: string | null } | null,
  federation?: string | null
): CountryTagVariant | 'neutral' {
  const names = [country?.name, country?.shortName]
    .filter((name): name is string => Boolean(name?.trim()))
    .map((name) => name.trim().toLowerCase());
  const match = Object.entries(countryTagDefinitions).find(([, definition]) =>
    definition.aliases.some((alias) => names.includes(alias.toLowerCase()))
  );

  if (match) return match[0] as CountryTagVariant;

  switch (getConfederationVariant(federation)) {
    case 'confed-caf':
      return 'country-other-africa';
    case 'confed-uefa':
      return 'country-other-europe';
    case 'confed-afc':
      return 'country-other-asia';
    case 'confed-conmebol':
    case 'confed-concacaf':
      return 'country-other-americas';
    case 'confed-ofc':
      return 'country-other-oceania';
    default:
      return 'neutral';
  }
}

export function getBooleanVariant(value?: boolean | null): SemanticTagVariant {
  if (value === true) return 'boolean-yes';
  if (value === false) return 'boolean-no';

  return 'neutral';
}

export function getHairColorVariant(
  code?: string | null,
  name?: string | null
): HairColorTagVariant | 'neutral' {
  const variants: Record<string, HairColorTagVariant> = {
    '0': 'hair-unknown',
    '1': 'hair-blond',
    '2': 'hair-light-brown',
    '3': 'hair-dark-brown',
    '4': 'hair-red',
    '5': 'hair-black',
    '6': 'hair-grey',
    '7': 'hair-bald'
  };

  if (code !== null && code !== undefined) return variants[code] ?? 'neutral';

  // 兼容尚未返回发色引用的旧列表接口；名称已按绑定同步。
  const names: Record<string, HairColorTagVariant> = {
    '未知/随机': 'hair-unknown',
    金色: 'hair-blond',
    浅棕色: 'hair-light-brown',
    咖啡色: 'hair-dark-brown',
    '深棕色/咖啡色': 'hair-dark-brown',
    红色: 'hair-red',
    黑色: 'hair-black',
    灰色: 'hair-grey',
    光头: 'hair-bald'
  };
  return names[name ?? ''] ?? 'neutral';
}

export function getEthnicityVariant(code?: string | null): EthnicityTagVariant | 'neutral' {
  const variants: Record<string, EthnicityTagVariant> = {
    '-1': 'ethnicity-unknown',
    '0': 'ethnicity-northern',
    '1': 'ethnicity-mediterranean',
    '2': 'ethnicity-north-african',
    '3': 'ethnicity-african',
    '4': 'ethnicity-asian',
    '5': 'ethnicity-southeast',
    '6': 'ethnicity-pacific',
    '7': 'ethnicity-native-american',
    '8': 'ethnicity-native-australian',
    '9': 'ethnicity-mixed',
    '10': 'ethnicity-east-asian'
  };

  return variants[code ?? ''] ?? 'neutral';
}

export function getBooleanLabel(value?: boolean | null) {
  if (value === true) return '是';
  if (value === false) return '否';

  return '-';
}

export function getLifecycleStatusVariant(value?: LifecycleStatus | null): SemanticTagVariant {
  if (value === 'CURRENT') return 'status-current';
  if (value === 'DISCONTINUED') return 'status-discontinued';

  return 'neutral';
}

export function getLifecycleStatusLabel(value?: LifecycleStatus | null) {
  if (value === 'CURRENT') return '现行';
  if (value === 'DISCONTINUED') return '停办';

  return '-';
}

export function getCareerStatusVariant(retired?: boolean | null): SemanticTagVariant {
  if (retired === true) return 'status-retired';
  if (retired === false) return 'status-active';

  return 'neutral';
}

export function getCareerStatusLabel(retired?: boolean | null) {
  if (retired === true) return '退役';
  if (retired === false) return '现役';

  return '-';
}

export function getLifeStatusVariant(deceased?: boolean | null): SemanticTagVariant {
  if (deceased === true) return 'status-deceased';
  if (deceased === false) return 'status-living';

  return 'neutral';
}

export function getLifeStatusLabel(deceased?: boolean | null) {
  if (deceased === true) return '已故';
  if (deceased === false) return '在世';

  return '-';
}

export function getPositionVariant(value?: string | null): SemanticTagVariant {
  const normalizedValue = String(value ?? '')
    .trim()
    .toUpperCase();
  const map: Record<string, SemanticTagVariant> = {
    前场: 'position-forward',
    中场: 'position-midfield',
    后场: 'position-backfield',
    门将: 'position-goalkeeper',
    ST: 'position-st',
    AML: 'position-aml',
    AMR: 'position-amr',
    AMC: 'position-amc',
    MC: 'position-mc',
    DMC: 'position-dmc',
    ML: 'position-ml',
    MR: 'position-mr',
    WBL: 'position-wbl',
    WBR: 'position-wbr',
    DL: 'position-dl',
    DC: 'position-dc',
    DR: 'position-dr',
    GK: 'position-gk',
    中锋: 'position-st',
    前锋: 'position-st',
    左边锋: 'position-aml',
    右边锋: 'position-amr',
    前腰: 'position-amc',
    中前卫: 'position-mc',
    后腰: 'position-dmc',
    左中场: 'position-ml',
    右中场: 'position-mr',
    左翼卫: 'position-wbl',
    右翼卫: 'position-wbr',
    左后卫: 'position-dl',
    中后卫: 'position-dc',
    右后卫: 'position-dr',
    守门员: 'position-gk'
  };

  return map[normalizedValue] ?? map[value ?? ''] ?? 'neutral';
}

export function getCompetitionCategoryVariant(value?: string | null): SemanticTagVariant {
  const map: Record<string, SemanticTagVariant> = {
    国际: 'competition-category-international',
    洲际: 'competition-category-continental',
    国内: 'competition-category-domestic',
    其他: 'competition-category-other'
  };

  return map[value ?? ''] ?? 'competition-category-other';
}

export function getCompetitionLevelVariant(value?: string | null): SemanticTagVariant {
  const map: Record<string, SemanticTagVariant> = {
    一级: 'competition-level-primary',
    二级: 'competition-level-secondary',
    三级: 'competition-level-tertiary',
    四级: 'competition-level-quaternary'
  };

  return map[value ?? ''] ?? 'neutral';
}

export function getPlacementVariant(
  placement?: CompetitionStandingPlacement | null
): PlacementTagVariant {
  const map: Record<CompetitionStandingPlacement, PlacementTagVariant> = {
    CHAMPION: 'placement-champion',
    RUNNER_UP: 'placement-runner-up',
    THIRD_PLACE: 'placement-third-place',
    FOURTH_PLACE: 'placement-fourth-place',
    SEMI_FINALIST: 'placement-semi-finalist'
  };

  return placement ? map[placement] : 'placement-semi-finalist';
}

export function getPlacementTextColor(placement?: CompetitionStandingPlacement | null) {
  return getSemanticTagStyle(getPlacementVariant(placement)).color;
}

export function getPlayerStatusVariant(player: {
  deceased?: boolean | null;
  retired?: boolean | null;
}) {
  if (player.deceased) return 'status-deceased';
  if (player.retired) return 'status-retired';

  return 'status-active';
}

export function getPlayerStatusLabel(player: {
  deceased?: boolean | null;
  retired?: boolean | null;
}) {
  if (player.deceased) return '已故';
  if (player.retired) return '退役';

  return '现役';
}

export function getAbilityVariant(value?: string | number | null): AbilityTagVariant {
  const numericValue = typeof value === 'number' ? value : Number(value);

  if (!Number.isFinite(numericValue) || numericValue < 100) return 'ability-muted';
  if (numericValue >= 190) return 'ability-legend';
  if (numericValue >= 180) return 'ability-elite';
  if (numericValue >= 170) return 'ability-superstar';
  if (numericValue >= 160) return 'ability-first-class';
  if (numericValue >= 150) return 'ability-excellent';
  if (numericValue >= 140) return 'ability-starter';
  if (numericValue >= 130) return 'ability-rotation';
  if (numericValue >= 120) return 'ability-prospect';
  if (numericValue >= 111) return 'ability-normal';

  return 'ability-basic';
}

function tagVars(name: string): SemanticTagTheme {
  return {
    text: `var(--tag-${name}-text)`,
    border: `var(--tag-${name}-border)`,
    background: `var(--tag-${name}-bg)`
  };
}

function colorToken(
  variant: SemanticTagVariant,
  name: string,
  description: string
): SemanticColorToken {
  return {
    name,
    variant,
    description,
    vars: {
      text: `--tag-${variant}-text`,
      border: `--tag-${variant}-border`,
      background: `--tag-${variant}-bg`
    }
  };
}

function chartColorToken(
  key: string,
  name: string,
  value: string,
  description: string
): ChartColorToken {
  return {
    key,
    name,
    value,
    description,
    varName: `--${key}`
  };
}
