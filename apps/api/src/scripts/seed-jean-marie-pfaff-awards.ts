import { inferAwardType } from '../awards/award-type.js';
import assert from 'node:assert/strict';
import { AwardScopeType } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const uid = '40002101';
const goldenShoe = 'https://en.wikipedia.org/wiki/Belgian_Golden_Shoe';
const kicker =
  'https://www.kicker.de/pfaff-im-interview-nuebels-entscheidung-war-dumm-888019/artikel';

type AwardSeed = {
  code: string;
  name: string;
  englishName: string;
  shortName: string;
  scopeType: AwardScopeType;
  category: string | null;
  level: string;
  competitionCode?: string;
  confederationCode?: string;
  existingOnly?: boolean;
  sortOrder: number;
  url: string;
  description: string;
  results: {
    year: number;
    rank: number | null;
    placement: string;
    score: number;
    ruleCode?: string;
    teamName: string;
    remark: string;
  }[];
};

const seeds: AwardSeed[] = [
  {
    code: 'BELGIUM_GOLDEN_SHOE',
    name: '比利时金鞋奖',
    englishName: 'Belgian Golden Shoe (Gouden Schoen)',
    shortName: '比利时金鞋奖',
    scopeType: AwardScopeType.LEAGUE,
    category: '国联一级综合奖',
    level: '综合奖项',
    competitionCode: 'BELGIUM_PRO_LEAGUE',
    sortOrder: 7145,
    url: goldenShoe,
    description:
      '比利时联赛年度最佳球员评选，外籍球员亦可获奖；不是最佳射手、欧洲金靴或按比利时国籍评选的国家足球先生。保留自然年，不强行绑定单一跨年赛季。',
    results: [
      {
        year: 1977,
        rank: 2,
        placement: '第二名',
        score: 0.75,
        ruleCode: 'LEAGUE_TOP_LEVEL_1_OVERALL_RANK_2',
        teamName: '贝弗伦',
        remark: '历届前三表列普法夫第二，获奖者为朱利安·库尔斯；3×比利时系数0.5×名次系数0.5。'
      },
      {
        year: 1978,
        rank: 1,
        placement: '获奖',
        score: 1.5,
        ruleCode: 'LEAGUE_TOP_LEVEL_1_OVERALL_RANK_1',
        teamName: '贝弗伦',
        remark:
          '年度联赛最佳球员，门将获奖；3×比利时系数0.5。RSSSF另证：https://www.rsssf.org/miscellaneous/belgpoy.html'
      }
    ]
  },
  {
    code: 'KICKER_GERMANY_GOALKEEPER_OF_THE_YEAR',
    name: '踢球者年度最佳门将',
    englishName: 'kicker Goalkeeper of the Year',
    shortName: '踢球者年度最佳门将',
    scopeType: AwardScopeType.LEAGUE,
    category: '国联二级专项奖',
    level: '专项奖项',
    competitionCode: 'GERMANY_BUNDESLIGA',
    sortOrder: 7410,
    url: kicker,
    description:
      '德国《踢球者》年度最佳门将，沿用德甲门将专项奖规则；区别于德国足球先生、半年世界级评级及德甲赛季最佳阵容。资料只明确自然年时保留年度标签。',
    results: [
      {
        year: 1983,
        rank: 1,
        placement: '最佳门将',
        score: 2,
        ruleCode: 'LEAGUE_TOP_LEVEL_2_SPECIALTY_RANK_1',
        teamName: '拜仁慕尼黑',
        remark:
          '《踢球者》本人采访明确记载“1983 kicker-Torhüter des Jahres”；按用户确认映射德甲门将专项奖2分，不另计同年世界级评级，不将1983擅改成1982-83或1983-84。'
      }
    ]
  },
  {
    code: 'FIFA_WORLD_CUP_ALL_STAR_TEAM',
    name: '国际足联世界杯最佳阵容',
    englishName: 'FIFA World Cup All-Star Team',
    shortName: '世界杯最佳阵容',
    scopeType: AwardScopeType.WORLD,
    category: '世界杯二级阵容奖',
    level: '阵容奖项',
    competitionCode: 'FIFA_WORLD_CUP',
    existingOnly: true,
    sortOrder: 2200,
    url: 'https://www.topendsports.com/events/worldcupsoccer/golden-glove.htm',
    description: '复用已有世界杯最佳阵容奖项。',
    results: [
      {
        year: 1986,
        rank: null,
        placement: '入选',
        score: 6,
        ruleCode: 'WORLD_CUP_LEVEL_2_XI_SELECTED',
        teamName: '比利时',
        remark:
          '1986世界杯历史全明星阵容门将。2026-12-08用户确认沿用现有最佳阵容规则计6分；保留历史评选性质，不表述为当年FIFA正式现场授奖，不另录现代金手套或历史最佳门将重复计分。阵容来源：https://granfutbolista.wordpress.com/1990/07/18/1986-fifa-world-cup-all-star-team/ ；球员条目：https://en.wikipedia.org/wiki/Jean-Marie_Pfaff#Honours_and_awards'
      }
    ]
  },
  {
    code: 'IFFHS_WORLD_BEST_GOALKEEPER',
    name: 'IFFHS年度世界最佳门将',
    englishName: "IFFHS World's Best Goalkeeper",
    shortName: 'IFFHS世界最佳门将',
    scopeType: AwardScopeType.WORLD,
    category: '国际二级门将专项奖',
    level: '专项奖项',
    existingOnly: true,
    sortOrder: 1420,
    url: 'https://www.rsssf.org/miscellaneous/iffhs-gkoy87.html',
    description: '复用已有IFFHS年度世界最佳门将奖项。',
    results: [
      {
        year: 1987,
        rank: 1,
        placement: '获奖',
        score: 6,
        ruleCode: 'WORLD_ANNUAL_LEVEL_2_GOALKEEPER_RANK_1',
        teamName: '拜仁慕尼黑 / 比利时',
        remark:
          '首届得主，137票第一；获奖年份为1987而非1986。主办方确认：https://portal.iffhs.com/posts/210 。1987 Onze阵容仅展示，不触发门将专项奖折半。'
      }
    ]
  }
];

async function main() {
  const expectedScores = new Map<string, { name: string; year: number; score: number }>();
  const playerId = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({ where: { uid } });
      assert.equal(players.length, 1, '球员UID必须唯一');
      const player = players[0];
      assert.equal(player.chineseName, '让-马里·普法夫');
      const careersBefore = await tx.playerCareer.findMany({ where: { playerId: player.id } });
      const trophiesBefore = await tx.playerTeamHonor.findMany({ where: { playerId: player.id } });
      const achievementsBefore = await tx.playerHonor.findMany({ where: { playerId: player.id } });
      let created = 0;

      for (const seed of seeds) {
        const competition = seed.competitionCode
          ? await tx.competition.findUniqueOrThrow({ where: { code: seed.competitionCode } })
          : null;
        const confederation = seed.confederationCode
          ? await tx.confederation.findFirstOrThrow({ where: { code: seed.confederationCode } })
          : null;
        let award = await tx.award.findUnique({ where: { code: seed.code } });
        if (award) {
          assert.equal(award.targetType, 'PLAYER');
          assert.equal(award.scopeType, seed.scopeType);
          assert.equal(award.category, seed.category, '分类冲突时保留现有数据并停止');
          assert.equal(award.competitionId, competition?.id ?? null);
          assert.equal(award.confederationId, confederation?.id ?? null);
          assert.ok(award.enabled);
        } else {
          assert.ok(!seed.existingOnly, `${seed.code}必须复用现有实体`);
          if (verifyOnly) assert.fail(`${seed.code}未录入`);
          if (!validateOnly)
            award = await tx.award.create({
              data: {
                code: seed.code,
                name: seed.name,
                englishName: seed.englishName,
                shortName: seed.shortName,
                targetType: 'PLAYER',
                scopeType: seed.scopeType,
                category: seed.category,
                level: inferAwardType({
                  name: seed.name,
                  targetType: 'PLAYER',
                  category: seed.category
                }),
                competitionId: competition?.id,
                countryId: competition?.countryId,
                confederationId: confederation?.id,
                sortOrder: seed.sortOrder,
                externalUrl: seed.url,
                description: seed.description,
                dataComplete: false,
                dataUpdatedAt: new Date('2026-12-08T00:00:00Z'),
                dataRemark: '仅补入用户确认的普法夫记录，未补齐历届获奖者。'
              }
            });
        }

        for (const result of seed.results) {
          if (result.ruleCode) {
            const rule = await tx.awardRule.findUniqueOrThrow({ where: { code: result.ruleCode } });
            assert.ok(rule.enabled && !rule.topAward);
            assert.equal(rule.scopeType, seed.scopeType);
            assert.equal(rule.category, seed.category);
            assert.equal(rule.rank, result.rank);
            const coefficient = seed.competitionCode === 'BELGIUM_PRO_LEAGUE' ? 0.5 : 1;
            assert.equal(rule.baseScore * rule.coefficient * coefficient, result.score);
          }
          const competitionEditions =
            seed.competitionCode === 'FIFA_WORLD_CUP'
              ? await tx.competitionEdition.findMany({
                  where: { competitionId: competition!.id, year: result.year }
                })
              : [];
          if (seed.competitionCode === 'FIFA_WORLD_CUP')
            assert.equal(competitionEditions.length, 1);
          const competitionEditionId = competitionEditions[0]?.id ?? null;
          const name = `${result.year}年`;
          const editions = award
            ? await tx.awardEdition.findMany({
                where: { awardId: award.id, OR: [{ year: result.year }, { name }] }
              })
            : [];
          assert.ok(editions.length <= 1, '同年届次不得重复');
          let edition = editions[0];
          if (edition) {
            assert.equal(edition.name, name);
            assert.equal(edition.year, result.year);
            assert.equal(edition.season, null);
            assert.equal(edition.competitionEditionId, competitionEditionId);
          } else if (verifyOnly) assert.fail(`${seed.code}/${name}届次未录入`);
          else if (!validateOnly) {
            assert.ok(award);
            edition = await tx.awardEdition.create({
              data: {
                awardId: award.id,
                name,
                year: result.year,
                competitionEditionId,
                externalUrl: seed.url
              }
            });
          }
          const recipient = edition
            ? await tx.awardRecipient.findUnique({
                where: {
                  editionId_targetType_playerId: {
                    editionId: edition.id,
                    targetType: 'PLAYER',
                    playerId: player.id
                  }
                }
              })
            : null;
          if (recipient) {
            assert.equal(recipient.rank, result.rank);
            assert.equal(recipient.placement, result.placement);
            assert.equal(recipient.clubId, null);
            assert.equal(recipient.countryId, null);
            assert.ok(recipient.remark?.includes(result.remark), '已有备注冲突时停止');
          } else if (verifyOnly) assert.fail(`${seed.code}/${name}球员奖项未录入`);
          else if (!validateOnly) {
            assert.ok(edition);
            await tx.awardRecipient.create({
              data: {
                editionId: edition.id,
                targetType: 'PLAYER',
                playerId: player.id,
                rank: result.rank,
                placement: result.placement,
                externalUrl: seed.url,
                remark: `${result.teamName}；${result.remark} 来源：${seed.url}`
              }
            });
            created++;
          }
          expectedScores.set(`${seed.code}/${result.year}`, {
            name: award?.shortName ?? seed.shortName,
            year: result.year,
            score: result.score
          });
        }
      }
      assert.deepEqual(await tx.player.findUniqueOrThrow({ where: { id: player.id } }), player);
      assert.deepEqual(
        await tx.playerCareer.findMany({ where: { playerId: player.id } }),
        careersBefore
      );
      assert.deepEqual(
        await tx.playerTeamHonor.findMany({ where: { playerId: player.id } }),
        trophiesBefore
      );
      assert.deepEqual(
        await tx.playerHonor.findMany({ where: { playerId: player.id } }),
        achievementsBefore
      );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：目标5条，新增${created}条。`
      );
      return player.id;
    },
    { timeout: 20000 }
  );
  if (validateOnly) return;

  const service = new PlayersService(prisma);
  const summary = await service.findHonorSummary({ keyword: uid });
  assert.equal(summary.items.length, 1);
  const row = summary.items[0];
  const details = Object.values(row.scoreDetails).flat();
  for (const [key, expected] of expectedScores) {
    const detail = details.find(
      (item) => item.competitionName === expected.name && item.label === String(expected.year)
    );
    if (expected.score) {
      assert.ok(detail, `${key}缺少计分明细`);
      assert.equal(detail.score, expected.score, key);
    }
  }
  assert.equal(row.awardCount, 5);
  assert.equal(row.personalAwardScore, 16.25);
  assert.equal(row.teamHonorCount, 19);
  assert.equal(row.teamHonorScore, 67.85);
  assert.equal(row.totalScore, Math.round((84.1 + row.achievementScore) * 100) / 100);
  const detail = await service.findOne(playerId);
  assert.equal(detail.personalHonors.length, 5);
  assert.equal(detail.personalHonors.filter((item) => item.isScoring).length, 5);
  assert.equal(detail.pa, 179);
  const player = await prisma.player.findUniqueOrThrow({ where: { id: playerId } });
  if (
    !verifyOnly &&
    (player.awardCount !== 5 || player.topAwardCount !== 0 || player.honorScore !== row.awardScore)
  )
    await prisma.player.update({
      where: { id: playerId },
      data: { awardCount: 5, topAwardCount: 0, honorScore: row.awardScore }
    });
  const cached = await prisma.player.findUniqueOrThrow({ where: { id: playerId } });
  assert.equal(cached.awardCount, 5);
  assert.equal(cached.topAwardCount, 0);
  assert.equal(cached.honorScore, row.awardScore);
  console.log(
    `计分回读通过：5条计分奖项，奖项16.25分、奖杯67.85分、成就${row.achievementScore}分、总分${row.totalScore}；PA179不变。`
  );
}

void runSeed(prisma, main);
