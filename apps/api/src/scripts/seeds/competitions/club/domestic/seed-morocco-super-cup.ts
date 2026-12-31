import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { Prisma, PrismaClient } from '@prisma/client';
import { CompetitionsService } from '../../../../../competitions/competitions.service.js';
import { ClubsService } from '../../../../../clubs/clubs.service.js';
import { CatalogStatsService } from '../../../../../common/catalog-stats.service.js';
import type { PrismaService } from '../../../../../database/prisma.service.js';
import { runCompetitionPatchSeed, runSeed } from '../../../../helpers/competition-seed.js';
import {
  MOROCCO_SUPER_CUP_CODE as code,
  MOROCCO_SUPER_CUP_URL as url,
  MOROCCO_SUPER_CUP_METADATA as metadata,
  MOROCCO_SUPER_CUP_EXPECTED as expected,
  MOROCCO_SUPER_CUP_PATCHES as patches
} from '../../../../data/competition-results/club/domestic/morocco-super-cup.js';

const prisma = new PrismaClient();
type Db = Prisma.TransactionClient;
const profile = {
  name: '摩洛哥超级杯',
  englishName: 'Moroccan Super Cup',
  shortName: '摩洛超杯',
  alias: 'Supercoupe du Maroc、Federal Cup、Youth Cup',
  externalUrl: url,
  targetType: 'CLUB' as const,
  scopeType: 'COUNTRY' as const,
  category: '国内',
  level: '三级',
  format: '杯赛',
  lifecycleStatus: 'DISCONTINUED' as const,
  description:
    '摩洛哥联赛冠军与王座杯冠军的历史单场杯赛，现已停办。本批只录各来源赛果一致的五届；争议年份及独立前赛事暂不纳入，1975届延期至1976年3月。',
  enabled: true,
  includeInStats: true,
  dataComplete: false,
  dataUpdatedAt: new Date(metadata.lastVerifiedAt + 'T00:00:00.000Z'),
  dataRemark: metadata.notes!.join(' '),
  sortOrder: 280
};

function validateData() {
  assert.equal(patches.length, 5);
  assert.deepEqual(
    patches.map((row) => row.year),
    [1959, 1961, 1962, 1963, 1975]
  );
  assert.equal(patches.flatMap((row) => row.standings).length, 6);
  assert.equal(new Set(patches.map((row) => row.name)).size, 5);
}

async function preflight(db: Db) {
  const country = await db.country.findFirstOrThrow({ where: { uid: '34' } });
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'CAF' } });
  assert.equal(country.name, '摩洛哥');
  assert.equal(country.federationId, federation.id);
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_3_CUP' },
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
      rule.enabled,
      rule.championScore,
      rule.runnerUpScore,
      rule.coefficient,
      rule.qualityCoefficient
    ],
    ['CLUB', '国内', '三级', '杯赛', 'COUNTRY', 'TOP_TWO', 'NONE', true, 1, 0.5, 1, 0.5]
  );
  assert.ok(
    !rule.coefficients.some(
      (row) => row.countryId === country.id || row.confederationId === federation.id
    )
  );
  const clubs = await db.club.findMany({ where: { countryId: country.id } });
  for (const row of patches.flatMap((edition) => edition.standings))
    assert.equal(clubs.filter((club) => club.name === row.clubName).length, 1, row.clubName);
  const competitions = await db.competition.findMany({
    where: {
      OR: [
        { code },
        { name: profile.name },
        { shortName: profile.shortName },
        { englishName: profile.englishName },
        { externalUrl: url }
      ]
    },
    include: {
      editions: { include: { standings: { include: { club: true } } } },
      scopeCountries: true,
      scopeConfederations: true
    }
  });
  assert.ok(competitions.length <= 1, '同义赛事重复');
  const existing = competitions[0];
  if (existing) {
    assert.equal(existing.code, code);
    assert.equal(existing.countryId, country.id);
    for (const edition of existing.editions) {
      assert.ok(
        patches.some((source) => source.name === edition.name),
        '出现计划外届次'
      );
      const source = patches.find((row) => row.name === edition.name)!;
      for (const row of edition.standings)
        assert.ok(
          source.standings.some(
            (expected) =>
              expected.clubName === row.club?.name &&
              expected.placement === row.placement &&
              (expected.standingOrder ?? 0) === row.standingOrder
          ),
          '已有名次冲突'
        );
    }
  }
  return { country, federation, existing };
}

// 对全部模型标量做稳定快照；只允许本赛事、五届和赛事国家关联发生变化。
async function protectedDigest(db: Db) {
  const target = await db.competition.findUnique({
    where: { code },
    select: { id: true, editions: { select: { id: true } } }
  });
  const clubNames = patches.flatMap((row) => row.standings.map((s) => s.clubName));
  const delegates = db as unknown as Record<
    string,
    { findMany: () => Promise<Record<string, unknown>[]> }
  >;
  const rows = await Promise.all(
    Prisma.dmmf.datamodel.models.map(async (model) => {
      const delegate = model.name[0].toLowerCase() + model.name.slice(1);
      let records = await delegates[delegate].findMany();
      if (target && model.name === 'Competition')
        records = records.filter((row) => row.id !== target.id);
      if (target && ['CompetitionEdition', 'CompetitionScopeCountry'].includes(model.name)) {
        records = records.filter((row) => row.competitionId !== target.id);
      }
      if (target && model.name === 'CompetitionStanding')
        records = records.filter(
          (row) => !target.editions.some((edition) => edition.id === row.editionId)
        );
      if (model.name === 'Club')
        records = records.map((row) =>
          clubNames.includes(String(row.name))
            ? Object.fromEntries(
                Object.entries(row).filter(
                  ([key]) =>
                    ![
                      'updatedAt',
                      'trophyCount',
                      'championCount',
                      'baseHonorScore',
                      'bonusHonorScore',
                      'honorScore'
                    ].includes(key)
                )
              )
            : row
        );
      const normalized = records.map((row) => JSON.stringify(row)).sort();
      return [model.name, normalized];
    })
  );
  return createHash('sha256').update(JSON.stringify(rows)).digest('hex');
}

async function verify(db: Db) {
  const { existing, country, federation } = await preflight(db);
  assert.ok(existing, '尚未录入');
  for (const key of Object.keys(profile) as Array<keyof typeof profile>) {
    assert.deepEqual(existing[key], profile[key], key);
  }
  assert.equal(existing.confederationId, federation.id);
  assert.equal(existing.editions.length, expected.editions);
  assert.deepEqual(
    existing.scopeCountries.map((row) => row.countryId),
    [country.id]
  );
  assert.equal(existing.scopeConfederations.length, 0);
  for (const source of patches) {
    const edition = existing.editions.find((row) => row.name === source.name);
    assert.ok(edition);
    for (const key of [
      'name',
      'season',
      'year',
      'quantity',
      'host',
      'externalUrl',
      'remark',
      'standingMode',
      'includeInStats',
      'championShare',
      'championGroupKey'
    ] as const) {
      assert.deepEqual(edition[key], source[key]);
    }
    assert.deepEqual(
      edition.standings.map((row) => [row.club?.name, row.placement]).sort(),
      source.standings.map((row) => [row.clubName, row.placement]).sort()
    );
  }
  const detail = await new CompetitionsService(db as PrismaService).findOne(existing.id);
  assert.equal(detail.editions.length, 5);
  assert.equal(detail.name, profile.name);
  assert.equal(detail.shortName, profile.shortName);
  assert.equal(detail.lifecycleStatus, 'DISCONTINUED');
  console.log(
    '回读通过：摩洛超杯已停办，1959/1961/1962/1963/1975五届，6条关联荣誉，其余赛果保留来源。'
  );
}

async function verifyList() {
  const result = await new CompetitionsService(prisma as PrismaService).findAll({
    keyword: code,
    targetType: 'CLUB'
  });
  assert.equal(result.total, 1);
  assert.equal(result.items[0].shortName, profile.shortName);
  assert.equal(result.items[0].lifecycleStatus, 'DISCONTINUED');
  console.log('赛事列表可检索到唯一摩洛超杯，状态已停办。');
}

async function main() {
  validateData();
  const args = process.argv.slice(2).filter((arg) => arg !== '--');
  assert.ok(
    args.length <= 1 &&
      args.every((arg) => ['--apply', '--validate-only', '--verify-only'].includes(arg))
  );
  if (args.includes('--verify-only')) {
    await verify(prisma);
    return verifyList();
  }
  await prisma.$transaction(
    async (tx) => {
      const plan = await preflight(tx);
      if (!args.includes('--apply')) {
        console.log('只读预检通过：停办摩洛超杯五届，6条已核名次关联，其余保留来源，不新建球队。');
        return;
      }
      if (
        plan.existing?.editions.length === 5 &&
        plan.existing.editions.flatMap((row) => row.standings).length === expected.standings
      ) {
        await verify(tx);
        console.log('已经录入，重复执行无写入。');
        return;
      }
      const before = await protectedDigest(tx);
      await writeFile(
        '/private/tmp/morocco-super-cup-before-' + Date.now() + '.json',
        JSON.stringify({ before, existing: plan.existing ?? null }, null, 2),
        { mode: 0o600 }
      );
      const competition = await tx.competition.upsert({
        where: { code },
        create: {
          code,
          ...profile,
          countryId: plan.country.id,
          confederationId: plan.federation.id
        },
        update: { ...profile, countryId: plan.country.id, confederationId: plan.federation.id }
      });
      await tx.competitionScopeCountry.upsert({
        where: {
          competitionId_countryId: { competitionId: competition.id, countryId: plan.country.id }
        },
        create: { competitionId: competition.id, countryId: plan.country.id },
        update: {}
      });
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches,
        expected,
        validateOnly: false,
        completedMessage: '摩洛超杯五届录入完成。'
      });
      const ids = (
        await tx.club.findMany({
          where: { name: { in: patches.flatMap((row) => row.standings.map((s) => s.clubName!)) } }
        })
      ).map((row) => row.id);
      const catalog = new CatalogStatsService(tx as PrismaService);
      const scores = await new ClubsService(tx as PrismaService, catalog)[
        'getClubHonorSummaryStats'
      ](ids);
      const counts = await catalog.getClubStandingStats(ids);
      for (const id of ids)
        await tx.club.update({
          where: { id },
          data: {
            ...scores.get(id),
            trophyCount: counts.get(id)?.trophyCount ?? 0,
            championCount: counts.get(id)?.championCount ?? 0
          }
        });
      await verify(tx);
      assert.equal(await protectedDigest(tx), before, '范围外数据变动，回滚');
      console.log('边界校验通过：未新增俱乐部或球员关联，范围外数据不变。');
    },
    { isolationLevel: 'Serializable', timeout: 60000 }
  );
  if (args.includes('--apply')) {
    await verify(prisma);
    await verifyList();
  }
}

void runSeed(prisma, main);
