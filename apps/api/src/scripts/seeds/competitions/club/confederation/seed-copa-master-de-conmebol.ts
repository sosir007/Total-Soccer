import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from '../../../../helpers/competition-seed.js';
import {
  COPA_MASTER_DE_CONMEBOL_CLUBS as clubs,
  COPA_MASTER_DE_CONMEBOL_CODE as code,
  COPA_MASTER_DE_CONMEBOL_PATCHES as patches,
  COPA_MASTER_DE_CONMEBOL_PROFILE as profile
} from '../../../../data/competition-results/club/confederation/copa-master-de-conmebol.js';

const prisma = new PrismaClient();
const [patch] = patches;
const { competitionCode, standings, ...editionData } = patch;

async function main() {
  assert.equal(competitionCode, code);
  const verifyOnly = process.argv.includes('--verify-only');
  const validateOnly = process.argv.includes('--validate-only');
  await prisma.$transaction(async (tx) => {
    const confederations = await tx.confederation.findMany({
      where: { code: 'CONMEBOL' }
    });
    assert.equal(confederations.length, 1);
    const [confederation] = confederations;
    const clubIds = new Map<string, string>();
    for (const source of clubs) {
      const matches = await tx.club.findMany({
        where: { OR: [{ uid: source.uid }, { name: source.name }] }
      });
      assert.equal(matches.length, 1, `${source.name}实体缺失或冲突`);
      assert.equal(matches[0].uid, source.uid);
      assert.equal(matches[0].name, source.name);
      assert.equal(matches[0].country, source.countryName);
      clubIds.set(source.name, matches[0].id);
    }
    const rule = await tx.honorRule.findUniqueOrThrow({
      where: { code: 'CLUB_CONTINENTAL_LEVEL_4_CUP' },
      include: { coefficients: true }
    });
    assert.equal(rule.enabled, true);
    assert.equal(rule.isSystem, true);
    assert.equal(rule.targetType, profile.targetType);
    assert.equal(rule.scopeType, profile.scopeType);
    assert.equal(rule.category, profile.category);
    assert.equal(rule.level, profile.level);
    assert.equal(rule.format, profile.format);
    assert.equal(rule.conversionType, 'NONE');
    assert.equal(rule.placementScope, 'TOP_TWO');
    assert.deepEqual([rule.championScore, rule.runnerUpScore], [2, 1]);
    const coefficients = rule.coefficients.filter((r) => r.confederationId === confederation.id);
    assert.equal(coefficients.length, 1);
    assert.equal(coefficients[0].coefficient, 0.8);

    const matches = await tx.competition.findMany({
      where: {
        OR: [{ code }, { name: profile.name }, { englishName: profile.englishName }]
      },
      include: { editions: { include: { standings: true } } }
    });
    assert.ok(matches.length <= 1, '发现重复赛事，停止建档');
    const existing = matches[0];
    if (existing) {
      assert.equal(existing.code, code);
      assert.ok(existing.editions.length <= 1);
      for (const edition of existing.editions) {
        assert.equal(edition.name, patch.name);
        const keys = edition.standings.map((s) => `${s.placement}:${s.standingOrder}`);
        assert.equal(new Set(keys).size, keys.length);
        for (const standing of edition.standings) {
          const source = standings.find((s) => s.placement === standing.placement);
          assert.ok(source, '现有名次不属于本次冠亚军范围');
          assert.equal(standing.clubId, clubIds.get(source.clubName!));
          assert.equal(standing.countryId, null);
          assert.equal(standing.standingOrder, 0);
        }
      }
    }
    if (validateOnly) return;
    const honorCount = await tx.playerTeamHonor.count();
    if (!verifyOnly) {
      const competition = await tx.competition.upsert({
        where: { code },
        create: { code, ...profile, confederationId: confederation.id },
        update: { ...profile, confederationId: confederation.id, countryId: null }
      });
      await tx.competitionScopeConfederation.upsert({
        where: {
          competitionId_confederationId: {
            competitionId: competition.id,
            confederationId: confederation.id
          }
        },
        create: { competitionId: competition.id, confederationId: confederation.id },
        update: {}
      });
      const edition = await tx.competitionEdition.upsert({
        where: { competitionId_name: { competitionId: competition.id, name: patch.name! } },
        create: { competitionId: competition.id, ...editionData, name: patch.name! },
        update: editionData
      });
      for (const source of standings) {
        const slot = await tx.competitionStanding.findFirst({
          where: { editionId: edition.id, placement: source.placement, standingOrder: 0 }
        });
        if (!slot)
          await tx.competitionStanding.create({
            data: {
              editionId: edition.id,
              placement: source.placement,
              clubId: clubIds.get(source.clubName!)!,
              standingOrder: 0
            }
          });
      }
    }
    const result = await tx.competition.findUniqueOrThrow({
      where: { code },
      include: {
        editions: { include: { standings: true } },
        scopeConfederations: true,
        scopeCountries: true
      }
    });
    for (const field of Object.keys(profile) as Array<keyof typeof profile>)
      assert.deepEqual(result[field], profile[field], field);
    assert.equal(result.confederationId, confederation.id);
    assert.deepEqual(result.scopeCountries, []);
    assert.deepEqual(
      result.scopeConfederations.map((r) => r.confederationId),
      [confederation.id]
    );
    assert.equal(result.editions.length, 1);
    const [edition] = result.editions;
    for (const field of Object.keys(editionData) as Array<keyof typeof editionData>)
      assert.deepEqual(edition[field], editionData[field], field);
    assert.equal(edition.standings.length, 2);
    for (const source of standings) {
      const row = edition.standings.find((s) => s.placement === source.placement);
      assert.ok(row);
      assert.equal(row.clubId, clubIds.get(source.clubName!));
    }
    for (const old of existing?.editions.flatMap((e) => e.standings) ?? [])
      assert.deepEqual(
        edition.standings.find((s) => s.id === old.id),
        old
      );
    assert.equal(await tx.playerTeamHonor.count(), honorCount);
    console.log('回读通过：1996南美足联大师杯四队，圣保罗冠军、米内罗竞技亚军；无球员荣誉写入。');
  });
  if (validateOnly) console.log('只读预检通过：球队实体、独立赛事及洲际四级规则一致。');
}

void runSeed(prisma, main);
