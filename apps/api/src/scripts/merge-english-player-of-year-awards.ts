import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Prisma } from '@prisma/client';
import { AwardsService } from '../awards/awards.service.js';
import { ENGLISH_TOP_FLIGHT_AWARDS } from '../awards/award-competition-history.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const migrations = [
  {
    code: 'PFA_PLAYERS_PLAYER_OF_THE_YEAR',
    legacyCode: 'PFA_ENGLAND_FIRST_DIVISION_PLAYERS_PLAYER_OF_THE_YEAR',
    seasons: ['1985-86']
  },
  {
    code: 'FWA_FOOTBALLER_OF_THE_YEAR',
    legacyCode: 'FWA_ENGLAND_FIRST_DIVISION_FOOTBALLER_OF_THE_YEAR',
    seasons: ['1985-86', '1991-92']
  }
];
const codes = migrations.flatMap(({ code, legacyCode }) => [code, legacyCode]);
const include = {
  competition: true,
  editions: {
    include: {
      competitionEdition: { include: { competition: true } },
      recipients: { include: { player: { select: { uid: true } } }, orderBy: { id: 'asc' } }
    },
    orderBy: { id: 'asc' }
  }
} satisfies Prisma.AwardInclude;

function mergedNote(note: string | null) {
  return (
    note
      ?.replace(
        '独立关联旧英甲，不改原英超奖项。',
        '统一使用跨旧英甲与英超时期的PFA奖项本体，届次关联旧英甲。'
      )
      .replace(
        '旧英甲时期与现代英超记录分开。',
        '统一使用跨旧英甲与英超时期的FWA奖项本体，届次关联旧英甲。'
      ) ?? null
  );
}

async function scoreSnapshot(client: PrismaService, uids: string[]) {
  const service = new PlayersService(client);
  const rows = [];
  for (const uid of uids) {
    const row = (await service.findHonorSummary({ keyword: uid })).items.find((r) => r.uid === uid);
    assert.ok(row, `缺少球员荣誉汇总：${uid}`);
    const { scoreDetails, ...rest } = row;
    // 合并会更新奖项标题；比较所有数字以及每个分栏的赛季、分数和组合系数。
    rows.push({
      ...rest,
      scoreDetails: Object.fromEntries(
        Object.entries(scoreDetails).map(([key, details]) => [
          key,
          details.map((detail) => ({ ...detail, competitionName: null }))
        ])
      )
    });
  }
  return rows;
}

async function verify(client: PrismaService) {
  const awards = await client.award.findMany({ where: { code: { in: codes } }, include });
  assert.equal(awards.length, 2, '应只保留两个统一奖项本体');
  const service = new AwardsService(client);
  const report = [];
  for (const migration of migrations) {
    const award = awards.find((a) => a.code === migration.code)!;
    assert.ok(award);
    const profile = ENGLISH_TOP_FLIGHT_AWARDS[migration.code];
    assert.equal(award.name, profile.name);
    assert.equal(award.shortName, profile.shortName);
    assert.equal(award.scopeType, 'LEAGUE');
    assert.equal(award.category, '国联一级综合奖');
    assert.equal(award.competition?.code, 'ENGLAND_PREMIER_LEAGUE');
    for (const season of migration.seasons) {
      const edition = award.editions.find((e) => e.season === season);
      assert.ok(edition, `缺少历史届次：${award.code}/${season}`);
      assert.equal(edition.competitionEdition?.competition.code, 'ENGLAND_FIRST_DIVISION');
      assert.ok(edition.recipients.some((r) => r.player?.uid === '41043757'));
    }
    for (const edition of award.editions) {
      const expectedCode =
        (edition.year ?? 0) <= 1992 ? 'ENGLAND_FIRST_DIVISION' : 'ENGLAND_PREMIER_LEAGUE';
      assert.equal(edition.competitionEdition?.competition.code, expectedCode);
    }
    const detail = await service.findOne(award.id);
    assert.deepEqual(detail.relatedCompetitions?.map((c) => c.code).sort(), [
      'ENGLAND_FIRST_DIVISION',
      'ENGLAND_PREMIER_LEAGUE'
    ]);
    report.push({
      name: award.name,
      editions: award.editions.length,
      recipients: award.editions.reduce((count, e) => count + e.recipients.length, 0)
    });
  }
  return report;
}

async function main() {
  if (verifyOnly) {
    console.log(JSON.stringify({ mode: '回读', awards: await verify(prisma) }, null, 2));
    return;
  }
  const before = await prisma.award.findMany({ where: { code: { in: codes } }, include });
  const uids = [
    ...new Set(
      before.flatMap((a) =>
        a.editions.flatMap((e) => e.recipients.flatMap((r) => (r.player ? [r.player.uid] : [])))
      )
    )
  ].sort();
  const baseline = await scoreSnapshot(prisma, uids);
  const protectedPlayers = await prisma.player.findMany({ orderBy: { id: 'asc' } });
  const otherAwards = await prisma.award.findMany({
    where: { code: { notIn: codes } },
    include,
    orderBy: { id: 'asc' }
  });
  if (!validateOnly) {
    const backup = join(tmpdir(), `english-player-of-year-${Date.now()}.json`);
    await writeFile(backup, JSON.stringify({ before, baseline, protectedPlayers }, null, 2), {
      flag: 'wx',
      mode: 0o600
    });
    console.log(`迁移备份：${backup}`);
  }
  await prisma.$transaction(
    async (tx) => {
      for (const migration of migrations) {
        const target = before.find((a) => a.code === migration.code);
        const legacy = before.find((a) => a.code === migration.legacyCode);
        assert.ok(target, `缺少统一奖项：${migration.code}`);
        assert.equal(target.category, '国联一级综合奖');
        assert.equal(target.scopeType, 'LEAGUE');
        assert.equal(target.competition?.code, 'ENGLAND_PREMIER_LEAGUE');
        if (legacy) {
          assert.equal(legacy.competition?.code, 'ENGLAND_FIRST_DIVISION');
          assert.equal(legacy.category, target.category);
          assert.equal(legacy.scopeType, target.scopeType);
          assert.deepEqual(legacy.editions.map((e) => e.season).sort(), migration.seasons);
          for (const edition of legacy.editions) {
            assert.ok(
              !target.editions.some((e) => e.name === edition.name || e.season === edition.season),
              `发现同赛季冲突：${migration.code}/${edition.name}`
            );
            assert.equal(edition.recipients.length, 1);
            assert.equal(edition.recipients[0].player?.uid, '41043757');
            assert.equal(edition.competitionEdition?.competitionId, legacy.competitionId);
            if (!validateOnly) {
              await tx.awardEdition.update({
                where: { id: edition.id },
                data: {
                  awardId: target.id,
                  remark: mergedNote(edition.remark)
                }
              });
              for (const recipient of edition.recipients) {
                await tx.awardRecipient.update({
                  where: { id: recipient.id },
                  data: {
                    remark: mergedNote(recipient.remark)
                  }
                });
              }
            }
          }
          if (!validateOnly) {
            assert.equal(await tx.awardEdition.count({ where: { awardId: legacy.id } }), 0);
            await tx.award.delete({ where: { id: legacy.id } });
          }
        }
        if (!validateOnly) {
          await tx.award.update({
            where: { id: target.id },
            data: {
              ...ENGLISH_TOP_FLIGHT_AWARDS[migration.code],
              dataUpdatedAt: new Date(),
              dataRemark:
                '已统一旧英甲与英超时期的已录入记录；未补完整历届获奖者，历史届次保留实际联赛。'
            }
          });
        }
      }
      if (validateOnly) return;
      const client = tx as unknown as PrismaService;
      await verify(client);
      for (const original of before) {
        const migration = migrations.find((m) => m.legacyCode === original.code);
        const targetId = migration
          ? before.find((a) => a.code === migration.code)!.id
          : original.id;
        for (const edition of original.editions) {
          const after = await tx.awardEdition.findUniqueOrThrow({
            where: { id: edition.id },
            include: include.editions.include
          });
          assert.deepEqual(
            { ...after, updatedAt: edition.updatedAt },
            {
              ...edition,
              awardId: targetId,
              remark: migration ? mergedNote(edition.remark) : edition.remark,
              recipients: edition.recipients.map((r) => ({
                ...r,
                remark: migration ? mergedNote(r.remark) : r.remark,
                updatedAt: after.recipients.find((row) => row.id === r.id)!.updatedAt
              }))
            },
            '除本体归属及旧备注外，届次、球员、名次和来源必须保持一致'
          );
        }
      }
      assert.deepEqual(await scoreSnapshot(client, uids), baseline, '合并不能改变任何球员计分');
      assert.deepEqual(await tx.player.findMany({ orderBy: { id: 'asc' } }), protectedPlayers);
      assert.deepEqual(
        await tx.award.findMany({
          where: { code: { notIn: codes } },
          include,
          orderBy: { id: 'asc' }
        }),
        otherAwards,
        '不得改动其他奖项、届次和获奖记录'
      );
    },
    { timeout: 60000 }
  );
  console.log(
    JSON.stringify(
      {
        mode: validateOnly ? '预检通过' : '合并完成',
        affectedPlayers: uids.length,
        ...(validateOnly ? {} : { awards: await verify(prisma) })
      },
      null,
      2
    )
  );
}

runSeed(prisma, main);
