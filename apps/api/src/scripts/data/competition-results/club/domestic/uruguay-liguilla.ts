import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const URUGUAY_LIGUILLA_CODE = 'URUGUAY_LIGUILLA';
export const URUGUAY_LIGUILLA_URL =
  'https://en.wikipedia.org/wiki/Liga_AUF_Uruguaya#Liguilla_Pre-Libertadores_de_Am%C3%A9rica';
const HISTORY_URL = 'https://www.rsssf.org/tablesu/urulighist.html';

export const URUGUAY_LIGUILLA_METADATA: CompetitionDataMetadata = {
  competitionCode: URUGUAY_LIGUILLA_CODE,
  name: '乌拉圭联赛杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '英文维基：历届冠军；亚军需区分赛事名次与出线资格', url: URUGUAY_LIGUILLA_URL },
    {
      label: '西班牙文维基：35届沿革、参赛数量与Copa Artigas时名',
      url: 'https://es.wikipedia.org/wiki/Liguilla_Pre-Libertadores_de_Am%C3%A9rica'
    },
    { label: 'RSSSF：1974-2003逐届积分榜及争冠、出线附加赛', url: HISTORY_URL },
    {
      label: 'RSSSF：1988多瑙河循环赛第三，另行赢得出线资格附加赛',
      url: 'https://www.rsssf.org/tablesu/uru88.html'
    },
    {
      label: 'RSSSF：1995利物浦为赛事亚军，佩纳罗尔获第二个出线名额',
      url: 'https://www.rsssf.org/tablesu/uru95.html'
    },
    {
      label: 'RSSSF：1996明确多瑙河为Liguilla亚军，佩纳罗尔为出线附加赛胜者',
      url: 'https://www.rsssf.org/tablesu/uru96.html'
    },
    { label: 'RSSSF：2004届', url: 'https://www.rsssf.org/tablesu/uru04.html' },
    { label: 'RSSSF：2005-06届Copa Artigas', url: 'https://www.rsssf.org/tablesu/uru06.html' },
    { label: 'RSSSF：2006-07届Copa Artigas', url: 'https://www.rsssf.org/tablesu/uru07.html' },
    { label: 'RSSSF：2007-08届争冠附加赛', url: 'https://www.rsssf.org/tablesu/uru08.html' },
    { label: 'RSSSF：最后一届2008-09', url: 'https://www.rsssf.org/tablesu/uru09.html' },
    {
      label: '佩纳罗尔官方：单列12届Liguilla冠军',
      url: 'https://www.xn--pearol-xwa.org/El-club/Palmares-uc100'
    }
  ],
  notes: [
    '1974至2008-09共35届，2005未举办，2009-10与2010-11未举行，2011正式停办；不建立取消届次。',
    '独立于乌甲总冠军、乌拉圭杯及现行Copa de la Liga AUF；后期Copa Artigas沿用同一赛事，不和1909-1911的同名旧杯合并。',
    '按用户确认的俱乐部国内二级杯赛口径计分：基础冠军2分、亚军1分乘乌拉圭默认国家系数0.5，实际1/0.5分；级别是项目权重，并非官方定级。',
    '赛制主要为短循环赛，部分届次分组后淘汰或同分争冠附加赛；在既有冠亚军基础上补齐库内四队22次明确季军，仅展示、不计分。对应22届使用LEAGUE_TOP_THREE以保存最终前三，仍归国内二级杯赛，其他届次FINAL_ONLY；1986取决赛组而非初始分组名次，1997和2004无明确季军，不推定半决赛败者为季军。',
    '名次按本赛事最终成绩含争冠及同分排名附加赛；另行挑战出线资格不改写Liguilla亚军：1975多瑙河、1988防卫者竞技、1990蒙得维的亚竞技、1995蒙得维的亚利物浦、1996多瑙河。1998国民直接出线，亚军为佩纳罗尔。',
    '只关联库内四队22冠19亚22季共63条：佩纳罗尔12冠4亚7季（1979、1989、1990、1991、1993、1995、2007-08），国民8冠6亚4季（1974、1976、1984、2005-06），多瑙河1冠5亚7季（1988、1992、1999、2000、2001、2002、2006-07），贝拉维斯塔1冠4亚4季（1981、1982、1983、1987）。国内二级杯赛规则仅冠亚军计分，22次季军不加分；库外名次保留来源名称和备注，不新增俱乐部、不自动关联球员。',
    '跨年届次按所属赛季结束年归档，不按次年解放者杯年份归档；每届仅一个冠军，不作冠军分摊或频率、规模换算。'
  ]
};

export const URUGUAY_LIGUILLA_CLUBS: SeedClub[] = [
  { uid: '1922', name: '佩纳罗尔' },
  { uid: '1921', name: '乌拉圭国民' },
  { uid: '1918', name: '多瑙河' },
  { uid: '1915', name: '贝拉维斯塔' }
];

// 仅关联库内球队的明确最终季军；出线资格挑战赛不改变杯赛名次。
export const URUGUAY_LIGUILLA_THIRD_PLACES: Record<string, string> = {
  '1974': 'Nacional',
  '1976': 'Nacional',
  '1979': 'Peñarol',
  '1981': 'Bella Vista',
  '1982': 'Bella Vista',
  '1983': 'Bella Vista',
  '1984': 'Nacional',
  '1987': 'Bella Vista',
  '1988': 'Danubio',
  '1989': 'Peñarol',
  '1990': 'Peñarol',
  '1991': 'Peñarol',
  '1992': 'Danubio',
  '1993': 'Peñarol',
  '1995': 'Peñarol',
  '1999': 'Danubio',
  '2000': 'Danubio',
  '2001': 'Danubio',
  '2002': 'Danubio',
  '2005-06': 'Nacional',
  '2006-07': 'Danubio',
  '2007-08': 'Peñarol'
};

const THIRD_PLACE_NOTES: Record<string, string> = {
  '1981': '同分第二名附加赛佩纳罗尔4-0胜贝拉维斯塔，贝拉维斯塔为季军。',
  '1986': '取决赛组最终排名；季军为库外的西班牙中心，不能将初始A组第三国民记为赛事季军。',
  '1989': '四队同分后另赛决赛组，最终防卫者第一、普罗格雷索第二、佩纳罗尔第三。',
  '1991': '同分第二名附加赛国民1-1后点球5-4胜佩纳罗尔，佩纳罗尔为季军。',
  '1997': '淘汰阶段未设季军赛，不将两支半决赛败者推定为季军。',
  '2004': '淘汰阶段未设季军赛，不将两支半决赛败者推定为季军。'
};

// 此处runnerUp为赛事本身亚军，不是另行附加赛确定的解放者杯第二个出线名额。
const PODIUM_ROWS: Array<[season: string, quantity: number, champion: string, runnerUp: string]> = [
  ['1974', 6, 'Peñarol', 'Montevideo Wanderers'],
  ['1975', 6, 'Peñarol', 'Danubio'],
  ['1976', 6, 'Defensor Sporting', 'Peñarol'],
  ['1977', 6, 'Peñarol', 'Danubio'],
  ['1978', 6, 'Peñarol', 'Nacional'],
  ['1979', 6, 'Defensor Sporting', 'Nacional'],
  ['1980', 6, 'Peñarol', 'Bella Vista'],
  ['1981', 6, 'Defensor Sporting', 'Peñarol'],
  ['1982', 6, 'Nacional', 'Montevideo Wanderers'],
  ['1983', 6, 'Danubio', 'Nacional'],
  ['1984', 6, 'Peñarol', 'Bella Vista'],
  ['1985', 6, 'Peñarol', 'Montevideo Wanderers'],
  ['1986', 8, 'Peñarol', 'Progreso'],
  ['1987', 6, 'Montevideo Wanderers', 'Nacional'],
  ['1988', 6, 'Peñarol', 'Defensor Sporting'],
  ['1989', 6, 'Defensor Sporting', 'Progreso'],
  ['1990', 6, 'Nacional', 'Racing'],
  ['1991', 6, 'Defensor Sporting', 'Nacional'],
  ['1992', 6, 'Nacional', 'Bella Vista'],
  ['1993', 6, 'Nacional', 'Defensor Sporting'],
  ['1994', 6, 'Peñarol', 'Cerro'],
  ['1995', 8, 'Defensor Sporting', 'Liverpool'],
  ['1996', 8, 'Nacional', 'Danubio'],
  ['1997', 8, 'Peñarol', 'Nacional'],
  ['1998', 4, 'Bella Vista', 'Peñarol'],
  ['1999', 6, 'Nacional', 'Bella Vista'],
  ['2000', 6, 'Defensor Sporting', 'Peñarol'],
  ['2001', 4, 'Montevideo Wanderers', 'Defensor Sporting'],
  ['2002', 4, 'Fénix', 'Defensor Sporting'],
  ['2003', 8, 'Fénix', 'Danubio'],
  ['2004', 10, 'Peñarol', 'Defensor Sporting'],
  ['2005-06', 6, 'Defensor Sporting', 'Danubio'],
  ['2006-07', 6, 'Nacional', 'Montevideo Wanderers'],
  ['2007-08', 6, 'Nacional', 'Defensor Sporting'],
  ['2008-09', 6, 'Cerro', 'Racing']
];

const CLUB_NAMES: Record<string, string> = {
  Peñarol: '佩纳罗尔',
  Nacional: '乌拉圭国民',
  Danubio: '多瑙河',
  'Bella Vista': '贝拉维斯塔',
  'Defensor Sporting': '防卫者竞技',
  'Montevideo Wanderers': '蒙得维的亚流浪者',
  Progreso: '普罗格雷索',
  Racing: '蒙得维的亚竞技',
  Liverpool: '蒙得维的亚利物浦',
  Cerro: '塞罗',
  Fénix: '凤凰'
};

const EDITION_NOTES: Record<string, string> = {
  '1975': '循环赛多瑙河第二；国民在另行出线资格附加赛3-1胜多瑙河，不将国民改记本赛事亚军。',
  '1988': '循环赛防卫者竞技第二；多瑙河作为乌甲冠军在出线资格附加赛点球胜防卫者，不改写赛事亚军。',
  '1990':
    '蒙得维的亚竞技与佩纳罗尔同分，排名附加赛竞技1-0获胜；乌甲冠军贝拉维斯塔随后点球胜竞技取得出线资格，不改记本赛事亚军。',
  '1995':
    '防卫者竞技争冠附加赛1-0胜利物浦，利物浦为赛事亚军；乌甲冠军佩纳罗尔另行赢得出线资格附加赛，不改记赛事亚军。',
  '1996':
    '多瑙河以13分获赛事亚军；佩纳罗尔循环赛第四，作为乌甲冠军在出线资格附加赛2-1胜多瑙河，不改记赛事亚军。',
  '1998':
    '贝拉维斯塔争冠附加赛1-0胜佩纳罗尔，佩纳罗尔为亚军；国民以乌甲冠军身份直接出线，未参加本届Liguilla。',
  '2003': '多瑙河在同分第二名附加赛2-1胜马尔多纳多，确定本赛事亚军。',
  '2005-06':
    '时名Copa Artigas；防卫者11分、多瑙河10分，为赛事冠亚军，解放者杯在2007举行但本届归2006。',
  '2006-07': '时名Copa Artigas；流浪者和多瑙河同积10分，流浪者凭相互赛果2-1排名第二。',
  '2007-08':
    '时名Copa Artigas；国民与防卫者同分，争冠附加赛国民1-0夺冠；佩纳罗尔第三获解放者杯名额，不改记本届亚军。',
  '2008-09':
    '最后一届，塞罗冠军、蒙得维的亚竞技亚军，均未入库；国民为乌甲冠军直接出线，不补作本赛事荣誉。'
};

export const URUGUAY_LIGUILLA_PATCHES: SeedCompetitionPatch[] = PODIUM_ROWS.map(
  ([season, quantity, champion, runnerUp]) => {
    const year = season.includes('-') ? 2000 + Number(season.slice(-2)) : Number(season);
    const thirdPlace = URUGUAY_LIGUILLA_THIRD_PLACES[season];
    const podium = [
      { placement: CompetitionStandingPlacement.CHAMPION, label: '冠军', source: champion },
      { placement: CompetitionStandingPlacement.RUNNER_UP, label: '亚军', source: runnerUp },
      ...(thirdPlace
        ? [
            {
              placement: CompetitionStandingPlacement.THIRD_PLACE,
              label: '季军',
              source: thirdPlace
            }
          ]
        : [])
    ].map((row) => ({ ...row, name: CLUB_NAMES[row.source] }));
    const isInDatabase = (name: string) =>
      URUGUAY_LIGUILLA_CLUBS.some((club) => club.name === name);
    const missing = podium.filter((row) => !isInDatabase(row.name));
    const note = EDITION_NOTES[season];
    return {
      competitionCode: URUGUAY_LIGUILLA_CODE,
      name: season,
      season,
      year,
      quantity,
      standingMode: thirdPlace
        ? CompetitionEditionStandingMode.LEAGUE_TOP_THREE
        : CompetitionEditionStandingMode.FINAL_ONLY,
      championShare: null,
      championGroupKey: null,
      host: '乌拉圭',
      externalUrl:
        year <= 2003
          ? HISTORY_URL
          : `https://www.rsssf.org/tablesu/uru${String(year).slice(-2)}.html`,
      remark: [
        podium.map((row) => `${row.label}${row.name}（${row.source}）`).join('，') + '。',
        note,
        missing.length
          ? `库外名次留空：${missing.map((row) => `${row.label}${row.name}`).join('、')}。`
          : null,
        thirdPlace
          ? `补录${CLUB_NAMES[thirdPlace]}明确季军，仅展示、不计分；外部出线资格附加赛不改变本赛事名次。${THIRD_PLACE_NOTES[season] ?? ''}`
          : `仅关联库内冠亚军；季军为库外球队或无明确季军，不新增俱乐部。${THIRD_PLACE_NOTES[season] ?? ''}外部出线资格附加赛不改变本赛事名次。`
      ]
        .filter(Boolean)
        .join(''),
      standings: podium.flatMap((row) =>
        isInDatabase(row.name)
          ? [
              {
                placement: row.placement,
                clubName: row.name,
                remark:
                  row.placement === CompetitionStandingPlacement.THIRD_PLACE
                    ? `赛事最终季军，仅展示、不计分；来源名${row.source}。${note ?? ''}${THIRD_PLACE_NOTES[season] ?? ''}`
                    : (note ?? null)
              }
            ]
          : []
      )
    };
  }
);
