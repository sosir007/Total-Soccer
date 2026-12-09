import assert from 'node:assert/strict';
import test from 'node:test';
import { isLineupAward, getAwardRankColumnLabel } from '../src/utils/award-display.ts';

test('媒体阵容附加奖使用最佳阵容布局，不按计分分类推定名次', () => {
  for (const code of [
    'ONZE_TEAM_OF_THE_YEAR',
    'GUERIN_SPORTIVO_SERIE_A_TEAM_OF_THE_YEAR',
    'GUERIN_SPORTIVO_WORLD_TEAM_OF_THE_YEAR'
  ]) {
    assert.equal(isLineupAward({ code, targetType: 'PLAYER', category: '附加分' }), true);
    assert.equal(isLineupAward({ code, targetType: 'CLUB', category: '附加分' }), false);
  }
  assert.equal(
    isLineupAward({ code: 'ONZE_DOR', targetType: 'PLAYER', category: '洲际一级综合奖' }),
    false
  );
  assert.equal(
    isLineupAward({ code: 'OTHER_MEDIA_AWARD', targetType: 'PLAYER', category: '附加分' }),
    false
  );
});

test('已有阵容和排名奖布局保持不变，国家队和俱乐部奖不误识别', () => {
  for (const code of ['ESM_TEAM_OF_THE_SEASON', 'WORLD_SOCCER_WORLD_XI']) {
    assert.equal(isLineupAward({ code, targetType: 'PLAYER', category: null }), true);
  }
  assert.equal(isLineupAward({ targetType: 'PLAYER', category: '世界杯二级阵容奖' }), true);
  assert.equal(isLineupAward({ code: 'ONZE_TEAM_OF_THE_YEAR', targetType: 'CLUB' }), false);
  assert.equal(isLineupAward(null), false);
  assert.equal(getAwardRankColumnLabel({ code: 'ONZE_DOR' }, 1, '第一名'), '第一名');
  assert.equal(
    getAwardRankColumnLabel({ code: 'FIFA_WORLD_CUP_GOLDEN_BALL' }, 2, '第二名'),
    '银球奖'
  );
});
