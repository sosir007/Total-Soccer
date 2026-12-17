import assert from 'node:assert/strict';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gju800l1knqcd8dhtec1';
const keyword = 'Oldřich Nejedlý';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const seeds = [
  {
    code: 'FIFA_WORLD_CUP_GOLDEN_BOOT',
    category: '世界杯二级专项奖',
    rule: 'WORLD_CUP_LEVEL_2_SPECIALTY_RANK_1',
    rank: 1,
    placement: '金靴奖',
    score: 3,
    combinationCoefficient: 0.5,
    url: 'https://en.wikipedia.org/wiki/FIFA_World_Cup_awards#Golden_Boot',
    remark:
      '1934世界杯最佳射手，5球独享第一。FIFA于2006年修正旧4球统计，不再与斯基亚维奥、科嫩共享。按库内统一金靴奖归档，不声称1934年现场颁发现代金靴奖杯。与同届最佳阵容并存，专项基础6分折半为3分。俱乐部官方确认：https://sparta.cz/cs/novinky/43849-pojmenoval-bych-ho-nejedlini；人物资料：https://en.wikipedia.org/wiki/Old%C5%99ich_Nejedl%C3%BD'
  },
  {
    code: 'FIFA_WORLD_CUP_ALL_STAR_TEAM',
    category: '世界杯二级阵容奖',
    rule: 'WORLD_CUP_LEVEL_2_XI_SELECTED',
    rank: null,
    placement: '入选',
    score: 6,
    combinationCoefficient: 1,
    url: 'https://en.wikipedia.org/wiki/FIFA_World_Cup_awards#All-Star_Team_and_Dream_Team',
    remark:
      '1934世界杯最佳阵容，前锋。世界杯奖项总表的ESPN Deportes历史回顾阵容列有本人；沿用库内萨莫拉1934届次的历史赛事阵容口径计6分，不是世界杯跨届历史最佳阵容，也不称1934年FIFA技术小组现场正式颁奖。复用现有1934年届次，不改萨莫拉或共享届次备注。人物资料：https://en.wikipedia.org/wiki/Old%C5%99ich_Nejedl%C3%BD；ESPN原页：http://www.espn.com.mx/futbol/mundial-1934/（本轮未独立打开原页）'
  }
];
const protectedInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const service = new PlayersService(prisma);
  const baseline = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: protectedInclude
  });
  assert.equal(baseline.uid, '9000000003');
  assert.equal(baseline.chineseName, '奥尔德里希·内耶德里');
  assert.equal(baseline.englishName, keyword);
  await prisma.$transaction(
    async (tx) => {
      const worldCups = await tx.competitionEdition.findMany({
        where: { competition: { code: 'FIFA_WORLD_CUP' }, year: 1934 }
      });
      assert.equal(worldCups.length, 1);
      const worldCup = worldCups[0];
      const oldRecipients = await tx.awardRecipient.findMany({
        where: { playerId },
        include: { edition: { include: { award: true } } }
      });
      let created = 0;
      for (const seed of seeds) {
        const award = await tx.award.findUniqueOrThrow({ where: { code: seed.code } });
        assert.equal(award.targetType, 'PLAYER');
        assert.equal(award.scopeType, 'WORLD');
        assert.equal(award.category, seed.category);
        assert.equal(award.competitionId, worldCup.competitionId);
        assert.ok(award.enabled);
        const rule = await tx.awardRule.findUniqueOrThrow({ where: { code: seed.rule } });
        assert.equal(rule.category, seed.category);
        assert.equal(rule.baseScore * rule.coefficient, 6);
        assert.ok(rule.enabled);
        const matches = await tx.awardEdition.findMany({
          where: { awardId: award.id, OR: [{ year: 1934 }, { name: '1934年' }] }
        });
        assert.ok(matches.length <= 1, '不重复创建1934届次');
        const existingEdition = matches[0];
        let edition = existingEdition;
        const sharedRecipients = existingEdition
          ? await tx.awardRecipient.findMany({
              where: { editionId: existingEdition.id },
              orderBy: { id: 'asc' }
            })
          : [];
        if (!edition && verifyOnly) assert.fail(`缺少届次：${seed.code}`);
        if (!edition && !validateOnly)
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name: '1934年',
              year: 1934,
              competitionEditionId: worldCup.id,
              externalUrl: seed.url,
              remark: seed.remark
            }
          });
        if (edition) {
          assert.equal(edition.year, 1934);
          assert.equal(edition.season, null);
          assert.equal(edition.competitionEditionId, worldCup.id);
        }
        const existing = oldRecipients.filter(
          (row) => row.edition.awardId === award.id && row.edition.year === 1934
        );
        assert.ok(existing.length <= 1);
        const data = {
          targetType: 'PLAYER' as const,
          playerId,
          rank: seed.rank,
          placement: seed.placement,
          countryId: null,
          clubId: null,
          externalUrl: seed.url,
          remark: `2026-12-17用户确认仅录两项世界杯个人奖项；铜球暂不录入。${seed.remark}`
        };
        if (existing[0]) {
          assert.equal(existing[0].editionId, edition?.id);
          for (const [key, value] of Object.entries(data))
            assert.equal(existing[0][key as keyof typeof data], value, '保留人工获奖记录');
        } else if (verifyOnly) assert.fail(`缺少获奖记录：${seed.code}`);
        else if (!validateOnly) {
          assert.ok(edition);
          await tx.awardRecipient.create({ data: { ...data, editionId: edition.id } });
          created += 1;
        }
        assert.deepEqual(await tx.award.findUniqueOrThrow({ where: { id: award.id } }), award);
        assert.deepEqual(await tx.awardRule.findUniqueOrThrow({ where: { id: rule.id } }), rule);
        if (existingEdition)
          assert.deepEqual(
            await tx.awardEdition.findUniqueOrThrow({ where: { id: existingEdition.id } }),
            existingEdition,
            '不改共享届次'
          );
        for (const recipient of sharedRecipients)
          assert.deepEqual(
            await tx.awardRecipient.findUniqueOrThrow({ where: { id: recipient.id } }),
            recipient,
            '不改萨莫拉等已有获奖记录'
          );
      }
      assert.equal(
        await tx.awardRecipient.count({ where: { playerId } }),
        oldRecipients.length + created
      );
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: protectedInclude }),
        baseline,
        '不改基础资料、经历、奖杯、成就或PA'
      );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过，新增${created}条奖项。`
      );
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const detail = await service.findOne(playerId);
  const summaries = (await service.findHonorSummary({ keyword })).items;
  const lists = (await service.findHonorListSummary({ keyword })).items;
  assert.equal(summaries.length, 1);
  assert.equal(lists.length, 1);
  const summary = summaries[0];
  assert.equal(summary.awardCount, 2);
  assert.equal(summary.personalAwardScore, 9);
  assert.equal(summary.teamHonorCount, 12);
  assert.equal(summary.teamHonorScore, 41.5);
  assert.equal(summary.achievementScore, 0);
  assert.equal(summary.totalScore, 50.5);
  assert.equal(lists[0].totalScore, summary.totalScore);
  assert.equal(lists[0].awardCount, 2);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, baseline.pa);
  assert.equal(detail.personalHonors.length, 2);
  for (const seed of seeds) {
    const recipient = detail.personalHonors.find((row) => row.edition.award.code === seed.code)!;
    assert.ok(recipient?.isScoring);
    const scores = summary.scoreDetails.worldCupAward.filter(
      (row) => row.label === '1934' && row.placementLabel === seed.placement
    );
    assert.equal(scores.length, 1);
    assert.equal(scores[0].score, seed.score);
    assert.equal(scores[0].combinationCoefficient, seed.combinationCoefficient);
  }
  if (!verifyOnly)
    await prisma.player.update({
      where: { id: playerId },
      data: { awardCount: summary.awardCount, honorScore: summary.awardScore }
    });
  const saved = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: protectedInclude
  });
  assert.equal(saved.awardCount, 2);
  assert.equal(saved.honorScore, 9);
  assert.deepEqual(
    {
      ...saved,
      awardCount: baseline.awardCount,
      honorScore: baseline.honorScore,
      updatedAt: baseline.updatedAt
    },
    baseline,
    '仅刷新奖项派生统计，其余数据不变'
  );
  console.log(
    JSON.stringify(
      {
        awardCount: 2,
        personalAwardScore: 9,
        teamHonorScore: 41.5,
        totalScore: 50.5,
        pa: saved.pa,
        details: summary.scoreDetails.worldCupAward
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
