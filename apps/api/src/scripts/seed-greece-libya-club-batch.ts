import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import type { PrismaService } from '../database/prisma.service.js';
import {
  GREECE_EXPANSION_CLUB_SEEDS,
  LIBYA_EXPANSION_CLUB_SEEDS
} from './data/greece-libya-club-seeds.js';
import { GREECE_LIBYA_HONOR_BATCHES as batches } from './data/greece-libya-honor-batches.js';

const prisma = new PrismaClient();
const clubSeeds = [...GREECE_EXPANSION_CLUB_SEEDS, ...LIBYA_EXPANSION_CLUB_SEEDS];
const names = clubSeeds.map((club) => club.name);
const uids = clubSeeds.map((club) => club.uid);
const codes = batches.map((batch) => batch.code);
const ordered = { orderBy: { id: 'asc' as const } };
const round = (value: number) => Math.round(value * 100) / 100;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const omit = (row: object, fields: string[]) =>
  Object.fromEntries(Object.entries(row).filter(([key]) => !fields.includes(key)));
const profile = (batch: (typeof batches)[number]) => ({
  dataComplete: batch.dataComplete,
  dataRemark: batch.metadata.notes!.join(' '),
  dataUpdatedAt: new Date(`${batch.metadata.lastVerifiedAt}T00:00:00Z`)
});

async function preflight(db: Prisma.TransactionClient) {
  assert.equal(clubSeeds.length, 25);
  assert.equal(new Set(uids).size, 25);
  const countries = await db.country.findMany({
    where: { uid: { in: ['772', '28'] } },
    include: { federationRef: true },
    ...ordered
  });
  assert.equal(countries.length, 2);
  for (const [uid, name, federation] of [
    ['772', '希腊', 'UEFA'],
    ['28', '利比亚', 'CAF']
  ]) {
    const country = countries.find((row) => row.uid === uid);
    assert.equal(country?.name, name);
    assert.equal(country?.federationRef?.code, federation);
  }
  const existingClubs = [];
  for (const seed of clubSeeds) {
    const aliases =
      seed.alias
        ?.split(/[、/]/)
        .map((name) => name.trim())
        .filter(Boolean) ?? [];
    const matches = await db.club.findMany({
      where: {
        OR: [
          { uid: seed.uid },
          { importKey: `manual-club:${seed.uid}` },
          { name: { in: [seed.name, ...aliases] } },
          { englishName: { equals: seed.englishName!, mode: 'insensitive' } },
          { externalUrl: seed.externalUrl! }
        ]
      },
      ...ordered
    });
    assert.ok(matches.length <= 1, `${seed.name}存在重复或UID冲突`);
    if (!matches.length) continue;
    const club = matches[0];
    const country = countries.find((row) => row.name === seed.countryName)!;
    for (const field of ['uid', 'name', 'englishName', 'externalUrl'] as const)
      assert.equal(club[field], seed[field], `${seed.name} ${field}`);
    assert.equal(club.alias, seed.alias ?? null);
    assert.equal(club.shortName, seed.shortName ?? null);
    assert.equal(club.countryId, country.id);
    assert.equal(club.countryUid, country.uid);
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
  assert.equal(competitions.length, 8, '只补库内已有赛事');
  let newHonors = 0;
  for (const batch of batches) {
    const competition = competitions.find((row) => row.code === batch.code)!;
    assert.equal(competition.targetType, 'CLUB');
    assert.equal(competition.includeInStats, true);
    assert.equal(competition.editions.length, batch.expected.editions, '不新增届次');
    assert.equal(batch.patches.flatMap((row) => row.standings).length, batch.expected.standings);
    assert.equal(
      competition.countryId,
      countries.find((row) => row.name === batch.countryName)?.id ?? null
    );
    let missing = 0;
    for (const source of batch.patches) {
      const edition = competition.editions.find((row) => row.name === source.name);
      assert.ok(edition, `缺少已有届次：${batch.code} ${source.name}`);
      for (const field of [
        'year',
        'season',
        'quantity',
        'includeInStats',
        'championShare',
        'championGroupKey',
        'standingMode'
      ] as const)
        assert.equal(
          edition[field],
          source[field] ?? (field === 'includeInStats' ? true : null),
          `${batch.code} ${source.name} ${field}`
        );
      const keys = edition.standings.map((row) => `${row.placement}:${row.standingOrder}`);
      assert.equal(new Set(keys).size, keys.length, '不允许重复名次');
      for (const row of edition.standings) {
        const wanted = source.standings.find(
          (s) => s.placement === row.placement && s.clubName === row.club?.name
        );
        assert.ok(wanted, `${batch.code} ${source.name}既有名次冲突`);
        assert.equal(row.standingOrder, wanted.standingOrder ?? 0);
        assert.equal(row.countryId, null);
        assert.equal(row.remark, wanted.remark ?? null, `${batch.code} ${source.name}既有名次备注`);
      }
      for (const row of source.standings) {
        if (
          edition.standings.some(
            (s) => s.placement === row.placement && s.club?.name === row.clubName
          )
        )
          continue;
        assert.ok(names.includes(row.clubName!), `不应新增其他球队荣誉：${row.clubName}`);
        assert.ok(!edition.standings.some((s) => s.placement === row.placement), '名次已被占用');
        missing++;
      }
    }
    assert.ok(missing <= batch.newHonors);
    newHonors += missing;
  }
  return { countries, existingClubs, competitions, newClubs: 25 - existingClubs.length, newHonors };
}

// The transaction may only create target clubs/standings and refresh the named source notes.
async function protectedData(db: Prisma.TransactionClient) {
  const [clubs, competitions, editions, standings, ...rest] = await Promise.all([
    db.club.findMany({ ...ordered, where: { uid: { notIn: uids } } }),
    db.competition.findMany(ordered),
    db.competitionEdition.findMany({
      ...ordered,
      include: { competition: { select: { code: true } } }
    }),
    db.competitionStanding.findMany({
      ...ordered,
      where: {
        NOT: { club: { uid: { in: uids } }, edition: { competition: { code: { in: codes } } } }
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
  assert.equal(plan.newHonors, 0);
  for (const batch of batches) {
    const competition = plan.competitions.find((row) => row.code === batch.code)!;
    assert.equal(
      competition.editions.flatMap((row) => row.standings).length,
      batch.expected.standings
    );
    for (const key of Object.keys(profile(batch)) as Array<keyof ReturnType<typeof profile>>)
      assert.deepEqual(competition[key], profile(batch)[key]);
    for (const source of batch.patches)
      assert.equal(
        competition.editions.find((row) => row.name === source.name)!.remark,
        source.remark
      );
  }
  const catalog = new CatalogStatsService(db as PrismaService);
  const service = new ClubsService(db as PrismaService, catalog);
  const standingEditions = new Map(
    plan.competitions.flatMap((competition) =>
      competition.editions.flatMap((edition) =>
        edition.standings.map(
          (standing) => [standing.id, { code: competition.code, edition }] as const
        )
      )
    )
  );
  const report = [];
  for (const seed of clubSeeds) {
    const club = plan.existingClubs.find((row) => row.uid === seed.uid)!;
    assert.equal(club.exists, true);
    assert.equal(club.visibleInCatalog, false);
    const detail = await service.findOne(club.id);
    const actual = detail.honorGroups
      .flatMap((group) =>
        Object.entries(group.placements).flatMap(([placement, rows]) =>
          rows.map((row) => {
            const source = standingEditions.get(row.id);
            assert.ok(source, `${seed.name}详情出现未知名次ID`);
            assert.equal(source.code, group.competition.code);
            assert.equal(
              row.label,
              source.edition.season ??
                (source.edition.year ? `${source.edition.year}年` : source.edition.name)
            );
            return `${group.competition.code}:${source.edition.name}:${placement}`;
          })
        )
      )
      .sort();
    const wanted = batches
      .flatMap((batch) =>
        batch.patches.flatMap((e) =>
          e.standings
            .filter((s) => s.clubName === seed.name)
            .map((s) => `${batch.code}:${e.name}:${s.placement}`)
        )
      )
      .sort();
    assert.deepEqual(actual, wanted, `${seed.name}荣誉逐届比对`);
    const score = round(batches.reduce((sum, batch) => sum + (batch.scores[seed.name] ?? 0), 0));
    assert.equal(detail.honorScore, score, `${seed.name}实际计分`);
    for (const key of [
      'honorScore',
      'baseHonorScore',
      'bonusHonorScore',
      'trophyCount',
      'championCount'
    ] as const)
      assert.equal(club[key], detail[key], `${seed.name}缓存${key}`);
    assert.equal(detail.championCount, wanted.filter((row) => row.endsWith(':CHAMPION')).length);
    assert.equal(detail.trophyCount, wanted.length);
    assert.equal(await db.playerTeamHonor.count({ where: { standing: { clubId: club.id } } }), 0);
    report.push({
      uid: club.uid,
      name: club.name,
      honors: actual.length,
      champions: detail.championCount,
      score
    });
  }
  assert.equal(
    report.reduce((sum, row) => sum + row.honors, 0),
    270
  );
  assert.equal(round(report.reduce((sum, row) => sum + row.score, 0)), 348.39);
  return report;
}

async function main() {
  const args = process.argv.slice(2).filter((arg) => arg !== '--');
  assert.ok(
    args.length <= 1 &&
      args.every((arg) => ['--apply', '--verify-only', '--validate-only'].includes(arg))
  );
  const plan = await preflight(prisma);
  if (args.includes('--verify-only') || (!plan.newClubs && !plan.newHonors)) {
    console.log(JSON.stringify({ verified: await verify(prisma), writes: 0 }, null, 2));
    return;
  }
  console.log(
    JSON.stringify({ newClubs: plan.newClubs, newHonors: plan.newHonors, competitions: codes })
  );
  if (!args.includes('--apply')) return;
  const snapshot = `/private/tmp/greece-libya-club-batch-before-${Date.now()}.json`;
  await writeFile(snapshot, JSON.stringify(plan, null, 2), { mode: 0o600 });
  const report = await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await preflight(tx)), digest(plan), '预检后数据变化');
      const protectedBefore = await protectedData(tx);
      const oldStandings = plan.competitions.flatMap((c) =>
        c.editions.flatMap((e) => e.standings.map((s) => omit(s, ['club'])))
      );
      for (const seed of clubSeeds) {
        if (plan.existingClubs.some((club) => club.uid === seed.uid)) continue;
        const country = plan.countries.find((row) => row.name === seed.countryName)!;
        await tx.club.create({
          data: {
            importKey: `manual-club:${seed.uid}`,
            uid: seed.uid,
            name: seed.name,
            englishName: seed.englishName,
            shortName: seed.shortName ?? null,
            alias: seed.alias ?? null,
            externalUrl: seed.externalUrl,
            exists: true,
            visibleInCatalog: false,
            countryId: country.id,
            countryUid: country.uid,
            country: country.name,
            federationId: country.federationId,
            federation: country.federationRef!.name,
            baseHonorScore: 0,
            bonusHonorScore: 0,
            honorScore: 0,
            championCount: 0,
            trophyCount: 0
          }
        });
      }
      const targets = await tx.club.findMany({ where: { uid: { in: uids } }, ...ordered });
      for (const batch of batches) {
        const competition = plan.competitions.find((row) => row.code === batch.code)!;
        for (const source of batch.patches) {
          const edition = competition.editions.find((row) => row.name === source.name)!;
          for (const row of source.standings.filter((standing) =>
            names.includes(standing.clubName!)
          )) {
            if (
              edition.standings.some(
                (standing) =>
                  standing.placement === row.placement && standing.club?.name === row.clubName
              )
            )
              continue;
            const club = targets.find((target) => target.name === row.clubName)!;
            await tx.competitionStanding.create({
              data: {
                editionId: edition.id,
                clubId: club.id,
                placement: row.placement,
                standingOrder: row.standingOrder ?? 0,
                remark: row.remark
              }
            });
          }
          if (edition.remark !== source.remark)
            await tx.competitionEdition.update({
              where: { id: edition.id },
              data: { remark: source.remark }
            });
        }
        await tx.competition.update({ where: { code: batch.code }, data: profile(batch) });
      }
      const catalog = new CatalogStatsService(tx as PrismaService);
      const service = new ClubsService(tx as PrismaService, catalog);
      const ids = targets.map((club) => club.id);
      const [summaries, counts] = await Promise.all([
        service['getClubHonorSummaryStats'](ids),
        catalog.getClubStandingStats(ids)
      ]);
      for (const club of targets) {
        const score = summaries.get(club.id)!;
        const count = counts.get(club.id)!;
        await tx.club.update({
          where: { id: club.id },
          data: { ...score, trophyCount: count.trophyCount, championCount: count.championCount }
        });
      }
      const currentOld = await tx.competitionStanding.findMany({
        where: { id: { in: oldStandings.map((row) => row.id as string) } }
      });
      assert.equal(
        digest(currentOld.sort((a, b) => a.id.localeCompare(b.id))),
        digest(oldStandings.sort((a, b) => String(a.id).localeCompare(String(b.id)))),
        '原名次ID或字段变化'
      );
      const result = await verify(tx);
      assert.equal(await protectedData(tx), protectedBefore, '范围外数据变化，事务回滚');
      return result;
    },
    { isolationLevel: 'Serializable', timeout: 240000 }
  );
  console.log(
    JSON.stringify(
      {
        snapshot,
        createdClubs: plan.newClubs,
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
