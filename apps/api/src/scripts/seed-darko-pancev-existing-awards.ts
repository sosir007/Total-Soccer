import assert from 'node:assert/strict';
import { AwardTargetType } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbb00a8knm1sblarzr6';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const seeds = [
  {
    code: 'BALLON_DOR',
    scopeType: 'WORLD',
    category: '国际一级综合奖',
    name: '1991年',
    year: 1991,
    season: null,
    rank: 2,
    placement: '并列第二',
    score: 3,
    rule: 'WORLD_ANNUAL_LEVEL_1_OVERALL_RANK_2',
    source: 'https://en.wikipedia.org/wiki/1991_Ballon_d%27Or',
    evidence:
      '贝尔格莱德红星时期，42分，与萨维切维奇、马特乌斯并列第二。按第二名系数0.5计3分，不另按并列人数分摊，不计顶级奖项数。'
  },
  {
    code: 'EUROPEAN_GOLDEN_SHOE',
    scopeType: 'CONFEDERATION',
    category: '洲际二级专项奖',
    name: '1990-91',
    year: 1991,
    season: '1990-91',
    rank: 1,
    placement: '金靴奖',
    score: 4,
    rule: 'CONFEDERATION_ANNUAL_LEVEL_2_SCORER_RANK_1',
    source: 'https://www.rsssf.org/miscellaneous/gboot.html',
    evidence:
      '贝尔格莱德红星，联赛34球。2006年补颁1990-91赛季奖，仅录原赛季一条，不另录2006，不倒套现代联赛系数，按洲际年度射手奖4分。'
  }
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
      const existing = await tx.awardRecipient.findMany({ where: { playerId } });
      let created = 0;
      const matchedIds: string[] = [];
      for (const seed of seeds) {
        const label = `${seed.code}/${seed.name}`;
        const award = await tx.award.findUniqueOrThrow({ where: { code: seed.code } });
        assert.equal(award.targetType, AwardTargetType.PLAYER);
        assert.equal(award.enabled, true);
        assert.equal(award.scopeType, seed.scopeType);
        assert.equal(award.category, seed.category);
        assert.equal(award.competitionId, null);
        const rule = await tx.awardRule.findUniqueOrThrow({ where: { code: seed.rule } });
        assert.equal(rule.enabled, true);
        assert.equal(rule.category, seed.category);
        assert.equal(rule.scopeType, seed.scopeType);
        assert.equal(rule.rank, seed.rank);
        assert.equal(rule.topAward, false);
        assert.equal(rule.baseScore * rule.coefficient, seed.score);
        const editions = await tx.awardEdition.findMany({
          where: {
            awardId: award.id,
            OR: [
              { name: seed.name },
              { year: seed.year },
              ...(seed.season ? [{ season: seed.season }] : [])
            ]
          }
        });
        assert.ok(editions.length <= 1, `${label}不得重复建届次`);
        let edition = editions[0];
        if (verifyOnly) assert.ok(edition, `${label}届次缺失`);
        if (!edition && !validateOnly && !verifyOnly)
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name: seed.name,
              year: seed.year,
              season: seed.season,
              externalUrl: seed.source,
              remark: '仅补潘采夫本人记录，不代表该届完整名单已录齐。'
            }
          });
        if (edition) {
          assert.equal(edition.year, seed.year, label);
          assert.equal(edition.season, seed.season, label);
          assert.equal(edition.month, null, label);
          assert.equal(edition.competitionEditionId, null, label);
          const priorRecipients = await tx.awardRecipient.findMany({
            where: { editionId: edition.id }
          });
          const data = {
            editionId: edition.id,
            playerId,
            targetType: AwardTargetType.PLAYER,
            rank: seed.rank,
            placement: seed.placement,
            clubId: null,
            countryId: null,
            externalUrl: seed.source,
            remark: `用户确认仅录已有本体的两项个人奖项。${seed.evidence}`
          };
          const saved = existing.find((row) => row.editionId === edition.id);
          if (saved) {
            for (const key of ['targetType', 'rank', 'placement', 'clubId', 'countryId'] as const)
              assert.equal(saved[key], data[key], `${label}不覆盖人工记录`);
            matchedIds.push(saved.id);
          } else if (verifyOnly) assert.fail(`${label}本人获奖记录缺失`);
          else if (!validateOnly) {
            matchedIds.push((await tx.awardRecipient.create({ data })).id);
            created += 1;
          }
          for (const row of priorRecipients)
            assert.deepEqual(
              await tx.awardRecipient.findUniqueOrThrow({ where: { id: row.id } }),
              row
            );
        }
        if (editions[0])
          assert.deepEqual(
            await tx.awardEdition.findUniqueOrThrow({ where: { id: editions[0].id } }),
            editions[0]
          );
        assert.deepEqual(await tx.award.findUniqueOrThrow({ where: { id: award.id } }), award);
        assert.deepEqual(await tx.awardRule.findUniqueOrThrow({ where: { id: rule.id } }), rule);
      }
      const after = await tx.awardRecipient.findMany({ where: { playerId } });
      assert.equal(after.length, existing.length + created);
      for (const row of existing)
        assert.deepEqual(
          after.find((item) => item.id === row.id),
          row
        );
      if (!validateOnly) assert.equal(new Set(matchedIds).size, 2);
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
  assert.equal(summary.awardCount, 2);
  assert.equal(summary.personalAwardScore, 7);
  assert.equal(summary.teamHonorCount, 10);
  assert.equal(summary.teamHonorScore, 39.2);
  assert.equal(summary.achievementScore, 0);
  assert.equal(summary.totalScore, 46.2);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(detail.pa, before.pa);
  assert.equal(detail.topAwardCount, 0);
  const breakdown = Object.values(summary.scoreDetails).flat();
  for (const seed of seeds) {
    const records = detail.personalHonors.filter(
      (row) => row.edition.award.code === seed.code && row.edition.year === seed.year
    );
    assert.equal(records.length, 1);
    const record = records[0];
    assert.equal(record.rank, seed.rank);
    assert.equal(record.placement, seed.placement);
    assert.equal(record.edition.season, seed.season);
    assert.equal(record.isScoring, true);
    const award = record.edition.award;
    const scores = breakdown.filter(
      (row) =>
        row.competitionName === (award.shortName ?? award.name) &&
        row.label.includes(seed.season ?? String(seed.year))
    );
    assert.equal(scores.length, 1);
    assert.equal(scores[0].score, seed.score);
  }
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
        records: seeds.map(({ code, name, placement, score }) => ({
          code,
          period: name,
          placement,
          score
        }))
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
