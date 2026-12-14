import assert from 'node:assert/strict';
import test from 'node:test';
import { formatFootRatings, getPreferredFootTag } from '../src/utils/preferred-foot.ts';
import { getSemanticTagStyle, semanticColorGroups } from '../src/utils/tag-theme.ts';

test('五种字典编码都有中文标签和色彩体系配置，缺失关联保持为空', () => {
  const group = semanticColorGroups.find((group) => group.key === 'preferred-foot');
  assert.equal(group?.colors.length, 5);
  for (const [code, label] of ['仅右脚', '仅左脚', '惯用右脚', '惯用左脚', '双脚均衡'].entries()) {
    const tag = getPreferredFootTag(String(code));
    assert.equal(tag?.label, label);
    assert.ok(group?.colors.some((color) => color.variant === tag?.variant));
    assert.ok(getSemanticTagStyle(tag?.variant).color.startsWith('var(--tag-foot-'));
  }
  assert.equal(getPreferredFootTag(null), null);
  assert.equal(getPreferredFootTag('unknown'), null);
});

test('详情只为真实有效的数值显示括号，不为文字脚型补造数值', () => {
  assert.equal(formatFootRatings('20/7'), '20/7');
  assert.equal(formatFootRatings(' 16 / 20 '), '16/20');
  for (const value of [null, '', '右脚', 'Right only', '4001616000', '21/20']) {
    assert.equal(formatFootRatings(value), null);
  }
});
