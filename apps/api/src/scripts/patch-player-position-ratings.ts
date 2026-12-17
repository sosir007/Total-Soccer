import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
// User-confirmed ratings; do not infer them from historical bracket annotations.
const patches = [
  { uid: '141510', name: '贝利（Pelé）', before: 'ST、AMC', positions: 'ST 20、AMC 10' },
  {
    uid: '5626211',
    name: '迭戈·马拉多纳',
    before: 'AMC、ST',
    positions: 'AMC 20、ST 18、AMR 15、AML 15'
  },
  {
    uid: '7740170',
    name: '贾琴托·法切蒂',
    before: 'DL、WBL（双20）',
    positions: 'DL 20、WBL 20、DC 13、ML 12'
  },
  {
    uid: '108658',
    name: '史蒂文·杰拉德',
    before: 'MC、AMC、AMR、MR',
    positions: 'AMC 20、MC 19、AMR 17、MR 17、DMC 13'
  },
  {
    uid: '2004697',
    name: '弗兰克·兰帕德',
    before: 'MC、AMC、DMC',
    positions: 'MC 20、AMC 14、DMC 14'
  },
  {
    uid: '41060321',
    name: '安德烈亚斯·布雷默',
    before: 'WBL、DL、ML',
    positions: 'WBL 20、DL 18、ML 15'
  },
  { uid: '41023202', name: '贾尔马·桑托斯', before: 'DR、WBR', positions: 'DR 20、WBR 18、MR 12' },
  { uid: '41016118', name: '何塞·纳萨兹', before: 'DC、DR', positions: 'DC 20、DR 18' },
  {
    uid: '2008509',
    name: '安东尼奥·卡布里尼',
    before: 'DL、WBL（双20）',
    positions: 'DL 20、WBL 20、DR 13、WBR 13'
  },
  {
    uid: '41011442',
    name: '费尔南多·雷东多',
    before: 'DMC、MC（双20）',
    positions: 'DMC 20、MC 20'
  },
  { uid: '403445', name: '阿兰·吉雷瑟', before: 'AMC、MC（双20）', positions: 'AMC 20、MC 20' },
  { uid: '41043757', name: '加里·莱因克尔', before: 'ST、AMR', positions: 'ST 20、AMR 13' },
  {
    uid: '75000273',
    name: '阿图罗·比达尔',
    before: 'MC、DMC、AMC',
    positions: 'MC 20、DMC 15、AMC 15'
  },
  { uid: '354', name: '弗兰克·德波尔', before: 'DC、DL（双20）', positions: 'DC 20、DL 20' },
  {
    uid: '9000000003',
    name: '奥尔德里希·内耶德里',
    before: 'AMC、AMR（双20）、AML、ST',
    positions: 'AMC 20、AMR 20、ST 15、AML 15'
  },
  {
    uid: '41039859',
    name: '埃默森（Émerson）',
    before: 'DMC、MC（双20）',
    positions: 'DMC 20、MC 20'
  }
];
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

function positionCodes(text: string): string[] {
  return text.replace(/（[^）]*）|\([^)]*\)/g, '').match(/[A-Z]+/g) ?? [];
}

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({
        where: { uid: { in: patches.map((patch) => patch.uid) } },
        include
      });
      const prepared: Array<{
        patch: (typeof patches)[number];
        player: (typeof players)[number];
        added: string[];
      }> = [];
      const skipped = [];
      for (const patch of patches) {
        const matches = players.filter(
          (player) => player.uid === patch.uid && player.chineseName === patch.name
        );
        if (matches.length !== 1) {
          skipped.push({ name: patch.name, reason: '无法按UID及姓名唯一匹配' });
          continue;
        }
        const player = matches[0];
        if (![patch.before, patch.positions].includes(player.positions ?? '')) {
          skipped.push({
            name: patch.name,
            reason: '当前位置已变化，需重新人工比对',
            current: player.positions
          });
          continue;
        }
        const oldCodes = positionCodes(patch.before);
        const nextCodes = positionCodes(patch.positions);
        const removed = oldCodes.filter((code) => !nextCodes.includes(code));
        const added = nextCodes.filter((code) => !oldCodes.includes(code));
        if (removed.length || added.length > 2) {
          skipped.push({ name: patch.name, reason: '删除原有位置或新增过多', removed, added });
          continue;
        }
        const ratings = patch.positions.split('、').map((token) => {
          const match = token.match(/^(WBR|WBL|DMC|AMC|AMR|AML|ST|MC|ML|MR|DL|DC|DR|GK) (\d+)$/);
          assert.ok(match, '清单格式必须为位置+整数');
          const rating = Number(match[2]);
          assert.ok(rating >= 1 && rating <= 20);
          return rating;
        });
        assert.equal(new Set(nextCodes).size, nextCodes.length);
        assert.ok(ratings.every((value, index) => index === 0 || value <= ratings[index - 1]));
        prepared.push({ patch, player, added });
      }

      if (!validateOnly) {
        for (const { patch, player } of prepared) {
          if (verifyOnly) assert.equal(player.positions, patch.positions);
          else if (player.positions !== patch.positions) {
            await tx.player.update({
              where: { id: player.id },
              data: { positions: patch.positions }
            });
          }
        }
        const after = await tx.player.findMany({
          where: { uid: { in: patches.map((patch) => patch.uid) } },
          include
        });
        assert.equal(after.length, players.length);
        for (const player of after) {
          const before = players.find((row) => row.id === player.id)!;
          const patch = prepared.find((row) => row.player.id === player.id)?.patch;
          if (patch) {
            assert.equal(player.positions, patch.positions);
            assert.deepEqual(
              { ...player, positions: before.positions, updatedAt: before.updatedAt },
              before,
              '仅更新位置文本，代表位置、经历、PA、荣誉及其他资料保持不变'
            );
          } else assert.deepEqual(player, before, '跳过项不得修改');
        }
      }
      console.log(
        JSON.stringify(
          {
            mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
            count: prepared.length,
            players: prepared.map(({ patch, added }) => ({
              name: patch.name,
              before: patch.before,
              positions: patch.positions,
              added
            })),
            skipped
          },
          null,
          2
        )
      );
    },
    { isolationLevel: 'Serializable', timeout: 30000 }
  );
}

void runSeed(prisma, main);
