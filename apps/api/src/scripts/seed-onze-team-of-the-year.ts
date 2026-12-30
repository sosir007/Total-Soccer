import assert from 'node:assert/strict';
import { AwardScopeType, AwardTargetType } from '@prisma/client';
import { ONZE_TEAM_OF_THE_YEAR_CODE } from '../award-rules/award-score-combination.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const source = 'https://www.rsssf.org/miscellaneous/onze-awards.html';
const players = [
  { uid: '2008509', name: '安东尼奥·卡布里尼', years: [1978, 1982, 1983, 1985], score: 4 },
  { uid: '40002101', name: '让-马里·普法夫', years: [1987], score: 1 },
  { uid: '5626211', name: '迭戈·马拉多纳', years: [1985, 1986, 1987, 1988, 1989], score: 11.4 },
  { uid: '52', name: '弗朗哥·巴雷西', years: [1990, 1991, 1992], score: 3 },
  { uid: '41060321', name: '安德烈亚斯·布雷默', years: [1987, 1990], score: 2 },
  { uid: '2004697', name: '弗兰克·兰帕德', years: [2005], score: 1 },
  { uid: '41043757', name: '加里·莱因克尔', years: [1986, 1987], score: 2.2 }
];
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
  const snapshots = await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findMany({
        where: { uid: { in: players.map((seed) => seed.uid) } },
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
      assert.equal(rule.scopeType, AwardScopeType.MEDIA);
      assert.equal(rule.category, '附加分');
      assert.equal(rule.enabled, true);
      assert.equal(rule.baseScore * rule.coefficient, 1);
      assert.equal(rule.topAward, false);
      const dor = await tx.award.findUniqueOrThrow({ where: { code: 'ONZE_DOR' } });
      assert.equal(dor.scopeType, AwardScopeType.CONFEDERATION);
      assert.equal(dor.category, '洲际一级综合奖');
      const bronzeRule = await tx.awardRule.findUniqueOrThrow({
        where: { code: 'CONFEDERATION_ANNUAL_LEVEL_1_OVERALL_RANK_3' }
      });
      assert.equal(bronzeRule.enabled, true);
      assert.equal(bronzeRule.baseScore * bronzeRule.coefficient, 1.2);
      let award = await tx.award.findUnique({ where: { code: ONZE_TEAM_OF_THE_YEAR_CODE } });
      if (award) {
        assert.equal(award.scopeType, AwardScopeType.MEDIA);
        assert.equal(award.category, '附加分');
        assert.equal(award.competitionId, null);
        assert.equal(award.enabled, true);
      } else if (!validateOnly && !verifyOnly) {
        award = await tx.award.create({
          data: {
            level: '阵容奖项',
            code: ONZE_TEAM_OF_THE_YEAR_CODE,
            name: '《Onze》年度最佳阵容',
            englishName: 'Onze de Onze (Onze Team of the Year)',
            shortName: 'Onze年度阵容',
            externalUrl: source,
            targetType: AwardTargetType.PLAYER,
            scopeType: AwardScopeType.MEDIA,
            category: '附加分',
            sortOrder: 11110,
            description:
              '法国《Onze》（后更名《Onze Mondial》）杂志读者票选欧洲联赛年度最佳十一人，不限国籍，非欧足联官方阵容。2026-12-08用户确认按媒体附加奖白名单每届1分、不计顶级奖项；与本人同年ONZE_DOR金银铜奖只取较高分，两条记录均完整展示。',
            dataComplete: false,
            dataRemark: '仅录本轮确认的7名球员18次入选，不代表历届完整名单。'
          }
        });
      }
      if (verifyOnly) assert.ok(award, '阵容奖尚未创建');
      const seeds = players.flatMap((seed) =>
        seed.years.map((year) => ({
          uid: seed.uid,
          name: seed.name,
          year,
          awardId: award?.id,
          code: ONZE_TEAM_OF_THE_YEAR_CODE,
          rank: null as number | null,
          placement: '入选'
        }))
      );
      seeds.push({
        uid: '41043757',
        name: '加里·莱因克尔',
        year: 1986,
        awardId: dor.id,
        code: 'ONZE_DOR',
        rank: 3,
        placement: '铜奖'
      });
      assert.equal(seeds.length, 19);
      let created = 0;
      for (const seed of seeds) {
        const player = before.find((row) => row.uid === seed.uid)!;
        const editions = seed.awardId
          ? await tx.awardEdition.findMany({
              where: {
                awardId: seed.awardId,
                OR: [{ year: seed.year }, { name: `${seed.year}年` }]
              }
            })
          : [];
        assert.ok(editions.length <= 1, `${seed.code}/${seed.year}重复届次`);
        let edition = editions[0];
        if (edition) {
          assert.equal(edition.year, seed.year);
          assert.equal(edition.month, null);
          assert.equal(edition.competitionEditionId, null);
        } else if (!validateOnly && !verifyOnly) {
          assert.ok(seed.awardId);
          edition = await tx.awardEdition.create({
            data: {
              awardId: seed.awardId,
              name: `${seed.year}年`,
              year: seed.year,
              externalUrl: source,
              remark: '自然年评选，非跨年赛季；完整名单见RSSSF。'
            }
          });
        }
        const existing = edition
          ? await tx.awardRecipient.findUnique({
              where: {
                editionId_targetType_playerId: {
                  editionId: edition.id,
                  targetType: AwardTargetType.PLAYER,
                  playerId: player.id
                }
              }
            })
          : null;
        if (existing) {
          assert.equal(existing.rank, seed.rank, '人工名次冲突，停止');
          assert.equal(existing.placement, seed.placement, '人工获奖类型冲突，停止');
        }
        if (verifyOnly) assert.ok(existing, `${seed.name}/${seed.year}/${seed.code}未录入`);
        if (!validateOnly && !verifyOnly && !existing) {
          assert.ok(edition);
          await tx.awardRecipient.create({
            data: {
              editionId: edition.id,
              targetType: AwardTargetType.PLAYER,
              playerId: player.id,
              rank: seed.rank,
              placement: seed.placement,
              externalUrl: source,
              remark:
                `2026-12-08用户确认录入。${seed.name}，${seed.year}年${seed.placement}。` +
                (seed.code === 'ONZE_DOR'
                  ? 'RSSSF金银铜名单列莱因克尔1986铜奖，沿用1.2分规则。'
                  : 'RSSSF Onze de Onze完整十一人名单确认入选。媒体附加奖1分；与本人同年Onze金银铜奖仅较高项计分，两条记录保留。本次授权恢复普法夫1987入选，不自动扩展其他媒体阵容。')
            }
          });
          created += 1;
        }
      }
      const after = await tx.player.findMany({
        where: { id: { in: before.map((p) => p.id) } },
        include: snapshotInclude
      });
      for (const player of before) {
        const saved = after.find((p) => p.id === player.id)!;
        assert.deepEqual({ ...saved, awardRecipients: player.awardRecipients }, player);
        for (const r of player.awardRecipients)
          assert.deepEqual(
            saved.awardRecipients.find((row) => row.id === r.id),
            r
          );
      }
      assert.deepEqual(await tx.award.findUniqueOrThrow({ where: { id: dor.id } }), dor);
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：18次阵容、莱因克尔1986铜奖，新增${created}条。`
      );
      return before;
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const report = [];
  for (const seed of players) {
    const before = snapshots.find((p) => p.uid === seed.uid)!;
    const summary = await service.findHonorSummary({ keyword: seed.uid });
    assert.equal(summary.items.length, 1);
    const row = summary.items[0];
    const onze = Object.values(row.scoreDetails)
      .flat()
      .filter((d) => /Onze/i.test(d.competitionName ?? ''));
    const onzeScore = Math.round(onze.reduce((sum, d) => sum + d.score, 0) * 100) / 100;
    assert.equal(onzeScore, seed.score, `${seed.name}Onze合计`);
    const detail = await service.findOne(before.id);
    assert.equal(
      detail.personalHonors.filter((r) => r.edition.award.code === ONZE_TEAM_OF_THE_YEAR_CODE)
        .length,
      seed.years.length
    );
    assert.equal(detail.pa, before.pa);
    assert.equal(detail.honorScore, row.totalScore);
    const list = await service.findHonorListSummary({ keyword: seed.uid });
    assert.match(list.items[0].cells.mediaAward.text, /Onze/);
    assert.equal(list.items[0].totalScore, row.totalScore);
    const cache = { awardCount: row.awardCount, honorScore: row.awardScore };
    if (
      !verifyOnly &&
      (before.awardCount !== cache.awardCount || before.honorScore !== cache.honorScore)
    ) {
      await prisma.player.update({ where: { id: before.id }, data: cache });
    }
    const saved = await prisma.player.findUniqueOrThrow({ where: { id: before.id } });
    assert.equal(saved.awardCount, cache.awardCount);
    assert.equal(saved.honorScore, cache.honorScore);
    assert.equal(saved.pa, before.pa);
    report.push({
      player: seed.name,
      lineupCount: seed.years.length,
      onzeScore,
      awardCount: row.awardCount,
      totalScore: row.totalScore,
      pa: saved.pa
    });
  }
  console.table(report);
}

void runSeed(prisma, main);
