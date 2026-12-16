import assert from 'node:assert/strict';
import test from 'node:test';
import {
  formatPlayerRetirementTime,
  hasPlayerRetirementTime
} from '../src/utils/player-retirement';

test('只有年份时展示原始年份，不补造月日，日期沿用完整格式', () => {
  assert.equal(formatPlayerRetirementTime({ retirementYear: 1977 }), '1977');
  assert.equal(formatPlayerRetirementTime({ retirementDate: Date.UTC(2024, 8, 25) }), '2024-09-25');
  assert.equal(formatPlayerRetirementTime({ retirementDate: '2016-11-24' }), '2016-11-24');
});

test('未知时间沿用空值展示，年份与日期均可驱动退役开关，清空后不推断新时间', () => {
  assert.equal(hasPlayerRetirementTime({ retirementYear: 1977 }), true);
  assert.equal(hasPlayerRetirementTime({ retirementDate: Date.UTC(2024, 8, 25) }), true);
  assert.equal(hasPlayerRetirementTime({ retirementDate: null, retirementYear: null }), false);
  assert.equal(hasPlayerRetirementTime({ retirementDate: '' }), false);
  assert.equal(formatPlayerRetirementTime({}), '-');
  assert.equal(formatPlayerRetirementTime({ retirementDate: 'invalid' }), '-');
});
