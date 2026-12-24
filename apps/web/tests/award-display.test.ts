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

test('2009年度最佳进步奖同一名次保留全部并列对象，第二名空缺不顺延', () => {
  const source = readFileSync(
    new URL('../src/views/tianji/AwardsView/components/AwardEditionsPanel.vue', import.meta.url),
    'utf8'
  );
  const script = source.slice(
    source.indexOf('<script setup lang="ts">') + 24,
    source.indexOf('</script>')
  );
  const ast = ts.createSourceFile('AwardEditionsPanel.ts', script, ts.ScriptTarget.Latest, true);
  const names = new Set(['getRecipientsByRank', 'getRecipientRank', 'isImplicitFirstPlacement']);
  const functions = ast.statements.filter(
    (node): node is ts.FunctionDeclaration =>
      ts.isFunctionDeclaration(node) && Boolean(node.name && names.has(node.name.text))
  );
  assert.equal(functions.length, 3);
  const javascript = ts.transpileModule(functions.map((node) => node.getText(ast)).join('\n'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022 }
  }).outputText;
  type Recipient = { id: string; rank?: number | null; placement?: string };
  const byRank = new Function(`${javascript}; return getRecipientsByRank;`)() as (
    edition: { recipients?: Recipient[] },
    rank: 1 | 2 | 3
  ) => Recipient[];
  const edition = {
    recipients: [
      { id: 'brazil', rank: 1, placement: '第一名' },
      { id: 'algeria', rank: 1, placement: '第一名' },
      { id: 'slovenia', rank: 3, placement: '第三名' }
    ]
  };
  const before = structuredClone(edition);
  assert.deepEqual(
    byRank(edition, 1).map((row) => row.id),
    ['brazil', 'algeria']
  );
  assert.deepEqual(byRank(edition, 2), []);
  assert.deepEqual(
    byRank(edition, 3).map((row) => row.id),
    ['slovenia']
  );
  assert.deepEqual(edition, before);
  const legacy = {
    recipients: [
      { id: 'winner', placement: '获奖' },
      { id: 'second-a', placement: '第二名' },
      { id: 'second-b', rank: 2 },
      { id: 'third-a', placement: '季军' },
      { id: 'third-b', rank: 3 }
    ]
  };
  assert.deepEqual(
    byRank(legacy, 1).map((row) => row.id),
    ['winner']
  );
  assert.deepEqual(
    byRank(legacy, 2).map((row) => row.id),
    ['second-a', 'second-b']
  );
  assert.deepEqual(
    byRank(legacy, 3).map((row) => row.id),
    ['third-a', 'third-b']
  );
  assert.deepEqual(byRank({}, 1), []);
});
