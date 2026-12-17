import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const patches = [
  { chineseName: '维尔吉尼奥·罗塞塔', englishName: 'Virginio Rosetta' },
  { chineseName: '阿道夫·巴隆切里', englishName: 'Adolfo Baloncieri' },
  { chineseName: '奥尔德里希·内耶德里', englishName: 'Oldřich Nejedlý' },
  { chineseName: '卡雷卡（Careca）', englishName: 'Antônio de Oliveira Filho' },
  { chineseName: '埃里克·尼尔森', englishName: 'Erik Nilsson' },
  { chineseName: '丹尼·麦格雷恩', englishName: 'Danny McGrain' },
  { chineseName: '阿尔弗雷多·福尼', englishName: 'Alfredo Foni' },
  { chineseName: '阿莱克斯·詹姆斯', englishName: 'Alex James' },
  { chineseName: '阿尔多·塞雷纳', englishName: 'Aldo Serena' },
  { chineseName: '克里斯托弗·梅策尔德', englishName: 'Christoph Metzelder' },
  { chineseName: '布莱恩·罗伊', englishName: 'Bryan Roy' },
  { chineseName: '安东·昂德鲁什', englishName: 'Anton Ondruš' },
  { chineseName: '路易斯·皮洛特', englishName: 'Louis Pilot' },
  { chineseName: '稻本润一', englishName: 'Junichi Inamoto' }
].map((player, index) => ({ ...player, uid: String(9000000001 + index) }));

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findMany({ orderBy: { id: 'asc' } });
      const rows = patches.map((patch) => {
        const matches = before.filter(
          (player) =>
            player.chineseName === patch.chineseName && player.englishName === patch.englishName
        );
        assert.equal(matches.length, 1, `${patch.chineseName}必须唯一匹配`);
        const player = matches[0];
        assert.ok(
          ['-', '', patch.uid].includes(player.uid.trim()),
          `${patch.chineseName}已有其他UID，不覆盖`
        );
        assert.ok(
          !before.some((other) => other.id !== player.id && other.uid.trim() === patch.uid),
          `${patch.uid}已被其他球员占用`
        );
        return { patch, player };
      });

      if (validateOnly) {
        console.log('预检通过：14名球员唯一匹配，9000000001至9000000014无冲突。');
        return;
      }

      for (const { patch, player } of rows) {
        if (!verifyOnly && player.uid !== patch.uid) {
          await tx.player.update({ where: { id: player.id }, data: { uid: patch.uid } });
        }
      }

      const after = await tx.player.findMany({ orderBy: { id: 'asc' } });
      for (const { patch, player } of rows) {
        assert.equal(after.find((row) => row.id === player.id)?.uid, patch.uid);
      }
      const changedIds = new Set(rows.map(({ player }) => player.id));
      assert.deepEqual(
        after.map((player, index) =>
          changedIds.has(player.id)
            ? { ...player, uid: before[index].uid, updatedAt: before[index].updatedAt }
            : player
        ),
        before,
        '仅修改目标球员UID，不改变其他球员或资料字段'
      );
      console.log(JSON.stringify(patches, null, 2));
      console.log(`${verifyOnly ? '回读' : '写入'}通过：14名球员UID已补齐。`);
    },
    { isolationLevel: 'Serializable' }
  );
}

void runSeed(prisma, main);
