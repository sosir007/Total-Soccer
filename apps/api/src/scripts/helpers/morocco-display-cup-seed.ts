import 'reflect-metadata';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { writeFile } from 'node:fs/promises';
import { Prisma, type PrismaClient } from '@prisma/client';
import { ClubsService } from '../../clubs/clubs.service.js';
import { CatalogStatsService } from '../../common/catalog-stats.service.js';
import { CompetitionsService } from '../../competitions/competitions.service.js';
import type { PrismaService } from '../../database/prisma.service.js';
import { runCompetitionPatchSeed } from './competition-seed.js';
import {
  MOROCCO_HISTORICAL_DISPLAY_CUPS as cups,
  MOROCCO_DISPLAY_CUP_SETTINGS as settings
} from '../data/morocco-historical-display-cups.js';

type Db = Prisma.TransactionClient;
type Cup = (typeof cups)[number];
const digest = (value: unknown) => createHash('sha256').update(JSON.stringify(value)).digest('hex');
const included = {
  include: {
    editions: { include: { standings: { include: { club: true } } } },
    scopeCountries: true,
    scopeConfederations: true
  }
} as const;

function profile(cup: Cup) {
  return {
    ...settings,
    ...cup.profile,
    dataUpdatedAt: new Date(cup.metadata.lastVerifiedAt + 'T00:00:00.000Z'),
    dataRemark: cup.metadata.notes!.join(' ')
  };
}

async function preflight(db: Db, selected: Cup[]) {
  const country = await db.country.findFirstOrThrow({ where: { uid: '34' } });
  const federation = await db.confederation.findFirstOrThrow({ where: { code: 'CAF' } });
  assert.equal(country.name, '摩洛哥');
  assert.equal(country.federationId, federation.id);
  const clubs = await db.club.findMany({ where: { countryId: country.id } });
  assert.deepEqual(
    clubs.map((row) => [row.uid, row.name]).sort(),
    [
      ['1201001', '卡萨布兰卡维达德'],
      ['1201011', '卡萨布兰卡拉贾']
    ].sort(),
    '摩洛哥球队已变化，需要重新检查历史名次映射'
  );
  const wydad = clubs.find((row) => row.uid === '1201001')!;
  const targets = [];
  for (const cup of selected) {
    assert.equal(cup.patches.length, cup.expectedEditions);
    assert.equal(cup.patches.flatMap((row) => row.standings).length, cup.expectedStandings);
    assert.ok(cup.patches.every((row) => row.includeInStats === false));
    const rows = await db.competition.findMany({
      where: {
        OR: [
          { code: cup.code },
          { name: cup.profile.name },
          { shortName: cup.profile.shortName },
          { englishName: cup.profile.englishName },
          { externalUrl: cup.profile.externalUrl }
        ]
      },
      ...included
    });
    assert.ok(rows.length <= 1, cup.code + '同义赛事重复');
    const existing = rows[0];
    if (existing) {
      assert.equal(existing.code, cup.code);
      assert.equal(existing.countryId, country.id);
      for (const edition of existing.editions) {
        const source = cup.patches.find((row) => row.name === edition.name);
        assert.ok(source, '出现计划外届次');
        for (const standing of edition.standings) {
          assert.equal(standing.clubId, wydad.id);
          assert.equal(standing.placement, 'CHAMPION');
          assert.equal(standing.standingOrder, 0);
          assert.ok(source.standings.some((row) => row.clubName === wydad.name));
        }
        assert.ok(edition.standings.length <= source.standings.length);
      }
    }
    targets.push({ cup, existing });
  }
  return { country, federation, wydad, targets };
}

async function protectedDigest(db: Db, selected: Cup[]) {
  const competitions = await db.competition.findMany({
    where: { code: { in: selected.map((c) => c.code) } },
    select: { id: true, editions: { select: { id: true } } }
  });
  const ids = competitions.map((row) => row.id);
  const editionIds = competitions.flatMap((row) => row.editions.map((edition) => edition.id));
  const delegates = db as unknown as Record<
    string,
    { findMany: () => Promise<Record<string, unknown>[]> }
  >;
  const tables = await Promise.all(
    Prisma.dmmf.datamodel.models.map(async (model) => {
      const delegate = model.name[0].toLowerCase() + model.name.slice(1);
      let records = await delegates[delegate].findMany();
      if (model.name === 'Competition')
        records = records.filter((r) => !ids.includes(String(r.id)));
      if (['CompetitionEdition', 'CompetitionScopeCountry'].includes(model.name))
        records = records.filter((r) => !ids.includes(String(r.competitionId)));
      if (model.name === 'CompetitionStanding')
        records = records.filter((r) => !editionIds.includes(String(r.editionId)));
      return [model.name, records.map((row) => JSON.stringify(row)).sort()];
    })
  );
  return digest(tables);
}

async function businessState(db: Db, clubId: string) {
  const catalog = new CatalogStatsService(db as PrismaService);
  const service = new ClubsService(db as PrismaService, catalog);
  const [scores, counts] = await Promise.all([
    service['getClubHonorSummaryStats']([clubId]),
    catalog.getClubStandingStats([clubId])
  ]);
  return { scores: scores.get(clubId), counts: counts.get(clubId) };
}

async function verify(db: Db, selected: Cup[]) {
  const plan = await preflight(db, selected);
  const service = new ClubsService(
    db as PrismaService,
    new CatalogStatsService(db as PrismaService)
  );
  const groups = await service['getClubHonorGroups'](plan.wydad.id);
  for (const { cup, existing } of plan.targets) {
    assert.ok(existing);
    const expected = profile(cup);
    for (const key of Object.keys(expected) as Array<keyof typeof expected>) {
      assert.deepEqual(existing[key], expected[key], cup.code + ':' + key);
    }
    assert.equal(existing.confederationId, plan.federation.id);
    assert.deepEqual(
      existing.scopeCountries.map((row) => row.countryId),
      [plan.country.id]
    );
    assert.equal(existing.scopeConfederations.length, 0);
    assert.equal(existing.editions.length, cup.expectedEditions);
    assert.equal(existing.editions.flatMap((row) => row.standings).length, cup.expectedStandings);
    for (const source of cup.patches) {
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
        'championGroupKey',
        'championShare'
      ] as const) {
        assert.deepEqual(edition[key], source[key], source.name + ':' + key);
      }
      assert.deepEqual(
        edition.standings.map((row) => [row.club?.name, row.placement, row.remark]).sort(),
        source.standings.map((row) => [row.clubName, row.placement, row.remark]).sort()
      );
    }
    const detail = await new CompetitionsService(db as PrismaService).findOne(existing.id);
    assert.equal(detail.includeInStats, false);
    assert.equal(detail.editions.length, cup.expectedEditions);
    const group = groups.find((row) => row.competition.code === cup.code);
    assert.ok(group, '球队详情缺少仅展示分组');
    assert.equal(group.competition.includeInStats, false);
    assert.equal(group.placements.CHAMPION.length, cup.expectedStandings);
    assert.ok(group.placements.CHAMPION.every((row) => row.includeInStats === false));
    const summary = await service.findHonorSummary({
      competitionId: existing.id,
      clubId: plan.wydad.id
    });
    assert.equal(summary.total, 0, '仅展示赛事被纳入计分榜');
    // 列表服务使用批量事务，仅在提交后的独立回读中调用，避免嵌套事务。
    if ('$transaction' in db) {
      const list = await new CompetitionsService(db as PrismaService).findAll({
        keyword: cup.code,
        targetType: 'CLUB'
      });
      assert.equal(list.total, 1);
      assert.equal(list.items[0].includeInStats, false);
    }
  }
  console.log('回读通过：两级统计开关均关闭，维达德详情保留历史冠军，计分榜排除。');
}

export async function seedMoroccoHistoricalDisplayCups(
  prisma: PrismaClient,
  requestedCodes?: string[]
) {
  const selected = requestedCodes ? cups.filter((cup) => requestedCodes.includes(cup.code)) : cups;
  assert.ok(selected.length > 0);
  const args = process.argv.slice(2).filter((arg) => arg !== '--');
  assert.ok(
    args.length <= 1 &&
      args.every((arg) => ['--apply', '--validate-only', '--verify-only'].includes(arg))
  );
  if (args.includes('--verify-only')) return verify(prisma, selected);
  let expectedFingerprint: string | undefined;
  await prisma.$transaction(
    async (tx) => {
      const plan = await preflight(tx, selected);
      if (!args.includes('--apply')) {
        console.log(
          '只读预检通过：' +
            selected.map((cup) => cup.profile.name).join('、') +
            '，只关联维达德的仅展示冠军，不改变积分或奖杯数。'
        );
        return;
      }
      if (
        plan.targets.every(
          ({ cup, existing }) =>
            existing?.editions.length === cup.expectedEditions &&
            existing.editions.flatMap((row) => row.standings).length === cup.expectedStandings
        )
      ) {
        await verify(tx, selected);
        console.log('已录入，重复执行无写入。');
        return;
      }
      const before = await protectedDigest(tx, selected);
      const businessBefore = await businessState(tx, plan.wydad.id);
      await writeFile(
        '/private/tmp/morocco-historical-display-cups-before-' + Date.now() + '.json',
        JSON.stringify(
          { targets: plan.targets, wydad: plan.wydad, protectedDigest: before, businessBefore },
          null,
          2
        ),
        { mode: 0o600 }
      );
      for (const { cup, existing } of plan.targets) {
        if (existing) {
          await dbExistingGuard(tx, existing.id, cup);
        }
        const competition = await tx.competition.upsert({
          where: { code: cup.code },
          create: {
            code: cup.code,
            ...profile(cup),
            countryId: plan.country.id,
            confederationId: plan.federation.id
          },
          update: {
            ...profile(cup),
            countryId: plan.country.id,
            confederationId: plan.federation.id
          }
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
          patches: cup.patches,
          expected: { editions: cup.expectedEditions, standings: cup.expectedStandings },
          validateOnly: false,
          completedMessage: cup.profile.name + '仅展示录入完成。'
        });
      }
      await verify(tx, selected);
      assert.deepEqual(
        await businessState(tx, plan.wydad.id),
        businessBefore,
        '仅展示引起荣誉分或奖杯数变化'
      );
      assert.equal(await protectedDigest(tx, selected), before, '范围外数据变化，回滚');
      expectedFingerprint = before;
      console.log('边界校验通过：未新增俱乐部，球队积分、冠军数、奖杯数及其他所有记录不变。');
    },
    { isolationLevel: 'Serializable', timeout: 60000 }
  );
  if (args.includes('--apply')) {
    await verify(prisma, selected);
    if (expectedFingerprint)
      assert.equal(await protectedDigest(prisma, selected), expectedFingerprint);
  }
}

async function dbExistingGuard(db: Db, competitionId: string, cup: Cup) {
  // 不重写既有历史资料，避免覆盖其他任务或手工补充；首次新建和完整幂等重跑均不经过此处。
  const existing = await db.competition.findUniqueOrThrow({
    where: { id: competitionId },
    ...included
  });
  assert.deepEqual(
    existing.editions.map((row) => row.name).sort(),
    cup.patches.map((row) => row.name).sort(),
    '存在未完成的旧批次，请先人工核对再补录'
  );
}
