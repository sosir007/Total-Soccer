import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import ts from 'typescript';
import { effectScope, nextTick, reactive, watch } from 'vue';
import type { BaseConfigItem } from '../src/services/types/base-config';

const source = readFileSync(
  new URL('../src/components/catalog/PlayerFormDialog.vue', import.meta.url),
  'utf8'
);
const script = source.split('<script setup lang="ts">')[1].split('</script>')[0];
const ast = ts.createSourceFile('PlayerFormDialog.ts', script, ts.ScriptTarget.Latest, true);
const statements = ast.statements.filter(
  (node) =>
    (ts.isFunctionDeclaration(node) && node.name?.text === 'setBirthCity') ||
    (ts.isExpressionStatement(node) &&
      ts.isCallExpression(node.expression) &&
      node.expression.expression.getText(ast) === 'watch' &&
      node.expression.arguments[0].getText(ast).includes('form.birthCityId'))
);
assert.equal(statements.length, 2, '测试使用表单实际的城市处理函数和联动监听');
const code = ts.transpileModule(statements.map((node) => node.getText(ast)).join('\n'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022 }
}).outputText;

function setup(birthCityId = '', birthCountryId = '', cities: BaseConfigItem[] = []) {
  const form = reactive({ birthCityId, birthCountryId });
  const store = reactive({ cities });
  const scope = effectScope();
  const select = scope.run(() =>
    new Function('form', 'optionStore', 'watch', `${code}\nreturn setBirthCity;`)(
      form,
      store,
      watch
    )
  ) as (id: string) => void;
  return { form, store, select, stop: () => scope.stop() };
}

const city = (id: string, countryId: string): BaseConfigItem => ({ id, countryId, sortOrder: 0 });

test('选择城市自动填入对应出生国家，改选城市同步更新，不改国籍和代表国家', async () => {
  const state = setup('', '', [city('prague', 'czech'), city('paris', 'france')]);
  state.select('prague');
  await nextTick();
  assert.deepEqual({ ...state.form }, { birthCityId: 'prague', birthCountryId: 'czech' });
  state.select('paris');
  await nextTick();
  assert.deepEqual({ ...state.form }, { birthCityId: 'paris', birthCountryId: 'france' });
  state.stop();
});

test('已有城市但国家缺失时立即回填；城市选项异步加载后也回填', async () => {
  const loaded = setup('prague', '', [city('prague', 'czech')]);
  assert.equal(loaded.form.birthCountryId, 'czech');
  loaded.stop();
  const delayed = setup('prague');
  delayed.store.cities = [city('prague', 'czech')];
  await nextTick();
  assert.equal(delayed.form.birthCountryId, 'czech');
  delayed.stop();
});

test('初始化和选项刷新不覆盖已明确填写的历史出生国家', async () => {
  const state = setup('prague', 'czechoslovakia');
  state.store.cities = [city('prague', 'czech')];
  await nextTick();
  assert.equal(state.form.birthCountryId, 'czechoslovakia');
  state.stop();
});

test('清空城市、未知城市或未关联国家的城市不清空已有国家', async () => {
  const state = setup('', 'czech', [{ id: 'unknown-country', sortOrder: 0 }]);
  for (const id of ['', 'missing', 'unknown-country']) {
    state.select(id);
    await nextTick();
    assert.equal(state.form.birthCountryId, 'czech');
  }
  state.stop();
});

test('兼容嵌套国家关联，并将处理函数绑定到城市选择事件', () => {
  const state = setup('', '', [
    { id: 'prague', country: { id: 'czech', name: '捷克' }, sortOrder: 0 }
  ]);
  state.select('prague');
  assert.equal(state.form.birthCountryId, 'czech');
  assert.match(
    source,
    /<CitySelect\s+:model-value="form.birthCityId"[\s\S]*?@update:model-value="setBirthCity"/
  );
  state.stop();
});
