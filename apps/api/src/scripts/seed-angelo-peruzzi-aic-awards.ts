import { inferAwardType } from '../awards/award-type.js';
import assert from 'node:assert/strict';
import { AwardScopeType, AwardTargetType, LifecycleStatus, type Prisma } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbd00aaknm1egfx9eik';
const code = 'ITALY_SERIE_A_GOALKEEPER_OF_THE_YEAR';
const source = 'https://en.wikipedia.org/wiki/Serie_A_Goalkeeper_of_the_Year';
const report =
  'https://www.eurosport.it/calcio/serie-a/2007-2008/trionfa-ancora-kaka_sto1461231/story.shtml';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const seeds = [
  { year: 1997, season: '1996-97', uid: '1139', team: '尤文图斯' },
  { year: 1998, season: '1997-98', uid: '1139', team: '尤文图斯' },
  { year: 2007, season: '2006-07', uid: '1140', team: '拉齐奥' }
];
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const before = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(before.uid, '41043784');
  assert.equal(before.chineseName, '安吉洛·佩鲁济');
  assert.equal(before.englishName, 'Angelo Peruzzi');
  await prisma.$transaction(
    async (tx) => {
      const rule = await tx.awardRule.findUniqueOrThrow({
        where: { code: 'LEAGUE_TOP_LEVEL_2_SPECIALTY_RANK_1' }
      });
      assert.equal(rule.scopeType, AwardScopeType.LEAGUE);
      assert.equal(rule.category, '国联二级专项奖');
      assert.equal(rule.rank, 1);
      assert.equal(rule.baseScore * rule.coefficient, 2);
      assert.ok(rule.enabled && !rule.topAward);
      const competition = await tx.competition.findUniqueOrThrow({
        where: { code: 'ITALY_SERIE_A' }
      });
      const protectedAwards = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const existing = await tx.awardRecipient.findMany({ where: { playerId } });
      const data: Prisma.AwardUncheckedCreateInput = {
        code,
        name: 'AIC意甲年度最佳门将',
        shortName: '意甲年度最佳门将',
        englishName: 'AIC Serie A Goalkeeper of the Year',
        targetType: AwardTargetType.PLAYER,
        scopeType: AwardScopeType.LEAGUE,
        category: rule.category,
        level: inferAwardType({
          name: 'AIC意甲年度最佳门将',
          targetType: AwardTargetType.PLAYER,
          category: rule.category
        }),
        competitionId: competition.id,
        countryId: null,
        confederationId: null,
        externalUrl: source,
        lifecycleStatus: LifecycleStatus.DISCONTINUED,
        description:
          '意大利球员工会（AIC）于1997至2010届Oscar del Calcio颁发的意甲年度最佳门将奖，依据上一赛季表现；2011起门将纳入AIC年度最佳阵容。不是2019起Lega Serie A的最佳门将，也不是Guerin评分奖或媒体附加奖。沿用国联二级专项奖，每次2分。',
        enabled: true,
        sortOrder: 7350,
        dataComplete: false,
        dataUpdatedAt: new Date('2026-12-18T00:00:00.000Z'),
        dataRemark:
          '仅补佩鲁济1997、1998、2007三届本人获奖记录，不代表历届获奖者完整；2007届在2008-01-28颁奖，不录成2008届。'
      };
      let award = await tx.award.findUnique({ where: { code } });
      const aliases = protectedAwards.filter(
        (row) =>
          row.code !== code &&
          (row.name === data.name ||
            row.shortName === data.shortName ||
            row.englishName === data.englishName ||
            row.englishName === 'Serie A Goalkeeper of the Year' ||
            row.englishName === 'AIC Goalkeeper of the Year' ||
            /意.*甲.*最佳门将/.test(row.name))
      );
      assert.equal(aliases.length, 0, '发现同义奖项，停止重复创建');
      let createdAward = 0;
      if (!award) {
        if (verifyOnly) assert.fail('AIC最佳门将本体缺失');
        if (!validateOnly) {
          award = await tx.award.create({ data });
          createdAward = 1;
        }
      }
      if (award)
        for (const key of [
          'name',
          'shortName',
          'englishName',
          'targetType',
          'scopeType',
          'category',
          'level',
          'competitionId',
          'countryId',
          'confederationId',
          'enabled',
          'lifecycleStatus'
        ] as const)
          assert.equal(award[key], data[key], '不覆盖既有不同奖项属性');
      let createdEditions = 0;
      let createdRecipients = 0;
      for (const seed of seeds) {
        const editions = await tx.competitionEdition.findMany({
          where: { competitionId: competition.id, season: seed.season }
        });
        assert.equal(editions.length, 1, `${seed.season}意甲赛季须唯一`);
        const careers = before.careers.filter(
          (career) =>
            career.careerType === 'CLUB' &&
            career.startSeason &&
            career.endSeason &&
            seed.season >= career.startSeason &&
            seed.season <= career.endSeason
        );
        const clubs = await tx.club.findMany({ where: { uid: seed.uid, name: seed.team } });
        assert.equal(clubs.length, 1);
        assert.ok(careers.some((career) => career.clubId === clubs[0].id));
        const name = `${seed.year}年`;
        const matches = award
          ? await tx.awardEdition.findMany({
              where: {
                awardId: award.id,
                OR: [{ year: seed.year }, { name }, { season: seed.season }]
              }
            })
          : [];
        assert.ok(matches.length <= 1, '同年同赛季届次不得重复');
        let edition = matches[0];
        const protectedRecipients = edition
          ? await tx.awardRecipient.findMany({
              where: { editionId: edition.id }
            })
          : [];
        if (!edition) {
          if (verifyOnly) assert.fail(`${seed.year}届次缺失`);
          if (!validateOnly) {
            assert.ok(award);
            edition = await tx.awardEdition.create({
              data: {
                awardId: award.id,
                name,
                year: seed.year,
                season: seed.season,
                competitionEditionId: editions[0].id,
                externalUrl: source,
                remark: `AIC ${seed.year}届，对应${seed.season}赛季；仅录佩鲁济，不表示本届名单完整。${seed.year === 2007 ? `实际2008-01-28颁奖，来源：${report}` : ''}`
              }
            });
            createdEditions += 1;
          }
        }
        if (edition) {
          assert.equal(edition.name, name);
          assert.equal(edition.year, seed.year);
          assert.equal(edition.season, seed.season);
          assert.equal(edition.month, null);
          assert.equal(edition.competitionEditionId, editions[0].id);
          const saved = existing.find((row) => row.editionId === edition.id);
          if (saved) {
            assert.equal(saved.rank, 1);
            assert.equal(saved.placement, '获奖');
            assert.equal(saved.clubId, null);
            assert.equal(saved.countryId, null);
          } else if (verifyOnly) assert.fail(`${seed.year}本人记录缺失`);
          else if (!validateOnly) {
            await tx.awardRecipient.create({
              data: {
                editionId: edition.id,
                targetType: AwardTargetType.PLAYER,
                playerId,
                rank: 1,
                placement: '获奖',
                externalUrl: source,
                remark: `2026-12-18用户确认新增AIC意甲年度最佳门将及佩鲁济三次获奖。${seed.team}，${seed.year}届对应${seed.season}赛季，沿用国联二级专项奖2分，不属媒体附加奖；不改奖杯、经历、成就或PA。${seed.year === 2007 ? `实际2008-01-28颁奖：${report}` : ''}`
              }
            });
            createdRecipients += 1;
          }
        }
        if (matches[0])
          assert.deepEqual(
            await tx.awardEdition.findUniqueOrThrow({ where: { id: matches[0].id } }),
            matches[0]
          );
        for (const row of protectedRecipients)
          assert.deepEqual(
            await tx.awardRecipient.findUniqueOrThrow({ where: { id: row.id } }),
            row
          );
      }
      const after = await tx.awardRecipient.findMany({ where: { playerId } });
      assert.equal(after.length, existing.length + createdRecipients);
      if (!validateOnly) assert.equal(after.length, 7);
      for (const row of existing)
        assert.deepEqual(
          after.find((item) => item.id === row.id),
          row
        );
      for (const row of protectedAwards)
        assert.deepEqual(await tx.award.findUniqueOrThrow({ where: { id: row.id } }), row);
      assert.deepEqual(await tx.awardRule.findUniqueOrThrow({ where: { id: rule.id } }), rule);
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({
          where: { id: playerId },
          include: snapshotInclude
        }),
        before,
        '不得修改球员资料、经历、团队荣誉、成就或PA'
      );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增本体${createdAward}、届次${createdEditions}、本人记录${createdRecipients}。`
      );
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword: 'Angelo Peruzzi' })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: 'Angelo Peruzzi' })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(detail.personalHonors.length, 7);
  assert.equal(summary.awardCount, 7);
  assert.equal(summary.personalAwardScore, 14);
  assert.equal(summary.teamHonorCount, 25);
  assert.equal(summary.teamHonorScore, 103.6);
  assert.equal(summary.totalScore, 117.6);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(list.awardCount, 7);
  assert.equal(detail.pa, before.pa);
  const breakdown = Object.values(summary.scoreDetails).flat();
  for (const seed of seeds) {
    const records = detail.personalHonors.filter(
      (row) => row.edition.award.code === code && row.edition.year === seed.year
    );
    assert.equal(records.length, 1);
    assert.ok(records[0].isScoring);
    const scores = breakdown.filter(
      (row) => row.competitionName === '意甲年度最佳门将' && row.label.includes(seed.season)
    );
    assert.equal(scores.length, 1);
    assert.equal(scores[0].score, 2);
  }
  const cache = { awardCount: summary.awardCount, honorScore: summary.awardScore };
  if (
    !verifyOnly &&
    (before.awardCount !== cache.awardCount || before.honorScore !== cache.honorScore)
  )
    await prisma.player.update({ where: { id: playerId }, data: cache });
  const saved = await prisma.player.findUniqueOrThrow({
    where: { id: playerId },
    include: snapshotInclude
  });
  assert.equal(saved.awardCount, cache.awardCount);
  assert.equal(saved.honorScore, cache.honorScore);
  assert.deepEqual(
    {
      ...saved,
      awardCount: before.awardCount,
      honorScore: before.honorScore,
      updatedAt: before.updatedAt
    },
    before,
    '只允许更新本人奖项统计缓存'
  );
  console.log(
    JSON.stringify(
      {
        awards: 7,
        personalAwardScore: 14,
        teamHonorScore: 103.6,
        totalScore: 117.6,
        pa: saved.pa,
        aic: seeds.map((seed) => ({
          year: seed.year,
          season: seed.season,
          team: seed.team,
          score: 2
        }))
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
