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
const code = 'PFA_ENGLISH_TOP_FLIGHT_TEAM_OF_THE_YEAR';
const modernCode = 'PFA_PREMIER_LEAGUE_TEAM_OF_THE_YEAR';
const legacyCode = 'PFA_ENGLAND_FIRST_DIVISION_TEAM_OF_THE_YEAR';
const codes = [code, modernCode, legacyCode];
const profile = ENGLISH_TOP_FLIGHT_AWARDS[code];
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const include = {
  competition: true,
  editions: {
    include: {
      competitionEdition: { include: { competition: true } },
      recipients: {
        include: { player: { select: { uid: true, chineseName: true } } },
        orderBy: { id: 'asc' }
      }
    },
    orderBy: { id: 'asc' }
  }
} satisfies Prisma.AwardInclude;

async function scores(client: PrismaService, uids: string[]) {
  const service = new PlayersService(client);
  const result = [];
  for (const uid of uids) {
    const row = (await service.findHonorSummary({ keyword: uid })).items.find((p) => p.uid === uid);
    assert.ok(row);
    result.push({
      ...row,
      scoreDetails: Object.fromEntries(
        Object.entries(row.scoreDetails).map(([key, details]) => [
          key,
          details
            .map((detail) => ({ ...detail, competitionName: null }))
            .sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)))
        ])
      )
    });
  }
  return result;
}

async function verify(client: PrismaService) {
  const awards = await client.award.findMany({ where: { code: { in: codes } }, include });
  assert.equal(awards.length, 1, '应只保留一个顶级联赛阵容奖项');
  const award = awards[0];
  assert.equal(award.code, code);
  assert.equal(award.name, profile.name);
  assert.equal(award.shortName, profile.shortName);
  assert.equal(award.englishName, profile.englishName);
  assert.equal(award.scopeType, 'LEAGUE');
  assert.equal(award.category, '国联二级阵容奖');
  assert.equal(award.competition?.code, 'ENGLAND_PREMIER_LEAGUE');
  assert.equal(award.editions.length, 18);
  assert.equal(
    award.editions.reduce((sum, e) => sum + e.recipients.length, 0),
    24
  );
  const byPlayer = new Map<string, number>();
  for (const edition of award.editions) {
    assert.equal(edition.competitionEdition?.season, edition.season);
    assert.equal(
      edition.competitionEdition?.competition.code,
      (edition.year ?? 0) <= 1992 ? 'ENGLAND_FIRST_DIVISION' : 'ENGLAND_PREMIER_LEAGUE'
    );
    for (const recipient of edition.recipients) {
      assert.equal(recipient.rank, null);
      assert.equal(recipient.placement, '入选');
      assert.ok(recipient.player);
      byPlayer.set(
        recipient.player.chineseName,
        (byPlayer.get(recipient.player.chineseName) ?? 0) + 1
      );
    }
  }
  assert.deepEqual(Object.fromEntries(byPlayer), {
    '阿兰·希勒': 7,
    '加里·莱因克尔': 3,
    '史蒂文·杰拉德': 8,
    '弗兰克·兰帕德': 3,
    '埃德温·范德萨': 3
  });
  const service = new AwardsService(client);
  const detail = await service.findOne(award.id);
  assert.deepEqual(detail.relatedCompetitions?.map((c) => c.code).sort(), [
    'ENGLAND_FIRST_DIVISION',
    'ENGLAND_PREMIER_LEAGUE'
  ]);
  const oldLeagueId = detail.relatedCompetitions!.find(
    (c) => c.code === 'ENGLAND_FIRST_DIVISION'
  )!.id;
  assert.ok(
    (
      await client.award.findMany({
        where: service['buildAwardWhere']({ competitionId: oldLeagueId })
      })
    ).some((a) => a.id === award.id),
    '旧英甲筛选应能查到统一奖项'
  );
  return { name: award.name, editions: 18, recipients: 24, players: Object.fromEntries(byPlayer) };
}

async function main() {
  if (verifyOnly) {
    console.log(JSON.stringify(await verify(prisma), null, 2));
    return;
  }
  const before = await prisma.award.findMany({ where: { code: { in: codes } }, include });
  if (before.length === 1 && before[0].code === code) {
    console.log(JSON.stringify({ mode: '已合并', ...(await verify(prisma)) }, null, 2));
    return;
  }
  assert.equal(before.length, 2, '存在缺失或重复本体，停止迁移');
  const target = before.find((a) => a.code === modernCode)!;
  const legacy = before.find((a) => a.code === legacyCode)!;
  assert.ok(target && legacy);
  assert.equal(target.competition?.code, 'ENGLAND_PREMIER_LEAGUE');
  assert.equal(legacy.competition?.code, 'ENGLAND_FIRST_DIVISION');
  assert.equal(target.editions.length, 15);
  assert.equal(
    target.editions.reduce((sum, e) => sum + e.recipients.length, 0),
    20
  );
  assert.equal(
    legacy.editions.reduce((sum, e) => sum + e.recipients.length, 0),
    4
  );
  assert.deepEqual(legacy.editions.map((e) => e.season).sort(), ['1985-86', '1989-90', '1991-92']);
  for (const award of before) {
    assert.equal(award.scopeType, 'LEAGUE');
    assert.equal(award.category, '国联二级阵容奖');
    for (const edition of award.editions) {
      assert.equal(edition.competitionEdition?.competitionId, award.competitionId);
    }
  }
  for (const edition of legacy.editions) {
    assert.ok(
      !target.editions.some((e) => e.name === edition.name || e.season === edition.season),
      `存在赛季冲突：${edition.name}`
    );
  }
  const uids = [
    ...new Set(
      before.flatMap((a) =>
        a.editions.flatMap((e) =>
          e.recipients.map((r) => {
            assert.ok(r.player);
            return r.player.uid;
          })
        )
      )
    )
  ].sort();
  const baseline = await scores(prisma, uids);
  const players = await prisma.player.findMany({ orderBy: { id: 'asc' } });
  const others = await prisma.award.findMany({
    where: { code: { notIn: codes } },
    include,
    orderBy: { id: 'asc' }
  });
  if (validateOnly) {
    console.log(
      JSON.stringify({ mode: '预检通过', editions: 18, recipients: 24, players: uids.length })
    );
    return;
  }
  const backup = join(tmpdir(), `pfa-top-flight-lineup-${Date.now()}.json`);
  await writeFile(backup, JSON.stringify({ before, baseline, players }, null, 2), {
    flag: 'wx',
    mode: 0o600
  });
  console.log(`迁移备份：${backup}`);
  await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.award.findMany({ where: { code: { in: codes } }, include }),
        before,
        '预检后数据已变动，停止迁移'
      );
      for (const edition of legacy.editions) {
        await tx.awardEdition.update({ where: { id: edition.id }, data: { awardId: target.id } });
      }
      assert.equal(await tx.awardEdition.count({ where: { awardId: legacy.id } }), 0);
      await tx.award.delete({ where: { id: legacy.id } });
      await tx.award.update({
        where: { id: target.id },
        data: {
          ...profile,
          code,
          lifecycleStatus: 'CURRENT',
          dataUpdatedAt: new Date(),
          dataRemark:
            '已统一旧英甲及英超时期的已录入顶级联赛阵容；不代表历届完整，各届保留实际联赛归属。'
        }
      });
      for (const original of before) {
        for (const edition of original.editions) {
          const after = await tx.awardEdition.findUniqueOrThrow({
            where: { id: edition.id },
            include: include.editions.include
          });
          assert.deepEqual(
            { ...after, updatedAt: edition.updatedAt },
            { ...edition, awardId: target.id },
            '届次、入选者、来源、备注和比赛归属必须完整保留'
          );
        }
      }
      const client = tx as unknown as PrismaService;
      await verify(client);
      assert.deepEqual(await scores(client, uids), baseline, '合并不能改变球员的奖项数或计分');
      assert.deepEqual(await tx.player.findMany({ orderBy: { id: 'asc' } }), players);
      assert.deepEqual(
        await tx.award.findMany({
          where: { code: { notIn: codes } },
          include,
          orderBy: { id: 'asc' }
        }),
        others,
        '不得修改其他奖项与获奖记录'
      );
    },
    { timeout: 60000 }
  );
  console.log(JSON.stringify({ mode: '合并完成', ...(await verify(prisma)) }, null, 2));
}

runSeed(prisma, main);
