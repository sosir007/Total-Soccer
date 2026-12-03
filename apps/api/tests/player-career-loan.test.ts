import assert from 'node:assert/strict';
import test from 'node:test';
import { PlayersService } from '../src/players/players.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import type { PlayerCareerPayload } from '../src/players/players.types.js';

function fixture() {
  let saved: Array<{ isLoan: boolean }> = [];
  const tx = {
    playerCareer: {
      deleteMany: async () => undefined,
      createMany: async ({ data }: { data: typeof saved }) => {
        saved = data;
      },
      findMany: async () => []
    }
  };
  const prisma = {
    player: { findUnique: async () => ({ id: 'player' }) },
    club: { findUnique: async () => ({ id: 'club' }) },
    country: { findUnique: async () => ({ id: 'country' }) },
    $transaction: async (run: (transaction: typeof tx) => Promise<void>) => run(tx)
  } as unknown as PrismaService;
  const service = new PlayersService(prisma);
  service.findOne = async () => ({}) as Awaited<ReturnType<PlayersService['findOne']>>;
  return {
    async save(career: PlayerCareerPayload) {
      await service.saveCareers('player', { careers: [career] });
      return saved[0];
    }
  };
}

test('保存经历时未填写租借默认否，勾选和字符串 true 都能保存', async () => {
  const { save } = fixture();
  const club = { careerType: 'CLUB', clubId: 'club' } as const;
  assert.equal((await save(club)).isLoan, false);
  assert.equal((await save({ ...club, isLoan: true })).isLoan, true);
  assert.equal((await save({ ...club, isLoan: 'true' })).isLoan, true);
  assert.equal((await save({ ...club, isLoan: false })).isLoan, false);
});

test('国家队经历不能保存为租借，非法布尔输入被拒绝', async () => {
  const { save } = fixture();
  assert.equal(
    (await save({ careerType: 'COUNTRY', countryId: 'country', isLoan: true })).isLoan,
    false
  );
  await assert.rejects(
    save({ careerType: 'CLUB', clubId: 'club', isLoan: 'invalid' }),
    /布尔字段格式不正确/
  );
});
