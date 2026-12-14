import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Prisma } from '@prisma/client';
import {
  PREFERRED_FOOT_DEFINITIONS,
  resolvePreferredFootValue
} from '../common/player-preferred-foot.js';
import { PrismaService } from '../database/prisma.service.js';
import type { ParsedSheet } from '../import-preview/import-preview.types.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const sourceTaskId = 'cmqfypjlz0000kns7uokwvxv7';
// 用户2026-12-14提供的图四：卢加诺10/20；原导入快照误存为4001616000。
const luganoCorrection = {
  uid: '5512281',
  name: '迭戈·卢加诺',
  before: '4001616000',
  after: '10/20'
};

async function main() {
  const result = await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findMany({ orderBy: { id: 'asc' } });
      const feet = await tx.preferredFoot.findMany();
      const feetByCode = new Map(feet.map((foot) => [foot.code, foot]));
      for (const definition of PREFERRED_FOOT_DEFINITIONS) {
        assert.equal(feetByCode.get(definition.code)?.name, definition.name);
      }
      const source = await tx.importTask.findUniqueOrThrow({ where: { id: sourceTaskId } });
      const sheets = (source.previewData as unknown as { sheets: ParsedSheet[] }).sheets;
      const sheet = sheets.find((item) => item.name === '球员总表');
      assert.ok(sheet);
      const headers = sheet.rows[0];
      const uidColumn = headers.indexOf('UID');
      const nameColumn = headers.indexOf('姓名');
      const footColumn = headers.indexOf('左/右脚');
      assert.ok(uidColumn >= 0 && nameColumn >= 0 && footColumn >= 0);

      const plans = before.flatMap((player) => {
        const matches = sheet.rows
          .slice(1)
          .filter((row) =>
            player.uid === '-'
              ? row[nameColumn] === player.chineseName
              : String(row[uidColumn]) === player.uid
          );
        if (!matches.length) return [];
        assert.equal(matches.length, 1, `${player.chineseName}原表匹配须唯一`);
        assert.equal(matches[0][nameColumn], player.chineseName);
        const raw = String(matches[0][footColumn] ?? '').trim();
        const corrected = player.uid === luganoCorrection.uid;
        if (corrected) {
          assert.equal(player.chineseName, luganoCorrection.name);
          assert.equal(raw, luganoCorrection.before);
        }
        const parsed = resolvePreferredFootValue(corrected ? luganoCorrection.after : raw);
        assert.notEqual(parsed, undefined, `${player.chineseName}原表数值无效`);
        const foot = parsed?.ratings ?? null;
        const preferredFootId = parsed ? feetByCode.get(parsed.code)!.id : null;
        assert.ok(
          (player.foot ?? '') === (raw === '-' ? '' : raw) ||
            (player.foot === foot && player.preferredFootId === preferredFootId),
          `${player.chineseName}已有新的人工脚力资料，停止覆盖`
        );
        return [{ player, foot, preferredFootId, code: parsed?.code ?? null }];
      });
      const changed = plans.filter(
        (plan) =>
          plan.player.foot !== plan.foot || plan.player.preferredFootId !== plan.preferredFootId
      );
      if (!validateOnly && !verifyOnly && changed.length) {
        const backup = join(tmpdir(), `player-preferred-feet-before-${Date.now()}.json`);
        await writeFile(
          backup,
          JSON.stringify(
            changed.map((plan) => plan.player),
            null,
            2
          ),
          {
            flag: 'wx',
            mode: 0o600
          }
        );
        console.log(`修改前备份：${backup}`);
        for (const plan of changed) {
          await tx.player.update({
            where: { id: plan.player.id },
            data: { foot: plan.foot, preferredFootId: plan.preferredFootId }
          });
        }
      }
      if (!validateOnly) {
        const after = await tx.player.findMany({ orderBy: { id: 'asc' } });
        const plansById = new Map(plans.map((plan) => [plan.player.id, plan]));
        assert.equal(after.length, before.length);
        for (const [index, player] of after.entries()) {
          const plan = plansById.get(player.id);
          const original = before[index];
          assert.deepEqual(
            { ...player, updatedAt: original.updatedAt },
            {
              ...original,
              ...(plan ? { foot: plan.foot, preferredFootId: plan.preferredFootId } : {})
            },
            `${player.chineseName}仅允许修改脚力数值和惯用脚关联`
          );
        }
      }
      return {
        mode: validateOnly ? '预检' : verifyOnly ? '核验' : '修复',
        total: before.length,
        checked: plans.length,
        changed: changed.length,
        categories: PREFERRED_FOOT_DEFINITIONS.map((definition) => ({
          label: definition.label,
          count: plans.filter((plan) => plan.code === definition.code).length
        })),
        unknown: plans.filter((plan) => !plan.code).map((plan) => plan.player.chineseName),
        previousConflicts: plans
          .filter(
            (plan) =>
              plan.player.preferredFootId && plan.player.preferredFootId !== plan.preferredFootId
          )
          .map((plan) => plan.player.chineseName)
      };
    },
    { isolationLevel: Prisma.TransactionIsolationLevel.Serializable, timeout: 20000 }
  );
  console.log(JSON.stringify(result, null, 2));
}

void runSeed(prisma, main);
