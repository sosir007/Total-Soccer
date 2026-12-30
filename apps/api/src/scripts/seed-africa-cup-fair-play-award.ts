import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import {
  AwardScopeType,
  AwardTargetType,
  LifecycleStatus,
  PrismaClient,
  type Prisma
} from '@prisma/client';
import { AwardsService } from '../awards/awards.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { CountriesService } from '../countries/countries.service.js';
import type { PrismaService } from '../database/prisma.service.js';
import { HonorRulesService } from '../honor-rules/honor-rules.service.js';
import {
  EVENT_TEAM_BONUS_COMPETITION_CODES,
  resolveTeamBonusScore
} from '../honor-rules/team-bonus-scoring.js';
import {
  AFRICA_CUP_FAIR_PLAY_CODE as code,
  AFRICA_CUP_FAIR_PLAY_URL as url,
  AFRICA_CUP_FAIR_PLAY_COVERAGE as coverage,
  AFRICA_CUP_FAIR_PLAY_COUNTRIES as countries,
  AFRICA_CUP_FAIR_PLAY_RESULTS as results
} from './data/africa-cup-fair-play-award.js';

const prisma = new PrismaClient();
const args = process.argv.slice(2).filter((arg) => arg !== '--');
assert.ok(
  args.every((arg) => ['--apply', '--validate-only', '--validate-data'].includes(arg)),
  '未知参数'
);
assert.ok(
  !(args.includes('--apply') && args.includes('--validate-data')),
  '不可同时写入和只读回验'
);
const apply = args.includes('--apply');
const validateData = args.includes('--validate-data');
const round = (value: number) => Math.round(value * 100) / 100;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const ordered = { orderBy: { id: 'asc' as const } };
const awardInclude = { editions: { ...ordered, include: { recipients: ordered } } };

function countryService(db: Prisma.TransactionClient) {
  const client = db as PrismaService;
  return new CountriesService(client, new CatalogStatsService(client));
}

async function preflight(db: Prisma.TransactionClient) {
  assert.deepEqual(
    results.map((row) => row.year),
    [2012, 2015, 2017, 2019, 2021, 2023, 2025]
  );
  const [competition, mappings, rule, award] = await Promise.all([
    db.competition.findUniqueOrThrow({
      where: { code: 'AFRICA_CUP' },
      include: { confederation: true, editions: true }
    }),
    db.country.findMany({ where: { uid: { in: countries.map((row) => row.uid) } } }),
    db.teamHonorRule.findUniqueOrThrow({ where: { code: 'COUNTRY_FAIR_PLAY' } }),
    db.award.findUnique({ where: { code }, include: awardInclude })
  ]);
  assert.equal(competition.confederation?.code, 'CAF');
  assert.equal(rule.targetType, AwardTargetType.COUNTRY);
  assert.equal(rule.category, '公平竞赛奖');
  assert.equal(rule.baseScore, 1);
  assert.equal(rule.enabled, true);
  const countryMap = new Map(
    countries.map((definition) => {
      const matches = mappings.filter((row) => row.uid === definition.uid);
      assert.equal(matches.length, 1, `${definition.name} UID必须唯一`);
      const country = matches[0];
      assert.equal(country.name, definition.name);
      assert.equal(country.federationId, competition.confederationId);
      assert.equal(country.isHistorical, false);
      assert.equal(country.detailRedirectCountryId, null);
      assert.notEqual(country.bonusHonorScore, null, '既有荣誉缓存缺失，先核对');
      assert.notEqual(country.honorScore, null, '既有荣誉缓存缺失，先核对');
      return [definition.name, country] as const;
    })
  );
  for (const row of results) {
    const editions = competition.editions.filter((edition) => edition.year === row.year);
    assert.equal(editions.length, 1, `${row.year}赛事届次必须唯一`);
    assert.equal(editions[0].quantity, row.year < 2019 ? 16 : 24);
  }
  if (award) {
    assert.equal(award.targetType, AwardTargetType.COUNTRY);
    assert.equal(award.category, '公平竞赛奖');
    for (const edition of award.editions) {
      const planned = results.find((row) => edition.name === `${row.year}年`);
      assert.ok(planned, `存在计划外届次${edition.name}，不自动删除`);
      assert.ok(edition.recipients.length <= 1, '同届存在额外获奖者，先核对');
      for (const recipient of edition.recipients) {
        assert.equal(recipient.targetType, AwardTargetType.COUNTRY);
        assert.equal(recipient.countryId, countryMap.get(planned.country)!.id);
        assert.equal(recipient.playerId, null);
        assert.equal(recipient.clubId, null);
      }
    }
  }
  return { competition, countryMap, award };
}

// Match the existing full recalculation's raw-score aggregation, including inherited awards.
async function bonusScores(db: Prisma.TransactionClient, countryIds: string[]) {
  const links = await db.countrySuccessor.findMany({
    where: { successorCountryId: { in: countryIds } }
  });
  const sourceIds = [...new Set([...countryIds, ...links.map((row) => row.historicalCountryId)])];
  const [rules, honorRules, competitions, recipients] = await Promise.all([
    db.teamHonorRule.findMany({
      where: { enabled: true },
      orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }]
    }),
    db.honorRule.findMany({
      where: { enabled: true, isSystem: true },
      include: { coefficients: true }
    }),
    db.competition.findMany({
      where: { code: { in: EVENT_TEAM_BONUS_COMPETITION_CODES } },
      include: { scopeConfederations: true, scopeCountries: true, editions: true }
    }),
    db.awardRecipient.findMany({
      where: { targetType: AwardTargetType.COUNTRY, countryId: { in: sourceIds } },
      include: { edition: { include: { award: true } } },
      orderBy: { id: 'asc' }
    })
  ]);
  const client = db as PrismaService;
  const service = new HonorRulesService(client, new CatalogStatsService(client));
  const competitionMap = new Map(competitions.map((row) => [row.code, row]));
  const totals = new Map(countryIds.map((id) => [id, 0]));
  const awardTotals = new Map(countryIds.map((id) => [id, 0]));
  const details = [];
  for (const recipient of recipients) {
    const rule = service['findMatchingTeamRule'](rules, {
      targetType: recipient.targetType,
      scopeType: recipient.edition.award.scopeType,
      category: recipient.edition.award.category,
      placement: recipient.placement,
      rank: recipient.rank
    });
    if (!rule) continue;
    const score = resolveTeamBonusScore({ rule, recipient, honorRules, competitionMap });
    const targets = new Set([
      recipient.countryId!,
      ...links
        .filter((row) => row.historicalCountryId === recipient.countryId)
        .map((row) => row.successorCountryId)
    ]);
    for (const id of targets) {
      if (!totals.has(id)) continue;
      totals.set(id, totals.get(id)! + score.rawScore);
      if (recipient.edition.award.code === code) {
        awardTotals.set(id, awardTotals.get(id)! + score.rawScore);
        details.push({ countryId: id, year: recipient.edition.year, ...score });
      }
    }
  }
  return { totals, awardTotals, details };
}

// Hash data outside the new award and the six countries' three score cache fields.
async function protectedData(db: Prisma.TransactionClient, countryIds: string[]) {
  const [
    countryRows,
    competitions,
    awards,
    teamRules,
    honorRules,
    awardRules,
    playerHonors,
    teamHonors
  ] = await Promise.all([
    db.country.findMany(ordered),
    db.competition.findMany({
      ...ordered,
      include: { editions: { ...ordered, include: { standings: ordered } } }
    }),
    db.award.findMany({ ...ordered, where: { code: { not: code } }, include: awardInclude }),
    db.teamHonorRule.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } }),
    db.awardRule.findMany(ordered),
    db.playerHonor.findMany(ordered),
    db.playerTeamHonor.findMany(ordered)
  ]);
  const profiles = countryRows.map((row) =>
    Object.fromEntries(
      Object.entries(row).filter(
        ([key]) =>
          !countryIds.includes(row.id) ||
          !['bonusHonorScore', 'honorScore', 'averageHonorScore', 'updatedAt'].includes(key)
      )
    )
  );
  return Object.fromEntries(
    Object.entries({
      profiles,
      competitions,
      awards,
      teamRules,
      honorRules,
      awardRules,
      playerHonors,
      teamHonors
    }).map(([key, value]) => [key, digest(value)])
  );
}

async function main() {
  const plan = await preflight(prisma);
  const oldCountries = [...plan.countryMap.values()];
  const countryIds = oldCountries.map((row) => row.id);
  console.log(
    JSON.stringify({
      mode: apply ? 'apply' : validateData ? 'validate-data' : 'validate-only',
      code,
      editions: 7,
      recipients: 7,
      countries: 6,
      coverage
    })
  );
  if (!apply && !validateData) return;
  if (apply) {
    const [before, protectedBefore] = await Promise.all([
      bonusScores(prisma, countryIds),
      protectedData(prisma, countryIds)
    ]);
    const snapshot = `/private/tmp/africa-cup-fair-play-before-${Date.now()}.json`;
    await writeFile(
      snapshot,
      JSON.stringify(
        { oldAward: plan.award, oldCountries, rawTotals: [...before.totals], protectedBefore },
        null,
        2
      ),
      { mode: 0o600 }
    );
    console.log(`写前快照：${snapshot}`);
    await prisma.$transaction(
      async (tx) => {
        assert.deepEqual(
          await protectedData(tx, countryIds),
          protectedBefore,
          '范围外数据已变化，重新核验'
        );
        assert.equal(
          digest(await tx.award.findUnique({ where: { code }, include: awardInclude })),
          digest(plan.award)
        );
        const current = await tx.country.findMany({ where: { id: { in: countryIds } } });
        for (const country of oldCountries)
          assert.equal(digest(current.find((row) => row.id === country.id)), digest(country));
        const profile = {
          name: '非洲国家杯公平竞赛奖',
          englishName: 'Africa Cup of Nations Fair Play Award',
          shortName: '非洲杯公平竞赛奖',
          externalUrl: url,
          targetType: AwardTargetType.COUNTRY,
          scopeType: AwardScopeType.CONFEDERATION,
          category: '公平竞赛奖',
          level: '团队附加分',
          competitionId: plan.competition.id,
          confederationId: plan.competition.confederationId,
          countryId: null,
          lifecycleStatus: LifecycleStatus.CURRENT,
          enabled: true,
          sortOrder: 10330,
          description:
            'CAF非洲国家杯官方团队公平竞赛奖。基础1分乘非洲杯质量、频率及当届规模系数；只计国家队团队附加分，不增加冠军或奖牌，不关联球员个人奖。',
          dataComplete: false,
          dataUpdatedAt: new Date(),
          dataRemark: coverage
        };
        const award = await tx.award.upsert({
          where: { code },
          create: { code, ...profile },
          update: profile
        });
        for (const row of results) {
          const editionData = {
            year: row.year,
            season: String(row.year),
            competitionEditionId: plan.competition.editions.find(
              (edition) => edition.year === row.year
            )!.id,
            externalUrl: row.externalUrl,
            remark: row.remark
          };
          const edition = await tx.awardEdition.upsert({
            where: { awardId_name: { awardId: award.id, name: `${row.year}年` } },
            create: { awardId: award.id, name: `${row.year}年`, ...editionData },
            update: editionData
          });
          const countryId = plan.countryMap.get(row.country)!.id;
          const data = {
            rank: 1,
            placement: '获奖',
            externalUrl: row.externalUrl,
            remark: `${row.country}成年国家队；${row.remark}`
          };
          await tx.awardRecipient.upsert({
            where: {
              editionId_targetType_countryId: {
                editionId: edition.id,
                targetType: AwardTargetType.COUNTRY,
                countryId
              }
            },
            create: {
              editionId: edition.id,
              targetType: AwardTargetType.COUNTRY,
              countryId,
              ...data
            },
            update: data
          });
        }
        const after = await bonusScores(tx, countryIds);
        assert.equal(after.details.length, 7);
        for (const country of oldCountries) {
          const delta = round(
            round(after.totals.get(country.id)!) - round(before.totals.get(country.id)!)
          );
          if (!delta) continue;
          const honorScore = round(country.honorScore! + delta);
          await tx.country.update({
            where: { id: country.id },
            data: {
              bonusHonorScore: round(country.bonusHonorScore! + delta),
              honorScore,
              averageHonorScore: country.playerCount
                ? round(honorScore / country.playerCount)
                : null
            }
          });
          console.log(`${country.name}附加分增量：${delta}`);
        }
        assert.deepEqual(await protectedData(tx, countryIds), protectedBefore, '范围外数据变化');
      },
      { isolationLevel: 'Serializable', timeout: 120000 }
    );
  }
  await verify();
}

async function verify() {
  const plan = await preflight(prisma);
  const award = plan.award;
  assert.ok(award);
  assert.equal(award.name, '非洲国家杯公平竞赛奖');
  assert.equal(award.competitionId, plan.competition.id);
  assert.equal(award.dataComplete, false);
  assert.equal(award.dataRemark, coverage);
  assert.equal(award.editions.length, 7);
  assert.equal(award.editions.flatMap((row) => row.recipients).length, 7);
  for (const row of results) {
    const edition: Prisma.AwardEditionGetPayload<{ include: { recipients: true } }> =
      award.editions.find((item) => item.year === row.year)!;
    assert.equal(
      edition.competitionEditionId,
      plan.competition.editions.find((item) => item.year === row.year)!.id
    );
    assert.equal(edition.remark, row.remark);
    assert.equal(edition.externalUrl, row.externalUrl);
    assert.equal(edition.recipients.length, 1);
    assert.equal(edition.recipients[0].rank, 1);
    assert.equal(edition.recipients[0].placement, '获奖');
    assert.equal(edition.recipients[0].externalUrl, row.externalUrl);
  }
  const scores = await bonusScores(
    prisma,
    [...plan.countryMap.values()].map((row) => row.id)
  );
  const output = [];
  for (const country of plan.countryMap.values()) {
    const detail = await countryService(prisma).findOne(country.id);
    const rows: Awaited<ReturnType<CountriesService['findOne']>>['bonusHonorDetails'] =
      detail.bonusHonorDetails.filter((row) => row.awardId === award.id);
    const expected = results.filter((row) => row.country === country.name);
    assert.equal(rows.length, expected.length);
    for (const row of rows) {
      const score = scores.details.find(
        (item) => item.countryId === country.id && item.year === row.year
      )!;
      assert.equal(row.score, score.score);
      assert.ok(row.score > 0 && row.score < 1, '不得回退为通用1分');
    }
    output.push({
      country: country.name,
      years: rows.map((row) => row.year),
      scores: rows.map((row) => row.score),
      rawSubtotal: scores.awardTotals.get(country.id),
      bonusHonorScore: detail.bonusHonorScore,
      honorScore: detail.honorScore
    });
  }
  const awardDetail = await new AwardsService(prisma as PrismaService).findOne(award.id);
  const latest = scores.details.find((row) => row.year === 2025)!;
  assert.equal(awardDetail.score, latest.score);
  console.log(
    JSON.stringify(
      { verified: true, awardId: award.id, latestScore: awardDetail.score, countries: output },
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
