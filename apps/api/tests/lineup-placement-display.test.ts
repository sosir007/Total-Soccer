import assert from 'node:assert/strict';
import test from 'node:test';
import { PlayersService } from '../src/players/players.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';

test('球员清单和评分明细的阵容结果为入选，原始数据与普通排名奖保持不变', () => {
  const service = new PlayersService({} as PrismaService);
  for (const [code, category] of [
    ['BRAZIL_BOLA_DE_PRATA', '国联二级阵容奖'],
    ['FIFA_WORLD_CUP_ALL_STAR_TEAM', '世界杯二级阵容奖'],
    ['ONZE_TEAM_OF_THE_YEAR', '附加分'],
    ['ESM_TEAM_OF_THE_SEASON', '附加分'],
    ['WORLD_SOCCER_WORLD_XI', null],
    ['SPAIN_MUNDO_DEPORTIVO_LA_LIGA_TEAM_OF_THE_YEAR', null]
  ]) {
    const row = { rank: 1, placement: '最佳阵容', edition: { award: { code, category } } };
    const before = structuredClone(row);
    assert.equal(service['formatAwardRecipientPlacement'](row as never), '入选');
    assert.deepEqual(row, before);
  }
  const ordinary = {
    rank: 2,
    placement: '第二名',
    edition: {
      award: { code: 'SOUTH_AMERICAN_FOOTBALLER_OF_THE_YEAR', category: '洲际一级综合奖' }
    }
  };
  assert.equal(service['formatAwardRecipientPlacement'](ordinary as never), '第二名');
});
