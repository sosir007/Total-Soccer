import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { AwardsService } from '../awards/awards.service.js';
import { inferAwardType } from '../awards/award-type.js';
import type { PrismaService } from '../database/prisma.service.js';
import { AWARD_TYPE_NORMALIZATION as plan } from './data/award-type-normalization.js';

const prisma = new PrismaClient();
const args = process.argv.slice(2).filter((arg) => arg !== '--');
assert.ok(
  args.length <= 1 &&
    args.every((arg) => ['--apply', '--verify-only', '--validate-only'].includes(arg))
);
const codes = plan.map((row) => row.code);
const ordered = { orderBy: { id: 'asc' as const } };
const hash = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');

async function preflight(db: Prisma.TransactionClient) {
  assert.equal(plan.length, 120);
  assert.equal(new Set(codes).size, plan.length);
  const awards = await db.award.findMany({ where: { code: { in: codes } }, ...ordered });
  assert.equal(awards.length, plan.length, '审核范围内奖项缺失');
  for (const item of plan) {
    const award = awards.find((row) => row.code === item.code)!;
    assert.equal(award.name, item.name, `${item.code}名称已变化`);
    assert.equal(award.targetType, item.targetType, `${item.code}对象已变化`);
    assert.equal(award.category, item.category, `${item.code}评分分类已变化`);
    assert.equal(inferAwardType(item), item.level, `${item.code}类型推断与已确认清单不一致`);
    assert.ok(
      [item.previousLevel, item.level].includes(award.level),
      `${item.code}当前类型已被修改`
    );
  }
  return {
    awards,
    changes: awards.filter(
      (row) => row.level !== plan.find((item) => item.code === row.code)!.level
    )
  };
}

async function protectedData(db: Prisma.TransactionClient) {
  const [
    awards,
    editions,
    recipients,
    players,
    clubs,
    countries,
    competitions,
    standings,
    awardRules,
    teamRules,
    honorRules
  ] = await Promise.all([
    db.award.findMany(ordered),
    db.awardEdition.findMany(ordered),
    db.awardRecipient.findMany(ordered),
    db.player.findMany(ordered),
    db.club.findMany(ordered),
    db.country.findMany(ordered),
    db.competition.findMany(ordered),
    db.competitionStanding.findMany(ordered),
    db.awardRule.findMany(ordered),
    db.teamHonorRule.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } })
  ]);
  return hash({
    awards: awards.map((row) =>
      codes.includes(row.code) ? { ...row, level: null, updatedAt: null } : row
    ),
    editions,
    recipients,
    players,
    clubs,
    countries,
    competitions,
    standings,
    awardRules,
    teamRules,
    honorRules
  });
}

async function displayedScores(db: Prisma.TransactionClient) {
  // Already inside the migration transaction: reuse its reads instead of nesting a transaction.
  const reader = new Proxy(db, {
    get(target, property) {
      if (property === '$transaction') {
        return (queries: Prisma.PrismaPromise<unknown>[]) => {
          assert.ok(Array.isArray(queries), '分值核验只允许批量读取');
          return Promise.all(queries);
        };
      }
      return Reflect.get(target, property);
    }
  });
  const service = new AwardsService(reader as PrismaService);
  const scores = [];
  for (let page = 1; ; page++) {
    const result = await service.findAll({ page: String(page), pageSize: '100' });
    scores.push(
      ...result.items.map((row) => ({
        id: row.id,
        score: row.score,
        description: row.scoreDescription
      }))
    );
    if (scores.length >= result.total || !result.items.length) break;
  }
  return scores.sort((a, b) => a.id.localeCompare(b.id));
}

async function verify(db: Prisma.TransactionClient) {
  const result = await preflight(db);
  assert.equal(result.changes.length, 0);
  const counts: Record<string, number> = {};
  for (const row of result.awards) counts[row.level!] = (counts[row.level!] ?? 0) + 1;
  assert.deepEqual(counts, {
    综合奖项: 36,
    专项奖项: 45,
    阵容奖项: 23,
    补充奖项: 3,
    团队附加分: 13
  });
  return { verifiedAwards: result.awards.length, types: counts };
}

async function main() {
  const before = await preflight(prisma);
  if (args.includes('--verify-only')) {
    console.log(JSON.stringify({ ...(await verify(prisma)), writes: 0 }, null, 2));
    return;
  }
  console.log(
    JSON.stringify({
      reviewedAwards: before.awards.length,
      changes: before.changes.length,
      fillEmpty: before.changes.filter((row) => row.level === null).length
    })
  );
  if (!args.includes('--apply')) return;
  if (!before.changes.length) {
    console.log(JSON.stringify({ ...(await verify(prisma)), writes: 0 }));
    return;
  }
  const snapshot = `/private/tmp/award-types-before-${Date.now()}.json`;
  await writeFile(snapshot, JSON.stringify(before.awards, null, 2), { mode: 0o600 });
  const result = await prisma.$transaction(
    async (tx) => {
      assert.equal(hash(await preflight(tx)), hash(before), '预检后奖项已变化');
      const [protectedBefore, scoresBefore] = await Promise.all([
        protectedData(tx),
        displayedScores(tx)
      ]);
      for (const award of before.changes) {
        const level = plan.find((row) => row.code === award.code)!.level;
        await tx.award.update({ where: { id: award.id }, data: { level } });
      }
      assert.equal(await protectedData(tx), protectedBefore, '除类型字段外的数据发生变化');
      assert.deepEqual(await displayedScores(tx), scoresBefore, '奖项分值或计分说明发生变化');
      return verify(tx);
    },
    { isolationLevel: 'Serializable', timeout: 120000 }
  );
  console.log(
    JSON.stringify(
      { ...result, updated: before.changes.length, scoresAndRecordsUnchanged: true, snapshot },
      null,
      2
    )
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
