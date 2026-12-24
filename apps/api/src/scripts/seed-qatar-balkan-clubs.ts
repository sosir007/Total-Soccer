import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Club, type Prisma } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import type { PrismaService } from '../database/prisma.service.js';
import {
  QATAR_BALKAN_CLUB_SEEDS as definitions,
  QATAR_BALKAN_UID_UPDATES as updates
} from './data/qatar-balkan-club-seeds.js';
import { QATAR_BALKAN_CLUB_HONORS as honors } from './data/qatar-balkan-club-honors.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const apply = process.argv.includes('--apply');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(apply && verifyOnly), '--apply与--verify-only不能同时使用');
const ordered = { orderBy: { id: 'asc' as const } };
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const labels = { CHAMPION: '冠军', RUNNER_UP: '亚军', THIRD_PLACE: '季军' } as const;
const cacheKeys = [
  'baseHonorScore',
  'bonusHonorScore',
  'honorScore',
  'trophyCount',
  'championCount'
];
const importKey = (row: (typeof definitions)[number]) => row.importKey ?? `manual-club:${row.uid}`;
const verifiedAt = new Date('2026-12-18T00:00:00Z');
const competitionNote = (code: string) =>
  `2026-12-18补录：本批新增球队已关联${honors.filter((row) => row[0] === code).length}条已核实名次；早期范围描述为补录前状态，当前关联以名次列表为准。`;

function supplementRemark(remark: string | null, row: (typeof honors)[number]) {
  const [, , placement, clubName, sourceName] = row;
  const label = labels[placement];
  const note = `补录关联：${clubName}（${sourceName}）${label}。`;
  const cleaned = (remark ?? '')
    .replaceAll(`${sourceName}（球队未入库）`, `${clubName}（${sourceName}）`)
    .replaceAll(`库外${label}留空：${sourceName}。`, '')
    .replace(/库外(?:或B队)?名次留空：([^。]+)。/g, (original, list: string) => {
      const remaining = list.split('、').filter((item) => item.trim() !== `${label}${sourceName}`);
      return remaining.length ? original.replace(list, remaining.join('、')) : '';
    });
  return cleaned.includes(note) ? cleaned : [cleaned.trim(), note].filter(Boolean).join(' ');
}

async function preflight(db: Prisma.TransactionClient) {
  assert.equal(definitions.length, 20);
  assert.equal(updates.length, 6);
  assert.equal(honors.length, 240);
  assert.equal(
    new Set(honors.map(([code, season, placement]) => `${code}/${season}/${placement}`)).size,
    honors.length
  );
  const countries = await db.country.findMany({
    where: {
      name: { in: [...new Set([...definitions, ...updates].map((row) => row.countryName))] }
    },
    include: { federationRef: true }
  });
  const countryMap = new Map(countries.map((row) => [row.name, row]));
  assert.equal(countryMap.size, 5);
  const newClubs: Array<{
    definition: (typeof definitions)[number];
    country: (typeof countries)[number];
    existing: Club | undefined;
  }> = [];
  for (const definition of definitions) {
    const country = countryMap.get(definition.countryName)!;
    assert.ok(country && !country.isHistorical);
    assert.equal(country.federationRef?.code, definition.confederationCode);
    const matches = await db.club.findMany({
      where: {
        OR: [
          { uid: definition.uid },
          { name: definition.name },
          { importKey: importKey(definition) },
          { externalUrl: definition.externalUrl }
        ]
      }
    });
    assert.ok(matches.length <= 1, `${definition.name} UID、名称或来源实体冲突`);
    const existing = matches[0];
    if (existing) {
      assert.equal(existing.uid, definition.uid);
      assert.equal(existing.name, definition.name);
      assert.equal(existing.countryId, country.id);
      assert.equal(existing.federationId, country.federationId);
    }
    newClubs.push({ definition, country, existing });
  }
  const changedClubs = [];
  for (const update of updates) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: update.uid }, { uid: update.oldUid }, { name: update.name }] }
    });
    assert.equal(matches.length, 1, `${update.name}原UID或新UID冲突`);
    const existing = matches[0];
    assert.equal(existing.name, update.name);
    assert.ok(existing.uid === update.oldUid || existing.uid === update.uid);
    assert.equal(existing.countryId, countryMap.get(update.countryName)!.id);
    changedClubs.push({ update, existing });
  }
  const codes = [...new Set(honors.map(([code]) => code))];
  const competitions = await db.competition.findMany({
    where: { code: { in: codes } },
    include: { editions: { ...ordered, include: { standings: ordered } } }
  });
  assert.equal(competitions.length, codes.length, '不创建缺失赛事');
  const prepared = honors.map(([code, season, placement, clubName, sourceName, sourceUrl]) => {
    const competition = competitions.find((row) => row.code === code)!;
    assert.equal(competition.targetType, 'CLUB');
    const edition = competition.editions.find((row) => row.name === season);
    assert.ok(edition, `${code}/${season}缺少已建届次`);
    const target = newClubs.find((row) => row.definition.name === clubName);
    assert.ok(target, `${clubName}不在本批名单`);
    const existing = edition.standings.filter((row) => row.placement === placement);
    assert.ok(existing.length <= 1, `${code}/${season}/${placement}有重复名次`);
    if (existing[0]) {
      assert.equal(
        existing[0].clubId,
        target.existing?.id,
        `${code}/${season}/${placement}已有其他归属`
      );
      assert.equal(existing[0].countryId, null);
      assert.equal(existing[0].standingOrder, 0);
    }
    return {
      code,
      season,
      placement,
      clubName,
      sourceName,
      sourceUrl,
      edition,
      existing: existing[0]
    };
  });
  return { newClubs, changedClubs, prepared, competitions };
}

type Plan = Awaited<ReturnType<typeof preflight>>;

// Hash all existing records that this batch is not authorized to change.
async function protectedData(db: Prisma.TransactionClient, plan: Plan) {
  const newIds = plan.newClubs.flatMap((row) => (row.existing ? [row.existing.id] : []));
  const changedIds = plan.changedClubs.map((row) => row.existing.id);
  const editedEditions = new Set(plan.prepared.map((row) => row.edition.id));
  const editedCompetitions = new Set(plan.competitions.map((row) => row.id));
  const originalStandingIds = (await db.competitionStanding.findMany(ordered))
    .filter(
      (row) =>
        !plan.prepared.some(
          (target) =>
            target.edition.id === row.editionId &&
            target.placement === row.placement &&
            row.id !== target.existing?.id
        )
    )
    .map((row) => row.id);
  const originalClubIds = (await db.club.findMany(ordered))
    .filter((row) => !newIds.includes(row.id))
    .map((row) => row.id);
  const mask = (row: object, keys: string[]) =>
    Object.fromEntries(Object.entries(row).filter(([key]) => !keys.includes(key)));
  const read = async (client: Prisma.TransactionClient) => {
    const [
      clubs,
      players,
      editions,
      standings,
      countries,
      competitions,
      careers,
      teamHonors,
      playerHonors,
      pa,
      clubHonors,
      awards,
      seasonLinks,
      rules
    ] = await Promise.all([
      client.club.findMany({ ...ordered, where: { id: { in: originalClubIds } } }),
      client.player.findMany(ordered),
      client.competitionEdition.findMany(ordered),
      client.competitionStanding.findMany({
        ...ordered,
        where: { id: { in: originalStandingIds } }
      }),
      client.country.findMany(ordered),
      client.competition.findMany(ordered),
      client.playerCareer.findMany(ordered),
      client.playerTeamHonor.findMany(ordered),
      client.playerHonor.findMany(ordered),
      client.playerPaEvaluation.findMany(ordered),
      client.clubHonor.findMany(ordered),
      client.awardRecipient.findMany(ordered),
      client.clubSeasonLink.findMany(ordered),
      client.honorRule.findMany(ordered)
    ]);
    return digest({
      clubs: clubs.map((row) =>
        changedIds.includes(row.id) ? mask(row, ['uid', 'remark', 'updatedAt', ...cacheKeys]) : row
      ),
      players: players.map((row) =>
        row.clubId && changedIds.includes(row.clubId) ? mask(row, ['clubUid', 'updatedAt']) : row
      ),
      editions: editions.map((row) =>
        editedEditions.has(row.id) ? mask(row, ['remark', 'updatedAt']) : row
      ),
      standings,
      countries,
      competitions: competitions.map((row) =>
        editedCompetitions.has(row.id)
          ? mask(row, ['dataRemark', 'dataUpdatedAt', 'updatedAt'])
          : row
      ),
      careers,
      teamHonors,
      playerHonors,
      pa,
      clubHonors,
      awards,
      seasonLinks,
      rules
    });
  };
  return { before: await read(db), read };
}

async function caches(db: Prisma.TransactionClient, ids: string[], write: boolean) {
  const client = db as PrismaService;
  const statsService = new CatalogStatsService(client);
  const scores = await new ClubsService(client, statsService)['getClubHonorSummaryStats'](ids);
  const stats = await statsService.getClubStandingStats(ids);
  for (const id of ids) {
    const score = scores.get(id) ?? { baseHonorScore: 0, bonusHonorScore: 0, honorScore: 0 };
    const count = stats.get(id) ?? statsService.getEmptyStandingStats();
    const data = { ...score, trophyCount: count.trophyCount, championCount: count.championCount };
    const club = await db.club.findUniqueOrThrow({ where: { id } });
    if (
      write &&
      Object.entries(data).some(([key, value]) => club[key as keyof typeof club] !== value)
    )
      await db.club.update({ where: { id }, data });
    else
      for (const [key, value] of Object.entries(data))
        assert.equal(club[key as keyof typeof club], value, `${club.name} ${key}缓存不一致`);
  }
}

async function verify(db: Prisma.TransactionClient) {
  const plan = await preflight(db);
  for (const { definition, existing } of plan.newClubs) {
    assert.ok(existing, `${definition.name}未入库`);
    assert.equal(existing.englishName, definition.englishName);
    assert.equal(existing.shortName, definition.shortName ?? null);
    assert.equal(existing.alias, definition.alias ?? null);
    assert.equal(existing.exists, definition.exists);
    assert.equal(existing.visibleInCatalog, false);
  }
  for (const { update, existing } of plan.changedClubs) {
    assert.equal(existing.uid, update.uid);
    assert.ok(!existing.remark?.includes(update.removeRemark));
    assert.equal(
      await db.player.count({
        where: { clubId: existing.id, OR: [{ clubUid: null }, { clubUid: { not: update.uid } }] }
      }),
      0,
      '球员球队UID快照未同步'
    );
  }
  for (const target of plan.prepared) {
    assert.ok(target.existing, `${target.clubName}/${target.season}荣誉未关联`);
    assert.ok(target.existing.remark?.includes(target.sourceUrl));
    assert.ok(
      target.edition.remark?.includes(
        `补录关联：${target.clubName}（${target.sourceName}）${labels[target.placement]}。`
      )
    );
  }
  for (const competition of plan.competitions) {
    assert.ok(competition.dataRemark?.includes(competitionNote(competition.code)));
    assert.equal(competition.dataUpdatedAt?.getTime(), verifiedAt.getTime());
  }
  const ids = [
    ...plan.newClubs.map((row) => row.existing!.id),
    ...plan.changedClubs.map((row) => row.existing.id)
  ];
  await caches(db, ids, false);
  return plan;
}

async function main() {
  const plan = await preflight(prisma);
  const pending = {
    clubs: plan.newClubs.filter((row) => !row.existing).length,
    uids: plan.changedClubs.filter((row) => row.existing.uid !== row.update.uid).length,
    honors: plan.prepared.filter((row) => !row.existing).length
  };
  console.log(
    JSON.stringify({
      mode: apply ? 'apply' : verifyOnly ? 'verify-only' : 'validate-only',
      pending,
      honors: honors.length
    })
  );
  if (verifyOnly) {
    await verify(prisma);
    console.log('回读通过：20家球队、6个正式UID、240条荣誉和统计缓存一致。');
    return;
  }
  if (!apply) return;
  const protection = await protectedData(prisma, plan);
  const snapshot = `/private/tmp/qatar-balkan-clubs-before-${Date.now()}.json`;
  await writeFile(snapshot, JSON.stringify(plan, null, 2), { mode: 0o600 });
  await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await preflight(tx)), digest(plan), '预检后目标数据已改变');
      assert.equal(await protection.read(tx), protection.before, '预检后关联数据已改变');
      for (const { update, existing } of plan.changedClubs) {
        const remark = existing.remark?.replace(update.removeRemark, '').trim() || null;
        if (existing.uid !== update.uid || existing.remark !== remark)
          await tx.club.update({ where: { id: existing.id }, data: { uid: update.uid, remark } });
        await tx.player.updateMany({
          where: { clubId: existing.id, OR: [{ clubUid: null }, { clubUid: { not: update.uid } }] },
          data: { clubUid: update.uid }
        });
      }
      const ids = new Map<string, string>();
      for (const { definition, country, existing } of plan.newClubs) {
        const club =
          existing ??
          (await tx.club.create({
            data: {
              importKey: importKey(definition),
              uid: definition.uid,
              name: definition.name,
              englishName: definition.englishName,
              shortName: definition.shortName,
              alias: definition.alias,
              externalUrl: definition.externalUrl,
              remark: definition.remark,
              exists: definition.exists,
              visibleInCatalog: false,
              countryId: country.id,
              country: country.name,
              countryUid: country.uid,
              federationId: country.federationId,
              federation: country.federationRef!.name
            }
          }));
        ids.set(definition.name, club.id);
      }
      for (const row of plan.prepared) {
        if (!row.existing)
          await tx.competitionStanding.create({
            data: {
              editionId: row.edition.id,
              placement: row.placement,
              standingOrder: 0,
              clubId: ids.get(row.clubName),
              remark: `来源名${row.sourceName}；最终${labels[row.placement]}。来源：${row.sourceUrl}`
            }
          });
        const edition = await tx.competitionEdition.findUniqueOrThrow({
          where: { id: row.edition.id }
        });
        const remark = supplementRemark(edition.remark, [
          row.code,
          row.season,
          row.placement,
          row.clubName,
          row.sourceName,
          row.sourceUrl
        ]);
        if (edition.remark !== remark)
          await tx.competitionEdition.update({
            where: { id: edition.id },
            data: { remark }
          });
      }
      for (const competition of plan.competitions) {
        const note = competitionNote(competition.code);
        const dataRemark = competition.dataRemark?.includes(note)
          ? competition.dataRemark
          : [note, competition.dataRemark].filter(Boolean).join(' ');
        if (
          competition.dataRemark !== dataRemark ||
          competition.dataUpdatedAt?.getTime() !== verifiedAt.getTime()
        )
          await tx.competition.update({
            where: { id: competition.id },
            data: { dataRemark, dataUpdatedAt: verifiedAt }
          });
      }
      await caches(tx, [...ids.values(), ...plan.changedClubs.map((row) => row.existing.id)], true);
      await verify(tx);
      assert.equal(
        await protection.read(tx),
        protection.before,
        '范围外资料或既有荣誉被修改，回滚'
      );
    },
    { isolationLevel: 'Serializable', timeout: 120000 }
  );
  const saved = await verify(prisma);
  assert.equal(await protection.read(prisma), protection.before);
  console.log(
    JSON.stringify(
      {
        snapshot,
        created: pending,
        clubs: saved.newClubs.map(({ existing }) => ({
          name: existing!.name,
          uid: existing!.uid,
          medals: saved.prepared.filter((row) => row.clubName === existing!.name).length,
          honorScore: existing!.honorScore
        }))
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
