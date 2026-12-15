import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const conflictId = 'cmx31aq3y0019knkphayulj5n';
const olympicPatches = [
  {
    uid: '23038737',
    honorId: 'cmxmytglb0011kn24o68tfrtb',
    year: 1996,
    appearances: 6,
    source: 'https://en.wikipedia.org/wiki/Aldair'
  },
  {
    uid: '5660995',
    honorId: 'cmx8m3l10001pkntvhd4a6az4',
    year: 1975,
    appearances: null,
    source: 'https://www.rsssf.org/tablesp/panam75det.html'
  }
];

async function main() {
  const players = await prisma.player.findMany({
    where: { uid: { in: ['41023202', ...olympicPatches.map((patch) => patch.uid)] } },
    include: {
      careers: true,
      teamHonors: { include: { standing: { include: { edition: true } } } }
    },
    orderBy: { id: 'asc' }
  });
  assert.equal(players.length, 3);
  const service = new PlayersService(prisma);
  const beforeScores = await Promise.all(
    players.map(async (player) => (await service.findOne(player.id)).honorScore)
  );
  const santos = players.find((player) => player.uid === '41023202')!;
  const bindings = santos.teamHonors
    .filter((honor) => honor.id !== conflictId)
    .map((honor) => {
      const matches = santos.careers.filter((career) => {
        const year =
          honor.standing.edition.year ?? Number(honor.standing.edition.season?.slice(0, 4));
        return (
          career.clubId === honor.standing.clubId &&
          career.countryId === honor.standing.countryId &&
          year >= (career.startYear ?? 0) &&
          year <= (career.endYear ?? 9999)
        );
      });
      assert.equal(matches.length, 1, `荣誉${honor.id}未找到唯一经历`);
      assert.ok(!honor.careerId || honor.careerId === matches[0].id);
      return { honorId: honor.id, careerId: matches[0].id };
    });
  assert.equal(bindings.length, 25);
  const conflict = santos.teamHonors.find((honor) => honor.id === conflictId)!;
  assert.ok(conflict && !conflict.careerId);
  // UOL itself lists a 1969 arrival but a 1968 runner-up. Preserve pending independent evidence.
  console.log(
    JSON.stringify({
      validateOnly,
      santosBindings: bindings.length,
      pendingConflict: conflictId,
      olympicPatches
    })
  );
  if (validateOnly) return;
  await prisma.$transaction(async (tx) => {
    for (const binding of bindings) {
      await tx.playerTeamHonor.update({
        where: { id: binding.honorId },
        data: { careerId: binding.careerId }
      });
    }
    for (const patch of olympicPatches) {
      const player = players.find((row) => row.uid === patch.uid)!;
      const honor = player.teamHonors.find((row) => row.id === patch.honorId)!;
      assert.ok(honor?.standing.countryId);
      let career = await tx.playerCareer.findFirst({
        where: {
          playerId: player.id,
          careerType: 'COUNTRY',
          countryId: honor.standing.countryId,
          nationalTeamLevel: 'OLYMPIC',
          startYear: patch.year,
          endYear: patch.year
        }
      });
      if (!career)
        career = await tx.playerCareer.create({
          data: {
            playerId: player.id,
            careerType: 'COUNTRY',
            countryId: honor.standing.countryId,
            nationalTeamLevel: 'OLYMPIC',
            startYear: patch.year,
            endYear: patch.year,
            startSeason: String(patch.year),
            endSeason: String(patch.year),
            showInProfile: false,
            appearances: patch.appearances,
            position: player.primaryRole,
            sortOrder: Math.max(...player.careers.map((row) => row.sortOrder), 0) + 1,
            remark: `2026-12-15补充隐藏国奥经历供荣誉绑定，不并入成年国家队出场统计。${patch.source}`
          }
        });
      assert.equal(career.showInProfile, false);
      assert.ok(!honor.careerId || honor.careerId === career.id);
      const note =
        '2026-12-15已改为关联同一国家下的隐藏国奥经历；此前不新增/不绑定经历的备注已被本次维护方案替代，成年队统计和荣誉计分不变。';
      await tx.playerTeamHonor.update({
        where: { id: honor.id },
        data: {
          careerId: career.id,
          remark: honor.remark?.includes(note) ? honor.remark : `${honor.remark ?? ''}\n${note}`
        }
      });
    }
  });
  const afterScores = await Promise.all(
    players.map(async (player) => (await service.findOne(player.id)).honorScore)
  );
  assert.deepEqual(afterScores, beforeScores, '关联修复不应改变荣誉分');
  for (const player of players) {
    const after = await prisma.player.findUniqueOrThrow({
      where: { id: player.id },
      include: { careers: true, teamHonors: true }
    });
    assert.equal(after.pa, player.pa);
    assert.equal(after.teamHonors.length, player.teamHonors.length);
    for (const career of player.careers)
      assert.deepEqual(
        after.careers.find((row) => row.id === career.id),
        career
      );
    for (const honor of player.teamHonors) {
      const saved = after.teamHonors.find((row) => row.id === honor.id)!;
      assert.equal(saved.standingId, honor.standingId);
      assert.equal(saved.isScoring, honor.isScoring);
      assert.equal(saved.status, honor.status);
    }
  }
  assert.equal(await prisma.playerTeamHonor.count({ where: { careerId: null } }), 1);
  console.log(JSON.stringify({ repaired: 27, stillUnbound: 1, scoresUnchanged: afterScores }));
}

runSeed(prisma, main);
