import { inferAwardType } from '../awards/award-type.js';
import assert from 'node:assert/strict';
import {
  AwardScopeType as Scope,
  AwardTargetType,
  Prisma,
  type AwardEdition,
  type AwardRecipient
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { isEnglishTopFlightAward } from '../awards/award-competition-history.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const uid = '41043757';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://en.wikipedia.org/wiki/Gary_Lineker#Honours';
const onze = 'https://www.rsssf.org/miscellaneous/onze-awards.html';
const worldXI =
  'https://beyondthelastman.com/2014/03/10/eric-battys-world-xis-the-eighties-and-nineties/';
type Seed = {
  code: string;
  category: string | null;
  scope: Scope;
  periods: string[];
  rank: number | null;
  placement: string;
  competitionCode?: string;
  source: string;
  note: string;
};
const seeds: Seed[] = [
  {
    code: 'BALLON_DOR',
    category: '国际一级综合奖',
    scope: Scope.WORLD,
    periods: ['1986'],
    rank: 2,
    placement: '第二名',
    source: 'https://www.rsssf.org/miscellaneous/europa-poy86.html',
    note: '1986金球奖第二名、62票分，不是世界杯金球奖。'
  },
  {
    code: 'FIFA_WORLD_PLAYER_OF_THE_YEAR',
    category: '国际一级综合奖',
    scope: Scope.WORLD,
    periods: ['1991'],
    rank: 3,
    placement: '第三名',
    source: 'https://en.wikipedia.org/wiki/FIFA_World_Player_of_the_Year',
    note: '1991世界足球先生第三名、40票分，马特乌斯第一、帕潘第二。'
  },
  {
    code: 'FIFA_WORLD_CUP_GOLDEN_BOOT',
    category: '世界杯二级专项奖',
    scope: Scope.WORLD,
    periods: ['1986'],
    rank: 1,
    placement: '金靴奖',
    competitionCode: 'FIFA_WORLD_CUP',
    source: 'https://en.wikipedia.org/wiki/1986_FIFA_World_Cup#Awards',
    note: '1986世界杯6球金靴。与同届最佳阵容并存时按既有专项折半规则计3分。'
  },
  {
    code: 'FIFA_WORLD_CUP_ALL_STAR_TEAM',
    category: '世界杯二级阵容奖',
    scope: Scope.WORLD,
    periods: ['1986'],
    rank: null,
    placement: '入选',
    competitionCode: 'FIFA_WORLD_CUP',
    source: wiki,
    note: '1986世界杯最佳阵容，非跨届历史最佳十一人。历史全明星名单列本人前锋位置；用户确认按本届阵容计6分，备注保留历史汇编来源，不描述为当年FIFA现场正式授奖。补充：https://en.wikipedia.org/wiki/FIFA_World_Cup_awards#All-Star_Team'
  },
  {
    code: 'PFA_PLAYERS_PLAYER_OF_THE_YEAR',
    category: '国联一级综合奖',
    scope: Scope.LEAGUE,
    periods: ['1985-86'],
    rank: 1,
    placement: '年度最佳球员',
    competitionCode: 'ENGLAND_FIRST_DIVISION',
    source: 'https://en.wikipedia.org/wiki/PFA_Players%27_Player_of_the_Year',
    note: '埃弗顿时期；统一使用跨旧英甲与英超时期的PFA奖项本体，届次关联旧英甲。同季与FWA综合奖只取高分。'
  },
  {
    code: 'FWA_FOOTBALLER_OF_THE_YEAR',
    category: '国联一级综合奖',
    scope: Scope.LEAGUE,
    periods: ['1985-86', '1991-92'],
    rank: 1,
    placement: '年度足球先生',
    competitionCode: 'ENGLAND_FIRST_DIVISION',
    source: 'https://footballwriters.co.uk/previous-foty/',
    note: '1986及1992获奖，对应1985-86埃弗顿和1991-92热刺；统一使用跨旧英甲与英超时期的FWA奖项本体，届次关联旧英甲。同季与PFA综合奖只取高分。'
  },
  {
    code: 'PFA_ENGLISH_TOP_FLIGHT_TEAM_OF_THE_YEAR',
    category: '国联二级阵容奖',
    scope: Scope.LEAGUE,
    periods: ['1985-86', '1989-90', '1991-92'],
    rank: null,
    placement: '入选',
    competitionCode: 'ENGLAND_FIRST_DIVISION',
    source: 'https://en.wikipedia.org/wiki/PFA_Team_of_the_Year_(1980s)',
    note: '1985-86埃弗顿，1989-90及1991-92热刺，共3次；不是只有个人页所列后两次。补充：https://en.wikipedia.org/wiki/PFA_Team_of_the_Year_(1990s)'
  },
  {
    code: 'ENGLAND_FIRST_DIVISION_TOP_SCORER',
    category: '国联二级专项奖',
    scope: Scope.LEAGUE,
    periods: ['1984-85', '1985-86', '1989-90'],
    rank: 1,
    placement: '最佳射手',
    competitionCode: 'ENGLAND_FIRST_DIVISION',
    source: 'https://www.rsssf.org/tablese/engtops.html',
    note: '分别莱斯特城24球（与凯里·迪克森并列）、埃弗顿30球、热刺24球；旧英甲而非英超。同届最佳阵容计分时专项折半。'
  },
  {
    code: 'ENGLAND_SECOND_DIVISION_TOP_SCORER',
    category: '二级国联二级专项奖',
    scope: Scope.LEAGUE,
    periods: ['1982-83'],
    rank: 1,
    placement: '最佳射手',
    competitionCode: 'ENGLAND_SECOND_DIVISION',
    source: wiki,
    note: '莱斯特城26球，英格兰第二级别旧英乙，非现代第四级英乙。'
  },
  {
    code: 'ONZE_DOR',
    category: '洲际一级综合奖',
    scope: Scope.CONFEDERATION,
    periods: ['1986'],
    rank: 3,
    placement: '铜奖',
    source: onze,
    note: '保留已有记录；同年与Onze阵容只取高分。'
  },
  {
    code: 'ONZE_TEAM_OF_THE_YEAR',
    category: '附加分',
    scope: Scope.MEDIA,
    periods: ['1986', '1987'],
    rank: null,
    placement: '入选',
    source: onze,
    note: '保留已有两条记录；1986阵容因铜奖取高计0分，1987阵容计1分。'
  },
  {
    code: 'WORLD_SOCCER_WORLD_XI',
    category: null,
    scope: Scope.WORLD,
    periods: ['1986', '1987'],
    rank: null,
    placement: '入选',
    source: worldXI,
    note: 'Eric Batty个人年度选阵，仅展示0分。2026-12-10已目视核对两年原刊转载图均列Gary Lineker，不描述为FIFPRO或官方年度阵容。1986图：https://beyondthelastman.com/wp-content/uploads/2014/01/1986-version-2.jpeg ；1987图：https://beyondthelastman.com/wp-content/uploads/2014/01/1987-2-version-2.jpeg'
  }
];
const newAwards = [
  {
    code: seeds[7].code,
    name: '英格兰足球甲级联赛（旧英甲）最佳射手',
    englishName: 'Football League First Division Top Scorer',
    competitionCode: 'ENGLAND_FIRST_DIVISION',
    sortOrder: 7301,
    level: '专项奖项'
  },
  {
    code: seeds[8].code,
    name: '英格兰足球乙级联赛（旧英乙）最佳射手',
    englishName: 'Football League Second Division Top Scorer',
    competitionCode: 'ENGLAND_SECOND_DIVISION',
    sortOrder: 9300,
    level: '专项奖项'
  }
];
const fairPlay = {
  name: '国际足联公平竞赛奖',
  season: '1990',
  score: 0,
  isScoring: false,
  sortOrder: 10,
  externalUrl: 'https://en.wikipedia.org/wiki/FIFA_Fair_Play_Award',
  remark:
    '2026-12-10用户确认以个人成就录入，仅展示0分，不计个人奖项数。1990 FIFA Fair Play Award个人获奖，独立于英格兰1990世界杯团队公平竞赛奖；不创建年度Award本体。职业生涯无红黄牌的说明不额外重复加分。'
};
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items[0];
  assert.ok(baseline);
  const result = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({ where: { uid }, include: snapshotInclude });
      assert.equal(players.length, 1);
      const player = players[0];
      assert.equal(player.chineseName, '加里·莱因克尔');
      assert.equal(player.englishName, 'Gary Lineker');
      const protectedAwards = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const protectedEditions = await tx.awardEdition.findMany({ orderBy: { id: 'asc' } });
      const reference = await tx.award.findUniqueOrThrow({
        where: { code: 'PFA_ENGLISH_TOP_FLIGHT_TEAM_OF_THE_YEAR' }
      });
      const competitions = await tx.competition.findMany({
        where: {
          code: {
            in: [
              'ENGLAND_FIRST_DIVISION',
              'ENGLAND_PREMIER_LEAGUE',
              'ENGLAND_SECOND_DIVISION',
              'FIFA_WORLD_CUP'
            ]
          }
        },
        include: { editions: true }
      });
      let createdAwards = 0;
      for (const definition of newAwards) {
        const existing = await tx.award.findUnique({ where: { code: definition.code } });
        const competition = competitions.find((c) => c.code === definition.competitionCode)!;
        assert.ok(competition);
        const seed = seeds.find((s) => s.code === definition.code)!;
        const data = {
          code: definition.code,
          name: definition.name,
          englishName: definition.englishName,
          shortName: definition.name,
          externalUrl: seed.source,
          targetType: AwardTargetType.PLAYER,
          scopeType: Scope.LEAGUE,
          category: seed.category,
          level: inferAwardType({
            name: definition.name,
            targetType: AwardTargetType.PLAYER,
            category: seed.category
          }),
          competitionId: competition.id,
          countryId: reference.countryId,
          confederationId: reference.confederationId,
          lifecycleStatus: 'DISCONTINUED' as const,
          enabled: true,
          dataComplete: false,
          sortOrder: definition.sortOrder,
          description: seed.note,
          dataRemark: '2026-12-10仅补莱因克尔相关历史届次，不代表历届完整；不改现代英超奖项本体。'
        } satisfies Prisma.AwardUncheckedCreateInput;
        if (existing) {
          assert.equal(existing.competitionId, competition.id);
          assert.equal(existing.category, seed.category);
          assert.equal(existing.scopeType, Scope.LEAGUE);
          assert.equal(existing.countryId, reference.countryId);
          assert.equal(existing.confederationId, reference.confederationId);
        } else if (verifyOnly) assert.fail(`缺少奖项：${definition.code}`);
        else {
          const aliases = await tx.award.findMany({
            where: {
              competitionId: competition.id,
              OR: [{ name: definition.name }, { englishName: definition.englishName }]
            }
          });
          assert.equal(aliases.length, 0, '发现同名奖项，停止以免重复创建');
          if (!validateOnly) {
            await tx.award.create({ data });
            createdAwards += 1;
          }
        }
      }
      let created = 0;
      for (const seed of seeds) {
        const award = await tx.award.findUnique({ where: { code: seed.code } });
        if (!award) {
          assert.ok(validateOnly && newAwards.some((a) => a.code === seed.code));
          continue;
        }
        assert.equal(award.category, seed.category);
        assert.equal(award.scopeType, seed.scope);
        assert.equal(award.targetType, AwardTargetType.PLAYER);
        const competition = seed.competitionCode
          ? competitions.find((c) => c.code === seed.competitionCode)!
          : null;
        const defaultCompetition = isEnglishTopFlightAward(seed.code)
          ? competitions.find((c) => c.code === 'ENGLAND_PREMIER_LEAGUE')!
          : competition;
        assert.equal(award.competitionId, defaultCompetition?.id ?? null);
        for (const period of seed.periods) {
          const season = period.includes('-') ? period : null;
          const year = season ? Number(period.slice(0, 4)) + 1 : Number(period);
          const competitionEditions =
            competition?.editions.filter((e) => (season ? e.season === period : e.year === year)) ??
            [];
          if (competition)
            assert.equal(competitionEditions.length, 1, `${seed.code}/${period}赛事届次不唯一`);
          const competitionEditionId = competitionEditions[0]?.id ?? null;
          const matches: AwardEdition[] = await tx.awardEdition.findMany({
            where: {
              awardId: award.id,
              OR: [{ name: season ?? `${year}年` }, ...(season ? [{ season }] : [{ year }])]
            }
          });
          assert.ok(matches.length <= 1, `${seed.code}/${period}奖项届次重复`);
          let edition: AwardEdition | undefined = matches[0];
          if (!edition && verifyOnly) assert.fail(`缺少届次：${seed.code}/${period}`);
          if (!edition && !validateOnly && !verifyOnly)
            edition = await tx.awardEdition.create({
              data: {
                awardId: award.id,
                name: season ?? `${year}年`,
                year,
                season,
                competitionEditionId,
                externalUrl: seed.source,
                remark: seed.note
              }
            });
          if (!edition) continue;
          assert.equal(edition.year, year);
          assert.equal(edition.season, season);
          assert.equal(edition.competitionEditionId, competitionEditionId);
          const existing: AwardRecipient | null = await tx.awardRecipient.findUnique({
            where: {
              editionId_targetType_playerId: {
                editionId: edition.id,
                targetType: AwardTargetType.PLAYER,
                playerId: player.id
              }
            }
          });
          if (existing) {
            assert.equal(existing.rank, seed.rank);
            assert.equal(existing.placement, seed.placement);
          } else if (verifyOnly) assert.fail(`缺少获奖记录：${seed.code}/${period}`);
          else if (!validateOnly) {
            await tx.awardRecipient.create({
              data: {
                editionId: edition.id,
                targetType: AwardTargetType.PLAYER,
                playerId: player.id,
                rank: seed.rank,
                placement: seed.placement,
                externalUrl: seed.source,
                remark: `2026-12-10用户确认录入。${seed.note}`
              }
            });
            created += 1;
          }
        }
      }
      const existingFairPlay = player.honors.filter((h) => h.name === fairPlay.name);
      assert.ok(existingFairPlay.length <= 1);
      let createdAchievements = 0;
      if (existingFairPlay[0])
        for (const key of Object.keys(fairPlay) as Array<keyof typeof fairPlay>)
          if (key === 'remark') assert.ok(existingFairPlay[0].remark?.startsWith(fairPlay.remark));
          else assert.equal(existingFairPlay[0][key], fairPlay[key]);
      else if (verifyOnly) assert.fail('个人公平竞赛奖成就未录入');
      else if (!validateOnly) {
        await tx.playerHonor.create({ data: { playerId: player.id, ...fairPlay } });
        createdAchievements = 1;
      }
      const after = await tx.player.findUniqueOrThrow({
        where: { id: player.id },
        include: snapshotInclude
      });
      assert.deepEqual(
        { ...after, awardRecipients: player.awardRecipients, honors: player.honors },
        player,
        '不改经历、奖杯、PA及其他资料'
      );
      assert.equal(after.awardRecipients.length, player.awardRecipients.length + created);
      assert.equal(after.honors.length, player.honors.length + createdAchievements);
      for (const r of player.awardRecipients)
        assert.deepEqual(
          after.awardRecipients.find((a) => a.id === r.id),
          r
        );
      for (const h of player.honors)
        assert.deepEqual(
          after.honors.find((a) => a.id === h.id),
          h
        );
      for (const a of protectedAwards)
        assert.deepEqual(await tx.award.findUniqueOrThrow({ where: { id: a.id } }), a);
      for (const e of protectedEditions)
        assert.deepEqual(await tx.awardEdition.findUniqueOrThrow({ where: { id: e.id } }), e);
      console.log(
        JSON.stringify({
          mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
          createdAwards,
          createdRecipients: created,
          createdAchievements
        })
      );
      return player;
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const detail = await service.findOne(result.id);
  const row = (await service.findHonorSummary({ keyword: uid })).items[0];
  const list = (await service.findHonorListSummary({ keyword: uid })).items[0];
  assert.equal(row.awardCount, 19);
  assert.equal(detail.personalHonors.length, 19);
  assert.equal(new Set(detail.personalHonors.map((r) => r.edition.award.code)).size, 12);
  assert.equal(row.personalAwardScore, 33);
  assert.equal(row.achievementScore, baseline.achievementScore);
  assert.equal(row.teamHonorScore, baseline.teamHonorScore);
  assert.equal(row.teamHonorCount, baseline.teamHonorCount);
  assert.equal(detail.pa, result.pa);
  assert.equal(detail.honorScore, row.totalScore);
  assert.equal(list.totalScore, row.totalScore);
  const world = detail.personalHonors.filter(
    (r) => r.edition.award.code === 'WORLD_SOCCER_WORLD_XI'
  );
  assert.equal(world.length, 2);
  assert.ok(world.every((r) => !r.isScoring));
  const fair = detail.honors.find((h) => h.name === fairPlay.name)!;
  assert.equal(fair.isScoring, false);
  assert.equal(fair.score, 0);
  assert.doesNotMatch(JSON.stringify(list.cells), /公平竞赛|《世界足球》年度最佳阵容/);
  assert.deepEqual(
    row.scoreDetails.worldCupAward.map((d) => d.score).sort((a, b) => a - b),
    [3, 6]
  );
  const comprehensive = row.scoreDetails.domesticLeagueAward.filter(
    (d) => d.label === '1985-86' && /最佳球员|足球先生/.test(d.competitionName ?? '')
  );
  assert.deepEqual(
    comprehensive.map((d) => d.score).sort((a, b) => a - b),
    [0, 3]
  );
  if (!verifyOnly)
    await prisma.player.update({
      where: { id: result.id },
      data: { awardCount: row.awardCount, honorScore: row.awardScore }
    });
  const saved = await prisma.player.findUniqueOrThrow({ where: { id: result.id } });
  assert.equal(saved.awardCount, 19);
  assert.equal(saved.honorScore, row.awardScore);
  assert.equal(saved.pa, result.pa);
  console.log(
    JSON.stringify(
      {
        awardCount: row.awardCount,
        personalAwardScore: row.personalAwardScore,
        achievementScore: row.achievementScore,
        teamHonorScore: row.teamHonorScore,
        totalScore: row.totalScore,
        pa: detail.pa,
        awardDetails: [
          ...row.scoreDetails.worldAward,
          ...row.scoreDetails.worldCupAward,
          ...row.scoreDetails.domesticLeagueAward,
          ...row.scoreDetails.continentalAward,
          ...row.scoreDetails.mediaAward
        ].map(({ label, competitionName, score, combinationCoefficient }) => ({
          label,
          competitionName,
          score,
          combinationCoefficient
        }))
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
