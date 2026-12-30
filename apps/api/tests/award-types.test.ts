import 'reflect-metadata';
import assert from 'node:assert/strict';
import test from 'node:test';
import { inferAwardType, normalizeAwardType } from '../src/awards/award-type.js';
import { inferAwardType as inferWebAwardType } from '../../web/src/utils/award-type.js';
import { AWARD_TYPE_NORMALIZATION as plan } from '../src/scripts/data/award-type-normalization.js';
import { AwardsService } from '../src/awards/awards.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';

test('120项已确认类型在前后端一致，评分分类及四个仅展示奖不混用', () => {
  assert.equal(new Set(plan.map((row) => row.code)).size, 120);
  const counts: Record<string, number> = {};
  for (const item of plan) {
    assert.equal(inferAwardType(item), item.level, item.code);
    assert.equal(inferWebAwardType(item), item.level, item.code);
    counts[item.level] = (counts[item.level] ?? 0) + 1;
  }
  assert.deepEqual(counts, {
    综合奖项: 36,
    专项奖项: 45,
    阵容奖项: 23,
    补充奖项: 3,
    团队附加分: 13
  });
  assert.equal(plan.filter((row) => row.category === null).length, 4);
  assert.equal(plan.filter((row) => row.previousLevel === null).length, 19);
  assert.equal(plan.filter((row) => row.level !== row.previousLevel).length, 106);
});

test('媒体阵容、国内杯赛射手、月度奖和限定人群评选依评选内容确定类型', () => {
  const cases = [
    { name: '媒体年度最佳阵容', category: '附加分', expected: '阵容奖项' },
    { name: '意大利杯最佳射手', category: '国杯一级奖', expected: '专项奖项' },
    { name: '月度最佳球员', category: '国联月度奖', expected: '综合奖项' },
    { name: '最佳外籍球员', category: null, expected: '综合奖项' },
    { name: '最佳伊比利亚美洲球员', category: '附加分', expected: '综合奖项' },
    { name: '最受欢迎足球运动员', category: '附加分', expected: '补充奖项' },
    { name: '世界杯最佳年轻球员', category: '世界杯三级补充奖', expected: '补充奖项' },
    { name: '未知奖项', category: null, expected: null }
  ];
  for (const row of cases) {
    assert.equal(inferAwardType(row), row.expected);
    assert.equal(inferWebAwardType(row), row.expected);
  }
  assert.equal(normalizeAwardType({ category: '国联二级专项奖', level: '二级' }), '专项奖项');
  assert.equal(normalizeAwardType({ category: '附加分', level: '综合奖项' }), '综合奖项');
  assert.equal(normalizeAwardType({ targetType: 'COUNTRY', level: '综合奖项' }), '团队附加分');
});

test('API保存时转换旧类型，保留计分类别和仅展示空分类，并拒绝无效类型', async () => {
  const service = new AwardsService({} as PrismaService);
  const common = {
    code: 'TYPE_TEST',
    name: '媒体年度最佳阵容',
    targetType: 'PLAYER' as const,
    scopeType: 'WORLD' as const
  };
  const lineup = await service['buildAwardData']({ ...common, category: '附加分', level: '二级' });
  assert.equal(lineup.level, '阵容奖项');
  assert.equal(lineup.category, '附加分');
  const display = await service['buildAwardData']({ ...common, category: undefined });
  assert.equal(display.level, '阵容奖项');
  assert.equal(display.category, null);
  const team = await service['buildAwardData']({
    ...common,
    targetType: 'COUNTRY',
    category: '公平竞赛奖',
    level: '团队附加分'
  });
  assert.equal(team.level, '团队附加分');
  assert.equal(team.category, '公平竞赛奖');
  await assert.rejects(service['buildAwardData']({ ...common, level: '第五级' }), /奖项类型/);
});
