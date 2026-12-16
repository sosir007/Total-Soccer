import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { MANUAL_CLUB_SEEDS } from './data/manual-club-seeds.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const patches = [
  { id: 'cmtl4oxng0015knfle5fmi3iv', name: '圣地亚哥FC', country: '美国', uid: '9000000001' },
  { id: 'cmx8cqx2n0001knbhsyvtcnou', name: '圣迭戈袜队', country: '美国', uid: '9000000002' },
  { id: 'cmqf2gju300kvknqcd5hl91du', name: '广东队', country: '中国', uid: '9000000003' }
];
const newClub = MANUAL_CLUB_SEEDS.find((row) => row.uid === '9000000004')!;
const relationCounts = {
  _count: {
    select: {
      players: true,
      initialPlayers: true,
      playerCareers: true,
      competitionResults: true,
      awardRecipients: true,
      honors: true,
      seasonLinks: true
    }
  }
} as const;

async function main() {
  await prisma.$transaction(async (tx) => {
    const aldair = await tx.player.findFirstOrThrow({
      where: { uid: '23038737', englishName: 'Aldair Nascimento dos Santos' },
      include: {
        careers: { orderBy: { id: 'asc' } },
        teamHonors: { orderBy: { id: 'asc' } },
        paEvaluation: true
      }
    });
    const beforeCount = await tx.club.count();
    const rows = [];
    for (const patch of patches) {
      const before = await tx.club.findUniqueOrThrow({
        where: { id: patch.id },
        include: relationCounts
      });
      assert.equal(before.name, patch.name);
      assert.equal(before.country, patch.country);
      assert.ok(['-', patch.uid].includes(before.uid), `${patch.name}原UID与预期不符`);
      assert.equal(
        await tx.club.count({ where: { uid: patch.uid, id: { not: patch.id } } }),
        0,
        `${patch.uid}已被其他俱乐部占用`
      );
      rows.push({ patch, before });
    }
    const countries = await tx.country.findMany({
      where: { uid: '1651', name: newClub.countryName },
      include: { federationRef: true }
    });
    assert.equal(countries.length, 1, '巴西实体必须唯一');
    const country = countries[0];
    assert.equal(country.federationRef?.code, newClub.confederationCode);
    const candidates = await tx.club.findMany({
      where: {
        OR: [
          { uid: newClub.uid },
          { name: newClub.name, countryId: country.id },
          { externalUrl: newClub.externalUrl }
        ]
      }
    });
    assert.ok(candidates.length <= 1, '里奥布兰科实体不能重复');
    const existing = candidates[0];
    if (existing) {
      assert.equal(existing.uid, newClub.uid);
      assert.equal(existing.name, newClub.name);
      assert.equal(existing.countryId, country.id);
    }
    if (validateOnly) {
      console.log('预检通过：3家UID无冲突；里奥布兰科唯一；阿尔代尔经历保持不变。');
      return;
    }
    for (const { patch, before } of rows) {
      if (!verifyOnly && before.uid !== patch.uid) {
        await tx.club.update({ where: { id: patch.id }, data: { uid: patch.uid } });
        await tx.player.updateMany({
          where: { clubId: patch.id },
          data: { clubUid: patch.uid }
        });
      }
      const after = await tx.club.findUniqueOrThrow({
        where: { id: patch.id },
        include: relationCounts
      });
      assert.equal(after.uid, patch.uid);
      assert.deepEqual(
        { ...after, uid: before.uid, updatedAt: before.updatedAt },
        before,
        '只更新UID，不改变球队资料与关联数量'
      );
      assert.equal(
        await tx.player.count({ where: { clubId: patch.id, NOT: { clubUid: patch.uid } } }),
        0,
        '球员关联UID快照必须同步'
      );
    }
    if (!existing && !verifyOnly) {
      await tx.club.create({
        data: {
          importKey: `manual-club:${newClub.uid}`,
          uid: newClub.uid,
          name: newClub.name,
          englishName: newClub.englishName,
          alias: newClub.alias,
          externalUrl: newClub.externalUrl,
          remark: newClub.remark,
          exists: true,
          visibleInCatalog: false,
          countryId: country.id,
          countryUid: country.uid,
          country: country.name,
          federationId: country.federationRef!.id,
          federation: country.federationRef!.name
        }
      });
    }
    const created = await tx.club.findFirstOrThrow({
      where: { uid: newClub.uid },
      include: relationCounts
    });
    assert.equal(created.name, newClub.name);
    assert.equal(created.englishName, newClub.englishName);
    assert.equal(created.countryId, country.id);
    assert.equal(created._count.playerCareers, 0, '阿尔代尔经历尚未获确认，不得添加');
    assert.equal(await tx.club.count(), beforeCount + (!existing && !verifyOnly ? 1 : 0));
    assert.deepEqual(
      await tx.player.findUniqueOrThrow({
        where: { id: aldair.id },
        include: {
          careers: { orderBy: { id: 'asc' } },
          teamHonors: { orderBy: { id: 'asc' } },
          paEvaluation: true
        }
      }),
      aldair,
      '阿尔代尔资料、经历、荣誉及PA不变'
    );
    console.log(
      `${verifyOnly ? '回读' : '录入'}通过：3家UID更新和里奥布兰科建档；未添加球员经历。`
    );
  });
  if (!validateOnly) {
    console.log(
      JSON.stringify(
        await prisma.club.findMany({
          where: { uid: { in: [...patches.map((row) => row.uid), newClub.uid] } },
          select: { name: true, uid: true, country: true, englishName: true },
          orderBy: { uid: 'asc' }
        })
      )
    );
  }
}

void runSeed(prisma, main);
