import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createPinia, setActivePinia } from 'pinia';
import type { RouteLocationNormalizedLoaded } from 'vue-router';
import { FIXED_TAB_PATH, useRouteTabsStore } from '../src/stores/route-tabs';

function route(fullPath: string) {
  return { fullPath, meta: { title: fullPath } } as RouteLocationNormalizedLoaded;
}

test('each open tab keeps its own position, including different detail URLs', () => {
  setActivePinia(createPinia());
  const store = useRouteTabsStore();
  for (const path of ['/stars/calculation', '/stars/detail/1', '/stars/detail/2'])
    store.ensureRoute(route(path));
  store.saveScrollPosition('/stars/calculation', { left: 0, top: 2500 });
  store.saveScrollPosition('/stars/detail/1', { left: 0, top: 700 });
  store.ensureRoute(route('/stars/calculation'));
  assert.equal(store.tabs[0].scrollPosition?.top, 2500);
  assert.equal(store.tabs[1].scrollPosition?.top, 700);
  assert.equal(store.tabs[2].scrollPosition, undefined);
});

test('closing and reopening clears position; navigation away cannot recreate a closed tab', () => {
  setActivePinia(createPinia());
  const store = useRouteTabsStore();
  store.ensureRoute(route('/stars/calculation'));
  store.saveScrollPosition('/stars/calculation', { left: 0, top: 2500 });
  store.remove('/stars/calculation');
  store.saveScrollPosition('/stars/calculation', { left: 0, top: 2500 });
  assert.equal(store.tabs.length, 0);
  store.ensureRoute(route('/stars/calculation'));
  assert.equal(store.tabs[0].scrollPosition, undefined);
});

test('close others/all discards removed positions while retaining open tabs', () => {
  setActivePinia(createPinia());
  const store = useRouteTabsStore();
  for (const path of [FIXED_TAB_PATH, '/stars/calculation', '/stars/detail/1']) {
    store.ensureRoute(route(path));
    store.saveScrollPosition(path, { left: 0, top: 800 });
  }
  store.removeOthers('/stars/calculation');
  assert.deepEqual(
    store.tabs.map((tab) => tab.fullPath),
    [FIXED_TAB_PATH, '/stars/calculation']
  );
  assert.ok(store.tabs.every((tab) => tab.scrollPosition?.top === 800));
  store.removeAll();
  assert.deepEqual(
    store.tabs.map((tab) => tab.fullPath),
    [FIXED_TAB_PATH]
  );
});
