import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  parsePlayerPositions,
  preparePlayerPositions,
  PLAYER_POSITION_CODES
} from '../src/utils/player-positions';

test('按数值降序排列，同分保持输入顺序；全部无数值不改顺序', () => {
  assert.equal(
    parsePlayerPositions('ST 15、AMC 20、AMR 20、AML 15').text,
    'AMC 20、AMR 20、ST 15、AML 15'
  );
  assert.equal(parsePlayerPositions('ST、AMC、AMR、AML').text, 'ST、AMC、AMR、AML');
  assert.equal(parsePlayerPositions('ST、AMC 20、AML、AMR 15').text, 'AMC 20、AMR 15、ST、AML');
  assert.equal(parsePlayerPositions('ST 15、AML 15、AMC 15').text, 'ST 15、AML 15、AMC 15');
});

test('支持中英文分隔、换行、大小写、紧凑写法和全角数值，规范化后可重复解析', () => {
  for (const value of [
    'st15,amc20;AMR20/aml15',
    'ST 15\nAMC 20\nAMR 20\nAML 15',
    'ｓｔ １５，ＡＭＣ ２０、AMR：20 | AML 15',
    'ST 15 AMC 20 AMR 20 AML 15'
  ]) {
    const result = parsePlayerPositions(value);
    assert.equal(result.error, '');
    assert.equal(result.text, 'AMC 20、AMR 20、ST 15、AML 15');
    assert.deepEqual(parsePlayerPositions(result.text).positions, result.positions);
  }
  for (const code of PLAYER_POSITION_CODES) {
    for (let rating = 1; rating <= 20; rating++) {
      const result = parsePlayerPositions(`${code} ${rating}`);
      assert.deepEqual(result.positions, [{ code, rating }]);
      assert.equal(result.error, '');
    }
  }
});

test('拒绝非法位置、越界或非整数数值和重复位置，不默默修正或覆盖', () => {
  for (const value of ['AMC 0', 'AMC 21', 'AMC -1', 'AMC 1.5', 'AMC 20.0', 'AMC 1e1', 'AMC +5'])
    assert.match(preparePlayerPositions(value).error, /1–20/);
  for (const value of ['XYZ 20', 'AMC abc', 'AMC 20 15', 'AMC (20', '20'])
    assert.ok(preparePlayerPositions(value).error, value);
  for (const value of ['AMC、amc', 'ST 15、ST 20', 'ST、ST 15'])
    assert.match(preparePlayerPositions(value).error, /重复/);
});

test('旧括号备注不展示、不推断数值，缺少分隔符也能识别后续位置', () => {
  const result = parsePlayerPositions('AMC、AMR（双20）AML、ST');
  assert.equal(result.text, 'AMC、AMR、AML、ST');
  assert.deepEqual(
    result.positions.map((row) => row.rating),
    [undefined, undefined, undefined, undefined]
  );
  assert.equal(result.legacyNotes.length, 1);
  assert.match(preparePlayerPositions('AMC、AMR（双20）AML、ST').error, /括号/);
});

test('未修改旧资料时保留原文，编辑其他字段不丢失括号备注；重填后保存规范文本', () => {
  const old = 'AMC、AMR（双20）、AML、ST';
  assert.deepEqual(preparePlayerPositions(old, old), { value: old, error: '' });
  assert.deepEqual(preparePlayerPositions('ST 15、AMC 20、AMR 20、AML 15', old), {
    value: 'AMC 20、AMR 20、ST 15、AML 15',
    error: ''
  });
  assert.equal(preparePlayerPositions('AMC（双20）、ST', old).error.length > 0, true);
  assert.deepEqual(preparePlayerPositions('', old), { value: '', error: '' });
  for (const value of ['', '-', null, undefined]) {
    assert.deepEqual(parsePlayerPositions(value).positions, []);
  }
});

test('输入预览及列表详情共用标签解析，保存使用规范文本且非法输入阻止提交', () => {
  const form = readFileSync(
    new URL('../src/components/catalog/PlayerFormDialog.vue', import.meta.url),
    'utf8'
  );
  const tags = readFileSync(new URL('../src/components/PositionTags.vue', import.meta.url), 'utf8');
  assert.ok(form.includes('positions: preparedPositions.value.value || undefined'));
  assert.ok(form.includes('if (preparedPositions.value.error)'));
  assert.ok(form.includes(':error="preparedPositions.error"'));
  assert.match(form, /<PositionTags[^>]*:value="form.positions"/);
  assert.ok(tags.includes('parsePlayerPositions(props.value)'));
  assert.ok(tags.includes('getPositionVariant(code)'));
  assert.ok(tags.includes('`${code} ${rating}`'));
});

test('球员列表隐藏数值，详情及编辑预览默认保留，隐藏不改变解析排序', () => {
  const tags = readFileSync(new URL('../src/components/PositionTags.vue', import.meta.url), 'utf8');
  const list = readFileSync(
    new URL('../src/views/stars/StarsOverviewView/components/StarsTablePanel.vue', import.meta.url),
    'utf8'
  );
  assert.ok(tags.includes('showRatings: true'));
  assert.ok(tags.includes('!props.showRatings || rating === undefined ? code'));
  for (const field of ['primaryRole', 'positions']) {
    assert.ok(list.includes(`<PositionTags :value="row.${field}" :show-ratings="false" />`));
  }
  const parsed = parsePlayerPositions('ST 15、AMC 20、AMR 20、AML 15');
  assert.deepEqual(
    parsed.positions.map((item) => item.code),
    ['AMC', 'AMR', 'ST', 'AML']
  );
  assert.deepEqual(
    parsed.positions.map((item) => item.rating),
    [20, 20, 15, 15]
  );
});
