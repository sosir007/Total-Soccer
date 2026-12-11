import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hb900a6knm1aez0c0gv';
const uid = '41000550';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const seeds = [
  {
    code: 'FIFA_WORLD_CUP_ALL_STAR_TEAM',
    category: '世界杯二级阵容奖',
    rule: 'WORLD_CUP_LEVEL_2_XI_SELECTED',
    placement: '入选',
    score: 6,
    url: 'https://www.irishfa.com/news/2020/may/ni-hall-of-fame-harry-gregg',
    remark:
      '1958世界杯最佳阵容，北爱尔兰足协专题明确其与丹尼·布兰奇弗劳尔入选。2026-12-10用户确认录入并按既有世界杯阵容规则计分，不写作世界杯历史总最佳阵容或第一名。'
  },
  {
    code: 'FIFA_WORLD_CUP_BEST_GOALKEEPER',
    category: '世界杯二级门将专项奖',
    rule: 'WORLD_CUP_LEVEL_2_GOALKEEPER_WINNER',
    placement: '最佳门将',
    score: 3,
    url: 'https://en.wikipedia.org/wiki/Harry_Gregg',
    remark:
      '1958世界杯最佳门将，按用户原清单及本次明确确认的历史评选口径录入并计分。本轮尚未取得可复核的独立原始评选证据，不声称足协专题确认该独立奖项，也不将最佳阵容门将自动推导为正式金手套得主。正式世界杯最佳门将奖1994年设立；本条不是1958年现场颁发的现代雅辛奖或金手套奖。2026-12-10用户确认与同届最佳阵容共同计分，沿用专项折半规则。奖项沿革：https://www.rsssf.org/miscellaneous/fifa-awards.html#yashin'
  }
];
const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, uid);
  assert.equal(before.englishName, 'Harry Gregg');
  assert.equal(before.chineseName, '哈里·格雷格');
  assert.equal(before.careers.length, 3);
  assert.equal(before.teamHonors.length, 3);
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items[0];
  assert.equal(baseline.teamHonorScore, 7.9);
  await prisma.$transaction(
    async (tx) => {
      const competition = await tx.competition.findUniqueOrThrow({
        where: { code: 'FIFA_WORLD_CUP' }
      });
      const editions = await tx.competitionEdition.findMany({
        where: { competitionId: competition.id, year: 1958 }
      });
      assert.equal(editions.length, 1);
      const oldRecipients = await tx.awardRecipient.findMany({
        where: { playerId },
        include: { edition: { include: { award: true } } }
      });
      assert.ok(
        oldRecipients.every(
          (r) => r.edition.year === 1958 && seeds.some((s) => s.code === r.edition.award.code)
        ),
        '发现其他奖项，停止'
      );
      let created = 0;
      for (const seed of seeds) {
        const award = await tx.award.findUniqueOrThrow({ where: { code: seed.code } });
        assert.equal(award.targetType, 'PLAYER');
        assert.equal(award.scopeType, 'WORLD');
        assert.equal(award.category, seed.category);
        assert.equal(award.competitionId, competition.id);
        assert.ok(award.enabled);
        const rule = await tx.awardRule.findUniqueOrThrow({ where: { code: seed.rule } });
        assert.equal(rule.category, seed.category);
        assert.equal(rule.baseScore * rule.coefficient, 6);
        assert.ok(rule.enabled);
        const matches = await tx.awardEdition.findMany({
          where: { awardId: award.id, OR: [{ year: 1958 }, { name: '1958年' }] }
        });
        assert.ok(matches.length <= 1);
        let edition = matches[0];
        if (edition) {
          assert.equal(edition.year, 1958);
          assert.equal(edition.name, '1958年');
          assert.equal(edition.season, null);
          assert.equal(edition.competitionEditionId, editions[0].id);
        } else if (verifyOnly) assert.fail('奖项届次缺失');
        else if (!validateOnly)
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name: '1958年',
              year: 1958,
              competitionEditionId: editions[0].id,
              externalUrl: seed.url,
              remark: seed.remark
            }
          });
        const data = {
          targetType: 'PLAYER' as const,
          playerId,
          rank: null,
          placement: seed.placement,
          externalUrl: seed.url,
          remark: `北爱尔兰；${seed.remark}`,
          countryId: null,
          clubId: null
        };
        const existing = oldRecipients.find((r) => r.edition.award.code === seed.code);
        if (existing) {
          for (const [key, value] of Object.entries(data))
            assert.equal(existing[key as keyof typeof existing], value, '保留人工奖项');
        } else if (verifyOnly) assert.fail('获奖记录缺失');
        else if (!validateOnly) {
          assert.ok(edition);
          await tx.awardRecipient.create({ data: { ...data, editionId: edition.id } });
          created += 1;
        }
        assert.deepEqual(
          await tx.award.findUniqueOrThrow({ where: { id: award.id } }),
          award,
          '不更改共享奖项'
        );
        if (matches[0])
          assert.deepEqual(
            await tx.awardEdition.findUniqueOrThrow({ where: { id: matches[0].id } }),
            matches[0],
            '不更改共享届次'
          );
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual(after, before, '不得修改经历、团队荣誉、成就、PA及原始参考评分');
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过，新增${created}条奖项。`
      );
    },
    { timeout: 20000 }
  );
  if (validateOnly) return;
  const summary = (await service.findHonorSummary({ keyword: uid })).items[0];
  assert.equal(summary.awardCount, 2);
  assert.equal(summary.personalAwardScore, 9);
  assert.equal(summary.teamHonorScore, 7.9);
  assert.equal(summary.totalScore, 16.9);
  const detail = await service.findOne(playerId);
  assert.equal(detail.personalHonors.length, 2);
  assert.ok(detail.personalHonors.every((r) => r.isScoring));
  const details = Object.values(summary.scoreDetails).flat();
  for (const seed of seeds) {
    const record = detail.personalHonors.find((r) => r.edition.award.code === seed.code)!;
    assert.ok(record);
    const score = details.find(
      (r) =>
        r.label === '1958' &&
        r.competitionName === (record.edition.award.shortName ?? record.edition.award.name)
    );
    assert.ok(score);
    assert.equal(score.score, seed.score);
  }
  const list = (await service.findHonorListSummary({ keyword: uid })).items[0];
  assert.equal(list.totalScore, summary.totalScore);
  if (!verifyOnly)
    await prisma.player.update({
      where: { id: playerId },
      data: { awardCount: 2, honorScore: summary.awardScore }
    });
  const saved = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.deepEqual(
    {
      ...saved,
      awardCount: before.awardCount,
      honorScore: before.honorScore,
      updatedAt: before.updatedAt
    },
    before
  );
  assert.equal(saved.awardCount, 2);
  assert.equal(saved.honorScore, 9);
  console.log(
    JSON.stringify(
      {
        awardCount: 2,
        personalAwardScore: 9,
        teamHonorScore: 7.9,
        totalScore: 16.9,
        pa: saved.pa,
        details: details.filter((r) => r.label === '1958')
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
