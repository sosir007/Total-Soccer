import assert from 'node:assert/strict';
import test from 'node:test';
import { findInitialClubCareer } from '../src/players/initial-club.js';

test('初始球队按最早经历计算，不依赖展示标记或重要性排序', () => {
  const careers = [
    { careerType: 'CLUB', clubId: 'later', startYear: 1981, sortOrder: 0, showInProfile: true },
    { careerType: 'CLUB', clubId: 'first', startYear: 1980, sortOrder: 5, showInProfile: false },
    { careerType: 'COUNTRY', clubId: null, startYear: 1979, sortOrder: 0 }
  ];
  assert.equal(findInitialClubCareer(careers)?.clubId, 'first');
  assert.equal(careers[0].clubId, 'later');
});

test('旧记录只有开始赛季时仍能选出最早球队', () => {
  assert.equal(
    findInitialClubCareer([
      { careerType: 'CLUB', clubId: 'later', startYear: 1980 },
      { careerType: 'CLUB', clubId: 'first', startSeason: '1979-80' }
    ])?.clubId,
    'first'
  );
});

test('同年经历使用明确的排序值确定先后', () => {
  assert.equal(
    findInitialClubCareer([
      { careerType: 'CLUB', clubId: 'later', startYear: 1980, sortOrder: 2 },
      { careerType: 'CLUB', clubId: 'first', startYear: 1980, sortOrder: 1 }
    ])?.clubId,
    'first'
  );
});

test('没有有效俱乐部开始时间时不覆盖原有初始球队', () => {
  assert.equal(findInitialClubCareer([]), undefined);
  assert.equal(
    findInitialClubCareer([
      { careerType: 'COUNTRY', clubId: null, startYear: 1970 },
      { careerType: 'CLUB', clubId: 'unknown', startSeason: '未知' }
    ]),
    undefined
  );
});
