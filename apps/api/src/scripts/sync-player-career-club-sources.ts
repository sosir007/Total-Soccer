import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { findInitialClubCareer } from '../players/initial-club.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');

async function main() {
  const players = await prisma.player.findMany({
    where: { careers: { some: { careerType: 'CLUB' } } },
    include: { careers: { where: { careerType: 'CLUB' }, include: { club: true } } },
    orderBy: { id: 'asc' }
  });
  const patches = players.flatMap((player) => {
    const reps = player.careers.filter((career) => career.isRepresentative);
    assert.ok(reps.length <= 1, `${player.chineseName}有多个代表，请人工核对`);
    const rep = reps[0]?.club;
    const first = findInitialClubCareer(player.careers)?.club;
    const data = {
      clubId: rep?.id ?? null,
      clubUid: rep?.uid ?? null,
      primaryClub: rep?.name ?? null,
      initialClubId: first?.id ?? null,
      initialClub: first?.name ?? null
    };
    return Object.entries(data).some(([key, value]) => player[key as keyof typeof data] !== value)
      ? [{ player, data }]
      : [];
  });
  console.log(
    JSON.stringify({
      validateOnly,
      patches: patches.map(({ player, data }) => ({
        player: player.chineseName,
        before: player.primaryClub,
        representative: data.primaryClub,
        initial: data.initialClub
      }))
    })
  );
  if (validateOnly || !patches.length) return;
  const service = new PlayersService(prisma);
  const beforeScores = await Promise.all(
    patches.map(async ({ player }) => (await service.findOne(player.id)).honorScore)
  );
  const honorsBefore = await prisma.playerTeamHonor.findMany({ orderBy: { id: 'asc' } });
  const careersBefore = await prisma.playerCareer.findMany({ orderBy: { id: 'asc' } });
  await prisma.$transaction(async (tx) => {
    for (const { player, data } of patches) {
      const current = await tx.player.findUniqueOrThrow({
        where: { id: player.id },
        include: { careers: { where: { careerType: 'CLUB' }, include: { club: true } } }
      });
      assert.deepEqual(current, player, '球员或经历已变化，停止同步');
      await tx.player.update({ where: { id: player.id }, data });
    }
  });
  assert.deepEqual(await prisma.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }), honorsBefore);
  assert.deepEqual(await prisma.playerCareer.findMany({ orderBy: { id: 'asc' } }), careersBefore);
  assert.deepEqual(
    await Promise.all(
      patches.map(async ({ player }) => (await service.findOne(player.id)).honorScore)
    ),
    beforeScores
  );
  for (const { player, data } of patches) {
    const saved = await prisma.player.findUniqueOrThrow({ where: { id: player.id } });
    const { careers: originalCareers, ...original } = player;
    assert.ok(originalCareers.length);
    assert.deepEqual({ ...saved, updatedAt: original.updatedAt }, { ...original, ...data });
  }
  console.log(JSON.stringify({ updated: patches.length, careersHonorsScoresUnchanged: true }));
}

runSeed(prisma, main);
