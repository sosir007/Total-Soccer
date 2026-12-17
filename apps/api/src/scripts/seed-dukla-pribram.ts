import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import {
  buildMitropaCupStandings,
  MITROPA_CUP_RESULTS
} from './data/competition-results/club/confederation/mitropa-cup.js';
import {
  CZECH_CUP_METADATA,
  CZECH_CUP_PATCHES
} from './data/competition-results/club/domestic/czech-cup.js';
import { MANUAL_CLUB_SEEDS } from './data/manual-club-seeds.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const profiles = ['5640780', '131288'].map(
  (uid) => MANUAL_CLUB_SEEDS.find((club) => club.uid === uid)!
);
const cup = CZECH_CUP_PATCHES.find((row) => row.name === '1996-97')!;
const mitropa = MITROPA_CUP_RESULTS.find((row) => row.name === '1955')!;
const targets = [
  {
    code: 'CZECH_CUP',
    season: cup.name!,
    row: cup.standings.find((row) => row.placement === 'RUNNER_UP')!
  },
  {
    code: 'MITROPA_CUP',
    season: mitropa.name,
    row: buildMitropaCupStandings(mitropa).find((row) => row.placement === 'RUNNER_UP')!
  }
];

async function main() {
  await prisma.$transaction(
    async (tx) => {
      const country = await tx.country.findFirstOrThrow({
        where: { uid: '763', name: '捷克' },
        include: { federationRef: true }
      });
      assert.equal(country.federationRef?.code, 'UEFA');
      const clubs = new Map<string, { id: string; uid: string }>();
      for (const profile of profiles) {
        const matches = await tx.club.findMany({
          where: {
            OR: [{ uid: profile.uid }, { name: profile.name }, { externalUrl: profile.externalUrl }]
          }
        });
        assert.ok(matches.length <= 1, `${profile.name}存在重复或UID冲突`);
        const existing = matches[0];
        if (existing) {
          assert.equal(existing.uid, profile.uid);
          assert.equal(existing.name, profile.name);
          assert.equal(existing.countryId, country.id);
          clubs.set(profile.name, existing);
        } else {
          assert.ok(!verifyOnly, `尚未录入${profile.name}`);
        }
      }
      const editions = await tx.competitionEdition.findMany({
        where: {
          OR: targets.map((target) => ({
            competition: { code: target.code },
            name: target.season
          }))
        },
        include: { competition: true, standings: true }
      });
      assert.equal(editions.length, 2, '只补已有赛事届次，不建立缺失赛事');
      for (const target of targets) {
        const edition = editions.find(
          (row) => row.competition.code === target.code && row.name === target.season
        )!;
        assert.equal(edition.standingMode, 'FINAL_ONLY');
        const runners = edition.standings.filter((row) => row.placement === 'RUNNER_UP');
        assert.ok(runners.length <= 1, `${target.code}存在重复亚军`);
        for (const runner of runners) {
          assert.equal(runner.clubId, clubs.get(target.row.clubName!)?.id, '亚军已归其他球队');
          assert.equal(runner.countryId, null);
          assert.equal(runner.standingOrder, target.row.standingOrder ?? 0);
        }
      }
      if (validateOnly) {
        console.log('预检通过：两家俱乐部UID无冲突，仅补1996-97捷克杯及1955米特罗帕杯亚军。');
        return;
      }
      const before = {
        clubs: await tx.club.count(),
        competitions: await tx.competition.count(),
        editions: await tx.competitionEdition.count(),
        standings: await tx.competitionStanding.findMany({ orderBy: { id: 'asc' } }),
        playerHonors: await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } })
      };
      const missingClubs = profiles.length - clubs.size;
      const missingStandings = targets.filter((target) => {
        const edition = editions.find((row) => row.competition.code === target.code)!;
        return !edition.standings.some((row) => row.placement === 'RUNNER_UP');
      }).length;
      if (!verifyOnly) {
        for (const profile of profiles) {
          if (clubs.has(profile.name)) continue;
          const created = await tx.club.create({
            data: {
              importKey: `manual-club:${profile.uid}`,
              uid: profile.uid,
              name: profile.name,
              englishName: profile.englishName,
              shortName: profile.shortName,
              formerName: profile.formerName,
              alias: profile.alias,
              externalUrl: profile.externalUrl,
              remark: profile.remark,
              exists: true,
              visibleInCatalog: false,
              countryId: country.id,
              countryUid: country.uid,
              country: country.name,
              federationId: country.federationRef!.id,
              federation: country.federationRef!.name
            }
          });
          clubs.set(profile.name, created);
        }
        for (const target of targets) {
          const edition = editions.find((row) => row.competition.code === target.code)!;
          if (!edition.standings.some((row) => row.placement === 'RUNNER_UP')) {
            await tx.competitionStanding.create({
              data: {
                editionId: edition.id,
                placement: 'RUNNER_UP',
                standingOrder: target.row.standingOrder ?? 0,
                clubId: clubs.get(target.row.clubName!)!.id,
                remark: target.row.remark
              }
            });
          }
          if (target.code === 'CZECH_CUP') {
            await tx.competitionEdition.update({
              where: { id: edition.id },
              data: { remark: cup.remark }
            });
            await tx.competition.update({
              where: { id: edition.competitionId },
              data: { dataRemark: CZECH_CUP_METADATA.notes!.join(' ') }
            });
          }
        }
      }
      for (const target of targets) {
        const rows = await tx.competitionStanding.findMany({
          where: {
            edition: { competition: { code: target.code }, name: target.season },
            placement: 'RUNNER_UP'
          },
          include: { club: true }
        });
        assert.equal(rows.length, 1);
        assert.equal(rows[0].club?.name, target.row.clubName);
        assert.equal(rows[0].club?.uid, clubs.get(target.row.clubName!)!.uid);
        assert.equal(rows[0].remark, target.row.remark);
      }
      assert.equal(await tx.club.count(), before.clubs + (!verifyOnly ? missingClubs : 0));
      assert.equal(await tx.competition.count(), before.competitions);
      assert.equal(await tx.competitionEdition.count(), before.editions);
      assert.equal(
        await tx.competitionStanding.count(),
        before.standings.length + (!verifyOnly ? missingStandings : 0)
      );
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: { id: { in: before.standings.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        before.standings,
        '不得改动任何已有名次或ID'
      );
      assert.deepEqual(
        await tx.playerTeamHonor.findMany({ orderBy: { id: 'asc' } }),
        before.playerHonors,
        '不得新增或修改球员奖杯关联'
      );
      console.log(
        '回读通过：杜克拉5640780、普日布拉姆131288；两条亚军各归其队，无重复，既有名次和球员奖杯关联保持不变。'
      );
    },
    { timeout: 60000 }
  );
}

void runSeed(prisma, main);
