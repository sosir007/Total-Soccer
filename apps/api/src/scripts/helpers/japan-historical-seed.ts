import assert from 'node:assert/strict';
import {
  CompetitionScopeType,
  CompetitionTargetType,
  LifecycleStatus,
  PrismaClient
} from '@prisma/client';
import type { CompetitionDataMetadata } from '../data/competition-metadata.js';
import {
  runCompetitionPatchSeed,
  runCompetitionSeed,
  runSeed,
  type SeedClub,
  type SeedCompetitionPatch
} from './competition-seed.js';
import { CONFEDERATION_SEEDS, pickSeedCountries } from './seed-data.js';

type HistoricalJapanSeed = {
  metadata: CompetitionDataMetadata;
  clubs: SeedClub[];
  patches: SeedCompetitionPatch[];
  englishName: string;
  shortName: string;
  alias: string;
  description: string;
  url: string;
  level: string;
  format: string;
  ruleCode: string;
  scores: number[];
  expected: { editions: number; standings: number };
};

export function runJapanHistoricalSeed(options: HistoricalJapanSeed) {
  const prisma = new PrismaClient();
  const { metadata, clubs, patches, expected } = options;
  const code = metadata.competitionCode;
  const profile = {
    name: metadata.name,
    englishName: options.englishName,
    shortName: options.shortName,
    alias: options.alias,
    externalUrl: options.url,
    targetType: CompetitionTargetType.CLUB,
    scopeType: CompetitionScopeType.COUNTRY,
    category: '国内',
    level: options.level,
    format: options.format,
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    description: options.description,
    dataComplete: false,
    dataUpdatedAt: new Date(`${metadata.lastVerifiedAt}T00:00:00.000Z`),
    dataRemark: metadata.notes!.join(' '),
    enabled: true,
    includeInStats: true,
    sortOrder: 1160
  };

  async function verifyRule() {
    const rule = await prisma.honorRule.findUniqueOrThrow({
      where: { code: options.ruleCode },
      include: { coefficients: { include: { country: true } } }
    });
    assert.equal(rule.enabled, true);
    assert.equal(rule.targetType, 'CLUB');
    assert.equal(rule.scopeType, 'COUNTRY');
    assert.equal(rule.category, '国内');
    assert.equal(rule.level, options.level);
    assert.equal(rule.format, options.format);
    assert.equal(rule.placementScope, options.format === '杯赛' ? 'TOP_TWO' : 'LEAGUE_TOP_THREE');
    assert.equal(rule.conversionType, 'NONE');
    assert.equal(rule.coefficient, 1);
    const overrides = rule.coefficients.filter((row) => row.country?.uid === '116');
    assert.ok(overrides.length <= 1, '日本系数存在重复');
    const coefficient = overrides[0]?.coefficient ?? rule.qualityCoefficient;
    assert.equal(coefficient, 0.5, '日本系数改变，停止写入过时分值');
    const scores = [rule.championScore, rule.runnerUpScore, rule.thirdPlaceScore].slice(
      0,
      options.scores.length
    );
    assert.ok(scores.every((score) => score !== null));
    assert.deepEqual(
      scores.map((score) => score! * coefficient),
      options.scores
    );
  }

  async function preflight() {
    assert.equal(patches.length, expected.editions);
    assert.equal(patches.flatMap((patch) => patch.standings).length, expected.standings);
    assert.equal(new Set(patches.map((patch) => patch.name)).size, expected.editions);
    for (const club of clubs) {
      const matches = await prisma.club.findMany({
        where: { OR: [{ uid: club.uid }, { name: club.name }] },
        include: { countryRef: true }
      });
      assert.equal(matches.length, 1, `${club.name}缺失或UID冲突`);
      assert.equal(matches[0].uid, club.uid);
      assert.equal(matches[0].name, club.name);
      assert.equal(matches[0].countryRef?.uid, '116');
    }
    const existing = await prisma.competition.findMany({
      where: { OR: [{ code }, { name: profile.name }, { englishName: profile.englishName }] },
      include: { editions: { include: { standings: { include: { club: true } } } } }
    });
    assert.ok(existing.length <= 1, '存在同义赛事，停止重复建档');
    if (existing[0]) {
      assert.equal(existing[0].code, code);
      for (const edition of existing[0].editions) {
        const source = patches.find((patch) => patch.name === edition.name);
        assert.ok(source, `${edition.name}不在本批范围`);
        for (const row of edition.standings) {
          assert.ok(
            source.standings.some(
              (s) =>
                s.placement === row.placement &&
                (s.standingOrder ?? 0) === row.standingOrder &&
                s.clubName === row.club?.name
            ),
            `${edition.name}已有名次冲突`
          );
        }
      }
      await runCompetitionPatchSeed({
        prisma,
        patches,
        expected,
        validateOnly: true,
        completedMessage: ''
      });
    }
    await verifyRule();
    return existing[0] ?? null;
  }

  async function verify() {
    const competition = await prisma.competition.findUniqueOrThrow({
      where: { code },
      include: {
        country: true,
        scopeCountries: { include: { country: true } },
        editions: { include: { standings: { include: { club: true } } } }
      }
    });
    for (const key of [
      'name',
      'englishName',
      'shortName',
      'alias',
      'externalUrl',
      'targetType',
      'scopeType',
      'category',
      'level',
      'format',
      'lifecycleStatus',
      'dataComplete',
      'enabled',
      'includeInStats',
      'dataRemark'
    ] as const) {
      assert.equal(competition[key], profile[key], key);
    }
    assert.equal(competition.country?.uid, '116');
    assert.deepEqual(
      competition.scopeCountries.map((row) => row.country.uid),
      ['116']
    );
    assert.equal(competition.editions.length, expected.editions);
    assert.equal(
      competition.editions.flatMap((edition) => edition.standings).length,
      expected.standings
    );
    for (const source of patches) {
      const edition = competition.editions.find((row) => row.name === source.name);
      assert.ok(edition);
      for (const field of [
        'season',
        'year',
        'host',
        'quantity',
        'externalUrl',
        'standingMode',
        'championShare',
        'championGroupKey',
        'remark'
      ] as const) {
        assert.equal(edition[field], source[field], `${source.name}:${field}`);
      }
      assert.deepEqual(
        edition.standings
          .map((row) => [row.placement, row.club?.name, row.standingOrder, row.remark])
          .sort(),
        source.standings
          .map((row) => [row.placement, row.clubName, row.standingOrder ?? 0, row.remark])
          .sort()
      );
      for (const row of edition.standings) {
        assert.equal(row.countryId, null);
        assert.equal(row.club?.uid, clubs.find((club) => club.name === row.club?.name)?.uid);
      }
    }
    await verifyRule();
    console.log(
      `回读通过：${metadata.name} ${expected.editions}届、${clubs.length}队、${expected.standings}条荣誉；实际普通分值${options.scores.join('/')}。`
    );
  }

  async function main() {
    if (process.argv.includes('--verify-only')) return verify();
    const existing = await preflight();
    if (process.argv.includes('--validate-only')) {
      console.log(
        `只读预检通过：${metadata.name} ${expected.editions}届${expected.standings}条，UID及规则一致。`
      );
      return;
    }
    const before = {
      clubs: await prisma.club.count(),
      players: await prisma.playerTeamHonor.findMany({
        select: { id: true, standingId: true },
        orderBy: { id: 'asc' }
      }),
      otherEditions: await prisma.competitionEdition.count({
        where: { competition: { code: { not: code } } }
      }),
      otherStandings: await prisma.competitionStanding.count({
        where: { edition: { competition: { code: { not: code } } } }
      })
    };
    await runCompetitionSeed({
      prisma,
      confederations: CONFEDERATION_SEEDS,
      countries: pickSeedCountries(['日本']),
      clubs: [],
      competition: {
        code,
        primaryCountryName: '日本',
        create: { code, ...profile },
        update: profile,
        forceProfileFields: true
      },
      scope: { countryNames: ['日本'] },
      editions: [],
      buildStandings: () => [],
      expected: { editions: 0, standings: 0 },
      completedMessage: `${metadata.name}本体已建立。`
    });
    await runCompetitionPatchSeed({
      prisma,
      patches,
      expected,
      completedMessage: `${metadata.name}荣誉录入完成。`
    });
    await verify();
    assert.equal(await prisma.club.count(), before.clubs, '不得新增球队');
    assert.deepEqual(
      await prisma.playerTeamHonor.findMany({
        select: { id: true, standingId: true },
        orderBy: { id: 'asc' }
      }),
      before.players,
      '不得改变球员奖杯关联'
    );
    assert.equal(
      await prisma.competitionEdition.count({ where: { competition: { code: { not: code } } } }),
      before.otherEditions
    );
    assert.equal(
      await prisma.competitionStanding.count({
        where: { edition: { competition: { code: { not: code } } } }
      }),
      before.otherStandings
    );
    if (existing) {
      const editionIds = existing.editions.map((edition) => edition.id);
      const standingIds = existing.editions.flatMap((edition) =>
        edition.standings.map((row) => row.id)
      );
      assert.equal(
        await prisma.competitionEdition.count({ where: { id: { in: editionIds } } }),
        editionIds.length
      );
      assert.equal(
        await prisma.competitionStanding.count({ where: { id: { in: standingIds } } }),
        standingIds.length
      );
    }
  }
  return runSeed(prisma, main);
}
