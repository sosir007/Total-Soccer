import assert from 'node:assert/strict';
import test from 'node:test';
import type { PlayerCareer } from '../src/services/types/catalog';
import {
  buildPlayerDetailCareers,
  formatPlayerCareerPeriod
} from '../src/utils/player-detail-careers';

function career(id: string, overrides: Partial<PlayerCareer> = {}): PlayerCareer {
  return {
    id,
    careerType: 'CLUB',
    clubId: 'club',
    showInProfile: true,
    isLoan: false,
    isRepresentative: false,
    isLegend: false,
    sortOrder: 0,
    ...overrides
  };
}

test('同队多次效力保持独立统计和租借标记，按年份排序且不改原记录', () => {
  const first = career('first', {
    startYear: 1981,
    endYear: 1982,
    appearances: 40,
    goals: 28,
    isLoan: true
  });
  const second = career('second', {
    startYear: 1995,
    endYear: 1997,
    appearances: 31,
    goals: 7,
    isRepresentative: true,
    isLegend: true
  });
  const input = [second, first];
  const before = structuredClone(input);
  const rows = buildPlayerDetailCareers({ careers: input, profileClubCareers: input });

  assert.deepEqual(
    rows.map((row) => row.id),
    ['first', 'second']
  );
  assert.deepEqual(
    rows.map((row) => row.appearances),
    [40, 31]
  );
  assert.deepEqual(
    rows.map((row) => row.goals),
    [28, 7]
  );
  assert.deepEqual(
    rows.map((row) => row.isLoan),
    [true, false]
  );
  assert.ok(rows.every((row) => row.isRepresentative && row.isLegend));
  assert.deepEqual(input, before);
});

test('代表和传奇按球队共享，其他球队与国家队不继承', () => {
  const hidden = career('hidden', { showInProfile: false, isLegend: true });
  const visible = career('visible', { startYear: 1981 });
  const other = career('other', { clubId: 'other', startYear: 1983 });
  const country = career('country', {
    careerType: 'COUNTRY',
    clubId: null,
    countryId: 'country',
    startYear: 1982,
    isLoan: true
  });
  const rows = buildPlayerDetailCareers({
    careers: [hidden, visible, other, country],
    profileClubCareers: [visible, other],
    countryCareers: [country]
  });

  assert.equal(rows.length, 3);
  assert.equal(rows.find((row) => row.id === 'visible')?.isLegend, true);
  assert.equal(rows.find((row) => row.id === 'other')?.isLegend, false);
  assert.equal(rows.find((row) => row.id === 'country')?.isLoan, false);
});

test('连续效力的首末赛季是一段，旧数据缺省非租借且位置可以回退', () => {
  const old = career('continuous', {
    startSeason: '1982-83',
    endSeason: '1983-84',
    isLoan: undefined
  });
  const rows = buildPlayerDetailCareers({ profileClubCareers: [old], primaryRole: 'AMC' });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].periodText, '1982-83 - 1983-84');
  assert.equal(rows[0].isLoan, false);
  assert.equal(rows[0].position, 'AMC');
});

test('关闭俱乐部展示的短期经历仍保留在球员详情', () => {
  const shortSpell = career('short-spell', {
    appearances: 3,
    startYear: 1932,
    endYear: 1933,
    showInProfile: true,
    showInClubProfile: false
  });
  const rows = buildPlayerDetailCareers({
    careers: [shortSpell],
    profileClubCareers: [shortSpell]
  });
  assert.equal(rows.length, 1);
  assert.equal(rows[0].id, 'short-spell');
  assert.equal(rows[0].appearances, 3);
  assert.equal(rows[0].showInClubProfile, false);
});

test('详情优先显示实际起止年份，赛季回退和国家队均使用半角连字符', () => {
  assert.equal(
    formatPlayerCareerPeriod({
      startYear: 1977,
      endYear: 1997,
      startSeason: '1977-78',
      endSeason: '1996-97'
    }),
    '1977 - 1997'
  );
  assert.equal(formatPlayerCareerPeriod({ startYear: 1982, endYear: 1994 }), '1982 - 1994');
  assert.equal(
    formatPlayerCareerPeriod({ startSeason: '1982–83', endSeason: '1983–84' }),
    '1982-83 - 1983-84'
  );
  assert.equal(formatPlayerCareerPeriod({ startYear: 1995, endYear: 1995 }), '1995');
  assert.equal(formatPlayerCareerPeriod({}), '-');
});
