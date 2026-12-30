import assert from 'node:assert/strict';
import {
  AwardScopeType,
  AwardTargetType,
  LifecycleStatus,
  type AwardEdition
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const verifyOnly = process.argv.includes('--verify-only');
const code = 'GUERIN_SPORTIVO_SERIE_A_TEAM_OF_THE_YEAR';
const players = [
  {
    uid: '2008509',
    name: '安东尼奥·卡布里尼',
    years: [1982, 1984, 1986],
    source: 'https://en.wikipedia.org/wiki/Antonio_Cabrini#Honours'
  },
  {
    uid: '52',
    name: '弗朗哥·巴雷西',
    years: [1987, 1988, 1989, 1990, 1992],
    source: 'https://en.wikipedia.org/wiki/Franco_Baresi#Honours'
  },
  {
    uid: '5626211',
    name: '迭戈·马拉多纳',
    years: [1985, 1986, 1987, 1988],
    source: 'https://en.wikipedia.org/wiki/Diego_Maradona#Honours'
  }
];
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};
const data = {
  level: '阵容奖项',
  code,
  name: '《Guerin Sportivo》意甲年度最佳阵容',
  englishName: 'Guerin Sportivo Serie A Team of the Year',
  shortName: 'Guerin意甲年度阵容',
  externalUrl:
    'https://www.bigsoccer.com/threads/serie-a-guerin-sportivo-1980-1991-every-game-with-player-ratings.2085771/',
  targetType: AwardTargetType.PLAYER,
  scopeType: AwardScopeType.MEDIA,
  category: '附加分',
  lifecycleStatus: LifecycleStatus.DISCONTINUED,
  sortOrder: 11120,
  description:
    "《Guerin Sportivo》媒体评选的意甲最佳阵容，与AIC意甲年度最佳阵容、金盖林奖（Guerin d'Oro）及该刊世界全明星阵容分开。2026-12-08用户确认加入媒体附加奖白名单，每次入选1分，不计顶级奖项数，不叠加国内质量系数。",
  dataComplete: false,
  dataRemark:
    '2026-12-08用户确认按维基荣誉列项补录3人12次入选：卡布里尼1982、1984、1986；巴雷西1987、1988、1989、1990、1992；马拉多纳1985、1986、1987、1988。保留来源年份，不推定跨年赛季或绑定赛事届次。原刊完整名单、年份口径及与金盖林奖的同源关系尚未独立核实，不表述为AIC或联赛官方阵容。当前每条1分，不凭同年推定重复；后续如确认同源同赛季则改为取高分。按历史评选归档，创办和停办年份未确认，不代表历届完整名单。'
};

async function main() {
  const service = new PlayersService(prisma);
  const baselines = new Map<string, { awardCount: number; awardScore: number }>();
  for (const seed of players) {
    const summary = await service.findHonorSummary({ keyword: seed.uid });
    assert.equal(summary.items.length, 1);
    baselines.set(seed.uid, summary.items[0]);
  }
  const result = await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findMany({
        where: { uid: { in: players.map((p) => p.uid) } },
        include: snapshotInclude
      });
      for (const seed of players) {
        const matches = before.filter((p) => p.uid === seed.uid);
        assert.equal(matches.length, 1, `${seed.name}UID须唯一`);
        assert.equal(matches[0].chineseName, seed.name);
      }
      const rule = await tx.awardRule.findUniqueOrThrow({
        where: { code: 'MEDIA_EXTRA_WHITELIST_SELECTED' }
      });
      assert.equal(rule.scopeType, data.scopeType);
      assert.equal(rule.category, data.category);
      assert.equal(rule.enabled, true);
      assert.equal(rule.baseScore * rule.coefficient, 1);
      assert.equal(rule.rank, null);
      assert.equal(rule.placement, null);
      assert.equal(rule.topAward, false);

      let existing = await tx.award.findUnique({ where: { code } });
      if (!existing && !verifyOnly) existing = await tx.award.create({ data });
      assert.ok(existing, '奖项尚未创建');
      for (const [key, value] of Object.entries(data)) {
        if (key === 'dataRemark' && !verifyOnly) continue;
        assert.equal(existing[key as keyof typeof existing], value, `奖项字段不一致: ${key}`);
      }
      assert.equal(existing.enabled, true);
      assert.equal(existing.competitionId, null);
      assert.equal(existing.countryId, null);
      assert.equal(existing.confederationId, null);
      assert.equal(existing.level, '阵容奖项');
      if (!verifyOnly && existing.dataRemark !== data.dataRemark) {
        await tx.award.update({
          where: { id: existing.id },
          data: { dataRemark: data.dataRemark }
        });
      }
      const createdByUid = new Map<string, number>();
      for (const seed of players) {
        const player = before.find((p) => p.uid === seed.uid)!;
        let created = 0;
        for (const year of seed.years) {
          const editions: AwardEdition[] = await tx.awardEdition.findMany({
            where: { awardId: existing.id, OR: [{ year }, { name: `${year}年` }] }
          });
          assert.ok(editions.length <= 1, `${year}重复届次`);
          let edition = editions[0];
          if (!edition && !verifyOnly) {
            edition = await tx.awardEdition.create({
              data: {
                awardId: existing.id,
                name: `${year}年`,
                year,
                externalUrl: data.externalUrl,
                remark:
                  '沿用人物荣誉表列出的年份，未推定为跨年赛季；原刊完整名单及年份口径未独立核验。'
              }
            });
          }
          assert.ok(edition, `${year}届次缺失`);
          assert.equal(edition.year, year);
          assert.equal(edition.season, null);
          assert.equal(edition.month, null);
          assert.equal(edition.competitionEditionId, null);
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
                placement: '入选',
                externalUrl: seed.source,
                remark: `2026-12-08用户确认补录。${seed.name}的维基荣誉表列出${year}年入选《Guerin Sportivo》意甲年度最佳阵容，引用历史评分论坛。原刊完整名单及年份口径未独立核验，不冒充AIC或意甲官方阵容；沿用来源年份，每次入选按媒体附加奖计1分。与金盖林奖同源同赛季关系未确认，不凭同年合并计分。`
              }
            });
            created += 1;
          }
          assert.ok(recipient, `${seed.name}/${year}入选记录缺失`);
          assert.equal(recipient.rank, null);
          assert.equal(recipient.placement, '入选');
        }
        createdByUid.set(seed.uid, created);
      }
      const after = await tx.player.findMany({
        where: { id: { in: before.map((p) => p.id) } },
        include: snapshotInclude
      });
      for (const player of before) {
        const saved = after.find((p) => p.id === player.id)!;
        assert.deepEqual({ ...saved, awardRecipients: player.awardRecipients }, player);
        for (const recipient of player.awardRecipients) {
          assert.deepEqual(
            saved.awardRecipients.find((r) => r.id === recipient.id),
            recipient
          );
        }
      }
      return { awardId: existing.id, before, createdByUid };
    },
    { timeout: 30000 }
  );
  const report = [];
  for (const seed of players) {
    const player = result.before.find((p) => p.uid === seed.uid)!;
    const summary = await service.findHonorSummary({ keyword: seed.uid });
    assert.equal(summary.items.length, 1);
    const row = summary.items[0];
    const baseline = baselines.get(seed.uid)!;
    const created = result.createdByUid.get(seed.uid)!;
    assert.equal(row.awardCount, baseline.awardCount + created);
    assert.equal(Math.round((row.awardScore - baseline.awardScore) * 100), created * 100);
    const details = Object.values(row.scoreDetails)
      .flat()
      .filter((d) => d.competitionName === data.shortName);
    assert.equal(details.length, seed.years.length);
    for (const detail of details) assert.equal(detail.score, 1);
    const detail = await service.findOne(player.id);
    const records = detail.personalHonors.filter((r) => r.edition.award.code === code);
    assert.deepEqual(records.map((r) => r.edition.year).sort(), [...seed.years].sort());
    assert.equal(detail.pa, player.pa);
    const list = await service.findHonorListSummary({ keyword: seed.uid });
    assert.equal(
      list.columns.some((column) => column.key === 'mediaAward'),
      false
    );
    assert.equal(list.items[0].totalScore, row.totalScore);
    const cache = { awardCount: row.awardCount, honorScore: row.awardScore };
    if (
      !verifyOnly &&
      (player.awardCount !== cache.awardCount || player.honorScore !== cache.honorScore)
    ) {
      await prisma.player.update({ where: { id: player.id }, data: cache });
    }
    const saved = await prisma.player.findUniqueOrThrow({ where: { id: player.id } });
    assert.deepEqual(
      {
        ...saved,
        awardCount: player.awardCount,
        honorScore: player.honorScore,
        updatedAt: player.updatedAt
      },
      Object.fromEntries(
        Object.entries(player).filter(([key]) => !Object.keys(snapshotInclude).includes(key))
      )
    );
    assert.equal(saved.awardCount, cache.awardCount);
    assert.equal(saved.honorScore, cache.honorScore);
    report.push({
      player: seed.name,
      entries: records.length,
      score: details.length,
      created,
      totalScore: row.totalScore,
      pa: saved.pa
    });
  }
  console.log(`奖项 ${result.awardId} 回读通过`);
  console.table(report);
}

void runSeed(prisma, main);
