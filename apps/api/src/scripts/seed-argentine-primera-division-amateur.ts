import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CompetitionsService } from '../competitions/competitions.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import type { PrismaService } from '../database/prisma.service.js';
import {
  ARGENTINE_AMATEUR_CODE as code,
  ARGENTINE_AMATEUR_PATCHES as patches,
  ARGENTINE_AMATEUR_CLUBS as clubs,
  ARGENTINE_AMATEUR_EXPECTED_COUNTS as expected,
  ARGENTINE_AMATEUR_DESCRIPTION as description,
  ARGENTINE_AMATEUR_DATA_REMARK as dataRemark,
  ARGENTINE_AMATEUR_VERIFIED_AT as verifiedAt
} from './data/competition-patches/club/domestic/argentine-primera-division-amateur.js';

const prisma = new PrismaClient();
type Db = Prisma.TransactionClient;
const ordered = { orderBy: { id: 'asc' as const } };
const round = (n: number) => Number(n.toFixed(2));
const digest = (v: unknown) => createHash('sha256').update(JSON.stringify(v)).digest('hex');
const omit = (r: object, keys: string[]) =>
  Object.fromEntries(Object.entries(r).filter(([k]) => !keys.includes(k)));
const args = process.argv.slice(2).filter((arg) => arg !== '--');
assert.ok(
  args.length <= 1 &&
    args.every((arg) => ['--apply', '--validate-only', '--verify-only'].includes(arg))
);
const profile = {
  description,
  dataComplete: false,
  dataUpdatedAt: new Date(verifiedAt + 'T00:00:00.000Z'),
  dataRemark
};
const professionalNames = [1931, 1932, 1933, 1934].map((y) => y + ' (Liga Argentina de Football)');
const placements = ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'] as const;
const expectedNet: Record<string, number> = {
  竞赛: 42.9,
  博卡青年: 28.2,
  飓风: 24.3,
  圣洛伦索: 16.8,
  独立竞技: 15.3,
  河床竞技: 21,
  拉普拉塔大学生: 13.2,
  萨斯菲尔德: 2.4,
  阿根廷青年人: 2.4,
  拉努斯: 1.5
};

async function summaries(db: Db, ids: string[]) {
  const catalog = new CatalogStatsService(db as PrismaService);
  const service = new ClubsService(db as PrismaService, catalog);
  return {
    scores: Object.fromEntries(await service['getClubHonorSummaryStats'](ids)),
    counts: Object.fromEntries(await catalog.getClubStandingStats(ids))
  };
}

async function preflight(db: Db) {
  const country = await db.country.findFirstOrThrow({ where: { name: '阿根廷' } });
  const competition = await db.competition.findUniqueOrThrow({
    where: { code },
    include: {
      editions: {
        ...ordered,
        include: { standings: { ...ordered, include: { club: { select: { name: true } } } } }
      }
    }
  });
  assert.equal(competition.countryId, country.id);
  assert.equal(competition.targetType, 'CLUB');
  assert.equal(competition.includeInStats, true);
  assert.deepEqual(
    [competition.category, competition.level, competition.format],
    ['国内', '一级', '联赛']
  );
  const mapped = [];
  for (const seed of clubs) {
    const rows = await db.club.findMany({
      where: { OR: [{ uid: seed.uid }, { name: seed.name }] }
    });
    assert.equal(rows.length, 1, seed.name + 'UID/名称冲突');
    assert.equal(rows[0].name, seed.name);
    assert.equal(rows[0].uid, seed.uid);
    assert.equal(rows[0].countryId, country.id);
    mapped.push(rows[0]);
  }
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_1_LEAGUE' },
    include: { coefficients: true }
  });
  assert.equal(rule.enabled, true);
  assert.equal(rule.conversionType, 'NONE');
  assert.deepEqual([rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore], [8, 3.2, 2]);
  assert.equal(rule.coefficients.find((r) => r.countryId === country.id)?.coefficient, 0.75);
  assert.ok(!competition.editions.some((row) => row.year === 1892));
  let missingEditions = 0,
    missingStandings = 0;
  for (const patch of patches) {
    const edition = competition.editions.find((row) => row.name === patch.name);
    if (!edition) {
      missingEditions++;
      missingStandings += patch.standings.length;
      continue;
    }
    for (const key of [
      'season',
      'year',
      'quantity',
      'host',
      'externalUrl',
      'standingMode',
      'championShare',
      'championGroupKey',
      'remark'
    ] as const)
      assert.deepEqual(edition[key], patch[key] ?? null, patch.name + ':' + key);
    assert.equal(edition.includeInStats, true);
    for (const stored of edition.standings)
      assert.ok(
        patch.standings.some(
          (row) =>
            row.clubName === stored.club?.name &&
            row.placement === stored.placement &&
            (row.standingOrder ?? 0) === stored.standingOrder
        ),
        '既有业余名次冲突'
      );
    for (const row of patch.standings)
      if (
        !edition.standings.some(
          (stored) =>
            stored.placement === row.placement && stored.standingOrder === (row.standingOrder ?? 0)
        )
      )
        missingStandings++;
  }
  const professional = professionalNames.map((name) => {
    const row = competition.editions.find((e) => e.name === name);
    assert.ok(row, name + '缺失');
    assert.equal(row.season, row.year + ' LAF');
    assert.equal(row.includeInStats, true);
    assert.ok(row.championShare === null || row.championShare === 2, '既有分摊异常');
    assert.ok(row.championGroupKey === null || row.championGroupKey === String(row.year));
    const champion = row.standings.filter((s) => s.placement === 'CHAMPION');
    assert.equal(champion.length, 1);
    assert.equal(
      champion[0].club?.name,
      row.year === 1932 ? '河床竞技' : row.year === 1933 ? '圣洛伦索' : '博卡青年'
    );
    return row;
  });
  const profileChanged = Object.entries(profile).some(
    ([k, v]) => digest(competition[k as keyof typeof competition]) !== digest(v)
  );
  return {
    competition,
    mapped,
    professional,
    missingEditions,
    missingStandings,
    sharingUpdates: professional.filter(
      (row) => row.championShare !== 2 || row.championGroupKey !== String(row.year)
    ).length,
    profileChanged,
    summary: await summaries(
      db,
      mapped.map((row) => row.id)
    )
  };
}

async function protectedDigest(
  db: Db,
  targetIds: string[],
  addedEditions: string[] = [],
  addedStandings: string[] = []
) {
  const [storedClubs, competitions, editions, standings, ...rest] = await Promise.all([
    db.club.findMany(ordered),
    db.competition.findMany(ordered),
    db.competitionEdition.findMany({ ...ordered, where: { id: { notIn: addedEditions } } }),
    db.competitionStanding.findMany({ ...ordered, where: { id: { notIn: addedStandings } } }),
    db.player.findMany(ordered),
    db.playerCareer.findMany(ordered),
    db.playerTeamHonor.findMany(ordered),
    db.playerHonor.findMany(ordered),
    db.clubHonor.findMany(ordered),
    db.award.findMany(ordered),
    db.awardRecipient.findMany(ordered),
    db.clubSeasonLink.findMany(ordered),
    db.country.findMany(ordered),
    db.confederation.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } })
  ]);
  const target = competitions.find((row) => row.code === code)!;
  return digest({
    clubs: storedClubs.map((row) =>
      targetIds.includes(row.id)
        ? omit(row, [
            'updatedAt',
            'baseHonorScore',
            'bonusHonorScore',
            'honorScore',
            'championCount',
            'trophyCount'
          ])
        : row
    ),
    competitions: competitions.map((row) =>
      row.id === target.id ? omit(row, ['updatedAt', ...Object.keys(profile)]) : row
    ),
    editions: editions.map((row) =>
      row.competitionId === target.id && professionalNames.includes(row.name)
        ? omit(row, ['updatedAt', 'championShare', 'championGroupKey', 'remark'])
        : row
    ),
    standings,
    rest
  });
}

async function verify(db: Db) {
  const p = await preflight(db);
  assert.deepEqual(
    [p.missingEditions, p.missingStandings, p.sharingUpdates, p.profileChanged],
    [0, 0, 0, false]
  );
  const service = new ClubsService(
    db as PrismaService,
    new CatalogStatsService(db as PrismaService)
  );
  const results = [];
  for (const club of p.mapped) {
    const scores = p.summary.scores[club.id];
    const counts = p.summary.counts[club.id];
    for (const key of ['baseHonorScore', 'bonusHonorScore', 'honorScore'] as const)
      assert.equal(club[key], scores[key], club.name + key);
    assert.equal(club.trophyCount, counts.trophyCount);
    assert.equal(club.championCount, counts.championCount);
    const entries = p.competition.editions
      .filter((e) => patches.some((row) => row.name === e.name))
      .flatMap((e) => e.standings.filter((s) => s.clubId === club.id));
    assert.deepEqual(
      placements.map((place) => entries.filter((s) => s.placement === place).length),
      expected[club.name],
      club.name
    );
    const detail = await service.findOne(club.id);
    const groups = detail.honorGroups.filter((g) => g.competition.code === code);
    assert.equal(groups.length, 1);
    for (const entry of entries)
      assert.ok(
        groups[0].placements[entry.placement as (typeof placements)[number]].some(
          (s) => s.id === entry.id
        )
      );
    const summary = await service.findHonorSummary({
      clubId: club.id,
      competitionId: p.competition.id
    });
    const stats = summary.items[0].competitionStats[p.competition.id];
    for (const patch of patches)
      for (const row of patch.standings.filter((s) => s.clubName === club.name)) {
        const edition = p.competition.editions.find((e) => e.name === patch.name)!;
        const standing = edition.standings.find(
          (s) => s.clubId === club.id && s.placement === row.placement
        )!;
        const value = stats.details[row.placement as (typeof placements)[number]].find(
          (s) => s.id === standing.id
        );
        assert.equal(
          value?.score,
          row.placement === 'CHAMPION'
            ? 6 / (patch.championShare ?? 1)
            : row.placement === 'RUNNER_UP'
              ? 2.4
              : 1.5
        );
      }
    results.push({
      name: club.name,
      uid: club.uid,
      addedCounts: expected[club.name],
      trophyCount: club.trophyCount,
      champions: club.championCount,
      honorScore: club.honorScore
    });
  }
  for (const edition of p.professional) {
    const champion = edition.standings.find((s) => s.placement === 'CHAMPION')!;
    const summary = await service.findHonorSummary({
      clubId: champion.clubId!,
      competitionId: p.competition.id
    });
    assert.equal(
      summary.items[0].competitionStats[p.competition.id].details.CHAMPION.find(
        (s) => s.id === champion.id
      )?.score,
      3
    );
  }
  const detail = await new CompetitionsService(db as PrismaService).findOne(p.competition.id);
  assert.equal(detail.editions.length, p.competition.editions.length);
  assert.equal(detail.editions.filter((e) => e.year! < 1931).length, 50);
  assert.equal(
    p.competition.editions.filter((e) => patches.some((row) => row.name === e.name)).length,
    54
  );
  assert.equal(
    p.competition.editions
      .filter((e) => patches.some((row) => row.name === e.name))
      .flatMap((e) => e.standings).length,
    68
  );
  return {
    editions: p.competition.editions.length,
    amateurEditions: 54,
    addedHonors: 68,
    clubs: results
  };
}

async function main() {
  const plan = await preflight(prisma);
  if (args.includes('--verify-only')) {
    console.log(JSON.stringify({ verified: await verify(prisma), writes: 0 }, null, 2));
    return;
  }
  console.log(
    JSON.stringify({
      missingEditions: plan.missingEditions,
      missingStandings: plan.missingStandings,
      sharingUpdates: plan.sharingUpdates,
      profileChanged: plan.profileChanged
    })
  );
  if (!args.includes('--apply')) return;
  if (
    !plan.missingEditions &&
    !plan.missingStandings &&
    !plan.sharingUpdates &&
    !plan.profileChanged
  ) {
    console.log(JSON.stringify({ verified: await verify(prisma), writes: 0 }, null, 2));
    return;
  }
  assert.deepEqual(
    [plan.missingEditions, plan.missingStandings, plan.sharingUpdates],
    [54, 68, 4],
    '非首次或完整幂等状态，先核对部分录入'
  );
  const snapshot = '/private/tmp/argentine-amateur-before-' + Date.now() + '.json';
  await writeFile(snapshot, JSON.stringify(plan, null, 2), { mode: 0o600 });
  const result = await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await preflight(tx)), digest(plan), '预检后数据变化');
      const ids = plan.mapped.map((row) => row.id);
      const before = await protectedDigest(tx, ids);
      const editionIds: string[] = [],
        standingIds: string[] = [];
      for (const patch of patches) {
        const { standings, competitionCode, ...fields } = patch;
        assert.equal(competitionCode, code);
        const edition = await tx.competitionEdition.create({
          data: { ...fields, name: patch.name!, competitionId: plan.competition.id }
        });
        editionIds.push(edition.id);
        for (const row of standings) {
          const club = plan.mapped.find((c) => c.name === row.clubName)!;
          const standing = await tx.competitionStanding.create({
            data: {
              editionId: edition.id,
              clubId: club.id,
              placement: row.placement,
              standingOrder: row.standingOrder ?? 0,
              remark: row.remark
            }
          });
          standingIds.push(standing.id);
        }
      }
      for (const edition of plan.professional)
        await tx.competitionEdition.update({
          where: { id: edition.id },
          data: {
            championShare: 2,
            championGroupKey: String(edition.year),
            remark: [
              edition.remark,
              '同年AAF业余联赛并行且获承认，两项冠军各按1/2冠军分，亚季军不变。'
            ]
              .filter(Boolean)
              .join(' ')
          }
        });
      await tx.competition.update({ where: { id: plan.competition.id }, data: profile });
      const after = await summaries(tx, ids);
      for (const club of plan.mapped) {
        const score = after.scores[club.id],
          counts = after.counts[club.id],
          old = plan.summary.scores[club.id];
        assert.equal(
          round(score.honorScore - old.honorScore),
          expectedNet[club.name],
          club.name + '总分增量'
        );
        assert.equal(score.bonusHonorScore, old.bonusHonorScore);
        assert.equal(
          counts.trophyCount - plan.summary.counts[club.id].trophyCount,
          expected[club.name].reduce((a, b) => a + b, 0)
        );
        assert.equal(
          counts.championCount - plan.summary.counts[club.id].championCount,
          expected[club.name][0]
        );
        await tx.club.update({
          where: { id: club.id },
          data: { ...score, trophyCount: counts.trophyCount, championCount: counts.championCount }
        });
      }
      assert.equal(editionIds.length, 54);
      assert.equal(standingIds.length, 68);
      assert.equal(
        await protectedDigest(tx, ids, editionIds, standingIds),
        before,
        '范围外或既有名次数据被修改'
      );
      return { ...(await verify(tx)), netScoreChange: 168, protectedDataUnchanged: true };
    },
    { isolationLevel: 'Serializable', timeout: 120000 }
  );
  console.log(JSON.stringify({ ...result, snapshot }, null, 2));
}
main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
