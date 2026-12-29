import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { PrismaClient, type Prisma } from '@prisma/client';
import { ClubsService } from '../../../../../clubs/clubs.service.js';
import { CatalogStatsService } from '../../../../../common/catalog-stats.service.js';
import { CompetitionsService } from '../../../../../competitions/competitions.service.js';
import type { PrismaService } from '../../../../../database/prisma.service.js';
import { runCompetitionPatchSeed, runSeed } from '../../../../helpers/competition-seed.js';
import {
  CHILE_REPUBLIC_CUP_CODE as code,
  CHILE_REPUBLIC_CUP_URL as url,
  CHILE_REPUBLIC_CUP_METADATA as metadata,
  CHILE_REPUBLIC_CUP_CLUBS as clubs,
  CHILE_REPUBLIC_CUP_MISSING_CLUBS as missingClubs,
  CHILE_REPUBLIC_CUP_EXPECTED as expected,
  CHILE_REPUBLIC_CUP_EXPECTED_COUNTS as counts,
  CHILE_REPUBLIC_CUP_EXPECTED_SCORES as scores,
  CHILE_REPUBLIC_CUP_PATCHES as patches
} from '../../../../data/competition-results/club/domestic/chile-republic-cup.js';

const prisma = new PrismaClient();
const ordered = { orderBy: { id: 'asc' as const } };
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const round = (value: number) => Math.round(value * 100) / 100;
const profile = {
  name: '智利共和国杯',
  englishName: 'Copa de la República',
  shortName: '智利共和国杯',
  alias: 'Copa República、Copa Republica、Republic Cup',
  externalUrl: url,
  targetType: 'CLUB' as const,
  scopeType: 'COUNTRY' as const,
  category: '国内',
  level: '二级',
  format: '杯赛',
  lifecycleStatus: 'DISCONTINUED' as const,
  description:
    'ACF主办的正式国内杯赛，仅1983赛季一届，22支甲级球队参加，实际于1984年1月至3月举行。天主教大学决赛1-0胜纳瓦尔；与智利杯独立。联赛奖励积分和四强保级资格仅作历史说明。',
  dataComplete: false,
  dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00Z`),
  dataRemark: metadata.notes!.join(' '),
  enabled: true,
  includeInStats: true,
  sortOrder: 16524
};

function validateData() {
  assert.equal(patches.length, expected.editions);
  const rows = patches.flatMap((edition) => edition.standings);
  assert.equal(rows.length, expected.standings);
  assert.equal(expected.editions, 1);
  assert.equal(expected.standings, 1);
  assert.deepEqual(
    rows.map((row) => [row.clubName, row.placement]),
    [['天主教大学', 'CHAMPION']]
  );
  assert.equal(patches[0].name, '1983');
  assert.equal(patches[0].season, '1983');
  assert.equal(patches[0].year, 1983);
  assert.equal(patches[0].quantity, 22);
  assert.equal(patches[0].standingMode, 'FINAL_ONLY');
  assert.match(patches[0].remark!, /1984-03-07.*1-0/);
  assert.match(patches[0].remark!, /亚军纳瓦尔未入库/);
}

async function preflight(db: Prisma.TransactionClient) {
  const countries = await db.country.findMany({
    where: { OR: [{ uid: '1652' }, { name: '智利' }] },
    include: { federationRef: true }
  });
  assert.equal(countries.length, 1);
  const country = countries[0];
  assert.equal(country.uid, '1652');
  assert.equal(country.name, '智利');
  assert.equal(country.federationRef?.code, 'CONMEBOL');
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_2_CUP' },
    include: { coefficients: true }
  });
  assert.deepEqual(
    [
      rule.targetType,
      rule.category,
      rule.level,
      rule.format,
      rule.scopeType,
      rule.placementScope,
      rule.conversionType,
      rule.enabled
    ],
    ['CLUB', '国内', '二级', '杯赛', 'COUNTRY', 'TOP_TWO', 'NONE', true]
  );
  assert.deepEqual(
    [rule.championScore, rule.runnerUpScore, rule.coefficient, rule.qualityCoefficient],
    [2, 1, 1, 0.5]
  );
  assert.ok(
    !rule.coefficients.some(
      (row) => row.countryId === country.id || row.confederationId === country.federationId
    ),
    '智利或南美足联出现专属系数，须先核对'
  );
  const mapped = await db.club.findMany({
    where: { OR: [{ uid: clubs[0].uid }, { name: clubs[0].name }] }
  });
  assert.equal(mapped.length, 1, '天主教大学UID或名称冲突');
  assert.equal(mapped[0].uid, '403');
  assert.equal(mapped[0].name, '天主教大学');
  assert.equal(mapped[0].countryId, country.id);
  assert.equal(mapped[0].federationId, country.federationId);
  const naval = await db.club.findMany({
    where: {
      OR: [
        { name: { in: missingClubs.flatMap((row) => row.names) } },
        { englishName: { contains: 'Naval', mode: 'insensitive' } },
        { alias: { contains: 'Naval', mode: 'insensitive' } }
      ]
    }
  });
  assert.equal(naval.length, 0, '发现纳瓦尔候选实体，请人工确认后再补亚军');
  const matches = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { externalUrl: url },
        {
          englishName: {
            in: ['Copa de la República', 'Copa República', 'Copa Republica', 'Republic Cup']
          }
        }
      ]
    },
    include: {
      editions: { ...ordered, include: { standings: { ...ordered, include: { club: true } } } }
    }
  });
  assert.ok(matches.length <= 1, '存在同义或重复共和国杯赛事');
  const existing = matches[0] ?? null;
  if (existing) {
    assert.equal(existing.code, code);
    assert.equal(existing.countryId, country.id);
    assert.equal(existing.editions.length, 1);
    assert.equal(existing.editions[0].name, '1983');
    assert.deepEqual(
      existing.editions[0].standings.map((row) => [row.placement, row.clubId]),
      [['CHAMPION', mapped[0].id]]
    );
  }
  return { country, club: mapped[0], existing };
}

async function protectedData(db: Prisma.TransactionClient, clubId: string) {
  const clubRows = (await db.club.findMany(ordered)).map((row) =>
    Object.fromEntries(
      Object.entries(row).filter(
        ([key]) =>
          row.id !== clubId ||
          !['baseHonorScore', 'honorScore', 'championCount', 'trophyCount', 'updatedAt'].includes(
            key
          )
      )
    )
  );
  const rest = await Promise.all([
    db.competition.findMany({
      ...ordered,
      where: { code: { not: code } },
      include: {
        editions: { ...ordered, include: { standings: ordered } },
        scopeCountries: { orderBy: { countryId: 'asc' } },
        scopeConfederations: { orderBy: { confederationId: 'asc' } }
      }
    }),
    db.country.findMany(ordered),
    db.confederation.findMany(ordered),
    db.player.findMany(ordered),
    db.playerCareer.findMany(ordered),
    db.playerTeamHonor.findMany(ordered),
    db.playerHonor.findMany(ordered),
    db.clubHonor.findMany(ordered),
    db.clubSeasonLink.findMany(ordered),
    db.awardRecipient.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } })
  ]);
  return digest({ clubRows, rest });
}

async function verify(db: Prisma.TransactionClient) {
  const plan = await preflight(db);
  assert.ok(plan.existing);
  for (const key of Object.keys(profile) as Array<keyof typeof profile>)
    assert.deepEqual(plan.existing[key], profile[key], key);
  const competition = await db.competition.findUniqueOrThrow({
    where: { code },
    include: { scopeCountries: true, scopeConfederations: true }
  });
  assert.deepEqual(
    competition.scopeCountries.map((row) => row.countryId),
    [plan.country.id]
  );
  assert.equal(competition.scopeConfederations.length, 0);
  assert.equal(competition.confederationId, plan.country.federationId);
  const edition = plan.existing.editions[0];
  const source = patches[0];
  for (const key of [
    'name',
    'season',
    'year',
    'quantity',
    'standingMode',
    'host',
    'externalUrl',
    'remark',
    'championGroupKey',
    'championShare',
    'includeInStats'
  ] as const)
    assert.deepEqual(edition[key], source[key], key);
  const standing = edition.standings[0];
  assert.equal(standing.countryId, null);
  assert.equal(standing.standingOrder, 0);
  assert.equal(standing.remark, source.standings[0].remark);
  const catalog = new CatalogStatsService(db as PrismaService);
  const service = new ClubsService(db as PrismaService, catalog);
  const [summaries, summary, detail, stats] = await Promise.all([
    service['getClubHonorSummaryStats']([plan.club.id]),
    service.findHonorSummary({ competitionId: competition.id, pageSize: '100' }),
    service.findOne(plan.club.id),
    catalog.getClubStandingStats([plan.club.id])
  ]);
  assert.equal(summary.total, 1);
  assert.equal(summary.items[0].id, plan.club.id);
  assert.deepEqual(
    [summary.items[0].championCount, summary.items[0].runnerUpCount],
    counts[plan.club.name]
  );
  assert.equal(summary.items[0].honorScore, scores[plan.club.name]);
  for (const field of ['baseHonorScore', 'honorScore'] as const)
    assert.equal(plan.club[field], summaries.get(plan.club.id)![field]);
  assert.equal(plan.club.championCount, stats.get(plan.club.id)!.championCount);
  assert.equal(plan.club.trophyCount, stats.get(plan.club.id)!.trophyCount);
  const groups = detail.honorGroups.filter((group) => group.competition.code === code);
  assert.equal(groups.length, 1);
  assert.deepEqual(
    groups[0].placements.CHAMPION.map((row) => [row.id, row.label, row.year]),
    [[standing.id, '1983', 1983]]
  );
  assert.ok(
    Object.entries(groups[0].placements)
      .filter(([key]) => key !== 'CHAMPION')
      .every(([, rows]) => !rows.length)
  );
  assert.equal(await db.playerTeamHonor.count({ where: { standingId: standing.id } }), 0);
  return {
    competitionId: competition.id,
    editionId: edition.id,
    standingId: standing.id,
    clubId: plan.club.id,
    clubHonorScore: detail.honorScore
  };
}

async function verifyList() {
  const list = await new CompetitionsService(prisma as PrismaService).findAll({
    keyword: code,
    targetType: 'CLUB'
  });
  assert.equal(list.total, 1);
  assert.equal(list.items[0].code, code);
}

async function main() {
  validateData();
  const args = process.argv.slice(2).filter((arg) => arg !== '--');
  assert.ok(
    args.length <= 1 &&
      args.every((arg) =>
        ['--apply', '--verify-only', '--validate-only', '--validate-data'].includes(arg)
      )
  );
  if (args.includes('--validate-data')) {
    console.log('数据校验通过：1983届、22队、天主教大学冠军1条1分；纳瓦尔亚军仅保留来源。');
    return;
  }
  const plan = await preflight(prisma);
  if (args.includes('--verify-only') || plan.existing) {
    console.log(JSON.stringify({ verified: await verify(prisma), writes: 0 }));
    return verifyList();
  }
  console.log('预检通过：将新增智利共和国杯1983届及天主教大学冠军1条1分，不新建球队。');
  if (!args.includes('--apply')) return;
  const snapshot = `/private/tmp/chile-republic-cup-before-${Date.now()}.json`;
  await writeFile(snapshot, JSON.stringify(plan, null, 2), { mode: 0o600 });
  const result = await prisma.$transaction(
    async (tx) => {
      assert.equal(digest(await preflight(tx)), digest(plan), '预检后数据变化');
      const before = await protectedData(tx, plan.club.id);
      const competition = await tx.competition.create({
        data: {
          code,
          ...profile,
          countryId: plan.country.id,
          confederationId: plan.country.federationId
        }
      });
      await tx.competitionScopeCountry.create({
        data: { competitionId: competition.id, countryId: plan.country.id }
      });
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches,
        expected,
        validateOnly: false,
        completedMessage: '智利共和国杯冠军录入完成。'
      });
      const catalog = new CatalogStatsService(tx as PrismaService);
      const service = new ClubsService(tx as PrismaService, catalog);
      const [summaries, stats] = await Promise.all([
        service['getClubHonorSummaryStats']([plan.club.id]),
        catalog.getClubStandingStats([plan.club.id])
      ]);
      const computed = summaries.get(plan.club.id)!;
      const counts = stats.get(plan.club.id)!;
      assert.equal(computed.bonusHonorScore, plan.club.bonusHonorScore ?? 0);
      assert.equal(computed.honorScore, round((plan.club.honorScore ?? 0) + 1));
      assert.equal(computed.baseHonorScore, round((plan.club.baseHonorScore ?? 0) + 1));
      assert.equal(counts.championCount, (plan.club.championCount ?? 0) + 1);
      assert.equal(counts.trophyCount, (plan.club.trophyCount ?? 0) + 1);
      await tx.club.update({
        where: { id: plan.club.id },
        data: {
          baseHonorScore: computed.baseHonorScore,
          honorScore: computed.honorScore,
          championCount: counts.championCount,
          trophyCount: counts.trophyCount
        }
      });
      const verified = await verify(tx);
      assert.equal(await protectedData(tx, plan.club.id), before, '范围外数据变化，事务回滚');
      return verified;
    },
    { timeout: 120000, isolationLevel: 'Serializable' }
  );
  console.log(
    JSON.stringify({
      snapshot,
      addedStandings: 1,
      scoreAdded: 1,
      protectedDataUnchanged: true,
      ...result
    })
  );
  await verifyList();
}

void runSeed(prisma, main);
