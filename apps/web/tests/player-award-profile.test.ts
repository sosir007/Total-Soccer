import assert from 'node:assert/strict';
import test from 'node:test';
import type { PlayerCareer } from '../src/services/types/catalog.ts';
import {
  findPlayerMediaAwardCareer,
  findPlayerJapanLeagueAwardCareer,
  getPlayerAwardProfileScope,
  isPlayerUruguayDomesticAward,
  isPlayerMediaExtraAward,
  GUERIN_SERIE_A_LINEUP_CODE,
  CORRIERE_SERIE_A_LINEUP_CODE
} from '../src/utils/player-award-profile.ts';
import { getSemanticTagStyle, semanticColorGroups } from '../src/utils/tag-theme.ts';

function career(id: string, startYear: number, endYear: number | null) {
  return { id, careerType: 'CLUB', club: { id }, startYear, endYear } as PlayerCareer;
}

const guerin = { code: GUERIN_SERIE_A_LINEUP_CODE, scopeType: 'MEDIA' as const };

test('日本联赛奖项按国家及年份匹配大阪钢巴，不匹配同年巴黎', () => {
  const paris = {
    ...career('paris', 1996, 1997),
    club: { id: 'paris', countryRef: { id: 'france' } }
  } as PlayerCareer;
  const gamba = {
    ...career('gamba', 1997, 1998),
    club: { id: 'gamba', countryRef: { id: 'japan' } }
  } as PlayerCareer;
  assert.equal(findPlayerJapanLeagueAwardCareer(1997, [paris, gamba], 'japan')?.id, 'gamba');
  assert.equal(findPlayerJapanLeagueAwardCareer(1997, [paris], 'japan'), null);
  assert.equal(findPlayerJapanLeagueAwardCareer(1997, [paris, gamba], null), null);
});

test('BBC非洲年度奖展示在洲际，保留媒体标签及原始计分范围', () => {
  const award = {
    code: 'BBC_AFRICAN_FOOTBALLER_OF_THE_YEAR',
    scopeType: 'MEDIA' as const,
    targetType: 'PLAYER' as const,
    category: '附加分'
  };
  assert.equal(getPlayerAwardProfileScope(award), 'CONFEDERATION');
  assert.equal(isPlayerMediaExtraAward(award), true);
  assert.equal(award.scopeType, 'MEDIA');
});

test('仅国内年度最佳独立展示，联赛杯赛奖项仍关联球队', () => {
  const domestic = {
    code: 'EL_PAIS_URUGUAY_DOMESTIC_PLAYER_OF_THE_YEAR',
    scopeType: 'LEAGUE' as const
  };
  assert.equal(isPlayerUruguayDomesticAward(domestic), true);
  assert.equal(getPlayerAwardProfileScope(domestic), 'DOMESTIC');
  assert.equal(domestic.scopeType, 'LEAGUE');
  for (const code of [
    'EL_OBSERVADOR_URUGUAY_PLAYER_OF_THE_SEASON',
    'EL_OBSERVADOR_URUGUAY_ATTACKING_MIDFIELDER_OF_THE_SEASON',
    'EL_OBSERVADOR_URUGUAY_TEAM_OF_THE_SEASON',
    'URUGUAY_LIGUILLA_TOP_SCORER'
  ]) {
    const award = {
      code,
      scopeType: code === 'URUGUAY_LIGUILLA_TOP_SCORER' ? ('CLUB' as const) : ('LEAGUE' as const)
    };
    const originalScope = award.scopeType;
    assert.equal(isPlayerUruguayDomesticAward(award), false);
    assert.equal(getPlayerAwardProfileScope(award), originalScope);
    assert.equal(award.scopeType, originalScope);
  }
  assert.equal(isPlayerUruguayDomesticAward(guerin), false);
  assert.equal(
    getPlayerAwardProfileScope({ code: 'OTHER_LEAGUE_AWARD', scopeType: 'LEAGUE' }),
    'LEAGUE'
  );
});

test('媒体标签只标记球员媒体附加奖，不误标常规媒体主办奖或团队奖', () => {
  assert.equal(
    isPlayerMediaExtraAward({ targetType: 'PLAYER', scopeType: 'MEDIA', category: '附加分' }),
    true
  );
  assert.equal(
    isPlayerMediaExtraAward({ targetType: 'PLAYER', scopeType: 'MEDIA', category: ' 附加分 ' }),
    true
  );
  assert.equal(
    isPlayerMediaExtraAward({ targetType: 'CLUB', scopeType: 'MEDIA', category: '附加分' }),
    false
  );
  assert.equal(
    isPlayerMediaExtraAward({
      targetType: 'COUNTRY',
      scopeType: 'MEDIA',
      category: '年度最佳团队'
    }),
    false
  );
  assert.equal(
    isPlayerMediaExtraAward({
      targetType: 'PLAYER',
      scopeType: 'CONFEDERATION',
      category: '洲际一级综合奖'
    }),
    false
  );
  assert.equal(
    isPlayerMediaExtraAward({ targetType: 'PLAYER', scopeType: 'MEDIA', category: null }),
    false
  );
});

test('只调整指定媒体阵容的详情展示范围，不修改原始计分范围', () => {
  const onze = { code: 'ONZE_TEAM_OF_THE_YEAR', scopeType: 'MEDIA' as const };
  assert.equal(getPlayerAwardProfileScope(onze), 'CONFEDERATION');
  assert.equal(
    getPlayerAwardProfileScope({ code: 'ESM_TEAM_OF_THE_SEASON', scopeType: 'MEDIA' }),
    'CONFEDERATION'
  );
  assert.equal(getPlayerAwardProfileScope(guerin), 'LEAGUE');
  assert.equal(
    getPlayerAwardProfileScope({ code: CORRIERE_SERIE_A_LINEUP_CODE, scopeType: 'MEDIA' }),
    'LEAGUE'
  );
  assert.equal(
    getPlayerAwardProfileScope({
      code: 'GUERIN_SPORTIVO_WORLD_TEAM_OF_THE_YEAR',
      scopeType: 'MEDIA'
    }),
    'WORLD'
  );
  assert.equal(guerin.scopeType, 'MEDIA');
  assert.equal(onze.scopeType, 'MEDIA');
  assert.equal(getPlayerAwardProfileScope({ code: 'OTHER', scopeType: 'MEDIA' }), 'MEDIA');
  assert.equal(
    getPlayerAwardProfileScope({ code: 'ONZE_DOR', scopeType: 'CONFEDERATION' }),
    'CONFEDERATION'
  );
});

test('按各次获奖年份匹配俱乐部，未知或转会年歧义不猜测归属', () => {
  const juve = career('juve', 1976, 1989);
  const bologna = career('bologna', 1989, 1991);
  const careers = [bologna, juve];
  for (const year of [1982, 1984, 1986]) {
    assert.equal(findPlayerMediaAwardCareer(guerin, year, careers), juve);
  }
  assert.equal(findPlayerMediaAwardCareer(guerin, 1990, careers), bologna);
  assert.equal(findPlayerMediaAwardCareer(guerin, 1989, careers), null);
  assert.equal(findPlayerMediaAwardCareer(guerin, 1970, careers), null);
  assert.equal(findPlayerMediaAwardCareer(guerin, null, careers), null);
  assert.equal(findPlayerMediaAwardCareer(guerin, 1982, []), null);
  assert.equal(
    findPlayerMediaAwardCareer(
      { code: 'ONZE_TEAM_OF_THE_YEAR', scopeType: 'MEDIA' },
      1982,
      careers
    ),
    null
  );
  assert.equal(
    findPlayerMediaAwardCareer(guerin, 1982, [{ ...juve, careerType: 'COUNTRY' }]),
    null
  );
  assert.equal(findPlayerMediaAwardCareer(guerin, 1982, [{ ...juve, startYear: null }]), null);
});

test('罗马体育报按已核实赛季归队，1958转会年分清帕多瓦和佛罗伦萨', () => {
  const padova = { ...career('padova', 1957, 1958), startSeason: '1957-58', endSeason: '1957-58' };
  const viola = { ...career('viola', 1958, 1967), startSeason: '1958-59', endSeason: '1966-67' };
  const award = { code: CORRIERE_SERIE_A_LINEUP_CODE, scopeType: 'MEDIA' as const };
  const careers = [viola, padova];
  assert.equal(findPlayerMediaAwardCareer(award, 1958, careers, '1957-58'), padova);
  assert.equal(findPlayerMediaAwardCareer(award, 1959, careers, '1958-59'), viola);
  assert.equal(findPlayerMediaAwardCareer(award, 1966, careers, '1965-66'), viola);
  assert.equal(findPlayerMediaAwardCareer(award, 1958, careers), null);
  assert.equal(findPlayerMediaAwardCareer(award, 1958, careers, '1956-57'), null);
  assert.equal(findPlayerMediaAwardCareer(award, 1958, [padova, padova], '1957-58'), null);
  assert.equal(
    findPlayerMediaAwardCareer(award, 1958, [{ ...padova, careerType: 'COUNTRY' }], '1957-58'),
    null
  );
});

test('媒体标签使用颜色系统变量并出现在色彩体系目录', () => {
  assert.deepEqual(getSemanticTagStyle('source-media'), {
    color: 'var(--tag-source-media-text)',
    borderColor: 'var(--tag-source-media-border)',
    background: 'var(--tag-source-media-bg)'
  });
  assert.ok(
    semanticColorGroups.some((group) =>
      group.colors.some((color) => color.variant === 'source-media' && color.name === '媒体')
    )
  );
});
