import assert from 'node:assert/strict';
import { AwardTargetType } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03he200cuknm1t0sfrd39';
const code = 'KICKER_GERMANY_BUNDESLIGA_TEAM_OF_THE_SEASON';
const season = '1999-00';
const source = 'https://en.wikipedia.org/wiki/Emerson_(footballer,_born_1976)#Individual';
const evidence =
  '英文人物荣誉栏明确列1999-00踢球者德甲赛季最佳阵容，所属球队勒沃库森。引用kicker历史页：https://web.archive.org/web/20121018190514/http://www.kicker.de/news/fussball/bundesliga/bl50/199900/startseite.html 。原始完整阵容未独立复核，不表述为本次已读原刊；用户知悉后确认录入。复用现有国联二级阵容奖2分，不改媒体分类或规则。';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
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
  assert.equal(before.uid, '41039859');
  assert.equal(before.englishName, 'Émerson Ferreira da Rosa');
  await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before
      );
      const award = await tx.award.findUniqueOrThrow({
        where: { code },
        include: { competition: true }
      });
      assert.equal(award.targetType, AwardTargetType.PLAYER);
      assert.equal(award.enabled, true);
      assert.equal(award.scopeType, 'LEAGUE');
      assert.equal(award.category, '国联二级阵容奖');
      assert.equal(award.competition?.code, 'GERMANY_BUNDESLIGA');
      const editions = await tx.competitionEdition.findMany({
        where: { competitionId: award.competitionId!, season }
      });
      assert.equal(editions.length, 1, '须唯一匹配德甲1999-00届次');
      const competitionEdition = editions[0];
      const rules = await tx.awardRule.findMany({
        where: {
          enabled: true,
          scopeType: 'LEAGUE',
          category: award.category,
          rank: null,
          placement: null
        }
      });
      assert.equal(rules.length, 1);
      assert.equal(rules[0].baseScore * rules[0].coefficient, 2);
      const careers = await tx.playerCareer.findMany({
        where: { playerId, careerType: 'CLUB', club: { uid: '901', name: '勒沃库森' } }
      });
      assert.equal(careers.length, 1);
      assert.ok(careers[0].startSeason! <= season && careers[0].endSeason! >= season);
      const existing = await tx.awardRecipient.findMany({ where: { playerId } });
      const matches = await tx.awardEdition.findMany({
        where: { awardId: award.id, OR: [{ name: season }, { season }, { year: 2000 }] }
      });
      assert.ok(matches.length <= 1, '不得重复创建届次');
      let edition = matches[0];
      if (verifyOnly) assert.ok(edition, '届次缺失');
      if (edition) {
        assert.equal(edition.season, season);
        assert.equal(edition.year, 2000);
        assert.equal(edition.competitionEditionId, competitionEdition.id);
        assert.equal(edition.month, null);
      }
      const priorRecipients = edition
        ? await tx.awardRecipient.findMany({ where: { editionId: edition.id } })
        : [];
      if (!edition && !validateOnly && !verifyOnly)
        edition = await tx.awardEdition.create({
          data: {
            awardId: award.id,
            name: season,
            season,
            year: 2000,
            competitionEditionId: competitionEdition.id,
            externalUrl: source,
            remark: `2026-12-18仅补埃默森入选，不代表完整名单。${evidence}`
          }
        });
      const saved = edition ? existing.find((row) => row.editionId === edition.id) : undefined;
      let created = 0;
      if (saved) {
        assert.equal(saved.rank, null);
        assert.equal(saved.placement, '入选');
        assert.equal(saved.targetType, AwardTargetType.PLAYER);
        assert.equal(saved.clubId, null);
        assert.equal(saved.countryId, null);
      } else if (verifyOnly) assert.fail('本人入选记录缺失');
      else if (!validateOnly) {
        assert.ok(edition);
        await tx.awardRecipient.create({
          data: {
            editionId: edition.id,
            playerId,
            targetType: AwardTargetType.PLAYER,
            rank: null,
            placement: '入选',
            externalUrl: source,
            remark: `2026-12-18用户确认录入。${evidence}`
          }
        });
        created = 1;
      }
      assert.ok(
        existing.every((row) => row.id === saved?.id),
        '发现清单外人工奖项，停止'
      );
      const after = await tx.awardRecipient.findMany({ where: { playerId } });
      assert.equal(after.length, existing.length + created);
      for (const row of existing)
        assert.deepEqual(
          after.find((item) => item.id === row.id),
          row
        );
      for (const row of priorRecipients)
        assert.deepEqual(await tx.awardRecipient.findUniqueOrThrow({ where: { id: row.id } }), row);
      if (matches[0])
        assert.deepEqual(
          await tx.awardEdition.findUniqueOrThrow({ where: { id: matches[0].id } }),
          matches[0]
        );
      assert.deepEqual(
        await tx.award.findUniqueOrThrow({
          where: { id: award.id },
          include: { competition: true }
        }),
        award
      );
      assert.deepEqual(
        await tx.awardRule.findUniqueOrThrow({ where: { id: rules[0].id } }),
        rules[0]
      );
      assert.deepEqual(
        await tx.competitionEdition.findUniqueOrThrow({ where: { id: competitionEdition.id } }),
        competitionEdition
      );
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before
      );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过，新增${created}条本人奖项。`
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
  assert.equal(detail.personalHonors.length, 1);
  const record = detail.personalHonors[0];
  assert.equal(record.edition.award.code, code);
  assert.equal(record.edition.season, season);
  assert.equal(record.placement, '入选');
  assert.equal(record.rank, null);
  assert.equal(record.isScoring, true);
  assert.equal(summary.awardCount, 1);
  assert.equal(detail.topAwardCount, 0);
  assert.equal(summary.personalAwardScore, 2);
  assert.equal(summary.teamHonorCount, 22);
  assert.equal(summary.teamHonorScore, 104.34);
  assert.equal(summary.achievementScore, 0);
  assert.equal(summary.totalScore, 106.34);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(detail.pa, before.pa);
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
        award: record.edition.award.name,
        season,
        placement: record.placement,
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
