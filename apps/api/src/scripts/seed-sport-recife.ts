import { PrismaClient } from '@prisma/client';
import { MANUAL_CLUB_SEEDS } from './data/manual-club-seeds.js';
import { BRAZIL_SERIE_A_PATCHES } from './data/competition-patches/club/domestic/brazil-serie-a.js';
import { BRAZIL_SERIE_B_PATCHES } from './data/competition-patches/club/domestic/brazil-serie-b.js';
import { BRAZIL_CUP_PATCHES } from './data/competition-patches/club/domestic/brazil-cup.js';
import { runCompetitionPatchSeed, runSeed } from './helpers/competition-seed.js';
import { CONFEDERATION_SEEDS, pickSeedCountries } from './helpers/seed-data.js';

const prisma = new PrismaClient();

async function main() {
  const club = MANUAL_CLUB_SEEDS.find((item) => item.uid === '338');
  if (!club) throw new Error('累西腓体育俱乐部资料缺失。');
  const uidMatches = await prisma.club.findMany({
    where: { OR: [{ uid: club.uid }, { name: club.name }] }
  });
  if (
    uidMatches.length > 1 ||
    uidMatches.some((item) => item.uid !== club.uid || item.name !== club.name)
  ) {
    throw new Error('累西腓体育 UID 或名称冲突，请先人工核对。');
  }
  const patches = [...BRAZIL_SERIE_A_PATCHES, ...BRAZIL_SERIE_B_PATCHES, ...BRAZIL_CUP_PATCHES]
    .map((patch) => ({
      ...patch,
      standings: patch.standings.filter((standing) => standing.clubName === club.name)
    }))
    .filter((patch) => patch.standings.length);
  await runCompetitionPatchSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['巴西']),
    clubs: [club],
    patches,
    expected: { editions: 8, standings: 8 },
    completedMessage: 'Sport Recife: 8 existing-competition honours completed.'
  });
  if (!process.argv.includes('--validate-only')) {
    await prisma.club.updateMany({
      where: { uid: '338', name: club.name },
      data: { visibleInCatalog: false }
    });
  }
}

void runSeed(prisma, main);
