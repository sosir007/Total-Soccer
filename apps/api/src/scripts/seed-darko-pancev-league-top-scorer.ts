import { inferAwardType } from '../awards/award-type.js';
import assert from 'node:assert/strict';
import { AwardScopeType, AwardTargetType, LifecycleStatus, type Prisma } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbb00a8knm1sblarzr6';
const code = 'YUGOSLAV_FIRST_LEAGUE_TOP_SCORER';
const source = 'https://www.rsssf.org/tablesj/joegtops.html';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const seeds = [
  { season: '1983-84', year: 1984, uid: '1239', team: '瓦尔达尔', goals: 19 },
  { season: '1989-90', year: 1990, uid: '1955', team: '贝尔格莱德红星', goals: 25 },
  { season: '1990-91', year: 1991, uid: '1955', team: '贝尔格莱德红星', goals: 34 },
  { season: '1991-92', year: 1992, uid: '1955', team: '贝尔格莱德红星', goals: 25 }
];
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, '2010289');
  assert.equal(before.chineseName, '达尔科·潘采夫');
  await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before
      );
      const rule = await tx.awardRule.findUniqueOrThrow({
        where: { code: 'LEAGUE_TOP_LEVEL_2_SPECIALTY_RANK_1' }
      });
      assert.equal(rule.scopeType, AwardScopeType.LEAGUE);
      assert.equal(rule.category, '国联二级专项奖');
      assert.equal(rule.rank, 1);
      assert.equal(rule.baseScore * rule.coefficient, 2);
      assert.ok(rule.enabled && !rule.topAward);
      const competition = await tx.competition.findUniqueOrThrow({
        where: { code: 'YUGOSLAV_FIRST_LEAGUE' }
      });
      const country = await tx.country.findFirstOrThrow({
        where: { uid: '586', name: '南斯拉夫' }
      });
      assert.equal(competition.countryId, country.id);
      const protectedAwards = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const existing = await tx.awardRecipient.findMany({ where: { playerId } });
      const data: Prisma.AwardUncheckedCreateInput = {
        code,
        name: '南斯拉夫足球甲级联赛最佳射手',
        englishName: 'Yugoslav First League Top Scorer',
        shortName: '南甲最佳射手',
        targetType: AwardTargetType.PLAYER,
        scopeType: AwardScopeType.LEAGUE,
        category: rule.category,
        level: inferAwardType({
          name: '南斯拉夫足球甲级联赛最佳射手',
          targetType: AwardTargetType.PLAYER,
          category: rule.category
        }),
        competitionId: competition.id,
        countryId: null,
        confederationId: null,
        lifecycleStatus: LifecycleStatus.DISCONTINUED,
        enabled: true,
        externalUrl: source,
        sortOrder: 7300,
        dataComplete: false,
        dataRemark: '仅补潘采夫1983-84、1989-90、1990-91、1991-92四次获奖，不表示历届名单完整。',
        description:
          '南斯拉夫全国顶级联赛各届进球最多者，历史范围随关联赛事涵盖1923年至1991-92，停办届次不补造；不含1945代表队锦标赛及1992-93起南联盟、塞黑和塞尔维亚联赛。并列最佳射手按共同第一，不补射手榜第二第三奖项。沿用国联二级专项奖基础2分乘实际赛事系数，当前为每次1分，不归媒体附加奖。'
      };
      const aliases = protectedAwards.filter(
        (row) =>
          row.code !== code &&
          (row.name === data.name ||
            row.englishName === data.englishName ||
            row.shortName === data.shortName ||
            /南斯拉夫.*(最佳射手|金靴)/.test(row.name))
      );
      assert.equal(aliases.length, 0, '发现同义奖项，停止重复创建');
      let award = await tx.award.findUnique({ where: { code } });
      let createdAward = 0;
      if (!award) {
        if (verifyOnly) assert.fail('最佳射手奖项本体缺失');
        if (!validateOnly) {
          award = await tx.award.create({ data });
          createdAward = 1;
        }
      }
      if (award)
        for (const key of [
          'name',
          'englishName',
          'shortName',
          'targetType',
          'scopeType',
          'category',
          'level',
          'competitionId',
          'countryId',
          'confederationId',
          'lifecycleStatus',
          'enabled'
        ] as const)
          assert.equal(award[key], data[key], '不覆盖既有不同奖项本体');
      let createdEditions = 0;
      let createdRecipients = 0;
      const matchedIds: string[] = [];
      for (const seed of seeds) {
        const editions = await tx.competitionEdition.findMany({
          where: { competitionId: competition.id, season: seed.season }
        });
        assert.equal(editions.length, 1, `${seed.season}联赛届次须唯一`);
        const competitionEdition = editions[0];
        assert.equal(competitionEdition.year, seed.year);
        const clubs = await tx.club.findMany({ where: { uid: seed.uid, name: seed.team } });
        assert.equal(clubs.length, 1);
        const careers = before.careers.filter(
          (row) =>
            row.careerType === 'CLUB' &&
            row.clubId === clubs[0].id &&
            row.startSeason &&
            row.endSeason &&
            row.startSeason <= seed.season &&
            row.endSeason >= seed.season
        );
        assert.equal(careers.length, 1, `${seed.season}须唯一匹配球队经历`);
        const matches = award
          ? await tx.awardEdition.findMany({
              where: {
                awardId: award.id,
                OR: [{ name: seed.season }, { season: seed.season }, { year: seed.year }]
              }
            })
          : [];
        assert.ok(matches.length <= 1, `${seed.season}奖项届次不得重复`);
        let edition = matches[0];
        if (!edition) {
          if (verifyOnly) assert.fail(`${seed.season}奖项届次缺失`);
          if (!validateOnly) {
            assert.ok(award);
            edition = await tx.awardEdition.create({
              data: {
                awardId: award.id,
                name: seed.season,
                season: seed.season,
                year: seed.year,
                competitionEditionId: competitionEdition.id,
                externalUrl: source,
                remark: '依据RSSSF历届最佳射手名单，本次仅录潘采夫，不表示其他届次已录齐。'
              }
            });
            createdEditions += 1;
          }
        }
        if (edition) {
          assert.equal(edition.year, seed.year);
          assert.equal(edition.season, seed.season);
          assert.equal(edition.month, null);
          assert.equal(edition.competitionEditionId, competitionEdition.id);
          const protectedRecipients = await tx.awardRecipient.findMany({
            where: { editionId: edition.id }
          });
          const saved = existing.find((row) => row.editionId === edition.id);
          if (saved) {
            assert.equal(saved.rank, 1);
            assert.equal(saved.placement, '最佳射手');
            assert.equal(saved.targetType, AwardTargetType.PLAYER);
            assert.equal(saved.clubId, null);
            assert.equal(saved.countryId, null);
            matchedIds.push(saved.id);
          } else if (verifyOnly) assert.fail(`${seed.season}本人记录缺失`);
          else if (!validateOnly) {
            const row = await tx.awardRecipient.create({
              data: {
                editionId: edition.id,
                playerId,
                targetType: AwardTargetType.PLAYER,
                rank: 1,
                placement: '最佳射手',
                externalUrl: source,
                remark: `用户确认录入。${seed.team}，${seed.season}联赛${seed.goals}球，沿用国联二级专项奖基础2分乘联赛系数0.5，计1分；不调整PA。`
              }
            });
            matchedIds.push(row.id);
            createdRecipients += 1;
          }
          for (const row of protectedRecipients)
            assert.deepEqual(
              await tx.awardRecipient.findUniqueOrThrow({ where: { id: row.id } }),
              row
            );
        }
        if (matches[0])
          assert.deepEqual(
            await tx.awardEdition.findUniqueOrThrow({ where: { id: matches[0].id } }),
            matches[0]
          );
        assert.deepEqual(
          await tx.competitionEdition.findUniqueOrThrow({ where: { id: competitionEdition.id } }),
          competitionEdition
        );
      }
      const after = await tx.awardRecipient.findMany({ where: { playerId } });
      assert.equal(after.length, existing.length + createdRecipients);
      if (!validateOnly) {
        assert.equal(after.length, 6);
        assert.equal(new Set(matchedIds).size, 4);
      }
      for (const row of existing)
        assert.deepEqual(
          after.find((item) => item.id === row.id),
          row
        );
      for (const row of protectedAwards)
        assert.deepEqual(await tx.award.findUniqueOrThrow({ where: { id: row.id } }), row);
      assert.deepEqual(await tx.awardRule.findUniqueOrThrow({ where: { id: rule.id } }), rule);
      assert.deepEqual(
        await tx.competition.findUniqueOrThrow({ where: { id: competition.id } }),
        competition
      );
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before
      );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增本体${createdAward}、届次${createdEditions}、获奖记录${createdRecipients}。`
      );
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(summary.awardCount, 6);
  assert.equal(detail.personalHonors.length, 6);
  assert.equal(summary.personalAwardScore, 11);
  assert.equal(summary.teamHonorCount, 10);
  assert.equal(summary.teamHonorScore, 39.2);
  assert.equal(summary.achievementScore, 0);
  assert.equal(summary.totalScore, 50.2);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, before.pa);
  assert.equal(detail.topAwardCount, 0);
  for (const seed of seeds) {
    const rows = detail.personalHonors.filter(
      (row) => row.edition.award.code === code && row.edition.season === seed.season
    );
    assert.equal(rows.length, 1);
    assert.equal(rows[0].rank, 1);
    assert.equal(rows[0].placement, '最佳射手');
    assert.equal(rows[0].isScoring, true);
    assert.equal(rows[0].edition.competitionEdition?.season, seed.season);
    const scores: typeof summary.scoreDetails.domesticLeagueAward =
      summary.scoreDetails.domesticLeagueAward.filter(
        (row) => row.competitionName === '南甲最佳射手' && row.label.includes(seed.season)
      );
    assert.equal(scores.length, 1);
    assert.equal(scores[0].score, 1);
  }
  assert.match(list.cells.domesticLeagueAward.text, /最佳射手/);
  const cache = { awardCount: summary.awardCount, honorScore: summary.totalScore };
  if (
    !verifyOnly &&
    (before.awardCount !== cache.awardCount || before.honorScore !== cache.honorScore)
  )
    await prisma.player.update({ where: { id: playerId }, data: cache });
  const saved = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(saved.awardCount, cache.awardCount);
  assert.equal(saved.honorScore, cache.honorScore);
  assert.deepEqual(
    {
      ...saved,
      awardCount: before.awardCount,
      honorScore: before.honorScore,
      updatedAt: before.updatedAt
    },
    before
  );
  console.log(
    JSON.stringify(
      {
        awards: summary.awardCount,
        personalAwardScore: summary.personalAwardScore,
        teamHonorScore: summary.teamHonorScore,
        totalScore: summary.totalScore,
        pa: saved.pa,
        records: seeds.map((row) => ({
          season: row.season,
          team: row.team,
          goals: row.goals,
          score: 1
        }))
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
