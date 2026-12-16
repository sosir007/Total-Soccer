import assert from 'node:assert/strict';
import test from 'node:test';
import type { PlayerCareer } from '../src/services/types/catalog';
import {
  getPlayerClubHistoryClubs,
  getPlayerClubHistoryNames
} from '../src/utils/player-club-history';

function career(id: string, overrides: Partial<PlayerCareer> = {}): PlayerCareer {
  return {
    id,
    careerType: 'CLUB',
    club: { id, name: id },
    showInProfile: true,
    showInClubProfile: true,
    sortOrder: 0,
    isLoan: false,
    isLegend: false,
    isRepresentative: false,
    ...overrides
  };
}

test('球队标签按俱乐部展示及效力时间汇总，同队只显示一次且不修改原数据', () => {
  const input = [
    career('return', { club: { id: 'a', name: '甲队' }, startYear: 2005 }),
    career('hidden', { startYear: 1980, showInClubProfile: false }),
    career('b', { startSeason: '2000-01', showInProfile: false }),
    career('first', { club: { id: 'a', name: '甲队' }, startYear: 1995 }),
    career('country', { careerType: 'COUNTRY', startYear: 1990 }),
    career('unknown-year')
  ];
  const before = structuredClone(input);
  assert.deepEqual(
    getPlayerClubHistoryClubs(input).map((club) => club.id),
    ['a', 'b', 'unknown-year']
  );
  assert.deepEqual(input, before);
});

test('没有可展示球队时返回空数组，旧接口未提供俱乐部展示时兼容原开关', () => {
  assert.deepEqual(getPlayerClubHistoryClubs(), []);
  assert.deepEqual(
    getPlayerClubHistoryClubs([
      career('hidden', { showInClubProfile: false }),
      career('country', { careerType: 'COUNTRY' }),
      career('unlinked', { club: null })
    ]),
    []
  );
  assert.deepEqual(
    getPlayerClubHistoryClubs([career('legacy', { showInClubProfile: undefined })]).map(
      (club) => club.id
    ),
    ['legacy']
  );
});

test('列表优先按结构化经历汇总，不使用旧接口汇总中已关闭展示的球队', () => {
  const careers = [
    career('guarani', { club: { id: 'guarani', name: '瓜拉尼' }, startYear: 1978 }),
    career('santos', {
      club: { id: 'santos', name: '桑托斯' },
      startYear: 1997,
      showInClubProfile: false
    })
  ];
  const input = { careers, profileClubNames: ['瓜拉尼', '桑托斯'], clubs: '瓜拉尼、桑托斯' };
  assert.deepEqual(getPlayerClubHistoryNames(input), ['瓜拉尼']);
  careers[0].showInClubProfile = false;
  assert.deepEqual(getPlayerClubHistoryNames(input), []);
});

test('没有经历时保留原球队汇总和旧文本，有国家队经历时不回退旧俱乐部', () => {
  assert.deepEqual(getPlayerClubHistoryNames({ careers: [], clubs: '旧球队文本' }), ['旧球队文本']);
  assert.deepEqual(
    getPlayerClubHistoryNames({ profileClubNames: ['原汇总'], clubs: '旧球队文本' }),
    ['原汇总']
  );
  assert.deepEqual(
    getPlayerClubHistoryNames({
      careers: [career('country', { careerType: 'COUNTRY' })],
      clubs: '旧球队文本'
    }),
    []
  );
});
