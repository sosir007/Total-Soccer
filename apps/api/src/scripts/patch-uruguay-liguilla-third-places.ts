import assert from 'node:assert/strict';
import { CompetitionStandingPlacement, PrismaClient, type Prisma } from '@prisma/client';
import { runCompetitionPatchSeed, runSeed } from './helpers/competition-seed.js';
import {
  URUGUAY_LIGUILLA_CODE as code,
  URUGUAY_LIGUILLA_CLUBS as clubSources,
  URUGUAY_LIGUILLA_METADATA as metadata,
  URUGUAY_LIGUILLA_PATCHES as sources
} from './data/competition-results/club/domestic/uruguay-liguilla.js';

const prisma = new PrismaClient();
const patches = sources.map((row) => ({
  ...row,
  standings: row.standings.filter((standing) => standing.placement === 'THIRD_PLACE')
}));
const expected = { editions: 35, standings: 22 };
const dataRemark = metadata.notes!.join(' ');
const dataUpdatedAt = new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`);

function omitFields(row: object, fields: string[]) {
  return Object.fromEntries(Object.entries(row).filter(([key]) => !fields.includes(key)));
}

async function preflight(db: Prisma.TransactionClient) {
  const country = await db.country.findFirstOrThrow({ where: { uid: '1657', name: '乌拉圭' } });
  for (const source of clubSources) {
    const matches = await db.club.findMany({
      where: { OR: [{ uid: source.uid }, { name: source.name }] }
    });
    assert.equal(matches.length, 1, `${source.name}缺失或UID/名称冲突`);
    assert.equal(matches[0].uid, source.uid);
    assert.equal(matches[0].name, source.name);
    assert.equal(matches[0].countryId, country.id);
  }
  assert.deepEqual(
    (await db.club.findMany({ where: { countryId: country.id }, select: { name: true } }))
      .map((club) => club.name)
      .sort(),
    clubSources.map((club) => club.name).sort(),
    '库内乌拉圭俱乐部范围已变化，须重新核对季军'
  );
  const competition = await db.competition.findUniqueOrThrow({
    where: { code },
    include: { editions: { include: { standings: { include: { club: true } } } } }
  });
  assert.equal(competition.countryId, country.id);
  assert.deepEqual(
    [competition.targetType, competition.category, competition.level, competition.format],
    ['CLUB', '国内', '二级', '杯赛']
  );
  assert.equal(competition.includeInStats, true);
  assert.equal(competition.editions.length, 35);
  const rule = await db.honorRule.findUniqueOrThrow({
    where: { code: 'CLUB_DOMESTIC_LEVEL_2_CUP' }
  });
  assert.deepEqual(
    [rule.placementScope, rule.thirdPlaceScore, rule.enabled, rule.isSystem],
    ['TOP_TWO', null, true, true],
    '杯赛须维持仅冠亚军计分，季军仅展示'
  );
  for (const source of sources) {
    const edition = competition.editions.find((row) => row.name === source.name);
    assert.ok(edition, `缺少既有届次${source.name}`);
    for (const row of edition.standings) {
      assert.ok(
        source.standings.some(
          (standing) => standing.placement === row.placement && standing.clubName === row.club?.name
        ),
        `${source.name}存在本批清单之外的名次，须先核对`
      );
      assert.equal(row.standingOrder, 0);
      assert.equal(row.countryId, null);
    }
    const existingScoring = edition.standings
      .filter((row) => row.placement !== 'THIRD_PLACE')
      .map((row) => [row.placement, row.club?.name, row.remark])
      .sort();
    const sourceScoring = source.standings
      .filter((row) => row.placement !== 'THIRD_PLACE')
      .map((row) => [row.placement, row.clubName, row.remark])
      .sort();
    assert.deepEqual(existingScoring, sourceScoring, `${source.name}既有冠亚军不一致`);
  }
  await runCompetitionPatchSeed({
    prisma: db as PrismaClient,
    patches,
    expected,
    validateOnly: true,
    completedMessage: ''
  });
  return { competition };
}

async function unchangedData(db: Prisma.TransactionClient) {
  return Promise.all([
    db.competition.findMany({ where: { code: { not: code } }, orderBy: { id: 'asc' } }),
    db.competition
      .findUniqueOrThrow({ where: { code } })
      .then((row) => omitFields(row, ['dataRemark', 'dataUpdatedAt', 'updatedAt'])),
    db.competitionEdition.findMany({
      where: { competition: { code: { not: code } } },
      orderBy: { id: 'asc' }
    }),
    db.competitionEdition
      .findMany({ where: { competition: { code } }, orderBy: { id: 'asc' } })
      .then((rows) => rows.map((row) => omitFields(row, ['standingMode', 'remark', 'updatedAt']))),
    db.competitionStanding.findMany({
      where: {
        NOT: {
          placement: CompetitionStandingPlacement.THIRD_PLACE,
          edition: { competition: { code } }
        }
      },
      orderBy: { id: 'asc' }
    }),
    db.club.findMany({ orderBy: { id: 'asc' } }),
    db.country.findMany({ orderBy: { id: 'asc' } }),
    db.honorRule.findMany({ orderBy: { id: 'asc' } }),
    db.honorRuleCoefficient.findMany({ orderBy: { id: 'asc' } }),
    db.playerTeamHonor.findMany({ orderBy: { id: 'asc' } })
  ]);
}

async function verify(db: Prisma.TransactionClient) {
  const { competition } = await preflight(db);
  assert.equal(competition.dataRemark, dataRemark);
  assert.deepEqual(competition.dataUpdatedAt, dataUpdatedAt);
  assert.equal(competition.editions.flatMap((edition) => edition.standings).length, 63);
  for (const source of sources) {
    const edition = competition.editions.find((row) => row.name === source.name)!;
    assert.equal(edition.standingMode, source.standingMode);
    assert.equal(edition.remark, source.remark);
    assert.deepEqual(
      edition.standings.map((row) => [row.placement, row.club?.name, row.remark]).sort(),
      source.standings.map((row) => [row.placement, row.clubName, row.remark]).sort()
    );
  }
  console.log('回读通过：库内四队22次季军已保存，35届63条，冠亚军及计分规则一致。');
}

void runSeed(prisma, async () => {
  if (process.argv.includes('--verify-only')) return verify(prisma);
  await prisma.$transaction(
    async (tx) => {
      const { competition } = await preflight(tx);
      if (process.argv.includes('--validate-only')) {
        console.log('预检通过：补齐库内四队22次季军，保留原有41条冠亚军，规则仅冠亚军计分。');
        return;
      }
      const before = await unchangedData(tx);
      const existingThirdIds = competition.editions.flatMap((edition) =>
        edition.standings
          .filter((standing) => standing.placement === 'THIRD_PLACE')
          .map((standing) => ({
            id: standing.id,
            editionId: edition.id,
            clubId: standing.clubId,
            placement: standing.placement,
            standingOrder: standing.standingOrder
          }))
      );
      await runCompetitionPatchSeed({
        prisma: tx as PrismaClient,
        patches,
        expected,
        validateOnly: false,
        completedMessage: '库内四队22次联赛杯季军补录完成，仅展示、不计分。'
      });
      await tx.competition.update({
        where: { id: competition.id },
        data: { dataRemark, dataUpdatedAt }
      });
      await verify(tx);
      assert.deepEqual(
        await unchangedData(tx),
        before,
        '既有冠亚军、其他赛事、俱乐部、国家、计分规则或球员奖杯发生意外改动'
      );
      for (const standing of existingThirdIds) {
        assert.deepEqual(
          await tx.competitionStanding.findUniqueOrThrow({
            where: { id: standing.id },
            select: {
              id: true,
              editionId: true,
              clubId: true,
              placement: true,
              standingOrder: true
            }
          }),
          standing,
          '既有季军ID或关联发生意外改动'
        );
      }
      console.log('边界核验通过：既有41条冠亚军及其他数据完整保留。');
    },
    { timeout: 60000 }
  );
});
