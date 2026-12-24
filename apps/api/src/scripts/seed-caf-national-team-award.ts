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
import {
  CAF_TEAM_AWARD_CODE as code,
  CAF_TEAM_AWARD_URL as url,
  CAF_TEAM_AWARD_VERIFIED_AT as verifiedAt,
  CAF_TEAM_AWARD_COVERAGE as coverage,
  CAF_TEAM_AWARD_COUNTRIES as countries,
  CAF_TEAM_AWARD_RESULTS as results,
  cafTeamAwardPlacement,
  cafTeamAwardSource,
  cafTeamAwardEditionRemark
} from './data/caf-national-team-of-the-year.js';

const prisma = new PrismaClient();
const apply = process.argv.includes('--apply');
const validateData = process.argv.includes('--validate-data');
const round = (value: number) => Math.round(value * 100) / 100;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const ordered = { orderBy: { id: 'asc' as const } };
const awardInclude = { editions: { ...ordered, include: { recipients: ordered } } };
const sumDetails = (rows: Array<{ score: number }> = []) =>
  round(rows.reduce((sum, row) => sum + row.score, 0));
const sortedDetails = (rows: Array<{ id: string }>) =>
  [...rows].sort((a, b) => a.id.localeCompare(b.id));

function service(db: Prisma.TransactionClient) {
  const client = db as PrismaService;
  return new CountriesService(client, new CatalogStatsService(client));
}

async function preflight(db: Prisma.TransactionClient) {
  assert.deepEqual(
    results.map((row) => row.year),
    Array.from({ length: 47 }, (_, i) => i + 1980).filter((year) => ![2020, 2021].includes(year))
  );
  assert.equal(results.filter((row) => row.team === '成年队').length, 44);
  const [federations, mappings, ruleRows, award] = await Promise.all([
    db.confederation.findMany({ where: { code: 'CAF' } }),
    db.country.findMany({ where: { uid: { in: countries.map((row) => row.uid) } } }),
    db.teamHonorRule.findMany({
      where: {
        code: {
          in: [
            'COUNTRY_CONFEDERATION_TEAM_OF_THE_YEAR',
            'COUNTRY_CONFEDERATION_TEAM_OF_THE_YEAR_DISPLAY_ONLY'
          ]
        }
      }
    }),
    db.award.findUnique({ where: { code }, include: awardInclude })
  ]);
  assert.equal(federations.length, 1);
  const countryMap = new Map(
    countries.map((definition) => {
      const matches = mappings.filter(
        (row) => row.uid === definition.uid && row.name === definition.name
      );
      assert.equal(matches.length, 1, `${definition.name} UID ${definition.uid}映射必须唯一`);
      assert.equal(matches[0].federationId, federations[0].id);
      assert.equal(matches[0].isHistorical, false);
      assert.equal(matches[0].detailRedirectCountryId, null);
      return [definition.name, matches[0]] as const;
    })
  );
  assert.equal(countryMap.size, 14);
  assert.equal(ruleRows.length, 2, '现有成年1分、青年仅展示0分规则必须齐全');
  for (const rule of ruleRows) {
    assert.equal(rule.enabled, true);
    assert.equal(rule.targetType, AwardTargetType.COUNTRY);
    assert.equal(rule.scopeType, AwardScopeType.CONFEDERATION);
    assert.equal(rule.category, '年度最佳团队');
    assert.equal(rule.baseScore * rule.coefficient, rule.code.endsWith('_DISPLAY_ONLY') ? 0 : 1);
  }
  if (award) {
    assert.equal(award.targetType, AwardTargetType.COUNTRY);
    assert.equal(award.scopeType, AwardScopeType.CONFEDERATION);
    for (const edition of award.editions) {
      const planned = results.find((row) => String(row.year) === edition.name);
      assert.ok(planned, `未知届次${edition.name}，不自动删除`);
      for (const recipient of edition.recipients) {
        assert.equal(recipient.targetType, AwardTargetType.COUNTRY);
        assert.equal(
          recipient.countryId,
          countryMap.get(planned.country)!.id,
          '现有获奖者与计划冲突，请先核对'
        );
      }
    }
  }
  return { confederationId: federations[0].id, countryMap, award };
}

// Exclude only the three score cache fields on affected countries; preserve all other data.
async function protectedData(db: Prisma.TransactionClient, countryIds: string[]) {
  const [
    countryRows,
    clubs,
    competitions,
    players,
    careers,
    playerHonors,
    teamHonors,
    awards,
    teamRules,
    awardRules,
    honorRules,
    successors
  ] = await Promise.all([
    db.country.findMany(ordered),
    db.club.findMany(ordered),
    db.competition.findMany({
      ...ordered,
      include: { editions: { ...ordered, include: { standings: ordered } } }
    }),
    db.player.findMany(ordered),
    db.playerCareer.findMany(ordered),
    db.playerHonor.findMany(ordered),
    db.playerTeamHonor.findMany(ordered),
    db.award.findMany({ ...ordered, where: { code: { not: code } }, include: awardInclude }),
    db.teamHonorRule.findMany(ordered),
    db.awardRule.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } }),
    db.countrySuccessor.findMany({
      orderBy: [{ historicalCountryId: 'asc' }, { successorCountryId: 'asc' }]
    })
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
      clubs,
      competitions,
      players,
      careers,
      playerHonors,
      teamHonors,
      awards,
      teamRules,
      awardRules,
      honorRules,
      successors
    }).map(([key, value]) => [key, digest(value)])
  );
}

async function main() {
  const plan = await preflight(prisma);
  const oldCountries = [...plan.countryMap.values()];
  const countryIds = oldCountries.map((row) => row.id);
  const [beforeMaps, protectedBefore] = await Promise.all([
    service(prisma)['getCountryBonusHonorDetailMap'](countryIds),
    protectedData(prisma, countryIds)
  ]);
  const expected = new Map(countryIds.map((id) => [id, 0]));
  for (const row of results) {
    const id = plan.countryMap.get(row.country)!.id;
    expected.set(id, expected.get(id)! + (row.team === '成年队' ? 1 : 0));
  }
  assert.equal(expected.get(plan.countryMap.get('阿尔及利亚')!.id), 7);
  console.log(
    JSON.stringify({
      mode: apply ? 'apply' : validateData ? 'validate-data' : 'validate-only',
      editions: 45,
      countries: countryIds.length,
      adult: 44,
      displayOnly: 1,
      coverage
    })
  );
  if (!apply && !validateData) return;
  const deltas = new Map<string, number>();
  if (apply) {
    const snapshot = `/private/tmp/caf-team-award-history-before-${Date.now()}.json`;
    await writeFile(
      snapshot,
      JSON.stringify(
        {
          verifiedAt,
          oldAward: plan.award,
          oldCountries,
          beforeMaps: [...beforeMaps],
          protectedBefore
        },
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
          '数据库已变化，请重新核验'
        );
        const currentCountries = await tx.country.findMany({ where: { id: { in: countryIds } } });
        for (const country of oldCountries)
          assert.equal(
            digest(currentCountries.find((row) => row.id === country.id)),
            digest(country),
            `${country.name}已发生变化`
          );
        assert.equal(
          digest(await tx.award.findUnique({ where: { code }, include: awardInclude })),
          digest(plan.award)
        );
        const profile = {
          name: '非洲年度最佳国家队',
          englishName: 'African National Team of the Year',
          shortName: '非洲年度最佳国家队',
          externalUrl: url,
          targetType: AwardTargetType.COUNTRY,
          scopeType: AwardScopeType.CONFEDERATION,
          category: '年度最佳团队',
          level: '团队附加分',
          confederationId: plan.confederationId,
          lifecycleStatus: LifecycleStatus.CURRENT,
          description:
            '按已确认的维基合并历史名单，统一展示1980–2003《法国足球》评选及2004年起CAF评选，逐届注明评选方和来源差异。两个阶段的成年队最终获奖统一计团队附加分1分；青年队获主奖明确标注仅展示0分。1990、1991依维基收录；1992按维基只录科特迪瓦，RSSSF共同获奖说法留在该届来源说明。只统计最终获奖，不录第二、第三名或提名；女足和独立青年队奖不混入，不自动关联球员。',
          dataComplete: true,
          dataUpdatedAt: new Date(`${verifiedAt}T00:00:00Z`),
          dataRemark: coverage,
          enabled: true,
          sortOrder: 20400
        };
        const award = await tx.award.upsert({
          where: { code },
          create: { code, ...profile },
          update: profile
        });
        for (const row of results) {
          const externalUrl = cafTeamAwardSource(row);
          const editionData = {
            year: row.year,
            season: String(row.year),
            externalUrl,
            remark: cafTeamAwardEditionRemark(row)
          };
          const edition = await tx.awardEdition.upsert({
            where: { awardId_name: { awardId: award.id, name: String(row.year) } },
            create: { awardId: award.id, name: String(row.year), ...editionData },
            update: editionData
          });
          const countryId = plan.countryMap.get(row.country)!.id;
          const data = {
            rank: 1,
            placement: cafTeamAwardPlacement(row),
            externalUrl,
            remark: `${row.country}${row.team}；${editionData.remark}`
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
        const afterMaps = await service(tx)['getCountryBonusHonorDetailMap'](countryIds);
        for (const country of oldCountries) {
          const oldRows = beforeMaps.get(country.id) ?? [];
          const newRows = afterMaps.get(country.id) ?? [];
          const oldAwardScore = sumDetails(oldRows.filter((row) => row.awardId === plan.award?.id));
          assert.equal(
            sumDetails(newRows.filter((row) => row.awardId === award.id)),
            expected.get(country.id)
          );
          assert.equal(
            digest(sortedDetails(newRows.filter((row) => row.awardId !== award.id))),
            digest(sortedDetails(oldRows.filter((row) => row.awardId !== plan.award?.id))),
            `${country.name}其他附加荣誉发生变化`
          );
          const delta = round(expected.get(country.id)! - oldAwardScore);
          deltas.set(country.id, delta);
          if (!delta) continue;
          const bonusHonorScore = round((country.bonusHonorScore ?? 0) + delta);
          const honorScore = round(
            (country.honorScore ?? (country.baseHonorScore ?? 0) + (country.bonusHonorScore ?? 0)) +
              delta
          );
          await tx.country.update({
            where: { id: country.id },
            data: {
              bonusHonorScore,
              honorScore,
              averageHonorScore: country.playerCount
                ? round(honorScore / country.playerCount)
                : null
            }
          });
        }
        assert.deepEqual(await protectedData(tx, countryIds), protectedBefore, '范围外数据变化');
      },
      { isolationLevel: 'Serializable', timeout: 120000 }
    );
  }
  const award = await prisma.award.findUniqueOrThrow({ where: { code }, include: awardInclude });
  assert.equal(award.name, '非洲年度最佳国家队');
  assert.equal(award.dataComplete, true);
  assert.equal(award.editions.length, 45);
  assert.equal(award.editions.flatMap((row) => row.recipients).length, 45);
  for (const source of results) {
    const edition = award.editions.find((row) => row.name === String(source.year))!;
    assert.equal(edition.recipients.length, 1);
    assert.equal(edition.remark, cafTeamAwardEditionRemark(source));
    const recipient = edition.recipients[0];
    assert.equal(recipient.countryId, plan.countryMap.get(source.country)!.id);
    assert.equal(recipient.placement, cafTeamAwardPlacement(source));
    assert.equal(recipient.rank, 1);
    assert.equal(recipient.playerId, null);
    assert.equal(recipient.clubId, null);
  }
  for (const edition of plan.award?.editions ?? []) {
    const stored = award.editions.find((row) => row.id === edition.id)!;
    assert.ok(stored);
    for (const row of edition.recipients)
      assert.ok(stored.recipients.some((item) => item.id === row.id));
  }
  const detail = await new AwardsService(prisma as PrismaService).findOne(award.id);
  assert.equal(detail.score, 1);
  assert.ok(detail.scoreBreakdown.some((row) => row.label === '仅展示' && row.score === 0));
  const changes = [];
  for (const country of oldCountries) {
    const data = await service(prisma).findOne(country.id);
    const rows = data.bonusHonorDetails.filter((row) => row.awardId === award.id);
    assert.equal(rows.length, results.filter((row) => row.country === country.name).length);
    assert.equal(sumDetails(rows), expected.get(country.id));
    for (const row of rows)
      assert.equal(
        row.score,
        results.find((source) => source.year === row.year)!.team === '成年队' ? 1 : 0
      );
    if (apply) {
      const delta = deltas.get(country.id)!;
      const cached = await prisma.country.findUniqueOrThrow({ where: { id: country.id } });
      assert.equal(cached.bonusHonorScore, round((country.bonusHonorScore ?? 0) + delta));
      assert.equal(
        cached.honorScore,
        round(
          (country.honorScore ?? (country.baseHonorScore ?? 0) + (country.bonusHonorScore ?? 0)) +
            delta
        )
      );
      assert.equal(
        sumDetails(data.bonusHonorDetails),
        round(sumDetails(beforeMaps.get(country.id)) + delta)
      );
      assert.equal(data.bonusHonorScore, cached.bonusHonorScore);
      changes.push({ name: country.name, awardScore: expected.get(country.id), delta });
    }
  }
  assert.deepEqual(await protectedData(prisma, countryIds), protectedBefore);
  console.log(
    JSON.stringify({
      readback: 'passed',
      editions: detail.editions.length,
      recipients: 45,
      adult: 44,
      displayOnly: 1,
      totalScore: 44,
      totalDelta: changes.reduce((sum, row) => sum + row.delta, 0),
      changes
    })
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
