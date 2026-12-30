import { inferAwardType } from '../awards/award-type.js';
import assert from 'node:assert/strict';
import {
  AwardScopeType as Scope,
  AwardTargetType,
  type AwardEdition,
  type Prisma
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const uid = '85075627';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://en.wikipedia.org/wiki/Rapha%C3%ABl_Varane#Honours';
const authorization = '2026-12-14用户确认录入并计分，PA不变。';
const seeds = [
  {
    code: 'FIFPRO_WORLD_11',
    name: 'FIFPRO年度最佳阵容',
    englishName: 'FIFPRO World 11',
    shortName: 'FIFPRO World 11',
    scopeType: Scope.WORLD,
    category: '国际二级阵容奖',
    rule: 'WORLD_ANNUAL_LEVEL_2_XI_SELECTED',
    competitionCode: null,
    season: null,
    score: 6,
    isNew: false,
    url: 'https://www.realmadrid.com/en-US/the-club/history/football-legends/raphael-varane',
    note: '2018 FIFA FIFPRO World 11后卫，职业球员投票年度世界十一人；皇马官方履历及球员条目明确确认。'
  },
  {
    code: 'UEFA_TEAM_OF_THE_YEAR',
    name: '欧洲足联年度最佳阵容',
    englishName: 'UEFA Team of the Year',
    shortName: '欧足联年度最佳阵容',
    scopeType: Scope.CONFEDERATION,
    category: '洲际二级阵容奖',
    rule: 'CONFEDERATION_ANNUAL_LEVEL_2_XI_SELECTED',
    competitionCode: null,
    season: null,
    score: 4,
    isNew: false,
    url: 'https://www.uefa.com/uefachampionsleague/news/0253-0d8202451389-96824880e336-1000--uefa-com-fans-team-of-the-year-2018-revealed/',
    note: 'UEFA官网球迷票选2018年度最佳阵容后卫；2019-01-11公布，归2018年，不写作技术小组评选。沿用现有洲际年度阵容4分。'
  },
  {
    code: 'UEFA_CHAMPIONS_LEAGUE_SQUAD_OF_THE_SEASON',
    name: '欧洲冠军联赛赛季最佳阵容',
    englishName: 'UEFA Champions League Squad of the Season',
    shortName: '欧冠赛季最佳阵容',
    scopeType: Scope.CLUB,
    category: '洲联二级阵容奖',
    rule: 'CLUB_CONTINENTAL_LEVEL_2_XI_SELECTED',
    competitionCode: 'UEFA_CHAMPIONS_LEAGUE',
    season: '2017-18',
    score: 4,
    isNew: true,
    url: 'https://www.uefa.com/uefachampionsleague/news/0253-0d8222ae4584-fc81fa8bf4d6-1000--uefa-champions-league-squad-of-the-season/',
    note: 'UEFA技术观察员评选的2017-18赛季18人最佳阵容，皇家马德里后卫；不是仅11人，不与欧足联自然年度阵容混同。绑定欧冠届次，按现有洲联二级阵容规则基础4分及实际赛事系数计算。'
  },
  {
    code: 'FIFA_WORLD_CUP_ALL_STAR_TEAM',
    name: '国际足联世界杯最佳阵容',
    englishName: 'FIFA World Cup All-Star Team',
    shortName: '世界杯最佳阵容',
    scopeType: Scope.WORLD,
    category: '世界杯二级阵容奖',
    rule: 'WORLD_CUP_LEVEL_2_XI_SELECTED',
    competitionCode: 'FIFA_WORLD_CUP',
    season: null,
    score: 6,
    isNew: false,
    url: 'https://en.wikipedia.org/wiki/FIFA_World_Cup_awards#All-Star_Team_and_Dream_Team',
    note: '法国后卫，同时入选2018 FIFA World Cup Fantasy Team（梦幻足球数据积分阵容）和Fan Dream Team（FIFA官网球迷票选）。两份名单成员不同，用户明确统一收录为2018世界杯最佳阵容，只建一条记录、计6分，不重复计分；不表述为FIFA技术研究组官方全明星阵容。已核球员及奖项条目；FIFA旧页失效、历史存档本轮未能直读。原始出处：https://www.fifa.com/worldcup/news/kane-crowned-king-mina-the-ppg-vip ；https://www.fifa.com/worldcup/news/fan-dream-team-and-prize-winners-revealed'
  },
  {
    code: 'IFFHS_MENS_WORLD_TEAM',
    name: 'IFFHS世界年度最佳阵容',
    englishName: "IFFHS Men's World Team",
    shortName: 'IFFHS世界年度最佳阵容',
    scopeType: Scope.WORLD,
    category: '国际二级阵容奖',
    rule: 'WORLD_ANNUAL_LEVEL_2_XI_SELECTED',
    competitionCode: null,
    season: null,
    score: 3,
    baseScore: 6,
    isNew: true,
    url: wiki,
    note: '2018 IFFHS男子世界年度最佳十一人后卫。国际足球历史和统计联合会的年度评选，与FIFPRO独立，不是历史最佳阵容。用户确认按国际二级阵容奖6分，不按媒体附加奖1分；与同年FIFPRO各自完整计分。已核球员条目列项及引用，IFFHS历史原文尚未直读，保留来源限制。原始出处：https://web.archive.org/web/20190106194353/https://iffhs.de/iffhs-awards-2018-the-men-world-team-2018/'
  }
];
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const players = await prisma.player.findMany({ where: { uid }, include: snapshotInclude });
  assert.equal(players.length, 1, '瓦拉内UID必须唯一');
  const before = players[0];
  const playerId = before.id;
  assert.equal(before.chineseName, '拉斐尔·瓦拉内');
  assert.equal(before.englishName, 'Raphaël Varane');
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items.find(
    (r) => r.id === playerId
  );
  assert.ok(baseline);
  const result = await prisma.$transaction(
    async (tx) => {
      const protectedAwards = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const protectedEditions = await tx.awardEdition.findMany({ orderBy: { id: 'asc' } });
      const existing = await tx.awardRecipient.findMany({
        where: { playerId },
        orderBy: { id: 'asc' }
      });
      const recipients = await tx.awardRecipient.findMany({
        where: { playerId },
        include: { edition: { include: { award: true } } }
      });
      assert.ok(
        recipients.every((r) =>
          seeds.some((s) => s.code === r.edition.award.code && r.edition.year === 2018)
        ),
        '存在清单外奖项，停止'
      );
      const uefa = await tx.award.findUniqueOrThrow({ where: { code: 'UEFA_TEAM_OF_THE_YEAR' } });
      assert.ok(uefa.confederationId);
      let created = 0;
      let createdAwards = 0;
      let addedScore = 0;
      for (const seed of seeds) {
        const rule = await tx.awardRule.findUniqueOrThrow({ where: { code: seed.rule } });
        assert.equal(rule.enabled, true);
        assert.equal(rule.scopeType, seed.scopeType);
        assert.equal(rule.category, seed.category);
        assert.equal(rule.baseScore * rule.coefficient, seed.baseScore ?? seed.score);
        assert.equal(rule.rank, null);
        assert.equal(rule.topAward, false);
        const competition = seed.competitionCode
          ? await tx.competition.findUniqueOrThrow({ where: { code: seed.competitionCode } })
          : null;
        const competitionEditions = competition
          ? await tx.competitionEdition.findMany({
              where: {
                competitionId: competition.id,
                ...(seed.season ? { season: seed.season } : { year: 2018 })
              }
            })
          : [];
        if (competition)
          assert.equal(competitionEditions.length, 1, `${seed.code}赛事届次必须唯一`);
        const competitionEditionId = competitionEditions[0]?.id ?? null;
        let award = await tx.award.findUnique({ where: { code: seed.code } });
        if (!award) {
          assert.ok(seed.isNew, `${seed.code}应复用现有奖项`);
          const aliases = await tx.award.findMany({
            where: {
              OR: [
                { name: seed.name },
                { englishName: seed.englishName },
                { shortName: seed.shortName }
              ]
            }
          });
          assert.equal(aliases.length, 0, `${seed.code}存在同名奖项，不重复创建`);
          if (verifyOnly) assert.fail(`${seed.code}尚未创建`);
          const data: Prisma.AwardUncheckedCreateInput = {
            code: seed.code,
            name: seed.name,
            englishName: seed.englishName,
            shortName: seed.shortName,
            targetType: AwardTargetType.PLAYER,
            scopeType: seed.scopeType,
            category: seed.category,
            level: inferAwardType({
              name: seed.name,
              targetType: AwardTargetType.PLAYER,
              category: seed.category
            }),
            competitionId: competition?.id ?? null,
            confederationId:
              seed.competitionCode === 'UEFA_CHAMPIONS_LEAGUE' ? uefa.confederationId : null,
            externalUrl: seed.url,
            description: `${authorization}${seed.note}`,
            dataComplete: false,
            dataUpdatedAt: new Date('2026-12-14T00:00:00.000Z'),
            dataRemark:
              '本次仅录瓦拉内确认入选，不代表历届完整名单；复用既有阵容计分规则，不改其他奖项。',
            enabled: true,
            sortOrder: seed.scopeType === Scope.CLUB ? 6500 : 2030
          };
          if (!validateOnly) {
            award = await tx.award.create({ data });
            createdAwards += 1;
          }
        }
        if (!award) continue;
        assert.equal(award.targetType, AwardTargetType.PLAYER);
        assert.equal(award.enabled, true);
        assert.equal(award.scopeType, seed.scopeType);
        assert.equal(award.category, seed.category);
        assert.equal(award.competitionId, competition?.id ?? null);
        const name = seed.season ?? '2018年';
        const matches = await tx.awardEdition.findMany({
          where: {
            awardId: award.id,
            OR: [{ name }, ...(seed.season ? [{ season: seed.season }] : [{ year: 2018 }])]
          }
        });
        assert.ok(matches.length <= 1, `${seed.code}同届记录重复`);
        let edition: AwardEdition | undefined = matches[0];
        if (!edition && verifyOnly) assert.fail(`${seed.code}缺届次`);
        if (!edition && !validateOnly)
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name,
              year: 2018,
              season: seed.season,
              competitionEditionId,
              externalUrl: seed.url,
              remark: `${authorization}${seed.note}`
            }
          });
        if (!edition) continue;
        assert.equal(edition.year, 2018);
        assert.equal(edition.season, seed.season);
        assert.equal(edition.competitionEditionId, competitionEditionId);
        const saved = existing.find((r) => r.editionId === edition.id);
        const data = {
          editionId: edition.id,
          playerId,
          targetType: AwardTargetType.PLAYER,
          rank: null,
          placement: '入选',
          clubId: null,
          countryId: null,
          externalUrl: seed.url,
          remark: `${authorization}${seed.note}`
        };
        if (saved)
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(saved[key], data[key], `${seed.code}不得覆盖已有不同记录`);
        else if (verifyOnly) assert.fail(`${seed.code}缺瓦拉内入选记录`);
        else if (!validateOnly) {
          await tx.awardRecipient.create({ data });
          created += 1;
          addedScore += seed.score;
        }
      }
      const after = await tx.awardRecipient.findMany({
        where: { playerId },
        orderBy: { id: 'asc' }
      });
      assert.equal(after.length, existing.length + created);
      if (!validateOnly) assert.equal(after.length, 5);
      for (const row of existing)
        assert.deepEqual(
          after.find((r) => r.id === row.id),
          row
        );
      const awards = await tx.award.findMany({ orderBy: { id: 'asc' } });
      for (const row of protectedAwards)
        assert.deepEqual(
          awards.find((r) => r.id === row.id),
          row
        );
      const editions = await tx.awardEdition.findMany({ orderBy: { id: 'asc' } });
      for (const row of protectedEditions)
        assert.deepEqual(
          editions.find((r) => r.id === row.id),
          row
        );
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: snapshotInclude }),
        before
      );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：5项个人奖项，新增${createdAwards}个奖项、${created}条入选。`
      );
      return { created, addedScore };
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const summary = (await service.findHonorSummary({ keyword: uid })).items.find(
    (r) => r.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: uid })).items.find(
    (r) => r.id === playerId
  );
  const detail = await service.findOne(playerId);
  assert.ok(summary && list);
  assert.equal(summary.awardCount, 5);
  assert.equal(summary.awardCount, baseline.awardCount + result.created);
  assert.equal(
    Math.round((summary.personalAwardScore - baseline.personalAwardScore) * 100),
    result.addedScore * 100
  );
  assert.equal(summary.personalAwardScore, 23);
  assert.equal(summary.teamHonorScore, baseline.teamHonorScore);
  assert.equal(summary.teamHonorCount, before.teamHonors.length);
  assert.equal(summary.achievementScore, baseline.achievementScore);
  assert.equal(detail.personalHonors.length, 5);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(detail.pa, before.pa);
  const scoreDetails = Object.values(summary.scoreDetails).flat();
  for (const seed of seeds) {
    const record = detail.personalHonors.find(
      (r) => r.edition.award.code === seed.code && r.edition.year === 2018
    );
    assert.ok(record);
    assert.equal(record.rank, null);
    assert.equal(record.placement, '入选');
    assert.equal(record.isScoring, true);
    const scores = scoreDetails.filter(
      (r) =>
        r.competitionName === (record.edition.award.shortName ?? record.edition.award.name) &&
        r.label.includes(seed.season ?? '2018')
    );
    assert.equal(scores.length, 1, `${seed.code}计分明细须唯一`);
    assert.equal(scores[0].score, seed.score);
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
    '仅允许更新个人奖项统计缓存'
  );
  console.log(
    JSON.stringify({
      awards: summary.awardCount,
      personalAwardScore: summary.personalAwardScore,
      teamHonorScore: summary.teamHonorScore,
      totalScore: summary.totalScore,
      pa: saved.pa,
      scoring: seeds.map((seed) => ({ code: seed.code, score: seed.score }))
    })
  );
}

void runSeed(prisma, main);
