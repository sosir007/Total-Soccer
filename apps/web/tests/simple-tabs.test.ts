import assert from 'node:assert/strict';
import { test } from 'node:test';
import { getNextTabIndex, resolveTabValue } from '../src/components/simple-tabs';

const options = [
  { label: '一', value: 'one' },
  { label: '停用', value: 'disabled', disabled: true },
  { label: '三', value: 'three' }
];

test('tabs preserve controlled string, numeric and boolean values', () => {
  assert.equal(resolveTabValue(options, 'three'), 'three');
  assert.equal(resolveTabValue([{ label: '零', value: 0 }], 0), 0);
  assert.equal(resolveTabValue([{ label: '否', value: false }], false), false);
});

test('default uses first enabled option without mutating input', () => {
  assert.equal(resolveTabValue(options.slice(1)), 'three');
  assert.equal(resolveTabValue([]), undefined);
  assert.equal(resolveTabValue([{ label: '停用', value: 'x', disabled: true }]), undefined);
  assert.equal(resolveTabValue(options, 'missing'), 'missing');
});

test('keyboard navigation skips disabled options and wraps', () => {
  assert.equal(getNextTabIndex(options, 0, 'ArrowRight'), 2);
  assert.equal(getNextTabIndex(options, 2, 'ArrowRight'), 0);
  assert.equal(getNextTabIndex(options, 0, 'ArrowLeft'), 2);
  assert.equal(getNextTabIndex(options, 0, 'End'), 2);
  assert.equal(getNextTabIndex(options, 2, 'Home'), 0);
  assert.equal(getNextTabIndex([], 0, 'ArrowRight'), -1);
  assert.equal(getNextTabIndex([{ label: '停用', value: 'x', disabled: true }], 0, 'Home'), -1);
});
