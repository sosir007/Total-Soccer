import assert from 'node:assert/strict';
import test from 'node:test';
import {
  comparePlayerTrophySubjects,
  type PlayerTrophySortSubject
} from '../src/utils/player-trophy-sort.ts';

function trophy(name: string, category: string, score: number | null, format = '杯赛') {
  return {
    subjectName: name,
    subjectCategory: category,
    subjectFormat: format,
    subjectChampionScore: score,
    subjectLevel: '一级',
    subjectSortOrder: 0,
    sortYear: 2000
  } satisfies PlayerTrophySortSubject;
}

const names = (items: PlayerTrophySortSubject[]) =>
  [...items].sort(comparePlayerTrophySubjects).map((row) => row.subjectName);

test('埃默森奖杯按国际、洲际、国内联赛、国内杯赛排序', () => {
  assert.deepEqual(
    names([
      trophy('巴西杯', '国内', 1.5),
      trophy('南美优胜者杯', '洲际', 0.8),
      trophy('巴西甲级联赛', '国内', 4, '联赛'),
      trophy('南美解放者杯', '洲际', 8)
    ]),
    ['南美解放者杯', '南美优胜者杯', '巴西甲级联赛', '巴西杯']
  );
  assert.deepEqual(
    names([
      trophy('意甲', '国内', 8, '联赛'),
      trophy('欧洲超级杯', '洲际', 1.2),
      trophy('旧制世俱杯', '国际', 2)
    ]),
    ['旧制世俱杯', '欧洲超级杯', '意甲']
  );
});

test('同类按冠军分降序，优先于级别、序号与年份，也不看实际名次和累计数量', () => {
  const runnerUpOnly = {
    ...trophy('高冠军分赛事', '国际', 8),
    subjectLevel: '二级',
    subjectSortOrder: 99,
    sortYear: 2020
  };
  const manyChampions = {
    ...trophy('低冠军分赛事', '国际', 4),
    subjectSortOrder: 0,
    sortYear: 1950
  };
  assert.deepEqual(names([manyChampions, runnerUpOnly]), ['高冠军分赛事', '低冠军分赛事']);
  assert.deepEqual(
    names([
      trophy('低分联赛', '国内', 1, '联赛'),
      trophy('高分杯赛', '国内', 3, '杯赛'),
      trophy('高分联赛', '国内', 8, '联赛')
    ]),
    ['高分联赛', '低分联赛', '高分杯赛']
  );
});

test('国家队世界杯按冠军分位于同为国际的联合会杯之前', () => {
  assert.deepEqual(
    names([
      trophy('美洲杯', '洲际', 8),
      trophy('联合会杯', '国际', 2.5),
      trophy('世界杯', '国际', 32)
    ]),
    ['世界杯', '联合会杯', '美洲杯']
  );
});

test('分值相同按原级别序号稳定排列，缺分不当作高分，输入不被修改', () => {
  const items = [
    trophy('未配置', '国际', null),
    { ...trophy('二级', '国际', 1), subjectLevel: '二级' },
    { ...trophy('一级后', '国际', 1), subjectSortOrder: 2 },
    { ...trophy('一级前', '国际', 1), subjectSortOrder: 1 },
    trophy('零分', '国际', 0)
  ];
  const before = structuredClone(items);
  assert.deepEqual(names(items), ['一级前', '一级后', '二级', '零分', '未配置']);
  assert.deepEqual(items, before);
  assert.equal(comparePlayerTrophySubjects(items[0], items[0]), 0);
});
