import assert from 'node:assert/strict';
import {
  AwardTargetType,
  AwardScopeType as Scope,
  type AwardEdition,
  type AwardRecipient
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbo00akknm1gyccxi3u';
const uid = '41048766';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const sources = {
  pfa: 'https://en.wikipedia.org/wiki/PFA_Team_of_the_Year_(1980s)',
  fwa: 'https://footballwriters.co.uk/foty/',
  onze: 'https://www.rsssf.org/miscellaneous/onze-awards.html',
  monthly: 'https://en.wikipedia.org/wiki/Premier_League_Player_of_the_Month'
};

type Seed = {
  code: string;
  name: string;
  season: string | null;
  year: number;
  month?: number;
  competitionCode?: string;
  rank: number | null;
  placement: string;
  source: string;
  note: string;
};

const seeds: Seed[] = [
  {
    code: 'PFA_ENGLISH_TOP_FLIGHT_TEAM_OF_THE_YEAR',
    name: 'PFA英格兰顶级联赛年度最佳阵容',
    season: '1984-85',
    year: 1985,
    competitionCode: 'ENGLAND_FIRST_DIVISION',
    rank: null,
    placement: '入选',
    source: sources.pfa,
    note: '1984-85纽卡斯尔联时期入选PFA英格兰顶级联赛年度最佳阵容。'
  },
  {
    code: 'PFA_ENGLISH_TOP_FLIGHT_TEAM_OF_THE_YEAR',
    name: 'PFA英格兰顶级联赛年度最佳阵容',
    season: '1988-89',
    year: 1989,
    competitionCode: 'ENGLAND_FIRST_DIVISION',
    rank: null,
    placement: '入选',
    source: sources.pfa,
    note: '1988-89托特纳姆热刺时期入选PFA英格兰顶级联赛年度最佳阵容。'
  },
  {
    code: 'FWA_FOOTBALLER_OF_THE_YEAR',
    name: 'FWA年度足球先生',
    season: '1992-93',
    year: 1993,
    competitionCode: 'ENGLAND_PREMIER_LEAGUE',
    rank: 1,
    placement: '年度足球先生',
    source: sources.fwa,
    note: '1992-93谢菲尔德星期三时期获FWA年度足球先生。'
  },
  {
    code: 'ONZE_DOR',
    name: "Onze d'Or",
    season: null,
    year: 1991,
    rank: 2,
    placement: '银奖',
    source: sources.onze,
    note: "1991《Onze》银球奖（Onze d'Argent），即该年度评选第二名；不是欧足联欧洲年度最佳球员。"
  },
  {
    code: 'ONZE_TEAM_OF_THE_YEAR',
    name: '《Onze》年度最佳阵容',
    season: null,
    year: 1990,
    rank: null,
    placement: '入选',
    source: sources.onze,
    note: '1990入选《Onze》年度最佳阵容（Onze de Onze），属于媒体阵容，不是欧足联官方阵容。'
  },
  {
    code: 'ONZE_TEAM_OF_THE_YEAR',
    name: '《Onze》年度最佳阵容',
    season: null,
    year: 1991,
    rank: null,
    placement: '入选',
    source: sources.onze,
    note: '1991入选《Onze》年度最佳阵容（Onze de Onze）；同年另有Onze银奖，按现行规则取分值较高者。'
  },
  {
    code: 'ENGLAND_PREMIER_LEAGUE_PLAYER_OF_THE_MONTH',
    name: '英格兰足球超级联赛月度最佳球员',
    season: '1994-95',
    year: 1995,
    month: 1,
    competitionCode: 'ENGLAND_PREMIER_LEAGUE',
    rank: 1,
    placement: '月度最佳球员',
    source: sources.monthly,
    note: '1995年1月英超月度最佳球员，谢菲尔德星期三时期。'
  }
];

const include = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  assert.equal(seeds.length, 7);
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, uid);
  assert.equal(before.chineseName, '克里斯·瓦德尔');
  assert.equal(before.englishName, 'Chris Waddle');
  assert.equal(before.careers.length, 11);
  const result = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '读取后球员资料发生变化，停止以免覆盖人工维护'
      );
      const awards = await tx.award.findMany({
        where: { code: { in: [...new Set(seeds.map((seed) => seed.code))] } },
        include: { editions: true }
      });
      const awardByCode = new Map(awards.map((award) => [award.code, award]));
      assert.equal(awards.length, 5);
      for (const seed of seeds) {
        const award = awardByCode.get(seed.code);
        assert.ok(award, `缺少奖项本体：${seed.code}`);
        assert.equal(award.enabled, true);
        assert.equal(award.targetType, AwardTargetType.PLAYER);
        assert.equal(award.name, seed.name);
        if (seed.code === 'ONZE_DOR') {
          assert.equal(award.scopeType, Scope.CONFEDERATION);
          assert.equal(award.category, '洲际一级综合奖');
        } else if (seed.code === 'ONZE_TEAM_OF_THE_YEAR') {
          assert.equal(award.scopeType, Scope.MEDIA);
          assert.equal(award.category, '附加分');
        }
      }
      const competitions = await tx.competition.findMany({
        where: { code: { in: [...new Set(seeds.flatMap((seed) => seed.competitionCode ?? []))] } },
        include: { editions: true }
      });
      const competitionByCode = new Map(
        competitions.map((competition) => [competition.code, competition])
      );
      const protectedAwards = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const protectedEditions = await tx.awardEdition.findMany({ orderBy: { id: 'asc' } });
      const prepared: Array<{
        seed: Seed;
        award: (typeof awards)[number];
        edition: AwardEdition;
        recipient: AwardRecipient | null;
      }> = [];
      for (const seed of seeds) {
        const award = awardByCode.get(seed.code)!;
        const competition = seed.competitionCode
          ? competitionByCode.get(seed.competitionCode)
          : null;
        if (seed.competitionCode) assert.ok(competition, `缺少赛事：${seed.competitionCode}`);
        const competitionEditions = competition
          ? competition.editions.filter((edition) => edition.season === seed.season)
          : [];
        if (competition)
          assert.equal(competitionEditions.length, 1, `${seed.code}/${seed.season}赛事届次不唯一`);
        const expectedCompetitionEditionId = competitionEditions[0]?.id ?? null;
        const editionName = seed.month
          ? `${seed.year}年${seed.month}月`
          : (seed.season ?? `${seed.year}年`);
        const existingEditions = award.editions.filter(
          (edition) =>
            edition.name === editionName ||
            (seed.month
              ? edition.year === seed.year && edition.month === seed.month
              : seed.season
                ? edition.season === seed.season && edition.month === null
                : edition.year === seed.year && edition.month === null)
        );
        assert.ok(existingEditions.length <= 1, `${seed.code}/${seed.year}奖项届次重复`);
        let edition = existingEditions[0];
        if (!edition && verifyOnly) assert.fail(`缺少奖项届次：${seed.code}/${seed.year}`);
        if (!edition && !validateOnly && !verifyOnly) {
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              competitionEditionId: expectedCompetitionEditionId,
              name: editionName,
              season: seed.season,
              year: seed.year,
              month: seed.month ?? null,
              externalUrl: seed.source,
              remark: seed.note
            }
          });
        }
        if (!edition) continue;
        assert.equal(edition.year, seed.year);
        assert.equal(edition.season, seed.season);
        assert.equal(edition.month, seed.month ?? null);
        assert.equal(edition.competitionEditionId, expectedCompetitionEditionId);
        const recipient = await tx.awardRecipient.findUnique({
          where: {
            editionId_targetType_playerId: {
              editionId: edition.id,
              targetType: AwardTargetType.PLAYER,
              playerId
            }
          }
        });
        if (recipient) {
          assert.equal(recipient.rank, seed.rank);
          assert.equal(recipient.placement, seed.placement);
        } else if (verifyOnly) assert.fail(`缺少获奖记录：${seed.code}/${seed.year}`);
        else if (!validateOnly) {
          await tx.awardRecipient.create({
            data: {
              editionId: edition.id,
              targetType: AwardTargetType.PLAYER,
              playerId,
              rank: seed.rank,
              placement: seed.placement,
              externalUrl: seed.source,
              remark: `用户确认录入。${seed.note}`
            }
          });
        }
        prepared.push({ seed, award, edition, recipient });
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual(
        { ...after, awardRecipients: before.awardRecipients },
        before,
        '仅新增个人奖项，不修改经历、奖杯、成就、PA或基础资料'
      );
      const created =
        validateOnly || verifyOnly ? 0 : prepared.filter((row) => !row.recipient).length;
      assert.equal(after.awardRecipients.length, before.awardRecipients.length + created);
      for (const row of before.awardRecipients)
        assert.deepEqual(
          after.awardRecipients.find((item) => item.id === row.id),
          row
        );
      for (const award of protectedAwards)
        assert.deepEqual(await tx.award.findUniqueOrThrow({ where: { id: award.id } }), award);
      for (const edition of protectedEditions)
        assert.deepEqual(
          await tx.awardEdition.findUniqueOrThrow({ where: { id: edition.id } }),
          edition
        );
      if (!validateOnly) assert.equal(after.awardRecipients.length, 7);
      return { created, prepared };
    },
    { timeout: 30000 }
  );
  console.log(
    `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${result.created}条个人奖项。`
  );
  if (validateOnly) return;
  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(detail.personalHonors.length, 7);
  assert.equal(summary.awardCount, 7);
  assert.equal(summary.personalAwardScore, 11);
  assert.equal(summary.totalScore, 53.57);
  assert.equal(summary.teamHonorCount, 11);
  assert.equal(summary.achievementCount, 0);
  assert.equal(detail.honors.length, before.honors.length);
  assert.equal(detail.pa, before.pa);
  assert.equal(summary.teamHonorScore, 42.57);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(detail.honorScore, summary.totalScore);
  const onzeRows = detail.personalHonors.filter((row) =>
    ['ONZE_DOR', 'ONZE_TEAM_OF_THE_YEAR'].includes(row.edition.award.code)
  );
  assert.equal(onzeRows.length, 3);
  const scoreDetails = Object.values(summary.scoreDetails).flat();
  const onzeScores = scoreDetails.filter((row) => /Onze/i.test(row.competitionName ?? ''));
  assert.equal(onzeScores.length, 3);
  assert.deepEqual(
    onzeScores
      .filter((row) => row.label.replace(/年$/, '') === '1991')
      .map((row) => row.score)
      .sort((a, b) => a - b),
    [0, 2]
  );
  assert.equal(onzeScores.find((row) => row.label.replace(/年$/, '') === '1990')?.score, 1);
  for (const seed of seeds) {
    const matches = detail.personalHonors.filter(
      (row) =>
        row.edition.award.code === seed.code &&
        row.edition.year === seed.year &&
        row.edition.season === seed.season &&
        row.edition.month === (seed.month ?? null)
    );
    assert.equal(matches.length, 1);
    assert.equal(matches[0].rank, seed.rank);
    assert.equal(matches[0].placement, seed.placement);
    assert.ok(matches[0].isScoring);
  }
  await prisma.$transaction(async (tx) => {
    const current = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual(
      { ...current, awardRecipients: before.awardRecipients },
      before,
      '写缓存前核对无额外修改'
    );
    if (
      !verifyOnly &&
      (current.awardCount !== summary.awardCount || current.honorScore !== summary.totalScore)
    )
      await tx.player.update({
        where: { id: playerId },
        data: { awardCount: summary.awardCount, honorScore: summary.totalScore }
      });
    const saved = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual(
      { ...saved, awardRecipients: before.awardRecipients, updatedAt: before.updatedAt },
      { ...before, awardCount: summary.awardCount, honorScore: summary.totalScore },
      '只增加获奖记录及本人汇总缓存，奖杯、经历、成就、基础资料和PA保持不变'
    );
  });
  assert.equal(
    Math.round((summary.personalAwardScore + summary.teamHonorScore) * 100) / 100,
    summary.totalScore
  );
  console.log(
    JSON.stringify(
      {
        awardCount: summary.awardCount,
        personalAwardScore: summary.personalAwardScore,
        teamHonorScore: summary.teamHonorScore,
        totalScore: summary.totalScore,
        pa: detail.pa,
        onzeScores: onzeScores.map(({ label, competitionName, score, combinationCoefficient }) => ({
          label,
          competitionName,
          score,
          combinationCoefficient
        })),
        awards: detail.personalHonors.map((row) => ({
          award: row.edition.award.name,
          year: row.edition.year,
          season: row.edition.season,
          month: row.edition.month,
          placement: row.placement,
          rank: row.rank,
          isScoring: row.isScoring
        }))
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
