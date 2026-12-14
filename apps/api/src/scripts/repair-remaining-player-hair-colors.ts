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
// 2026-12-14用户确认：截图序号27—89中，45处错绑与7处漏绑。
// UID、姓名、原表发色、修复前编码、目标编码；无UID时以姓名匹配并检查唯一性。
const confirmed = [
  ['-', '卡雷卡（Careca）', '咖啡色2', '2', '3'],
  ['41039859', '埃默森（Émerson）', '黑色2', '2', '5'],
  ['2010289', '达尔科·潘采夫', '黑色1', '1', '5'],
  ['41043784', '安吉洛·佩鲁济', '黑色2', '2', '5'],
  ['41026063', '拉巴赫·马杰尔', '黑色3', '3', '5'],
  ['707720', '迭戈·西蒙尼', '黑色2', '2', '5'],
  ['-', '埃里克·尼尔森', '浅棕色', null, '2'],
  ['7749188', '德贾明哈（Djalminha）', '黑色2', '2', '5'],
  ['8075', '阿伦·博克西奇', '金色2', '2', '1'],
  ['-', '丹尼·麦格雷恩', '浅棕色', null, '2'],
  ['7200103', '克里斯蒂安·齐沃', '黑色2', '2', '5'],
  ['3100476', '加布里埃尔·米利托', '咖啡色2', '2', '3'],
  ['2018770', '埃姆雷·贝罗佐格鲁', '咖啡色2', '2', '3'],
  ['707710', '阿尔瓦罗·雷科巴', '黑色2', '2', '5'],
  ['41008952', '伊万·库尔科维奇', '咖啡色2', '2', '3'],
  ['41006304', '塞尔吉奥·利文斯通', '黑色2', '2', '5'],
  ['-', '阿莱克斯·詹姆斯', '黑色', null, '5'],
  ['41060410', '约翰·罗伯逊', '咖啡色1', '1', '3'],
  ['-', '阿尔多·塞雷纳', '浅棕色', null, '2'],
  ['11103', '帕特里克·姆博马', '黑色1', '1', '5'],
  ['3700138', '德克·库伊特', '金色2', '2', '1'],
  ['-', '克里斯托弗·梅策尔德', '黑色', null, '5'],
  ['7929', '西里亚科·斯福扎', '咖啡色2', '2', '3'],
  ['105486', '伊曼纽尔·阿穆尼克', '黑色2', '2', '5'],
  ['684281', '安耶洛斯·查里斯特亚斯', '黑色2', '2', '5'],
  ['-', '布莱恩·罗伊', '黑色', null, '5'],
  ['4200612', '塞尔索·阿亚拉', '咖啡色2', '2', '3'],
  ['41042547', '胡安·乔亚', '黑色3', '3', '5'],
  ['2003246', '罗比·基恩', '咖啡色2', '2', '3'],
  ['1116', '阿尔伯特·费雷尔', '咖啡色2', '2', '3'],
  ['-', '安东·昂德鲁什', '咖啡色', null, '3'],
  ['3300209', '曼奇尼（Mancini）', '黑色2', '2', '5'],
  ['3401045', '克里斯蒂安·鲍尔森', '金色2', '2', '1'],
  ['5260012', '路易斯·阿马兰托·佩雷亚', '黑色3', '3', '5'],
  ['55083779', '迪奥戈·若塔（Diogo Jota）', '咖啡色1', '1', '3'],
  ['2018548', '亚历山大·弗雷', '咖啡色2', '2', '3'],
  ['1109', '阿贝拉多（Abelardo）', '黑色3', '3', '5'],
  ['91018389', '乔尔·马蒂普', '黑色2', '2', '5'],
  ['5626709', '阿兰·博格西安', '咖啡色2', '2', '3'],
  ['41040775', '阿兰·史密斯', '金色2', '2', '1'],
  ['18003360', '布莱恩·鲁伊斯', '黑色2', '2', '5'],
  ['7842711', '阿斯盖尔·西古尔文松', '黑色2', '2', '5'],
  ['41000109', '马克·施瓦泽', '黑色2', '2', '5'],
  ['104349', '马里安·赫里斯托夫', '金色2', '2', '1'],
  ['5114022', '卡斯帕·舒梅切尔', '金色2', '2', '1'],
  ['976230', '瑞安·尼尔森', '黑色2', '2', '5'],
  ['2005565', '加雷斯·索斯盖特', '咖啡色2', '2', '3'],
  ['6800207', '达马库斯·比斯利', '黑色2', '2', '5'],
  ['1200470', '布莱恩·麦克布莱德', '金色2', '2', '1'],
  ['41015077', '克里斯托弗·桑巴', '黑色2', '2', '5'],
  ['41024114', '古广明', '黑色3', '3', '5'],
  ['5701910', '车杜里', '黑色2', '2', '5']
] as const;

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
      const nameColumn = headers.indexOf('姓名');
      const hairColumn = headers.indexOf('发色');
      assert.ok(uidColumn >= 0 && nameColumn >= 0 && hairColumn >= 0);
      assert.equal(confirmed.length, 52);

      const plans = confirmed.map(([uid, name, rawHair, oldCode, code]) => {
        const matches = before.filter((player) =>
          uid === '-' ? player.chineseName === name : player.uid === uid
        );
        assert.equal(matches.length, 1, `${name}匹配须唯一`);
        const player = matches[0];
        assert.equal(player.chineseName, name);
        const sourceRows = sheet.rows
          .slice(1)
          .filter((row) =>
            uid === '-' ? row[nameColumn] === name : String(row[uidColumn]) === uid
          );
        assert.equal(sourceRows.length, 1, `${name}原表匹配须唯一`);
        assert.equal(sourceRows[0][hairColumn], rawHair, `${name}原表与确认清单不一致`);
        const color = resolveImportedHairColor(rawHair, colors);
        assert.ok(color, `${name}原表发色无法匹配字典`);
        assert.equal(color.code, code);
        const currentCode = player.hairColorId
          ? colors.find((row) => row.id === player.hairColorId)?.code
          : null;
        assert.ok(
          currentCode === oldCode || currentCode === code,
          `${name}发色已被其他操作修改，停止覆盖`
        );
        const data = { hairColorId: color.id, hairColor: color.name };
        return {
          player,
          data,
          changed: player.hairColorId !== data.hairColorId || player.hairColor !== data.hairColor
        };
      });
      assert.equal(new Set(plans.map((plan) => plan.player.id)).size, confirmed.length);

      if (verifyOnly) {
        assert.ok(
          plans.every((plan) => !plan.changed),
          '仍有未完成的发色修复'
        );
      }
      if (!validateOnly && !verifyOnly && plans.some((plan) => plan.changed)) {
        const backup = join(tmpdir(), `remaining-player-hair-colors-${Date.now()}.json`);
        await writeFile(
          backup,
          JSON.stringify({ sourceTaskId, players: before, colors }, null, 2),
          { flag: 'wx', mode: 0o600 }
        );
        console.log(`修改前全库球员备份：${backup}`);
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
            '仅允许修改确认的发色绑定和文字，不得更改种族、PA、备注及其他资料'
          );
        });
      }

      return {
        mode: validateOnly ? '预检' : verifyOnly ? '核验' : '修复',
        totalPlayers: before.length,
        confirmed: confirmed.length,
        changed: plans.filter((plan) => plan.changed).length,
        players: plans.map((plan) => ({
          name: plan.player.chineseName,
          before: plan.player.hairColor,
          hairColor: plan.data.hairColor
        }))
      };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 15000 }
  );
  console.log(JSON.stringify(result, null, 2));
}

void runSeed(prisma, main);
