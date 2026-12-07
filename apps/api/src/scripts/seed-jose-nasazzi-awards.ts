import assert from 'node:assert/strict';
import { AwardScopeType, AwardTargetType } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const worldCup = 'https://en.wikipedia.org/wiki/FIFA_World_Cup_awards';
const copaAmerica = 'https://en.wikipedia.org/wiki/Copa_Am%C3%A9rica_awards';
const authorization =
  '2026-12-07用户确认作为历史评选记录收录并计分，复用现有奖项与规则；不代表当年正式授奖，也不自动扩展到其他早期媒体奖项。';
const seeds = [
  ...[1923, 1935].map((year) => ({
    code: 'COPA_AMERICA_BEST_PLAYER',
    competitionCode: 'COPA_AMERICA',
    category: '洲际杯一级综合奖',
    scopeType: AwardScopeType.CONFEDERATION,
    year,
    rank: 1,
    placement: '最佳球员',
    baseScore: 5,
    expectedScore: 1.15,
    externalUrl: copaAmerica,
    remark: `${year}南美锦标赛（今美洲杯）历史最佳球员记录，早于1987年正式最佳球员奖设立；资料归于RSSSF整理的早期非正式名单，不写作当年南美足联正式颁发金球奖。${authorization}来源：${copaAmerica}；https://en.wikipedia.org/wiki/Jos%C3%A9_Nasazzi#Honours`
  })),
  {
    code: 'FIFA_WORLD_CUP_GOLDEN_BALL',
    competitionCode: 'FIFA_WORLD_CUP',
    category: '世界杯一级综合奖',
    scopeType: AwardScopeType.WORLD,
    year: 1930,
    rank: 1,
    placement: '金球奖',
    baseScore: 6,
    expectedScore: 6,
    externalUrl: `${worldCup}#Contemporary_and_retrospective_selections_(1930–1974)`,
    remark: `1930世界杯历史最佳球员，沿用库内世界杯金球奖实体展示。奖项史将纳萨兹列于ESPN Deportes及Clarín的历史评选，现代FIFA金球奖始于1982年；本记录不声称1930年正式颁奖或FIFA官方追授。${authorization}同届最佳阵容不折减综合奖。来源：${worldCup}；https://en.wikipedia.org/wiki/Jos%C3%A9_Nasazzi#Honours`
  },
  {
    code: 'FIFA_WORLD_CUP_ALL_STAR_TEAM',
    competitionCode: 'FIFA_WORLD_CUP',
    category: '世界杯二级阵容奖',
    scopeType: AwardScopeType.WORLD,
    year: 1930,
    rank: null,
    placement: '最佳阵容',
    baseScore: 6,
    expectedScore: 6,
    externalUrl: `${worldCup}#Media's_selection_(1930–1934)`,
    remark: `1930世界杯最佳阵容，后卫；奖项史列于ESPN Deportes媒体历史阵容，不是1930年FIFA技术小组正式评选。${authorization}沿用世界杯二级阵容奖6分，与同届综合奖均完整计分；不另建同义阵容奖。来源：${worldCup}`
  }
];

async function main() {
  const playerId = await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid: '41016118' } });
    assert.equal(players.length, 1, '球员UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '何塞·纳萨兹');
    assert.equal(player.englishName, 'José Nasazzi');
    const careersBefore = await tx.playerCareer.findMany({ where: { playerId: player.id } });
    const teamHonorsBefore = await tx.playerTeamHonor.findMany({ where: { playerId: player.id } });
    const achievementsBefore = await tx.playerHonor.findMany({ where: { playerId: player.id } });
    let created = 0;

    for (const seed of seeds) {
      const award = await tx.award.findUniqueOrThrow({ where: { code: seed.code } });
      const competition = await tx.competition.findUniqueOrThrow({
        where: { code: seed.competitionCode },
        include: { editions: { where: { year: seed.year } } }
      });
      assert.equal(competition.editions.length, 1, '赛事届次必须唯一');
      const competitionEdition = competition.editions[0];
      assert.equal(award.competitionId, competition.id);
      assert.equal(award.targetType, AwardTargetType.PLAYER);
      assert.equal(award.scopeType, seed.scopeType);
      assert.equal(award.category, seed.category);
      assert.ok(award.enabled);
      const rules = await tx.awardRule.findMany({
        where: {
          enabled: true,
          scopeType: seed.scopeType,
          category: seed.category,
          rank: seed.rank,
          placement: null
        }
      });
      assert.ok(
        rules.some(
          (rule) => rule.baseScore === seed.baseScore && rule.coefficient === 1 && !rule.topAward
        ),
        `${seed.category}现有规则不匹配`
      );
      const name = `${seed.year}年`;
      const editions = await tx.awardEdition.findMany({
        where: {
          awardId: award.id,
          OR: [{ year: seed.year }, { name }, { competitionEditionId: competitionEdition.id }]
        }
      });
      assert.ok(editions.length <= 1, '奖项届次不得重复');
      let edition = editions[0];
      if (edition) {
        assert.equal(edition.name, name);
        assert.equal(edition.year, seed.year);
        assert.equal(edition.competitionEditionId, competitionEdition.id);
      }
      if (verifyOnly) assert.ok(edition, `${seed.code}/${seed.year}届次未录入`);
      if (!edition && !validateOnly && !verifyOnly) {
        edition = await tx.awardEdition.create({
          data: {
            awardId: award.id,
            name,
            year: seed.year,
            competitionEditionId: competitionEdition.id,
            externalUrl: seed.externalUrl,
            remark: seed.remark
          }
        });
      }
      const recipient = edition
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
      if (recipient) {
        assert.equal(recipient.rank, seed.rank, '冲突时保留人工数据并停止');
        assert.equal(recipient.placement, seed.placement);
        assert.equal(recipient.clubId, null);
        assert.equal(recipient.countryId, null);
      }
      if (verifyOnly) assert.ok(recipient, `${seed.code}/${seed.year}获奖人未录入`);
      if (!recipient && !validateOnly && !verifyOnly) {
        assert.ok(edition);
        await tx.awardRecipient.create({
          data: {
            editionId: edition.id,
            targetType: AwardTargetType.PLAYER,
            playerId: player.id,
            rank: seed.rank,
            placement: seed.placement,
            externalUrl: seed.externalUrl,
            remark: seed.remark
          }
        });
        created += 1;
      }
    }
    assert.deepEqual(
      await tx.playerCareer.findMany({ where: { playerId: player.id } }),
      careersBefore
    );
    assert.deepEqual(
      await tx.playerTeamHonor.findMany({ where: { playerId: player.id } }),
      teamHonorsBefore
    );
    assert.deepEqual(
      await tx.playerHonor.findMany({ where: { playerId: player.id } }),
      achievementsBefore
    );
    assert.deepEqual(await tx.player.findUniqueOrThrow({ where: { id: player.id } }), player);
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：4条历史奖项，新增${created}条。`
    );
    return player.id;
  });

  if (validateOnly) return;
  const service = new PlayersService(prisma);
  const summary = await service.findHonorSummary({ keyword: '41016118' });
  assert.equal(summary.items.length, 1);
  const row = summary.items[0];
  assert.equal(row.awardCount, 4);
  const details = [...row.scoreDetails.worldCupAward, ...row.scoreDetails.continentalCupAward];
  for (const seed of seeds) {
    const award = await prisma.award.findUniqueOrThrow({ where: { code: seed.code } });
    const detail = details.find(
      (item) => item.label === String(seed.year) && item.competitionName === award.shortName
    );
    assert.ok(detail, `${seed.code}/${seed.year}缺少计分明细`);
    assert.equal(detail.score, seed.expectedScore);
  }
  assert.equal(row.personalAwardScore, 14.3);
  assert.equal(row.teamHonorCount, 13);
  assert.equal(row.teamHonorScore, 84.62);
  assert.equal(row.achievementScore, 1);
  assert.equal(row.totalScore, 99.92);
  const detail = await service.findOne(playerId);
  assert.equal(detail.personalHonors.filter((honor) => honor.isScoring).length, 4);
  assert.equal(detail.pa, 179);
  const saved = await prisma.player.findUniqueOrThrow({ where: { id: playerId } });
  // 缓存保持项目既有的个人奖项加成就口径，团队奖杯在读取时计入总分。
  if (
    !verifyOnly &&
    (saved.awardCount !== 4 || saved.topAwardCount !== 0 || saved.honorScore !== row.awardScore)
  ) {
    await prisma.player.update({
      where: { id: playerId },
      data: { awardCount: 4, topAwardCount: 0, honorScore: row.awardScore }
    });
  }
  const cached = await prisma.player.findUniqueOrThrow({ where: { id: playerId } });
  assert.equal(cached.awardCount, 4);
  assert.equal(cached.topAwardCount, 0);
  assert.equal(cached.honorScore, row.awardScore);
  console.log(`计分回读通过：个人奖项14.30分，团队荣誉84.62分，成就1分，总分99.92；PA179不变。`);
}

void runSeed(prisma, main);
