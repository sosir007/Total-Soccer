import assert from 'node:assert/strict';
import { AwardScopeType, AwardTargetType, LifecycleStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const verifyOnly = process.argv.includes('--verify-only');
const uid = '2008509';
const worldLineupCode = 'GUERIN_SPORTIVO_WORLD_TEAM_OF_THE_YEAR';
const youngCode = 'FIFA_WORLD_CUP_BEST_YOUNG_PLAYER';
const worldSource = 'https://en.wikipedia.org/wiki/Guerin_Sportivo#All-Star_Team';
const youngSource = 'https://en.wikipedia.org/wiki/FIFA_World_Cup_awards#FIFA_Young_Player_Award';
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items;
  assert.equal(baseline.length, 1);
  const result = await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid }, include: snapshotInclude });
    assert.equal(players.length, 1, '球员UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '安东尼奥·卡布里尼');
    for (const [code, score] of [
      ['MEDIA_EXTRA_WHITELIST_SELECTED', 1],
      ['WORLD_CUP_LEVEL_3_SUPPLEMENT_WINNER', 3]
    ] as const) {
      const rule = await tx.awardRule.findUniqueOrThrow({ where: { code } });
      assert.ok(rule.enabled && !rule.topAward);
      assert.equal(rule.baseScore * rule.coefficient, score);
      assert.equal(rule.rank, null);
      assert.equal(rule.placement, null);
    }
    const youngAward = await tx.award.findUniqueOrThrow({ where: { code: youngCode } });
    assert.equal(youngAward.scopeType, AwardScopeType.WORLD);
    assert.equal(youngAward.category, '世界杯三级补充奖');
    assert.equal(youngAward.targetType, AwardTargetType.PLAYER);
    assert.ok(youngAward.enabled);
    const worldCup = await tx.competition.findUniqueOrThrow({
      where: { code: 'FIFA_WORLD_CUP' },
      include: { editions: { where: { year: 1978 } } }
    });
    assert.equal(youngAward.competitionId, worldCup.id);
    assert.equal(worldCup.editions.length, 1);

    let worldAward = await tx.award.findUnique({ where: { code: worldLineupCode } });
    if (!worldAward && !verifyOnly) {
      const aliases = await tx.award.findMany({
        where: {
          name: { contains: 'Guerin' },
          NOT: { code: 'GUERIN_SPORTIVO_SERIE_A_TEAM_OF_THE_YEAR' }
        }
      });
      assert.equal(aliases.length, 0, '存在其他Guerin奖项，先确认是否同义');
      worldAward = await tx.award.create({
        data: {
          level: '阵容奖项',
          code: worldLineupCode,
          name: '《Guerin Sportivo》世界年度最佳阵容',
          englishName: 'Guerin Sportivo World All-Star Team',
          shortName: 'Guerin世界年度阵容',
          externalUrl: worldSource,
          targetType: AwardTargetType.PLAYER,
          scopeType: AwardScopeType.MEDIA,
          category: '附加分',
          lifecycleStatus: LifecycleStatus.DISCONTINUED,
          sortOrder: 11130,
          description:
            '《Guerin Sportivo》世界范围年度全明星阵容，与该刊意甲年度阵容及金盖林奖分开。2026-12-08用户确认加入媒体附加奖白名单，每次入选1分，不计顶级奖项数，不套世界官方阵容分值。',
          dataComplete: false,
          dataRemark:
            '仅录卡布里尼1983、1984两次入选，不代表历届完整名单。名单来源为维基All-Star Team及所引历史评选整理，原始刊物尚未独立核验。保留自然年，不推定跨年赛季；按历史评选归档，未确认完整起止年份。'
        }
      });
    }
    assert.ok(worldAward, 'Guerin世界阵容奖项缺失');
    assert.equal(worldAward.scopeType, AwardScopeType.MEDIA);
    assert.equal(worldAward.category, '附加分');
    assert.equal(worldAward.targetType, AwardTargetType.PLAYER);
    assert.equal(worldAward.competitionId, null);
    assert.ok(worldAward.enabled);
    let created = 0;
    let addedScore = 0;
    const seeds = [
      {
        award: youngAward,
        year: 1978,
        score: 3,
        competitionEditionId: worldCup.editions[0].id,
        externalUrl: youngSource,
        placement: '获奖',
        remark:
          '1978世界杯最佳年轻球员，FIFA后来组织的历史追溯评选名单列有卡布里尼。现代奖项始于2006年，不表述为1978现场正式颁奖。2026-12-08用户确认补录，复用世界杯三级补充奖3分。'
      },
      ...[1983, 1984].map((year) => ({
        award: worldAward,
        year,
        score: 1,
        competitionEditionId: null,
        externalUrl: worldSource,
        placement: '入选',
        remark: `${year}年《Guerin Sportivo》世界年度全明星阵容，后卫。世界范围名单明确列卡布里尼，与该刊意甲年度阵容分开；不是FIFA官方年度阵容。原始刊物尚未独立核验。2026-12-08用户确认按媒体附加奖每次1分录入。历史整理：https://www.bigsoccer.com/threads/guerin-sportivo-world-player-of-the-year-awards-1979-1986.2019142/`
      }))
    ];
    for (const seed of seeds) {
      const matches = await tx.awardEdition.findMany({
        where: { awardId: seed.award.id, OR: [{ year: seed.year }, { name: `${seed.year}年` }] }
      });
      assert.ok(matches.length <= 1, '奖项届次必须唯一');
      let edition = matches[0];
      if (!edition && !verifyOnly) {
        edition = await tx.awardEdition.create({
          data: {
            awardId: seed.award.id,
            name: `${seed.year}年`,
            year: seed.year,
            competitionEditionId: seed.competitionEditionId,
            externalUrl: seed.externalUrl,
            remark: seed.remark
          }
        });
      }
      assert.ok(edition, '奖项届次缺失');
      assert.equal(edition.year, seed.year);
      assert.equal(edition.season, null);
      assert.equal(edition.competitionEditionId, seed.competitionEditionId);
      let recipient = await tx.awardRecipient.findUnique({
        where: {
          editionId_targetType_playerId: {
            editionId: edition.id,
            targetType: AwardTargetType.PLAYER,
            playerId: player.id
          }
        }
      });
      if (!recipient && !verifyOnly) {
        recipient = await tx.awardRecipient.create({
          data: {
            editionId: edition.id,
            targetType: AwardTargetType.PLAYER,
            playerId: player.id,
            rank: null,
            placement: seed.placement,
            externalUrl: seed.externalUrl,
            remark: seed.remark
          }
        });
        created += 1;
        addedScore += seed.score;
      }
      assert.ok(recipient, '获奖记录缺失');
      assert.equal(recipient.rank, null);
      assert.equal(recipient.placement, seed.placement);
    }
    const saved = await tx.player.findUniqueOrThrow({
      where: { id: player.id },
      include: snapshotInclude
    });
    assert.deepEqual({ ...saved, awardRecipients: player.awardRecipients }, player);
    for (const recipient of player.awardRecipients) {
      assert.deepEqual(
        saved.awardRecipients.find((r) => r.id === recipient.id),
        recipient
      );
    }
    return { player, created, addedScore };
  });
  const summary = (await service.findHonorSummary({ keyword: uid })).items[0];
  assert.equal(summary.awardCount, baseline[0].awardCount + result.created);
  assert.equal(
    Math.round((summary.awardScore - baseline[0].awardScore) * 100),
    result.addedScore * 100
  );
  const detail = await service.findOne(result.player.id);
  const records = detail.personalHonors.filter((r) =>
    [worldLineupCode, youngCode].includes(r.edition.award.code)
  );
  assert.equal(records.length, 3);
  const scoreDetails = Object.values(summary.scoreDetails).flat();
  for (const record of records) {
    const score = scoreDetails.find(
      (d) =>
        d.competitionName === (record.edition.award.shortName ?? record.edition.award.name) &&
        d.label.includes(String(record.edition.year))
    );
    assert.ok(score, '计分明细缺失');
    assert.equal(score.score, record.edition.award.code === youngCode ? 3 : 1);
  }
  const list = (await service.findHonorListSummary({ keyword: uid })).items[0];
  assert.equal(list.totalScore, summary.totalScore);
  assert.match(list.cells.worldAward.text, /Guerin/);
  assert.equal(list.cells.mediaAward.items.length, 0);
  if (!verifyOnly) {
    await prisma.player.update({
      where: { id: result.player.id },
      data: { awardCount: summary.awardCount, honorScore: summary.awardScore }
    });
  }
  const saved = await prisma.player.findUniqueOrThrow({ where: { id: result.player.id } });
  assert.equal(saved.awardCount, summary.awardCount);
  assert.equal(saved.honorScore, summary.awardScore);
  assert.equal(saved.pa, result.player.pa);
  console.log(
    JSON.stringify(
      {
        created: result.created,
        records: records.map((r) => ({ award: r.edition.award.name, year: r.edition.year })),
        awardCount: summary.awardCount,
        awardScore: summary.awardScore,
        totalScore: summary.totalScore,
        pa: saved.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
