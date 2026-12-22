import assert from 'node:assert/strict';
import { PrismaClient, type Prisma } from '@prisma/client';
import { MANUAL_CLUB_SEEDS } from './data/manual-club-seeds.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const changes = [
  { name: '锡永', oldUid: '9000000006', uid: '1852', countryName: '瑞士' },
  { name: '泰国农民银行', oldUid: '9000000005', uid: '1860', countryName: '泰国' }
];

async function preflight(db: Prisma.TransactionClient) {
  const rows = [];
  for (const change of changes) {
    const matches = await db.club.findMany({
      where: { OR: [{ name: change.name }, { uid: change.uid }, { uid: change.oldUid }] }
    });
    assert.equal(matches.length, 1, `${change.name}缺失或UID冲突`);
    const row = matches[0];
    assert.equal(row.name, change.name);
    assert.equal(row.country, change.countryName);
    assert.ok([change.oldUid, change.uid].includes(row.uid!));
    const profile = MANUAL_CLUB_SEEDS.find((club) => club.uid === change.uid)!;
    assert.equal(profile.name, change.name);
    const players = await db.player.findMany({ where: { clubUid: change.oldUid } });
    assert.ok(
      players.every((player) => player.clubId === row.id),
      '旧UID出现不匹配的球员关联'
    );
    rows.push({ row, change, profile });
  }
  return rows;
}

async function verify(db: Prisma.TransactionClient) {
  const rows = await preflight(db);
  for (const { row, change, profile } of rows) {
    assert.equal(row.uid, change.uid);
    assert.equal(row.remark, profile.remark);
    assert.equal(await db.club.count({ where: { uid: change.oldUid } }), 0);
    assert.equal(await db.player.count({ where: { clubId: row.id, clubUid: change.oldUid } }), 0);
  }
  console.log('回读通过：锡永1852、泰国农民银行1860，旧俱乐部UID已清除。');
}

async function main() {
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const rows = await preflight(tx);
      if (process.argv.includes('--validate-only')) {
        console.log('UID预检通过：只更新锡永和泰国农民银行原记录，保留所有关联ID。');
        return;
      }
      const before = {
        clubs: await tx.club.findMany({ orderBy: { id: 'asc' } }),
        players: await tx.player.findMany({ orderBy: { id: 'asc' } }),
        careers: await tx.playerCareer.findMany({ orderBy: { id: 'asc' } }),
        standings: await tx.competitionStanding.findMany({ orderBy: { id: 'asc' } }),
        honors: await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } })
      };
      for (const { row, change, profile } of rows) {
        if (row.uid !== change.uid || row.remark !== profile.remark)
          await tx.club.update({
            where: { id: row.id },
            data: { uid: change.uid, remark: profile.remark }
          });
        await tx.player.updateMany({
          where: { clubId: row.id, clubUid: change.oldUid },
          data: { clubUid: change.uid }
        });
      }
      await verify(tx);
      const stripUpdatedAt = <T extends { updatedAt: Date }>(row: T) => ({
        ...row,
        updatedAt: undefined
      });
      const expectedClubs = before.clubs.map((row) => {
        const change = rows.find((item) => item.row.id === row.id);
        return stripUpdatedAt(
          change ? { ...row, uid: change.change.uid, remark: change.profile.remark ?? null } : row
        );
      });
      assert.deepEqual(
        (await tx.club.findMany({ orderBy: { id: 'asc' } })).map(stripUpdatedAt),
        expectedClubs
      );
      const expectedPlayers = before.players.map((row) => {
        const change = rows.find(
          (item) => item.row.id === row.clubId && item.change.oldUid === row.clubUid
        );
        return stripUpdatedAt(change ? { ...row, clubUid: change.change.uid } : row);
      });
      assert.deepEqual(
        (await tx.player.findMany({ orderBy: { id: 'asc' } })).map(stripUpdatedAt),
        expectedPlayers
      );
      assert.deepEqual(await tx.playerCareer.findMany({ orderBy: { id: 'asc' } }), before.careers);
      assert.deepEqual(
        await tx.competitionStanding.findMany({ orderBy: { id: 'asc' } }),
        before.standings
      );
      assert.deepEqual(
        await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
        before.honors
      );
      console.log('UID变更完成：球队记录ID、球员经历及荣誉关联均保持原样。');
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
