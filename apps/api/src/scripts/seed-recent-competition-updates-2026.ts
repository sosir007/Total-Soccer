import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { Prisma, PrismaClient } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import type { PrismaService } from '../database/prisma.service.js';
import { runCompetitionPatchSeed, type SeedCompetitionPatch } from './helpers/competition-seed.js';
import {
  RECENT_COMPETITION_UPDATES as updates,
  RECENT_UPDATE_CLUBS as definitions,
  RECENT_UPDATES_REVIEWED_AT,
  type RecentUpdateEdition
} from './data/recent-competition-updates-2026.js';

const prisma = new PrismaClient();
const codes = updates.map((row) => row.code);
const uids = definitions.map((row) => row.uid);
const round = (n: number) => Math.round(n * 100) / 100;
type Db = Prisma.TransactionClient;
type Row = Record<string, unknown> & { id: string };
type Snapshot = Record<string, Row[]>;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const omit = (row: Row, keys: string[]) =>
  Object.fromEntries(Object.entries(row).filter(([key]) => !keys.includes(key)));

function services(db: Db) {
  const catalog = new CatalogStatsService(db as PrismaService);
  return { catalog, service: new ClubsService(db as PrismaService, catalog) };
}

// 全表标量快照用于回滚资料和范围校验，不输出球员资料或连接凭据。
async function snapshot(db: Db): Promise<Snapshot> {
  const delegates = db as unknown as Record<string, { findMany: () => Promise<Row[]> }>;
  const tables = await Promise.all(
    Prisma.dmmf.datamodel.models.map(async ({ name, primaryKey }) => {
      const delegate = name[0].toLowerCase() + name.slice(1);
      const rows = await delegates[delegate].findMany();
      // 联合主键关联表没有id；仅在快照内生成稳定键，不写回数据库。
      const keyedRows = rows.map((row) => ({
        ...row,
        id: row.id ?? JSON.stringify(primaryKey!.fields.map((field) => row[field]))
      }));
      keyedRows.sort((a, b) => a.id.localeCompare(b.id));
      return [name, keyedRows] as const;
    })
  );
  return Object.fromEntries(tables);
}

function editionData(source: RecentUpdateEdition) {
  return {
    name: source.name,
    year: source.year,
    season: source.season,
    standingMode: source.standingMode,
    includeInStats: source.includeInStats,
    quantity: source.quantity ?? null,
    host: null,
    championGroupKey: source.championGroupKey ?? null,
    championShare: source.championShare ?? null,
    externalUrl: source.externalUrl,
    remark: source.remark
  };
}

async function preflight(db: Db) {
  assert.equal(updates.length, 17);
  assert.equal(
    updates.reduce((sum, row) => sum + row.expectedNewStandings, 0),
    34
  );
  const [competitions, clubs] = await Promise.all([
    db.competition.findMany({
      where: { code: { in: codes } },
      include: {
        editions: {
          where: { year: { gte: 2024 } },
          include: { standings: true }
        }
      }
    }),
    db.club.findMany({ where: { uid: { in: uids } } })
  ]);
  assert.equal(competitions.length, 17, '赛事不存在或重复');
  assert.equal(clubs.length, definitions.length, '目标球队UID不存在或重复');
  for (const definition of definitions) {
    const matches = clubs.filter((club) => club.uid === definition.uid);
    assert.equal(matches.length, 1, definition.name);
    assert.equal(matches[0].name, definition.name);
    assert.equal(matches[0].country, definition.country);
  }
  let newEditions = 0;
  let newStandings = 0;
  const patches: SeedCompetitionPatch[] = [];
  const targets = [];
  for (const update of updates) {
    const competition = competitions.find((row) => row.code === update.code)!;
    assert.equal(competition.targetType, 'CLUB');
    assert.equal(competition.enabled, true);
    assert.equal(competition.includeInStats, true);
    for (const source of update.editions) {
      const matches = competition.editions.filter(
        (row) =>
          row.name === source.name ||
          (source.season !== null && row.season === source.season) ||
          ((source.season === null || source.season === String(source.year)) &&
            row.year === source.year)
      );
      assert.ok(matches.length <= 1, update.code + '届次重复或口径冲突');
      const existing = matches[0];
      if (existing) assert.equal(existing.name, source.name, '同年或同赛季异名届次，停止重复建档');
      if (source.metadataOnly) assert.ok(existing, '必须保留已有开幕赛届次');
      if (!existing) newEditions++;
      const standings = source.standings.map((row) => ({
        placement: row.placement,
        clubName: definitions.find((club) => club.uid === row.clubUid)!.name
      }));
      for (const row of source.standings) {
        const club = clubs.find((club) => club.uid === row.clubUid)!;
        const records = existing?.standings.filter((s) => s.placement === row.placement) ?? [];
        assert.ok(records.length <= 1, '名次重复');
        if (records.length) assert.equal(records[0].clubId, club.id, '已录名次归属冲突');
        else {
          assert.ok(!source.metadataOnly, '原有开幕赛名次缺失，不在本次新增范围');
          newStandings++;
        }
      }
      if (existing && !source.metadataOnly) {
        for (const row of existing.standings) {
          assert.ok(
            source.standings.some(
              (s) =>
                s.placement === row.placement &&
                clubs.find((club) => club.uid === s.clubUid)?.id === row.clubId
            ),
            '目标届次出现计划外名次'
          );
        }
        assert.deepEqual(
          Object.fromEntries(
            Object.keys(editionData(source)).map((key) => [
              key,
              existing[key as keyof typeof existing]
            ])
          ),
          editionData(source),
          '既有目标届次字段与本批不一致，停止覆盖'
        );
      }
      patches.push({ competitionCode: update.code, ...editionData(source), standings });
      targets.push({ update, source, competition, existing });
    }
  }
  return { competitions, clubs, patches, targets, newEditions, newStandings };
}

function assertPreserved(before: Snapshot, after: Snapshot) {
  const clubIds = new Set(before.Club.filter((r) => uids.includes(String(r.uid))).map((r) => r.id));
  const competitionIds = new Map(
    before.Competition.filter((r) => codes.includes(String(r.code))).map((r) => [r.id, r.code])
  );
  const targetEditionKeys = new Set(
    updates.flatMap((u) => u.editions.map((e) => u.code + ':' + e.name))
  );
  const targetEditionIds = new Set(
    after.CompetitionEdition.filter((r) =>
      targetEditionKeys.has(competitionIds.get(String(r.competitionId)) + ':' + r.name)
    ).map((r) => r.id)
  );
  for (const [model, oldRows] of Object.entries(before)) {
    const newRows = after[model];
    const byId = new Map(newRows.map((row) => [row.id, row]));
    const oldIds = new Set(oldRows.map((row) => row.id));
    for (const old of oldRows) {
      const next = byId.get(old.id);
      assert.ok(next, model + '原记录被删除');
      let allowed: string[] = [];
      if (model === 'Club' && clubIds.has(old.id)) {
        allowed = ['baseHonorScore', 'honorScore', 'trophyCount', 'championCount', 'updatedAt'];
      } else if (model === 'Competition' && competitionIds.has(old.id)) {
        allowed = ['dataRemark', 'dataUpdatedAt', 'dataComplete', 'updatedAt'];
      } else if (
        model === 'CompetitionEdition' &&
        competitionIds.get(String(old.competitionId)) === 'ARGENTINE_PRIMERA_DIVISION' &&
        old.name === 'Torneo MercadoLibre Apertura 2026'
      ) {
        allowed = ['championGroupKey', 'championShare', 'updatedAt'];
      }
      assert.deepEqual(omit(next, allowed), omit(old, allowed), model + '范围外字段变化');
    }
    for (const row of newRows.filter((row) => !oldIds.has(row.id))) {
      if (model === 'CompetitionEdition') assert.ok(targetEditionIds.has(row.id));
      else if (model === 'CompetitionStanding') {
        assert.ok(targetEditionIds.has(String(row.editionId)));
        assert.ok(clubIds.has(String(row.clubId)));
      } else assert.fail('未经授权新增' + model);
    }
  }
}

async function verify(db: Db) {
  const plan = await preflight(db);
  assert.equal(plan.newEditions, 0);
  assert.equal(plan.newStandings, 0);
  const { catalog, service } = services(db);
  const ids = plan.clubs.map((row) => row.id);
  const [scores, counts] = await Promise.all([
    service['getClubHonorSummaryStats'](ids),
    catalog.getClubStandingStats(ids)
  ]);
  const groupMap = new Map(
    await Promise.all(ids.map(async (id) => [id, await service['getClubHonorGroups'](id)] as const))
  );
  for (const { update, source, competition, existing } of plan.targets) {
    assert.ok(existing);
    assert.equal(existing.championShare, source.championShare ?? null);
    assert.equal(existing.championGroupKey, source.championGroupKey ?? null);
    assert.equal(
      competition.dataUpdatedAt?.toISOString(),
      RECENT_UPDATES_REVIEWED_AT + 'T00:00:00.000Z'
    );
    assert.ok(competition.dataRemark?.includes(update.note));
    for (const row of source.standings) {
      const club = plan.clubs.find((club) => club.uid === row.clubUid)!;
      const group = groupMap.get(club.id)!.find((group) => group.competition.code === update.code);
      assert.ok(group, club.name + '详情没有对应赛事');
      const standing = existing.standings.find(
        (standing) => standing.clubId === club.id && standing.placement === row.placement
      )!;
      assert.ok(
        group.placements[row.placement].some((item) => item.id === standing.id),
        club.name + '详情没有对应届次'
      );
    }
  }
  for (const club of plan.clubs) {
    const score = scores.get(club.id)!;
    const count = counts.get(club.id)!;
    assert.equal(club.baseHonorScore, score.baseHonorScore);
    assert.equal(club.honorScore, score.honorScore);
    assert.equal(club.trophyCount, count.trophyCount);
    assert.equal(club.championCount, count.championCount);
  }
  return { plan, scores, counts };
}

async function main() {
  const args = process.argv.slice(2).filter((arg) => arg !== '--');
  assert.ok(
    args.length <= 1 &&
      args.every((arg) => ['--apply', '--validate-only', '--verify-only'].includes(arg)),
    '使用 --validate-only、--apply 或 --verify-only'
  );
  const before = await preflight(prisma);
  console.log(
    JSON.stringify({
      competitions: 17,
      newEditions: before.newEditions,
      newStandings: before.newStandings,
      existingClubs: before.clubs.length
    })
  );
  if (args.includes('--verify-only')) {
    await verify(prisma);
    console.log('独立回读通过：17项赛事34条补录名次，详情及球队缓存一致。');
    return;
  }
  if (!args.includes('--apply')) return;
  if (!before.newEditions && !before.newStandings) {
    await verify(prisma);
    console.log('已完成，无重复写入。');
    return;
  }
  const protectedBefore = await snapshot(prisma);
  const backup = '/private/tmp/recent-competition-updates-before-' + Date.now() + '.json';
  await writeFile(backup, JSON.stringify(protectedBefore), { mode: 0o600 });
  const ids = before.clubs.map((row) => row.id);
  const result = await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await snapshot(tx)), digest(protectedBefore), '数据库已变化，停止写入');
      const current = await preflight(tx);
      const { catalog, service } = services(tx);
      const oldScores = await service['getClubHonorSummaryStats'](ids);
      const oldCounts = await catalog.getClubStandingStats(ids);
      for (const target of current.targets) {
        if (target.source.metadataOnly) {
          assert.ok(target.existing);
          if (
            target.existing.championGroupKey !== target.source.championGroupKey ||
            target.existing.championShare !== target.source.championShare
          ) {
            await tx.competitionEdition.update({
              where: { id: target.existing.id },
              data: {
                championGroupKey: target.source.championGroupKey,
                championShare: target.source.championShare
              }
            });
          }
          continue;
        }
        const missing =
          !target.existing || target.existing.standings.length !== target.source.standings.length;
        if (missing) {
          const patch = current.patches.find(
            (p) => p.competitionCode === target.update.code && p.name === target.source.name
          )!;
          await runCompetitionPatchSeed({
            prisma: tx as PrismaClient,
            patches: [patch],
            expected: { editions: 1, standings: patch.standings.length },
            completedMessage: target.update.name + ' ' + target.source.name
          });
        }
      }
      for (const update of updates) {
        const competition = current.competitions.find((row) => row.code === update.code)!;
        const note = '2026-12-18批次：' + update.note;
        await tx.competition.update({
          where: { id: competition.id },
          data: {
            dataComplete: update.hasMissingClubs ? false : competition.dataComplete,
            dataUpdatedAt: new Date(RECENT_UPDATES_REVIEWED_AT + 'T00:00:00Z'),
            dataRemark: competition.dataRemark?.includes(note)
              ? competition.dataRemark
              : [competition.dataRemark, note].filter(Boolean).join(' ')
          }
        });
      }
      const scores = await service['getClubHonorSummaryStats'](ids);
      const counts = await catalog.getClubStandingStats(ids);
      const changes = [];
      for (const club of current.clubs) {
        const score = scores.get(club.id)!;
        const count = counts.get(club.id)!;
        const previous = oldScores.get(club.id) ?? {
          baseHonorScore: 0,
          bonusHonorScore: 0,
          honorScore: 0
        };
        const previousCount = oldCounts.get(club.id) ?? catalog.getEmptyStandingStats();
        assert.equal(score.bonusHonorScore, previous.bonusHonorScore);
        const addedRows = current.targets.flatMap((target) =>
          target.source.metadataOnly
            ? []
            : target.source.standings.filter(
                (row) =>
                  row.clubUid === club.uid &&
                  !target.existing?.standings.some(
                    (s) => s.placement === row.placement && s.clubId === club.id
                  )
              )
        );
        assert.equal(count.trophyCount - previousCount.trophyCount, addedRows.length);
        assert.equal(
          count.championCount - previousCount.championCount,
          addedRows.filter((row) => row.placement === 'CHAMPION').length
        );
        await tx.club.update({
          where: { id: club.id },
          data: {
            baseHonorScore: score.baseHonorScore,
            honorScore: score.honorScore,
            trophyCount: count.trophyCount,
            championCount: count.championCount
          }
        });
        changes.push({
          uid: club.uid,
          name: club.name,
          addedHonors: addedRows.length,
          addedScore: round(score.honorScore - previous.honorScore)
        });
      }
      await verify(tx);
      const protectedAfter = await snapshot(tx);
      assertPreserved(protectedBefore, protectedAfter);
      return { changes, fingerprint: digest(protectedAfter) };
    },
    { isolationLevel: 'Serializable', timeout: 120000, maxWait: 10000 }
  );
  await verify(prisma);
  const after = await snapshot(prisma);
  assert.equal(digest(after), result.fingerprint, '提交后数据指纹不一致');
  assertPreserved(protectedBefore, after);
  const report = {
    backup,
    newEditions: before.newEditions,
    newStandings: before.newStandings,
    changes: result.changes,
    unrelatedDataUnchanged: true
  };
  await writeFile(
    '/private/tmp/recent-competition-updates-result.json',
    JSON.stringify(report, null, 2)
  );
  console.log(JSON.stringify(report, null, 2));
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
