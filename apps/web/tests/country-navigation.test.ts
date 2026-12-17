import assert from 'node:assert/strict';
import test from 'node:test';
import { getCountryEntityLinkId, shouldHideCountryLink } from '../src/utils/honor.ts';

test('没有单一跳转目标的历史国家可进入自身详情，已配置跳转的仍保留原目标', () => {
  const historical = {
    id: 'czechoslovakia',
    name: '捷克斯洛伐克',
    isHistorical: true,
    detailRedirectCountryId: null
  };
  assert.equal(getCountryEntityLinkId(historical), 'czechoslovakia');
  assert.equal(shouldHideCountryLink(historical), false);
  assert.equal(
    getCountryEntityLinkId({
      ...historical,
      id: 'west-germany',
      detailRedirectCountryId: 'germany'
    }),
    'germany'
  );
  assert.equal(getCountryEntityLinkId({ id: 'czech', name: '捷克', isHistorical: false }), 'czech');
  assert.equal(getCountryEntityLinkId(null), null);
  assert.equal(shouldHideCountryLink(null), true);
});
