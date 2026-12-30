import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import type { PrismaService } from '../database/prisma.service.js';
import {
  CHILE_BOSNIA_CLUB_SEEDS as seeds,
  type ChileBosniaClubSeed
} from './data/chile-bosnia-club-seeds.js';
import { CHILE_BOSNIA_HONOR_BATCHES as batches } from './data/chile-bosnia-honor-batches.js';

const prisma = new PrismaClient();
const args = process.argv.slice(2).filter((arg) => arg !== '--');
assert.ok(
  args.length <= 1 &&
    args.every((arg) => ['--apply', '--validate-only', '--verify-only'].includes(arg)),
  '未知参数'
);
const codes = batches.map((batch) => batch.code);
const names = seeds.map((club) => club.name);
const ordered = { orderBy: { id: 'asc' as const } };
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const omit = (row: object, fields: string[]) =>
  Object.fromEntries(Object.entries(row).filter(([key]) => !fields.includes(key)));
const asCountry = (name: string) => (name === '智利' ? '1652' : '759');

async function preflight(db: Prisma.TransactionClient) {
  assert.equal(seeds.length, 32);
  assert.equal(new Set(seeds.map((club) => club.uid)).size, 32);
  const countries = await db.country.findMany({
    where: { uid: { in: ['1652', '759'] } },
    include: { federationRef: true },
    ...ordered
  });
  assert.equal(countries.length, 2);
  const existingClubs = [];
  for (const seed of seeds) {
    const country = countries.find((row) => row.uid === asCountry(seed.countryName))!;
    assert.equal(country.name, seed.countryName);
    assert.equal(country.federationRef?.code, seed.confederationCode);
    const aliases =
      seed.alias
        ?.split(/[、/]/)
        .map((row) => row.trim())
        .filter(Boolean) ?? [];
    const matches = await db.club.findMany({
      where: {
        OR: [
          { uid: seed.uid },
          { externalUrl: seed.externalUrl! },
          {
            countryId: country.id,
            OR: [
              { name: { in: [seed.name, ...aliases, ...seed.sourceNames] } },
              { englishName: { equals: seed.englishName!, mode: 'insensitive' } },
              ...(seed.oldUid ? [{ uid: seed.oldUid }] : [])
            ]
          }
        ]
      },
      ...ordered
    });
    assert.ok(matches.length <= 1, `${seed.name}有重复实体或UID冲突`);
    if (!matches.length) continue;
    const club = matches[0];
    assert.equal(club.name, seed.name);
    assert.ok([seed.uid, seed.oldUid].includes(club.uid), `${seed.name}原UID与计划冲突`);
    assert.equal(club.countryId, country.id);
    assert.equal(club.federationId, country.federationId);
    existingClubs.push(club);
  }
  const competitions = await db.competition.findMany({
    where: { code: { in: codes } },
    ...ordered,
    include: {
      editions: { ...ordered, include: { standings: { ...ordered, include: { club: true } } } }
    }
  });
  assert.equal(competitions.length, batches.length, '只补已有赛事');
  let newHonors = 0;
  for (const batch of batches) {
    const competition = competitions.find((row) => row.code === batch.code)!;
    assert.equal(competition.targetType, 'CLUB');
    assert.equal(
      competition.editions.length,
      batch.patches.length,
      `${batch.code}不得新增或丢失届次`
    );
    for (const source of batch.patches) {
      const edition = competition.editions.find((row) => row.name === source.name);
      assert.ok(edition, `${batch.code} ${source.name}缺少既有届次`);
      assert.equal(edition.year, source.year ?? null);
      assert.equal(edition.season, source.season ?? null);
      const keys = source.standings.map((row) => `${row.placement}:${row.standingOrder ?? 0}`);
      assert.equal(new Set(keys).size, keys.length, `${batch.code} ${source.name}来源名次重复`);
      for (const stored of edition.standings) {
        if (!names.includes(stored.club?.name ?? '')) continue;
        const wanted = source.standings.find(
          (row) => row.clubName === stored.club?.name && row.placement === stored.placement
        );
        assert.ok(wanted, `${batch.code} ${source.name}既有${stored.club?.name}名次与源数据冲突`);
        assert.equal(stored.standingOrder, wanted.standingOrder ?? 0);
        assert.equal(stored.countryId, null);
      }
      for (const row of source.standings) {
        if (!names.includes(row.clubName ?? '')) continue;
        if (
          edition.standings.some(
            (stored) => stored.club?.name === row.clubName && stored.placement === row.placement
          )
        )
          continue;
        assert.ok(
          !edition.standings.some(
            (stored) =>
              stored.placement === row.placement &&
              stored.standingOrder === (row.standingOrder ?? 0)
          ),
          `${batch.code} ${source.name}名次被占用`
        );
        newHonors++;
      }
    }
  }
  return {
    countries,
    existingClubs,
    competitions,
    newClubs: seeds.length - existingClubs.length,
    uidUpdates: existingClubs.filter(
      (club) => club.uid !== seeds.find((seed) => seed.name === club.name)!.uid
    ).length,
    newHonors
  };
}

function desiredProfile(
  seed: ChileBosniaClubSeed,
  existing?: { importKey: string; remark: string | null; visibleInCatalog: boolean }
) {
  return {
    uid: seed.uid,
    name: seed.name,
    englishName: seed.englishName ?? null,
    alias: seed.alias ?? null,
    shortName: seed.shortName ?? null,
    formerName: seed.formerName ?? null,
    externalUrl: seed.externalUrl ?? null,
    exists: seed.exists ?? true,
    visibleInCatalog: existing?.visibleInCatalog ?? false,
    remark: seed.remark ?? existing?.remark ?? null
  };
}

// Every existing relation and standing ID is preserved; only source notes and target profiles/caches may change.
async function protectedData(db: Prisma.TransactionClient, targetIds: string[]) {
  const [clubs, competitions, editions, standings, ...rest] = await Promise.all([
    db.club.findMany({ ...ordered, where: { id: { notIn: targetIds } } }),
    db.competition.findMany(ordered),
    db.competitionEdition.findMany({
      ...ordered,
      include: { competition: { select: { code: true } } }
    }),
    db.competitionStanding.findMany({
      ...ordered,
      where: {
        NOT: { clubId: { in: targetIds }, edition: { competition: { code: { in: codes } } } }
      }
    }),
    db.country.findMany(ordered),
    db.confederation.findMany(ordered),
    db.player.findMany(ordered),
    db.playerCareer.findMany(ordered),
    db.playerTeamHonor.findMany(ordered),
    db.playerHonor.findMany(ordered),
    db.clubHonor.findMany(ordered),
    db.awardRecipient.findMany(ordered),
    db.clubSeasonLink.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } })
  ]);
  return digest({
    clubs,
    competitions: competitions.map((row) =>
      codes.includes(row.code)
        ? omit(row, ['dataComplete', 'dataRemark', 'dataUpdatedAt', 'updatedAt'])
        : row
    ),
    editions: editions.map((row) =>
      codes.includes(row.competition.code) ? omit(row, ['remark', 'updatedAt']) : row
    ),
    standings,
    rest
  });
}

async function verify(db: Prisma.TransactionClient) {
  const plan = await preflight(db);
  assert.equal(plan.newClubs, 0);
  assert.equal(plan.uidUpdates, 0);
  assert.equal(plan.newHonors, 0);
  const catalog = new CatalogStatsService(db as PrismaService);
  const service = new ClubsService(db as PrismaService, catalog);
  const ids = plan.existingClubs.map((row) => row.id);
  const summaries = await service['getClubHonorSummaryStats'](ids);
  const report = [];
  for (const seed of seeds) {
    const club = plan.existingClubs.find((row) => row.name === seed.name)!;
    for (const [field, value] of Object.entries(desiredProfile(seed, club)))
      assert.deepEqual(club[field as keyof typeof club], value, `${seed.name} ${field}`);
    const detail = await service.findOne(club.id);
    const actual = detail.honorGroups
      .flatMap((group) =>
        Object.entries(group.placements).flatMap(([placement, rows]) =>
          rows.map((row) => `${group.competition.code}:${row.id}:${placement}`)
        )
      )
      .sort();
    const stored = await db.competitionStanding.findMany({
      where: { clubId: club.id },
      include: { edition: { include: { competition: true } } }
    });
    const wanted = stored
      .filter((row) => row.edition.includeInStats && row.edition.competition.includeInStats)
      .map((row) => `${row.edition.competition.code}:${row.id}:${row.placement}`)
      .sort();
    assert.deepEqual(actual, wanted, `${seed.name}球队详情名次`);
    const score = summaries.get(club.id)!;
    for (const field of ['baseHonorScore', 'bonusHonorScore', 'honorScore'] as const)
      assert.equal(club[field], score[field], `${seed.name}缓存${field}`);
    assert.equal(club.championCount, wanted.filter((row) => row.endsWith(':CHAMPION')).length);
    assert.equal(club.trophyCount, wanted.length);
    report.push({
      name: club.name,
      uid: club.uid,
      id: club.id,
      honors: wanted.length,
      champions: club.championCount,
      score: club.honorScore
    });
  }
  return report;
}

async function main() {
  const plan = await preflight(prisma);
  if (args.includes('--verify-only')) {
    console.log(JSON.stringify({ verified: await verify(prisma), writes: 0 }, null, 2));
    return;
  }
  console.log(
    JSON.stringify({
      newClubs: plan.newClubs,
      uidUpdates: plan.uidUpdates,
      newHonors: plan.newHonors,
      competitions: codes
    })
  );
  if (!args.includes('--apply')) return;
  if (!plan.newClubs && !plan.uidUpdates && !plan.newHonors) {
    console.log(JSON.stringify({ verified: await verify(prisma), writes: 0 }, null, 2));
    return;
  }
  const snapshot = `/private/tmp/chile-bosnia-club-batch-before-${Date.now()}.json`;
  await writeFile(snapshot, JSON.stringify(plan, null, 2), { mode: 0o600 });
  const report = await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await preflight(tx)), digest(plan), '预检后数据库变化');
      const protectedBefore = await protectedData(
        tx,
        plan.existingClubs.map((row) => row.id)
      );
      const oldStandings = plan.competitions.flatMap((competition) =>
        competition.editions.flatMap((edition) =>
          edition.standings.map((standing) => omit(standing, ['club']))
        )
      );
      for (const seed of seeds) {
        const old = plan.existingClubs.find((row) => row.name === seed.name);
        const country = plan.countries.find((row) => row.name === seed.countryName)!;
        const data = {
          ...desiredProfile(seed, old),
          countryId: country.id,
          countryUid: country.uid,
          country: country.name,
          federationId: country.federationId,
          federation: country.federationRef!.name
        };
        if (old) {
          // No linked players currently use these seven temporary club UIDs.
          assert.equal(await tx.player.count({ where: { clubId: old.id } }), 0);
          await tx.club.update({ where: { id: old.id }, data });
        } else {
          await tx.club.create({
            data: {
              ...data,
              importKey: seed.importKey ?? `manual-club:${seed.uid}`,
              baseHonorScore: 0,
              bonusHonorScore: 0,
              honorScore: 0,
              championCount: 0,
              trophyCount: 0
            }
          });
        }
      }
      const targets = await tx.club.findMany({
        where: { uid: { in: seeds.map((club) => club.uid) } },
        ...ordered
      });
      assert.equal(targets.length, 32);
      for (const batch of batches) {
        const competition = plan.competitions.find((row) => row.code === batch.code)!;
        let competitionAdded = 0;
        for (const source of batch.patches) {
          const edition = competition.editions.find((row) => row.name === source.name)!;
          const additions = [];
          for (const row of source.standings.filter((standing) =>
            names.includes(standing.clubName!)
          )) {
            if (
              edition.standings.some(
                (standing) =>
                  standing.club?.name === row.clubName && standing.placement === row.placement
              )
            )
              continue;
            await tx.competitionStanding.create({
              data: {
                editionId: edition.id,
                clubId: targets.find((club) => club.name === row.clubName)!.id,
                placement: row.placement,
                standingOrder: row.standingOrder ?? 0,
                remark: row.remark ?? null
              }
            });
            const placement = {
              CHAMPION: '冠军',
              RUNNER_UP: '亚军',
              THIRD_PLACE: '季军',
              FOURTH_PLACE: '殿军',
              SEMI_FINALIST: '四强'
            }[row.placement];
            additions.push(`${placement}${row.clubName}`);
          }
          if (additions.length) {
            // Preserve earlier corrections for unrelated teams instead of replacing the whole source note.
            const update = `本批补录：${additions.join('、')}。原备注中这些球队的库外或留空状态已更新，以当前名次为准。`;
            await tx.competitionEdition.update({
              where: { id: edition.id },
              data: { remark: [edition.remark, update].filter(Boolean).join(' ') }
            });
            competitionAdded += additions.length;
          }
        }
        if (competitionAdded) {
          const update = `智利及波黑32队补录批次：本赛事新增${competitionAdded}条指定球队荣誉，保留原有记录及计分规则。下文原批次的球队数量和库外状态以当前结构化数据为准。`;
          await tx.competition.update({
            where: { id: competition.id },
            data: {
              dataComplete: competition.dataComplete || batch.dataComplete,
              dataRemark: [update, competition.dataRemark].filter(Boolean).join(' '),
              dataUpdatedAt: new Date()
            }
          });
        }
      }
      const service = new ClubsService(
        tx as PrismaService,
        new CatalogStatsService(tx as PrismaService)
      );
      const ids = targets.map((row) => row.id);
      const [summaries, counts] = await Promise.all([
        service['getClubHonorSummaryStats'](ids),
        new CatalogStatsService(tx as PrismaService).getClubStandingStats(ids)
      ]);
      for (const club of targets) {
        const score = summaries.get(club.id) ?? {
          baseHonorScore: 0,
          bonusHonorScore: 0,
          honorScore: 0
        };
        const count = counts.get(club.id);
        await tx.club.update({
          where: { id: club.id },
          data: {
            ...score,
            championCount: count?.championCount ?? 0,
            trophyCount: count?.trophyCount ?? 0
          }
        });
      }
      const oldCurrent = await tx.competitionStanding.findMany({
        where: { id: { in: oldStandings.map((row) => row.id as string) } },
        ...ordered
      });
      assert.equal(
        digest(oldCurrent),
        digest(oldStandings.sort((a, b) => String(a.id).localeCompare(String(b.id)))),
        '原有荣誉ID及字段变化'
      );
      assert.equal(await protectedData(tx, ids), protectedBefore, '范围外数据变化');
      return verify(tx);
    },
    { isolationLevel: 'Serializable', timeout: 240000 }
  );
  console.log(
    JSON.stringify(
      {
        snapshot,
        createdClubs: plan.newClubs,
        replacedTemporaryUids: plan.uidUpdates,
        createdHonors: plan.newHonors,
        protectedDataUnchanged: true,
        verified: report
      },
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
