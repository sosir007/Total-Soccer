import assert from 'node:assert/strict';
import test from 'node:test';
import { formatHonorScores, describeHonorScores } from '../src/utils/honor-score-display.ts';

test('分值按名次排列，保留零分、小数和缺失值', () => {
  const scores = [
    { label: '冠军', score: 32 },
    { label: '亚军', score: 16 },
    { label: '季军', score: 9.6 },
    { label: '殿军', score: 6.4 }
  ];
  assert.equal(formatHonorScores(scores), '32 / 16 / 9.6 / 6.4');
  assert.equal(formatHonorScores([{ label: '入选', score: 6 }]), '6');
  assert.equal(formatHonorScores([{ label: '获奖', score: 0 }]), '0');
  assert.equal(formatHonorScores([{ label: '获奖', score: null }]), '-');
  assert.equal(formatHonorScores([]), '-');
  assert.equal(formatHonorScores(), '-');
});

test('悬浮说明包含名次和系数口径', () => {
  assert.equal(
    describeHonorScores([
      { label: '第1名', score: 6 },
      { label: '第2名', score: 3, description: '基础分 6 × 奖项系数 0.5 = 3' }
    ]),
    '第1名：6\n第2名：3（基础分 6 × 奖项系数 0.5 = 3）'
  );
});
