import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Prisma } from '@prisma/client';
import { resolveImportedHairColor } from '../common/player-hair-color.js';
import { PrismaService } from '../database/prisma.service.js';
import type { ParsedSheet } from '../import-preview/import-preview.types.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const sourceTaskId = 'cmqfypjlz0000kns7uokwvxv7';
const confirmed = [
  ['5626211', '迭戈·马拉多纳', '黑色3', '3', '5'],
  ['52', '弗朗哥·巴雷西', '咖啡色1', '1', '3'],
  ['108658', '史蒂文·杰拉德', '咖啡色1', '1', '3'],
  ['2004697', '弗兰克·兰帕德', '咖啡色2', '2', '3'],
  ['41060321', '安德烈亚斯·布雷默', '金色3', '3', '1'],
  ['65025628', '阿兰·希勒', '金色2', '2', '1'],
  ['40030289', '里卡多·萨莫拉', '咖啡色1', '1', '3'],
  ['41023202', '贾尔马·桑托斯', '黑色2', '2', '5'],
  ['41016118', '何塞·纳萨兹', '咖啡色1', '1', '3'],
  ['40002101', '让-马里·普法夫', '金色2', '2', '1'],
  ['2008509', '安东尼奥·卡布里尼', '咖啡色2', '2', '3'],
  ['403445', '阿兰·吉雷瑟', '灰色2', '2', '6'],
  ['41043757', '加里·莱因克尔', '咖啡色2', '2', '3'],
  ['75000273', '阿图罗·比达尔', '黑色2', '2', '5'],
  ['354', '弗兰克·德波尔', '咖啡色2', '2', '3'],
  ['85075627', '拉斐尔·瓦拉内', '咖啡色2', '2', '3'],
  ['23038737', '阿尔代尔（Aldair）', '黑色2', '2', '5']
] as const;
const giresseNote =
  '2026-12-11发色按用户原表“灰色2”的文字含义恢复为灰色；该资料采用球员时期还是晚年形象尚待核实，不将尾号2作为浅棕色编码。';

async function main() {
  const result = await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findMany({ orderBy: { id: 'asc' } });
      const colors = await tx.hairColor.findMany();
      const source = await tx.importTask.findUniqueOrThrow({ where: { id: sourceTaskId } });
      const sheets = (source.previewData as unknown as { sheets: ParsedSheet[] }).sheets;
      const sheet = sheets.find((row) => row.name === '球员总表');
      assert.ok(sheet, '原始导入快照缺少球员总表');
      const headers = sheet.rows[0];
      const uidColumn = headers.indexOf('UID');
      const hairColumn = headers.indexOf('发色');
      assert.ok(uidColumn >= 0 && hairColumn >= 0);

      const plans = confirmed.map(([uid, name, rawHair, oldCode, code]) => {
        const matches = before.filter((player) => player.uid === uid);
        assert.equal(matches.length, 1, `${name} UID须唯一`);
        const player = matches[0];
        assert.equal(player.chineseName, name);
        const sourceRows = sheet.rows.slice(1).filter((row) => String(row[uidColumn]) === uid);
        assert.equal(sourceRows.length, 1);
        assert.equal(sourceRows[0][hairColumn], rawHair, `${name} 原表与确认清单不一致`);
        const color = resolveImportedHairColor(rawHair, colors);
        assert.ok(color);
        assert.equal(color.code, code);
        const currentCode = colors.find((row) => row.id === player.hairColorId)?.code;
        assert.ok(
          currentCode === oldCode || currentCode === code,
          `${name} 发色已被其他操作修改，停止覆盖`
        );
        const data = {
          hairColorId: color.id,
          hairColor: color.name,
          ...(uid === '403445'
            ? {
                remark: player.remark?.includes(giresseNote)
                  ? player.remark
                  : [player.remark, giresseNote].filter(Boolean).join('\n')
              }
            : {})
        };
        return {
          player,
          data,
          changed: Object.entries(data).some(
            ([key, value]) => player[key as keyof typeof player] !== value
          )
        };
      });

      if (verifyOnly)
        assert.ok(
          plans.every((plan) => !plan.changed),
          '仍有未完成的修复'
        );
      if (!validateOnly && !verifyOnly && plans.some((plan) => plan.changed)) {
        const backup = join(tmpdir(), `confirmed-player-hair-colors-${Date.now()}.json`);
        await writeFile(
          backup,
          JSON.stringify({ sourceTaskId, players: plans.map((plan) => plan.player) }, null, 2),
          { flag: 'wx', mode: 0o600 }
        );
        console.log(`修改前备份：${backup}`);
        for (const plan of plans.filter((row) => row.changed)) {
          await tx.player.update({ where: { id: plan.player.id }, data: plan.data });
        }
        const after = await tx.player.findMany({ orderBy: { id: 'asc' } });
        assert.equal(after.length, before.length);
        after.forEach((player, index) => {
          const plan = plans.find((row) => row.player.id === player.id);
          assert.deepEqual(
            { ...player, updatedAt: before[index].updatedAt },
            { ...before[index], ...plan?.data },
            '仅允许修改确认的发色与吉雷瑟待核备注，不得更改种族、PA及其他资料'
          );
        });
      }

      return {
        mode: validateOnly ? '预检' : verifyOnly ? '核验' : '修复',
        changed: plans.filter((plan) => plan.changed).length,
        players: plans.map((plan) => ({
          name: plan.player.chineseName,
          hairColor: plan.data.hairColor
        }))
      };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable }
  );

  if (!validateOnly) {
    const players = await prisma.player.findMany({
      where: { uid: { in: confirmed.map((row) => row[0]) } },
      include: { hairColorRef: true }
    });
    assert.equal(players.length, confirmed.length);
    for (const [uid, , , , code] of confirmed) {
      const player = players.find((row) => row.uid === uid)!;
      assert.equal(player.hairColorRef?.code, code);
      assert.equal(player.hairColor, player.hairColorRef?.name);
    }
  }
  console.log(JSON.stringify(result, null, 2));
}

void runSeed(prisma, main);
