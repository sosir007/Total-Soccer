import { PrismaClient } from '@prisma/client';
import { MANUAL_CLUB_SEEDS } from './data/manual-club-seeds.js';
import { ARGENTINE_PRIMERA_DIVISION_PATCHES } from './data/competition-patches/club/domestic/argentine-primera-division.js';
import { ARGENTINE_PRIMERA_NACIONAL_PATCHES } from './data/competition-patches/club/domestic/argentine-primera-nacional.js';
import { ARGENTINE_CUP_PATCHES } from './data/competition-patches/club/domestic/argentine-cup.js';
import { ARGENTINE_SUPER_CUP_PATCHES } from './data/competition-patches/club/domestic/argentine-super-cup.js';
import { BRAZIL_SERIE_A_PATCHES } from './data/competition-patches/club/domestic/brazil-serie-a.js';
import { BRAZIL_SERIE_B_PATCHES } from './data/competition-patches/club/domestic/brazil-serie-b.js';
import { CAMPEONATO_PAULISTA_PATCHES } from './data/competition-patches/club/domestic/campeonato-paulista.js';
import { runCompetitionPatchSeed, runSeed } from './helpers/competition-seed.js';
import { CONFEDERATION_SEEDS, pickSeedCountries } from './helpers/seed-data.js';

const prisma = new PrismaClient();

async function main() {
  const uids = ['88', '419', '317', '104750'];
  const clubs = MANUAL_CLUB_SEEDS.filter((club) => uids.includes(club.uid));
  if (clubs.length !== uids.length) throw new Error('南美足联杯新增四队资料不完整。');
  for (const club of clubs) {
    const matches = await prisma.club.findMany({
      where: { OR: [{ uid: club.uid }, { name: club.name }] },
      select: { uid: true, name: true }
    });
    if (
      matches.length > 1 ||
      matches.some((item) => item.uid !== club.uid || item.name !== club.name)
    ) {
      throw new Error(`俱乐部UID/名称冲突：${club.name}（${club.uid}）。`);
    }
  }

  const names = new Set(clubs.map((club) => club.name));
  const patches = [
    ...ARGENTINE_PRIMERA_DIVISION_PATCHES,
    ...ARGENTINE_PRIMERA_NACIONAL_PATCHES,
    ...ARGENTINE_CUP_PATCHES,
    ...ARGENTINE_SUPER_CUP_PATCHES,
    ...BRAZIL_SERIE_A_PATCHES,
    ...BRAZIL_SERIE_B_PATCHES,
    ...CAMPEONATO_PAULISTA_PATCHES
  ]
    .map((patch) => ({
      ...patch,
      standings: patch.standings.filter((standing) => names.has(standing.clubName ?? ''))
    }))
    .filter((patch) => patch.standings.length);

  // 只补指定四队；保留既有届次的主办信息和参赛数量，不重建其他球队名次。
  for (const patch of patches) {
    const edition = await prisma.competitionEdition.findFirst({
      where: { competition: { code: patch.competitionCode }, name: patch.name },
      select: { host: true, quantity: true, externalUrl: true }
    });
    if (edition) {
      patch.host = edition.host;
      patch.quantity = edition.quantity;
      patch.externalUrl = edition.externalUrl ?? patch.externalUrl;
    }
  }
  await runCompetitionPatchSeed({
    prisma,
    confederations: CONFEDERATION_SEEDS,
    countries: pickSeedCountries(['阿根廷', '巴西', '哥伦比亚']),
    clubs,
    patches,
    expected: { editions: 28, standings: 28 },
    completedMessage: '南美足联杯四家新增球队及库内其他赛事28条荣誉补录完成。'
  });
}

void runSeed(prisma, main);
