import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isLineupAward,
  getAwardRankColumnLabel,
  formatAwardRecipientPlacementDisplay
} from '../src/utils/award-display.ts';
import { readFileSync } from 'node:fs';
import ts from 'typescript';

test('媒体阵容附加奖使用最佳阵容布局，不按计分分类推定名次', () => {
  for (const code of [
    'ONZE_TEAM_OF_THE_YEAR',
    'GUERIN_SPORTIVO_SERIE_A_TEAM_OF_THE_YEAR',
    'CORRIERE_DELLO_SPORT_SERIE_A_TEAM_OF_THE_YEAR',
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

test('所有阵容结果统一显示入选，不误读银球为第二名或保留旧名次文案', () => {
  for (const award of [
    { code: 'BRAZIL_BOLA_DE_PRATA', category: '国联二级阵容奖' },
    { code: 'FIFA_WORLD_CUP_ALL_STAR_TEAM', category: '世界杯二级阵容奖' },
    { code: 'ONZE_TEAM_OF_THE_YEAR', category: '附加分' },
    { code: 'CORRIERE_DELLO_SPORT_SERIE_A_TEAM_OF_THE_YEAR', category: '附加分' },
    { code: 'SPAIN_MUNDO_DEPORTIVO_LA_LIGA_TEAM_OF_THE_YEAR', category: null }
  ]) {
    for (const recipient of [
      { rank: null, placement: '入选' },
      { rank: null, placement: '最佳阵容' },
      { rank: 1, placement: '第一名' },
      { rank: 2, placement: '银球奖' },
      { rank: null, placement: null }
    ]) {
      const before = structuredClone(recipient);
      assert.equal(
        formatAwardRecipientPlacementDisplay({ ...award, targetType: 'PLAYER' }, recipient),
        '入选'
      );
      assert.deepEqual(recipient, before);
    }
  }
  assert.equal(
    formatAwardRecipientPlacementDisplay({ code: 'FIFA_WORLD_CUP_GOLDEN_BALL' }, { rank: 2 }),
    '银球奖'
  );
  assert.equal(
    formatAwardRecipientPlacementDisplay(
      { code: 'BRAZIL_BOLA_DE_OURO', targetType: 'PLAYER', category: '国联一级综合奖' },
      { rank: 1, placement: '获奖' }
    ),
    '获奖'
  );
});

test('荣誉详情中银球阵容优先显示入选，不能再由奖项名推导银球名次', () => {
  const source = readFileSync(
    new URL(
      '../src/views/stars/StarDetailView/components/StarHonorProfileContent.vue',
      import.meta.url
    ),
    'utf8'
  );
  const functionSource = source.slice(
    source.indexOf('function formatAwardPlacement('),
    source.indexOf('function shouldShowDuplicatedAwardPlacement(')
  );
  const javascript = ts.transpileModule(functionSource, {
    compilerOptions: { target: ts.ScriptTarget.ES2022 }
  }).outputText;
  const format = new Function(
    'isLineupAward',
    'formatAwardRecipientPlacementDisplay',
    'resolveAwardPlacementTone',
    'normalizePlacementKey',
    'formatEntityName',
    'shouldShowDuplicatedAwardPlacement',
    `${javascript}; return formatAwardPlacement;`
  )(
    isLineupAward,
    formatAwardRecipientPlacementDisplay,
    () => 'champion',
    (value: string) => value,
    (award: { name: string }) => award.name,
    () => false
  );
  assert.deepEqual(
    format({
      rank: null,
      placement: '入选',
      edition: {
        award: {
          code: 'BRAZIL_BOLA_DE_PRATA',
          name: '巴西银球奖',
          targetType: 'PLAYER',
          category: '国联二级阵容奖'
        }
      }
    }),
    { text: '入选', tone: 'champion' }
  );
  assert.equal(
    format({
      placement: '获奖',
      edition: {
        award: {
          code: 'BRAZIL_BOLA_DE_OURO',
          name: '巴西金球奖',
          targetType: 'PLAYER',
          category: '国联一级综合奖'
        }
      }
    }).text,
    '金球奖'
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
