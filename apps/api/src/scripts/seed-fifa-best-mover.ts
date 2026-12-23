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
  FIFA_BEST_MOVER_CATEGORY,
  FIFA_BEST_MOVER_HONOR_RULES as rules
} from '../honor-rules/annual-team-honor-rules.js';
import {
  FIFA_BEST_MOVER_CODE as code,
  FIFA_BEST_MOVER_URL as url,
  FIFA_BEST_MOVER_VERIFIED_AT as verifiedAt,
  FIFA_BEST_MOVER_COVERAGE as coverage,
  FIFA_BEST_MOVER_COUNTRIES as countries,
  FIFA_BEST_MOVER_RESULTS as results,
  fifaBestMoverSource,
  fifaBestMoverEditionRemark,
  fifaBestMoverRecipientRemark
} from './data/fifa-best-mover-of-the-year.js';

const prisma = new PrismaClient();
const apply = process.argv.includes('--apply');
const validateData = process.argv.includes('--validate-data');
const round = (value: number) => Math.round(value * 100) / 100;
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const ordered = { orderBy: { id: 'asc' as const } };
const awardInclude = { editions: { ...ordered, include: { recipients: ordered } } };
const points = (rank: number) => (rank === 1 ? 1 : rank === 2 ? 0.5 : 0.3);
const sumDetails = (rows: Array<{ score: number }> = []) =>
  round(rows.reduce((sum, row) => sum + row.score, 0));

async function preflight(db: Prisma.TransactionClient) {
  assert.deepEqual(
    results.map((row) => row.year),
    Array.from({ length: 33 }, (_, i) => 1993 + i)
  );
  assert.equal(results.flatMap((row) => row.recipients).length, 99);
  const mappings = await db.country.findMany({
    where: { name: { in: countries.map((row) => row.name) } }
  });
  const countryMap = new Map(
    countries.map((definition) => {
      const matches = mappings.filter(
        (row) =>
          row.name === definition.name &&
          row.uid === definition.uid &&
          row.isHistorical === definition.isHistorical
      );
      assert.equal(matches.length, 1, `${definition.name} UID ${definition.uid} 映射必须唯一`);
      assert.equal(matches[0].detailRedirectCountryId, null, '获奖实体不能重定向到其他国家');
      return [definition.sourceCountryName, matches[0]] as const;
    })
  );
  assert.equal(new Set([...countryMap.values()].map((row) => row.id)).size, 71);
  const historicalIds = [...countryMap.values()]
    .filter((row) => row.isHistorical)
    .map((row) => row.id);
  assert.equal(
    await db.countrySuccessor.count({ where: { historicalCountryId: { in: historicalIds } } }),
    0,
    '历史获奖实体已有继承关系，请先核验新增分数的继承范围'
  );
  const award = await db.award.findUnique({ where: { code }, include: awardInclude });
  if (award) {
    assert.equal(award.targetType, AwardTargetType.COUNTRY);
    assert.equal(award.scopeType, AwardScopeType.WORLD);
    for (const edition of award.editions) {
      const planned = results.find((row) => String(row.year) === edition.name);
      assert.ok(planned, `未知届次${edition.name}，不自动删除`);
      for (const recipient of edition.recipients) {
        assert.equal(recipient.targetType, AwardTargetType.COUNTRY);
        assert.ok(
          planned.recipients.some(
            (row) => countryMap.get(row.sourceCountryName)!.id === recipient.countryId
          ),
          '存在计划范围外获奖者，不自动覆盖'
        );
      }
    }
  }
  return { countryMap, award };
}

// Preserve unrelated data and caches, including the original IDs of all other awards.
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
    db.teamHonorRule.findMany({
      ...ordered,
      where: { code: { notIn: rules.map((row) => row.code) } }
    }),
    db.awardRule.findMany(ordered),
    db.honorRule.findMany({ ...ordered, include: { coefficients: ordered } }),
    db.countrySuccessor.findMany({
      orderBy: [{ historicalCountryId: 'asc' }, { successorCountryId: 'asc' }]
    })
  ]);
  const countryProfiles = countryRows.map((row) =>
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
      countryProfiles,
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

function countryService(db: Prisma.TransactionClient) {
  const client = db as PrismaService;
  return new CountriesService(client, new CatalogStatsService(client));
}

async function main() {
  const plan = await preflight(prisma);
  const countryIds = [...plan.countryMap.values()].map((row) => row.id);
  const oldCountries = [...plan.countryMap.values()];
  const [beforeMaps, oldRules, protectedBefore] = await Promise.all([
    countryService(prisma)['getCountryBonusHonorDetailMap'](countryIds),
    prisma.teamHonorRule.findMany({
      ...ordered,
      where: { code: { in: rules.map((row) => row.code) } }
    }),
    protectedData(prisma, countryIds)
  ]);
  const expected = new Map(countryIds.map((id) => [id, 0]));
  for (const edition of results)
    for (const row of edition.recipients) {
      const id = plan.countryMap.get(row.sourceCountryName)!.id;
      expected.set(id, round(expected.get(id)! + points(row.rank)));
    }
  assert.equal(round([...expected.values()].reduce((sum, value) => sum + value, 0)), 59.9);
  console.log(
    JSON.stringify({
      mode: apply ? 'apply' : validateData ? 'validate-data' : 'validate-only',
      editions: results.length,
      recipients: 99,
      countries: countryIds.length,
      scores: [1, 0.5, 0.3],
      coverage
    })
  );
  if (!apply && !validateData) return;

  const deltas = new Map<string, number>();
  if (apply) {
    const snapshotPath = `/private/tmp/fifa-best-mover-before-${Date.now()}.json`;
    await writeFile(
      snapshotPath,
      JSON.stringify(
        {
          verifiedAt,
          oldCountries,
          oldRules,
          oldAward: plan.award,
          protectedBefore,
          beforeMaps: [...beforeMaps]
        },
        null,
        2
      ),
      { mode: 0o600 }
    );
    console.log(`写前快照：${snapshotPath}`);
    await prisma.$transaction(
      async (tx) => {
        assert.deepEqual(
          await protectedData(tx, countryIds),
          protectedBefore,
          '数据库已变化，请重新核验'
        );
        const currentCountries = await tx.country.findMany({ where: { id: { in: countryIds } } });
        for (const before of oldCountries)
          assert.equal(
            digest(currentCountries.find((row) => row.id === before.id)),
            digest(before),
            `${before.name}数据已变化`
          );
        assert.equal(
          digest(await tx.award.findUnique({ where: { code }, include: awardInclude })),
          digest(plan.award),
          '本奖项已变化'
        );
        assert.equal(
          digest(
            await tx.teamHonorRule.findMany({
              ...ordered,
              where: { code: { in: rules.map((row) => row.code) } }
            })
          ),
          digest(oldRules),
          '计分规则已变化'
        );
        for (const rule of rules)
          await tx.teamHonorRule.upsert({ where: { code: rule.code }, create: rule, update: rule });
        const profile = {
          name: '国际足联年度最佳进步奖',
          englishName: 'FIFA Best Mover of the Year',
          shortName: 'FIFA年度最佳进步奖',
          externalUrl: url,
          targetType: AwardTargetType.COUNTRY,
          scopeType: AwardScopeType.WORLD,
          category: FIFA_BEST_MOVER_CATEGORY,
          level: '团队附加分',
          lifecycleStatus: LifecycleStatus.CURRENT,
          description:
            '保存FIFA男子国家队1993—2006正式最佳进步奖历史与2007年起年度Best Movers最终榜。早期按原评选指数，后期按年终排名积分年增长，不按名次涨幅；2018年排名体系更换，增长值不跨年比较。年度第一、第二、第三名各计1、0.5、0.3分；并列按原榜名次，不补空缺。国家队团队附加荣誉，不增加赛事冠军、奖牌或球员荣誉。',
          dataComplete: true,
          dataUpdatedAt: new Date(`${verifiedAt}T00:00:00Z`),
          dataRemark: coverage,
          enabled: true,
          sortOrder: 20410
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
            externalUrl: fifaBestMoverSource(row.year),
            remark: fifaBestMoverEditionRemark(row.year)
          };
          const edition = await tx.awardEdition.upsert({
            where: { awardId_name: { awardId: award.id, name: String(row.year) } },
            create: { awardId: award.id, name: String(row.year), ...editionData },
            update: editionData
          });
          for (const recipient of row.recipients) {
            const countryId = plan.countryMap.get(recipient.sourceCountryName)!.id;
            const data = {
              rank: recipient.rank,
              placement: ['第一名', '第二名', '第三名'][recipient.rank - 1],
              externalUrl: editionData.externalUrl,
              remark: fifaBestMoverRecipientRemark(recipient) || null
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
        }
        const afterMaps = await countryService(tx)['getCountryBonusHonorDetailMap'](countryIds);
        for (const country of oldCountries) {
          const oldRows = beforeMaps.get(country.id) ?? [];
          const newRows = afterMaps.get(country.id) ?? [];
          const oldAwardScore = sumDetails(oldRows.filter((row) => row.awardId === plan.award?.id));
          assert.equal(
            sumDetails(newRows.filter((row) => row.awardId === award.id)),
            expected.get(country.id)
          );
          assert.equal(
            digest(
              newRows
                .filter((row) => row.awardId !== award.id)
                .sort((a, b) => a.id.localeCompare(b.id))
            ),
            digest(
              oldRows
                .filter((row) => row.awardId !== plan.award?.id)
                .sort((a, b) => a.id.localeCompare(b.id))
            ),
            `${country.name}其他附加荣誉变化`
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
        assert.deepEqual(
          await protectedData(tx, countryIds),
          protectedBefore,
          '范围外数据发生变化'
        );
      },
      { timeout: 120000, isolationLevel: 'Serializable' }
    );
  }

  const award = await prisma.award.findUniqueOrThrow({ where: { code }, include: awardInclude });
  assert.equal(award.editions.length, 33);
  assert.equal(award.editions.flatMap((row) => row.recipients).length, 99);
  for (const row of results) {
    const edition = award.editions.find((item) => item.name === String(row.year))!;
    assert.equal(edition.recipients.length, row.recipients.length);
    for (const planned of row.recipients) {
      const stored = edition.recipients.find(
        (item) => item.countryId === plan.countryMap.get(planned.sourceCountryName)!.id
      )!;
      assert.equal(stored.rank, planned.rank);
      assert.equal(stored.targetType, AwardTargetType.COUNTRY);
      assert.equal(stored.playerId, null);
      assert.equal(stored.clubId, null);
    }
  }
  // Existing edition and recipient IDs must survive a repeated import.
  for (const edition of plan.award?.editions ?? []) {
    const stored = award.editions.find((row) => row.id === edition.id)!;
    assert.ok(stored);
    for (const row of edition.recipients)
      assert.ok(stored.recipients.some((item) => item.id === row.id));
  }
  const client = prisma as PrismaService;
  const detail = await new AwardsService(client).findOne(award.id);
  assert.equal(detail.score, 1);
  assert.deepEqual(
    detail.scoreBreakdown.map((row) => row.score),
    [1, 0.5, 0.3]
  );
  const service = countryService(prisma);
  const changes = [];
  for (const country of oldCountries) {
    const data = await service.findOne(country.id);
    assert.equal(
      sumDetails(data.bonusHonorDetails.filter((row) => row.awardId === award.id)),
      expected.get(country.id),
      `${country.name}详情实际计分`
    );
    for (const row of data.bonusHonorDetails.filter((row) => row.awardId === award.id))
      assert.equal(row.score, points(row.rank!));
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
      if (!country.isHistorical) assert.equal(data.bonusHonorScore, cached.bonusHonorScore);
      else
        assert.equal(
          data.honorScore,
          round((data.baseHonorScore ?? 0) + (data.bonusHonorScore ?? 0))
        );
      changes.push({ name: country.name, delta });
    }
  }
  assert.deepEqual(await protectedData(prisma, countryIds), protectedBefore);
  console.log(
    JSON.stringify({
      readback: 'passed',
      editions: 33,
      recipients: 99,
      countries: 71,
      totalScore: 59.9,
      totalDelta: round(changes.reduce((sum, row) => sum + row.delta, 0)),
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
