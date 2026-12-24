import assert from 'node:assert/strict';
import { AwardTargetType } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbf00acknm136v27zd2';
const uid = '41026063';
const code = 'UEFA_CHAMPIONS_LEAGUE_TOP_SCORER';
const season = '1987-88';
const source = 'https://en.wikipedia.org/wiki/1987%E2%80%9388_European_Cup#Top_scorers';
const note =
  '1987-88欧洲冠军杯最佳射手，马杰尔代表波尔图攻入4球，与Petar Novák、René van der Gijp、Ally McCoist、Rui Águas、Gheorghe Hagi、Míchel共七人并列第一。不是国家队欧洲杯；并列名次不套球队冠军分摊，不补造助攻或经历数据。';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, uid);
  assert.equal(before.englishName, 'Rabah Madjer');
  assert.equal(before.chineseName, '拉巴赫·马杰尔');
  const result = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before
      );
      const award = await tx.award.findUniqueOrThrow({ where: { code } });
      assert.equal(award.name, '欧洲冠军联赛最佳射手');
      assert.equal(award.enabled, true);
      assert.equal(award.targetType, AwardTargetType.PLAYER);
      assert.equal(award.scopeType, 'CLUB');
      assert.equal(award.category, '洲联二级专项奖');
      const competitions = await tx.competitionEdition.findMany({
        where: { competition: { code: 'UEFA_CHAMPIONS_LEAGUE' }, season }
      });
      assert.equal(competitions.length, 1);
      const competitionEdition = competitions[0];
      assert.equal(award.competitionId, competitionEdition.competitionId);
      const careers = before.careers.filter(
        (row) => row.careerType === 'CLUB' && row.clubId === 'cmqf03h79004nknm1v3x3qrp5'
      );
      assert.equal(careers.length, 1);
      assert.ok(careers[0].startSeason && careers[0].endSeason);
      assert.ok(season >= careers[0].startSeason && season <= careers[0].endSeason);
      const originalEditions = await tx.awardEdition.findMany({
        where: { awardId: award.id },
        orderBy: { id: 'asc' }
      });
      const originalRecipients = await tx.awardRecipient.findMany({
        where: { edition: { awardId: award.id } },
        orderBy: { id: 'asc' }
      });
      const editions = originalEditions.filter(
        (row) => row.name === season || row.season === season || row.year === 1988
      );
      assert.ok(editions.length <= 1, '发现同届重复，停止');
      let edition = editions[0];
      if (verifyOnly) assert.ok(edition, '1987-88奖项届次尚未录入');
      if (edition) {
        assert.equal(edition.season, season);
        assert.equal(edition.year, 1988);
        assert.equal(edition.month, null);
        assert.equal(edition.competitionEditionId, competitionEdition.id);
      }
      if (!edition && !validateOnly)
        edition = await tx.awardEdition.create({
          data: {
            awardId: award.id,
            competitionEditionId: competitionEdition.id,
            name: season,
            season,
            year: 1988,
            externalUrl: source,
            remark: '七人各4球并列最佳射手，本轮只关联用户确认的马杰尔，不自动补录其他球员。'
          }
        });
      const existing = edition
        ? originalRecipients.find(
            (row) =>
              row.editionId === edition.id &&
              row.playerId === playerId &&
              row.targetType === AwardTargetType.PLAYER
          )
        : undefined;
      assert.ok(
        before.awardRecipients.every((row) => row.id === existing?.id),
        '发现其他获奖关联，先核对'
      );
      if (existing) {
        assert.equal(existing.rank, 1);
        assert.equal(existing.placement, '并列最佳射手');
      }
      if (verifyOnly) assert.ok(existing, '马杰尔获奖关联尚未录入');
      let created = 0;
      if (edition && !existing && !validateOnly && !verifyOnly) {
        await tx.awardRecipient.create({
          data: {
            editionId: edition.id,
            targetType: AwardTargetType.PLAYER,
            playerId,
            rank: 1,
            placement: '并列最佳射手',
            externalUrl: source,
            remark: `用户确认先录已有奖项，只新增本届获奖记录，不创建其他奖项本体。${note}`
          }
        });
        created = 1;
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual(
        { ...after, awardRecipients: before.awardRecipients },
        before,
        '仅新增个人获奖关联'
      );
      assert.equal(after.awardRecipients.length, before.awardRecipients.length + created);
      if (!validateOnly) assert.equal(after.awardRecipients.length, 1);
      assert.deepEqual(
        await tx.award.findUniqueOrThrow({ where: { id: award.id } }),
        award,
        '奖项本体不变'
      );
      assert.deepEqual(
        await tx.competitionEdition.findUniqueOrThrow({ where: { id: competitionEdition.id } }),
        competitionEdition,
        '赛事届次不变'
      );
      assert.deepEqual(
        await tx.awardEdition.findMany({
          where: { id: { in: originalEditions.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        originalEditions,
        '已有届次不变'
      );
      assert.deepEqual(
        await tx.awardRecipient.findMany({
          where: { id: { in: originalRecipients.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        originalRecipients,
        '已有获奖记录不变'
      );
      return { created };
    },
    { timeout: 30000 }
  );
  console.log(
    `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${result.created}条获奖记录。`
  );
  if (validateOnly) return;

  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(detail.personalHonors.length, 1);
  const honor = detail.personalHonors[0];
  assert.equal(honor.edition.award.code, code);
  assert.equal(honor.edition.season, season);
  assert.equal(honor.rank, 1);
  assert.equal(honor.placement, '并列最佳射手');
  assert.ok(honor.isScoring);
  assert.equal(summary.awardCount, 1);
  assert.equal(summary.personalAwardScore, 4);
  assert.equal(summary.teamHonorScore, 60.55);
  assert.equal(summary.totalScore, 64.55);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(detail.teamHonors.length, before.teamHonors.length);
  assert.equal(detail.honors.length, before.honors.length);
  assert.equal(detail.pa, before.pa);
  await prisma.$transaction(async (tx) => {
    const current = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual({ ...current, awardRecipients: before.awardRecipients }, before);
    if (
      !verifyOnly &&
      (current.awardCount !== summary.awardCount || current.honorScore !== summary.totalScore)
    )
      await tx.player.update({
        where: { id: playerId },
        data: { awardCount: summary.awardCount, honorScore: summary.totalScore }
      });
    const saved = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual(
      { ...saved, awardRecipients: before.awardRecipients, updatedAt: before.updatedAt },
      { ...before, awardCount: summary.awardCount, honorScore: summary.totalScore },
      '只更新本人获奖及汇总缓存，经历、奖杯、成就、PA和其他资料不变'
    );
  });
  console.log(
    JSON.stringify(
      {
        award: honor.edition.award.name,
        season,
        placement: honor.placement,
        awardCount: summary.awardCount,
        personalAwardScore: summary.personalAwardScore,
        teamHonorScore: summary.teamHonorScore,
        totalScore: summary.totalScore,
        pa: detail.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
