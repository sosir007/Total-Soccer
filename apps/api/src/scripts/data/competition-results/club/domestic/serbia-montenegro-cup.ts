import { CompetitionEditionStandingMode, CompetitionStandingPlacement } from '@prisma/client';
import type { SeedClub, SeedCompetitionPatch } from '../../../../helpers/competition-seed.js';
import type { CompetitionDataMetadata } from '../../../competition-metadata.js';

export const SERBIA_MONTENEGRO_CUP_CODE = 'SERBIA_MONTENEGRO_CUP';
export const SERBIA_MONTENEGRO_CUP_URL = 'https://en.wikipedia.org/wiki/Serbia_and_Montenegro_Cup';
export const SERBIA_MONTENEGRO_CUP_RSSSF_URL = 'https://www.rsssf.org/tablesj/joegcuphist.html';
export const SERBIA_MONTENEGRO_CUP_METADATA: CompetitionDataMetadata = {
  competitionCode: SERBIA_MONTENEGRO_CUP_CODE,
  name: '塞尔维亚和黑山杯',
  dataKind: 'competition-patches',
  target: 'club',
  scope: 'domestic',
  lastVerifiedAt: '2026-12-18',
  sources: [
    { label: '赛事沿革、历届杯赛决赛与比分', url: SERBIA_MONTENEGRO_CUP_URL },
    { label: 'RSSSF：1992-93至2005-06历届决赛、比分及赛果', url: SERBIA_MONTENEGRO_CUP_RSSSF_URL },
    {
      label: 'RSSSF：1991-92旧南斯拉夫杯末届，确认两个赛事衔接边界',
      url: 'https://www.rsssf.org/tablesj/joegcupdetail.html'
    }
  ],
  notes: [
    '项目按连续的全国杯赛实体合并1992-93至2005-06共14届：1992-2003期间国家名称为南斯拉夫联盟共和国，2003后为塞尔维亚和黑山；名称采用用户指定的塞尔维亚和黑山杯。1991-92已计入南斯拉夫杯，2006-07起塞尔维亚杯及黑山杯独立。',
    '只关联库内四队21条：红星9冠3亚、游击3冠3亚、奥比利奇2亚、伏伊伏丁那1亚，共12冠9亚、24.75分；7条库外名次留空并保留来源，不自动新增球队或关联球员奖杯。',
    '赛事各阶段名称及国家更名写入备注，不按2003年国名更改重复建档。1998-99决赛仍按最终正式赛果红星4-2游击录冠军与亚军。',
    '每届按最终决赛冠亚军，仅使用FINAL_ONLY；两回合、加时、点球只计一届。采用国内一级杯赛CLUB_DOMESTIC_LEVEL_1_CUP，默认质量系数0.5后冠军1.5、亚军0.75分；无频率、规模或冠军分摊。参赛总数未逐届核实留空，不自动关联球员奖杯。'
  ]
};

export const SERBIA_MONTENEGRO_CUP_CLUBS: SeedClub[] = [
  { uid: '1955', name: '贝尔格莱德红星', countryName: '塞尔维亚' },
  { uid: '1952', name: '贝尔格莱德游击', countryName: '塞尔维亚' },
  { uid: '3503604', name: '奥比利奇', countryName: '塞尔维亚' },
  { uid: '1957', name: '伏伊伏丁那', countryName: '塞尔维亚' }
];

export const SERBIA_MONTENEGRO_CUP_EXPECTED_COUNTS: Record<string, [number, number]> = {
  贝尔格莱德红星: [9, 3],
  贝尔格莱德游击: [3, 3],
  奥比利奇: [0, 2],
  伏伊伏丁那: [0, 1]
};

// 每届决赛最终冠军、亚军；得主不一定是RSSSF行中列出的首队，依两回合总比分和点球赛果核对。
const FINAL_ROWS: Array<[string, string, string, string]> = [
  [
    '1992-93',
    'Crvena zvezda Beograd',
    'Partizan Beograd',
    '两回合各1-0，总比分1-1，红星点球5-4胜。'
  ],
  ['1993-94', 'Partizan Beograd', 'Spartak Subotica', '游击两回合3-2、6-1，总比分9-3胜。'],
  ['1994-95', 'Crvena zvezda Beograd', 'FK Obilić', '两回合4-0、0-0，总比分4-0。'],
  ['1995-96', 'Crvena zvezda Beograd', 'Partizan Beograd', '两回合总比分6-1。'],
  ['1996-97', 'Crvena zvezda Beograd', 'Vojvodina Novi Sad', '两回合总比分1-0。'],
  ['1997-98', 'Partizan Beograd', 'FK Obilić', '游击两回合0-0、2-0，总比分2-0；奥比利奇是亚军。'],
  ['1998-99', 'Crvena zvezda Beograd', 'Partizan Beograd', '单场决赛红星4-2。'],
  ['1999-00', 'Crvena zvezda Beograd', 'Napredak Kruševac', '单场决赛红星4-0。'],
  ['2000-01', 'Partizan Beograd', 'Crvena zvezda Beograd', '单场决赛游击1-0。'],
  ['2001-02', 'Crvena zvezda Beograd', 'Sartid Smederevo', '单场决赛红星1-0。'],
  ['2002-03', 'Sartid Smederevo', 'Crvena zvezda Beograd', '单场决赛Sartid加时1-0。'],
  [
    '2003-04',
    'Crvena zvezda Beograd',
    'Budućnost Banatski Dvor',
    '单场决赛红星1-0；国家已于2003年更名。'
  ],
  ['2004-05', 'Železnik Beograd', 'Crvena zvezda Beograd', '单场决赛热莱兹尼克1-0。'],
  ['2005-06', 'Crvena zvezda Beograd', 'OFK Beograd', '单场决赛红星加时4-2；塞黑时期最后一届。']
];

const SOURCE_CLUBS: Record<string, string> = {
  'Crvena zvezda Beograd': '贝尔格莱德红星',
  'Partizan Beograd': '贝尔格莱德游击',
  'FK Obilić': '奥比利奇',
  'Vojvodina Novi Sad': '伏伊伏丁那'
};
const SOURCE_NAMES: Record<string, string> = {
  ...SOURCE_CLUBS,
  'Spartak Subotica': '苏博蒂察斯巴达克',
  'Napredak Kruševac': '克鲁舍瓦茨进步',
  'Sartid Smederevo': '斯梅代雷沃（Sartid）',
  'Budućnost Banatski Dvor': '巴纳茨基德沃尔未来',
  'Železnik Beograd': '热莱兹尼克',
  'OFK Beograd': 'OFK贝尔格莱德'
};
const placements = [CompetitionStandingPlacement.CHAMPION, CompetitionStandingPlacement.RUNNER_UP];
const labels = ['冠军', '亚军'];

export const SERBIA_MONTENEGRO_CUP_PATCHES: SeedCompetitionPatch[] = FINAL_ROWS.map(
  ([season, champion, runnerUp, result]) => {
    const names = [champion, runnerUp];
    const mappedNames = names.map((name) => SOURCE_CLUBS[name]);
    const missing = names.flatMap((name, index) =>
      mappedNames[index] ? [] : [`${labels[index]}${SOURCE_NAMES[name] ?? name}（${name}）`]
    );
    const start = Number(season.slice(0, 4));
    return {
      competitionCode: SERBIA_MONTENEGRO_CUP_CODE,
      name: season,
      season,
      year: start + 1,
      quantity: null,
      host:
        start < 2002
          ? '南斯拉夫联盟共和国，全国杯决赛'
          : start === 2002
            ? '南联盟/塞尔维亚和黑山，全国杯决赛'
            : '塞尔维亚和黑山，全国杯决赛',
      externalUrl: SERBIA_MONTENEGRO_CUP_RSSSF_URL,
      standingMode: CompetitionEditionStandingMode.FINAL_ONLY,
      championGroupKey: null,
      championShare: null,
      remark: [
        names
          .map((name, index) => `${labels[index]}${SOURCE_NAMES[name] ?? name}（来源名${name}）`)
          .join('，') + '。',
        `决赛赛果：${result}`,
        missing.length ? `库外名次留空：${missing.join('、')}。` : null,
        start < 2002
          ? '当时国家名称为南斯拉夫联盟共和国；此届与2003年改名后的塞黑杯合并统计。'
          : null,
        season === '2002-03'
          ? '赛季中2003年2月国家更名为塞尔维亚和黑山，赛事连续统计，不另建重复届次。'
          : null,
        season === '1992-93' ? '南斯拉夫杯末届为1991-92，本届是后继杯赛首届。' : null,
        season === '2005-06' ? '本届为塞黑杯最后一届；2006-07起塞尔维亚杯和黑山杯分别举办。' : null,
        `来源：${SERBIA_MONTENEGRO_CUP_RSSSF_URL}`
      ]
        .filter(Boolean)
        .join(' '),
      standings: names.flatMap((name, index) =>
        mappedNames[index]
          ? [
              {
                placement: placements[index],
                clubName: mappedNames[index],
                remark: `塞黑杯${labels[index]}；来源名${name}。`
              }
            ]
          : []
      )
    };
  }
);
