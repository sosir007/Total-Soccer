import assert from 'node:assert/strict';
import { AwardTargetType, type AwardEdition } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbj00agknm1wiuzq21r';
const source = 'https://www.rsssfbrasil.com/miscellaneous/bprata.htm';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const seeds = [
  {
    code: 'BRAZIL_BOLA_DE_PRATA',
    shortName: '巴西银球',
    category: '国联二级阵容奖',
    rule: 'LEAGUE_TOP_LEVEL_2_XI_SELECTED',
    year: 1993,
    clubUid: '325',
    club: '瓜拉尼',
    rank: null,
    placement: '入选',
    baseScore: 2,
    score: 1.5,
    evidence:
      'RSSSF Brasil 1993完整名单明确列M: Djalminha (Guarani)，归瓜拉尼第一段，不归弗拉门戈或帕尔梅拉斯。'
  },
  {
    code: 'BRAZIL_BOLA_DE_PRATA',
    shortName: '巴西银球',
    category: '国联二级阵容奖',
    rule: 'LEAGUE_TOP_LEVEL_2_XI_SELECTED',
    year: 1996,
    clubUid: '329',
    club: '帕尔梅拉斯',
    rank: null,
    placement: '入选',
    baseScore: 2,
    score: 1.5,
    evidence:
      'RSSSF Brasil 1996完整名单明确列M: Djalminha (Palmeiras)。银球为最佳阵容，不是金球第二名。'
  },
  {
    code: 'BRAZIL_BOLA_DE_OURO',
    shortName: '巴西金球',
    category: '国联一级综合奖',
    rule: 'LEAGUE_TOP_LEVEL_1_OVERALL_RANK_1',
    year: 1996,
    clubUid: '329',
    club: '帕尔梅拉斯',
    rank: 1,
    placement: '获奖',
    baseScore: 3,
    score: 2.25,
    evidence:
      'RSSSF Brasil 1996明确列BOLA DE OURO: Djalminha (Palmeiras)。最佳球员与最佳阵容按现行规则同时全额计分。'
  }
];
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  assert.equal(seeds.length, 3);
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(before.uid, '7749188');
  assert.ok(before.chineseName.includes('德贾明哈'));
  await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({
          where: { id: playerId },
          include: snapshotInclude
        }),
        before
      );
      const existing = await tx.awardRecipient.findMany({ where: { playerId } });
      const targetIds: string[] = [];
      let created = 0;
      let createdEditions = 0;
      for (const seed of seeds) {
        const label = `${seed.code}/${seed.year}`;
        const award = await tx.award.findUniqueOrThrow({
          where: { code: seed.code },
          include: { competition: true }
        });
        assert.equal(award.enabled, true, label);
        assert.equal(award.targetType, AwardTargetType.PLAYER, label);
        assert.equal(award.scopeType, 'LEAGUE', label);
        assert.equal(award.category, seed.category, label);
        assert.equal(award.competition?.code, 'BRAZIL_SERIE_A', label);
        const rule = await tx.awardRule.findUniqueOrThrow({ where: { code: seed.rule } });
        assert.ok(rule.enabled && !rule.topAward, label);
        assert.equal(rule.category, seed.category, label);
        assert.equal(rule.rank, seed.rank, label);
        assert.equal(rule.baseScore * rule.coefficient, seed.baseScore, label);
        const competitionEditions = await tx.competitionEdition.findMany({
          where: { competitionId: award.competitionId!, year: seed.year }
        });
        assert.equal(competitionEditions.length, 1, `${label}须唯一匹配巴甲届次`);
        const competitionEdition = competitionEditions[0];
        const careers = await tx.playerCareer.findMany({
          where: {
            playerId,
            careerType: 'CLUB',
            club: { uid: seed.clubUid, name: seed.club },
            startSeason: { lte: String(seed.year) },
            endSeason: { gte: String(seed.year) }
          }
        });
        assert.equal(careers.length, 1, `${label}须唯一匹配获奖球队效力段`);
        const matches = await tx.awardEdition.findMany({
          where: {
            awardId: award.id,
            OR: [
              { year: seed.year },
              { season: String(seed.year) },
              { name: String(seed.year) },
              { name: `${seed.year}年` }
            ]
          }
        });
        assert.ok(matches.length <= 1, `${label}不得重复创建届次`);
        let edition: AwardEdition | undefined = matches[0];
        if (verifyOnly) assert.ok(edition, `${label}届次缺失`);
        if (edition) {
          assert.equal(edition.year, seed.year, label);
          assert.equal(edition.season, String(seed.year), label);
          assert.equal(edition.month, null, label);
          assert.equal(edition.competitionEditionId, competitionEdition.id, label);
        }
        if (!edition && !validateOnly && !verifyOnly) {
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name: `${seed.year}年`,
              year: seed.year,
              season: String(seed.year),
              competitionEditionId: competitionEdition.id,
              externalUrl: source,
              remark: '用户确认补录德贾明哈；仅补本人获奖记录，不代表该届完整获奖者名单。'
            }
          });
          createdEditions += 1;
        }
        const saved = edition ? existing.find((row) => row.editionId === edition.id) : undefined;
        if (saved) {
          assert.equal(saved.targetType, AwardTargetType.PLAYER, label);
          assert.equal(saved.rank, seed.rank, label);
          assert.equal(saved.placement, seed.placement, label);
          assert.equal(saved.clubId, null, label);
          assert.equal(saved.countryId, null, label);
          targetIds.push(saved.id);
        } else if (verifyOnly) assert.fail(`${label}本人获奖记录缺失`);
        else if (!validateOnly) {
          assert.ok(edition);
          const recipient = await tx.awardRecipient.create({
            data: {
              editionId: edition.id,
              playerId,
              targetType: AwardTargetType.PLAYER,
              rank: seed.rank,
              placement: seed.placement,
              externalUrl: source,
              remark: `用户确认录入，获奖球队${seed.club}，赛季${seed.year}。${seed.evidence}`
            }
          });
          targetIds.push(recipient.id);
          created += 1;
        }
        assert.deepEqual(
          await tx.award.findUniqueOrThrow({
            where: { id: award.id },
            include: { competition: true }
          }),
          award,
          '不修改奖项本体'
        );
        assert.deepEqual(await tx.awardRule.findUniqueOrThrow({ where: { id: rule.id } }), rule);
        assert.deepEqual(
          await tx.competitionEdition.findUniqueOrThrow({
            where: { id: competitionEdition.id }
          }),
          competitionEdition,
          '不修改赛事届次或名次'
        );
        if (matches[0])
          assert.deepEqual(
            await tx.awardEdition.findUniqueOrThrow({
              where: { id: matches[0].id }
            }),
            matches[0],
            '不覆盖已有奖项届次'
          );
      }
      assert.ok(
        existing.every((row) => targetIds.includes(row.id)),
        '存在清单外人工奖项，停止'
      );
      const after = await tx.awardRecipient.findMany({ where: { playerId } });
      assert.equal(after.length, existing.length + created);
      for (const row of existing)
        assert.deepEqual(
          after.find((item) => item.id === row.id),
          row
        );
      if (!validateOnly) assert.equal(after.length, seeds.length);
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({
          where: { id: playerId },
          include: snapshotInclude
        }),
        before,
        '球员资料、经历、团队奖杯、成就及PA不变'
      );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过，新增${createdEditions}个奖项届次、${created}条本人获奖记录。`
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
  assert.equal(detail.personalHonors.length, 3);
  assert.equal(summary.awardCount, 3);
  assert.equal(summary.personalAwardScore, 5.25);
  assert.equal(summary.teamHonorCount, before.teamHonors.length);
  assert.equal(summary.teamHonorScore, 43.29);
  assert.equal(summary.achievementScore, 0);
  assert.equal(summary.totalScore, 48.54);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(detail.honorScore, summary.totalScore);
  const scores = summary.scoreDetails.domesticLeagueAward;
  assert.equal(scores.length, 3);
  for (const seed of seeds) {
    const records = detail.personalHonors.filter(
      (row) => row.edition.award.code === seed.code && row.edition.year === seed.year
    );
    assert.equal(records.length, 1);
    assert.equal(records[0].isScoring, true);
    assert.equal(records[0].placement, seed.placement);
    assert.equal(records[0].rank, seed.rank);
    const matches = scores.filter(
      (row) => row.competitionName === seed.shortName && row.label === String(seed.year)
    );
    assert.equal(matches.length, 1);
    assert.equal(matches[0].score, seed.score);
    assert.equal(matches[0].combinationCoefficient, 1);
  }
  const cache = { awardCount: summary.awardCount, honorScore: summary.totalScore };
  if (
    !verifyOnly &&
    (before.awardCount !== cache.awardCount || before.honorScore !== cache.honorScore)
  )
    await prisma.player.update({ where: { id: playerId }, data: cache });
  const saved = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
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
        awardCount: summary.awardCount,
        personalAwardScore: summary.personalAwardScore,
        teamHonorScore: summary.teamHonorScore,
        totalScore: summary.totalScore,
        pa: saved.pa,
        awards: scores.map(({ label, competitionName, score, combinationCoefficient }) => ({
          label,
          competitionName,
          score,
          combinationCoefficient
        }))
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
