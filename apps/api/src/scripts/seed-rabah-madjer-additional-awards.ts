import { inferAwardType } from '../awards/award-type.js';
import assert from 'node:assert/strict';
import { AwardScopeType, AwardTargetType, LifecycleStatus, type Prisma } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbf00acknm136v27zd2';
const uid = '41026063';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const definitions = [
  {
    code: 'FRANCE_FOOTBALL_AFRICAN_FOOTBALLER_OF_THE_YEAR',
    name: '非洲足球先生',
    englishName: 'France Football African Footballer of the Year',
    shortName: '非洲足球先生',
    scopeType: AwardScopeType.CONFEDERATION,
    category: '洲际一级综合奖',
    level: '综合奖项',
    competitionCode: null,
    caf: true,
    qatar: false,
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    externalUrl: 'https://www.rsssf.org/miscellaneous/afrpoy.html',
    description:
      '法国《France Football》1970-1994年非洲球员年度评选的历史奖项；与CAF自1992年起的独立版本分开，不将1987年主办方误记为CAF。采用洲际一级综合奖第一4分、第二2分、第三1.2分，不另套国家或赛事系数。',
    sortOrder: 4110
  },
  {
    code: 'AFRICA_CUP_BEST_PLAYER',
    name: '非洲国家杯最佳球员',
    englishName: 'Africa Cup of Nations Player of the Tournament',
    shortName: '非洲杯最佳球员',
    scopeType: AwardScopeType.CONFEDERATION,
    category: '洲际杯一级综合奖',
    level: '综合奖项',
    competitionCode: 'AFRICA_CUP',
    caf: true,
    qatar: false,
    lifecycleStatus: LifecycleStatus.CURRENT,
    externalUrl: 'https://en.wikipedia.org/wiki/1990_African_Cup_of_Nations',
    description:
      '非洲国家杯赛事最佳球员，绑定对应赛事届次；基础5分乘该届赛事完整系数，非年度非洲足球先生。综合奖与同届最佳阵容不触发专项奖折半。',
    sortOrder: 2620
  },
  {
    code: 'AFRICA_CUP_TEAM_OF_THE_TOURNAMENT',
    name: '非洲国家杯最佳阵容',
    englishName: 'Africa Cup of Nations Team of the Tournament',
    shortName: '非洲杯最佳阵容',
    scopeType: AwardScopeType.CONFEDERATION,
    category: '洲际杯二级阵容奖',
    level: '阵容奖项',
    competitionCode: 'AFRICA_CUP',
    caf: true,
    qatar: false,
    lifecycleStatus: LifecycleStatus.CURRENT,
    externalUrl: 'https://en.wikipedia.org/wiki/1982_African_Cup_of_Nations#Team_of_the_Tournament',
    description:
      '非洲国家杯单届赛事最佳阵容，结果记入选、不设第一名；基础5分乘对应赛事完整系数。历史公开名单的原始官方评选程序未独立核全，保留具体来源限制。',
    sortOrder: 2630
  },
  {
    code: 'EUROPEAN_SOUTH_AMERICAN_CUP_BEST_PLAYER',
    name: '欧洲/南美洲杯最佳球员',
    englishName: 'Toyota Cup Most Valuable Player of the Match Award',
    shortName: '丰田杯最佳球员',
    scopeType: AwardScopeType.CLUB,
    category: '俱乐部国际赛事一级综合奖',
    level: '综合奖项',
    competitionCode: 'EUROPEAN_SOUTH_AMERICAN_CUP',
    caf: false,
    qatar: false,
    lifecycleStatus: LifecycleStatus.DISCONTINUED,
    externalUrl:
      'https://en.wikipedia.org/wiki/Intercontinental_Cup_(1960%E2%80%932004)#Man_of_the_Match',
    description:
      '历史洲际杯丰田杯阶段的单场最佳球员奖，公开名册自1980起列项。单场赛制下不将赛事MVP与决赛MVP重复拆奖，与最佳射手及现代FIFA洲际杯奖独立。基础4分，绑定欧洲/南美洲杯届次。',
    sortOrder: 5110
  },
  {
    code: 'QATAR_STARS_LEAGUE_TOP_SCORER',
    name: '卡塔尔星级联赛最佳射手',
    englishName: 'Qatar Stars League Top Scorer',
    shortName: '卡塔尔联赛最佳射手',
    scopeType: AwardScopeType.LEAGUE,
    category: '国联二级专项奖',
    level: '专项奖项',
    competitionCode: 'QATAR_STARS_LEAGUE',
    caf: false,
    qatar: true,
    lifecycleStatus: LifecycleStatus.CURRENT,
    externalUrl: 'https://www.rsssf.org/tablesq/qat92.html',
    description:
      '卡塔尔最高级别联赛赛季最佳射手，国联二级专项奖基础2分乘联赛国家系数；绑定对应赛季，不以全部赛事进球或杯赛射手榜替代。',
    sortOrder: 6320
  }
] as const;

const seeds = [
  {
    code: definitions[0].code,
    year: 1985,
    season: null,
    rank: 2,
    placement: '第二名',
    score: 2,
    source: 'https://www.rsssf.org/miscellaneous/afrpoy85.html',
    note: 'France Football评选第二名45分，第一名Mohammed Timoumi；按正式第二名记录，不写成获奖第一。'
  },
  {
    code: definitions[0].code,
    year: 1987,
    season: null,
    rank: 1,
    placement: '第一名',
    score: 4,
    source: 'https://www.rsssf.org/miscellaneous/afrpoy87.html',
    note: 'France Football评选第一名130分；不是1987年CAF主办的独立奖，亦非阿尔及利亚国内年度最佳球员。'
  },
  {
    code: definitions[0].code,
    year: 1990,
    season: null,
    rank: 3,
    placement: '并列第三名',
    score: 1.2,
    source: 'https://www.rsssf.org/miscellaneous/afrpoy90.html',
    note: '与François Omam-Biyik同为60分并列第三；按第三名系数0.3，不把并列者分摊成半分。'
  },
  {
    code: definitions[1].code,
    year: 1990,
    season: null,
    rank: 1,
    placement: '最佳球员',
    score: 1.06,
    source: 'https://en.wikipedia.org/wiki/1990_African_Cup_of_Nations',
    note: '赛事资料Best player明确列Rabah Madjer；按用户确认洲际杯一级综合奖基础5分乘赛事系数，展示1.06分，与同届最佳阵容正常并计，不作为专项奖折半。'
  },
  {
    code: definitions[2].code,
    year: 1982,
    season: null,
    rank: null,
    placement: '入选',
    score: 1.06,
    source: 'https://en.wikipedia.org/wiki/1982_African_Cup_of_Nations#Team_of_the_Tournament',
    note: '公开Team of the Tournament列马杰尔为前锋；原始官方评选程序未独立核全，用户确认按历史赛事阵容记录计分，不宣称已读取原始完整官方公报。'
  },
  {
    code: definitions[2].code,
    year: 1990,
    season: null,
    rank: null,
    placement: '入选',
    score: 1.06,
    source: 'https://en.wikipedia.org/wiki/1990_African_Cup_of_Nations#Team_of_the_Tournament',
    note: '公开Team of the Tournament列马杰尔为中场；原始官方评选程序未独立核全，用户确认按历史赛事阵容计分；不与年度最佳阵容混同。'
  },
  {
    code: definitions[3].code,
    year: 1987,
    season: null,
    rank: 1,
    placement: '最佳球员',
    score: 4,
    source: definitions[3].externalUrl,
    note: 'Toyota Cup Most Valuable Player of the Match Award历届表列1987 Rabah Madjer（Porto）；只记一条最佳球员，不重复记决赛MVP、赛事MVP或最佳射手。'
  },
  {
    code: definitions[4].code,
    year: 1992,
    season: '1991-92',
    rank: 1,
    placement: '最佳射手',
    score: 1,
    source: 'https://www.rsssf.org/tablesq/qat92.html',
    note: 'RSSSF本届明确Topscorer为Rabah Madjer（Qatar）12球。用户确认按此获奖记录计分，球员经历仍保留9场6球；统计范围分歧尚未消除，不将12球改写到经历中。'
  }
] as const;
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
  assert.equal(definitions.length, 5);
  assert.equal(seeds.length, 8);
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, uid);
  assert.equal(before.englishName, 'Rabah Madjer');
  const service = new PlayersService(prisma);
  const baseline = (await service.findHonorSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(baseline);
  const result = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '数据有并发修改，停止'
      );
      const confederations = await tx.confederation.findMany({ where: { code: 'CAF' } });
      assert.equal(confederations.length, 1);
      const caf = confederations[0];
      const countries = await tx.country.findMany({ where: { uid: '132', name: '卡塔尔' } });
      assert.equal(countries.length, 1);
      const protectedAwards = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const protectedEditions = await tx.awardEdition.findMany({ orderBy: { id: 'asc' } });
      const protectedRecipients = await tx.awardRecipient.findMany({ orderBy: { id: 'asc' } });
      const protectedRules = await tx.awardRule.findMany({ orderBy: { id: 'asc' } });
      const protectedHonors = await tx.honorRule.findMany({
        include: { coefficients: true },
        orderBy: { id: 'asc' }
      });
      const competitions = await tx.competition.findMany({
        where: {
          code: { in: ['AFRICA_CUP', 'EUROPEAN_SOUTH_AMERICAN_CUP', 'QATAR_STARS_LEAGUE'] }
        },
        include: { editions: true }
      });
      assert.equal(competitions.length, 3);
      const createdRecipientIds: string[] = [];
      let createdAwards = 0;
      let createdEditions = 0;
      const targetIds: string[] = [];
      for (const definition of definitions) {
        const competition = competitions.find((row) => row.code === definition.competitionCode);
        if (definition.competitionCode)
          assert.ok(competition, `缺赛事${definition.competitionCode}`);
        const data: Prisma.AwardUncheckedCreateInput = {
          code: definition.code,
          name: definition.name,
          englishName: definition.englishName,
          shortName: definition.shortName,
          targetType: AwardTargetType.PLAYER,
          scopeType: definition.scopeType,
          category: definition.category,
          level: inferAwardType({
            name: definition.name,
            targetType: AwardTargetType.PLAYER,
            category: definition.category
          }),
          competitionId: competition?.id ?? null,
          confederationId: definition.caf ? caf.id : null,
          countryId: definition.qatar ? countries[0].id : null,
          lifecycleStatus: definition.lifecycleStatus,
          externalUrl: definition.externalUrl,
          description: definition.description,
          enabled: true,
          sortOrder: definition.sortOrder,
          dataComplete: false,
          dataRemark:
            '仅按用户确认补马杰尔本人获奖；未补完整历届，不能将缺少其他球员记录视为该届只有一人获奖。'
        };
        const aliases = protectedAwards.filter(
          (row) =>
            row.targetType === 'PLAYER' &&
            row.code !== definition.code &&
            (row.name === definition.name ||
              row.englishName === definition.englishName ||
              (row.competitionId === competition?.id && row.category === definition.category) ||
              (definition.code === definitions[0].code &&
                /African.*(Footballer|Player).*Year|非洲足球先生/i.test(
                  `${row.englishName ?? ''} ${row.name}`
                )))
        );
        assert.equal(aliases.length, 0, `${definition.code}发现同义奖项，应先核对`);
        let award = await tx.award.findUnique({ where: { code: definition.code } });
        if (verifyOnly) assert.ok(award, `未建本体${definition.code}`);
        if (award) {
          for (const key of [
            'name',
            'scopeType',
            'category',
            'level',
            'competitionId',
            'confederationId',
            'countryId',
            'targetType',
            'enabled'
          ] as const)
            assert.equal(award[key], data[key], `本体字段冲突${definition.code}/${key}`);
        } else if (!validateOnly) {
          award = await tx.award.create({ data });
          createdAwards += 1;
        }
        for (const seed of seeds.filter((row) => row.code === definition.code)) {
          const competitionEditions =
            competition?.editions.filter((row) =>
              seed.season ? row.season === seed.season : row.year === seed.year
            ) ?? [];
          if (competition)
            assert.equal(competitionEditions.length, 1, `${seed.code}/${seed.year}赛事届次不唯一`);
          const competitionEditionId = competitionEditions[0]?.id ?? null;
          const name = seed.season ?? `${seed.year}年`;
          const matches = award
            ? await tx.awardEdition.findMany({
                where: { awardId: award.id, OR: [{ name }, { year: seed.year }] }
              })
            : [];
          assert.ok(matches.length <= 1, `${seed.code}/${seed.year}奖项届次重复`);
          let edition = matches[0];
          if (verifyOnly) assert.ok(edition, `未建届次${seed.code}/${seed.year}`);
          if (edition) {
            assert.equal(edition.year, seed.year);
            assert.equal(edition.season, seed.season);
            assert.equal(edition.competitionEditionId, competitionEditionId);
          } else if (award && !validateOnly) {
            edition = await tx.awardEdition.create({
              data: {
                awardId: award.id,
                name,
                year: seed.year,
                season: seed.season,
                competitionEditionId,
                externalUrl: seed.source,
                remark: seed.note
              }
            });
            createdEditions += 1;
          }
          let recipient = edition
            ? await tx.awardRecipient.findUnique({
                where: {
                  editionId_targetType_playerId: {
                    editionId: edition.id,
                    targetType: AwardTargetType.PLAYER,
                    playerId
                  }
                }
              })
            : null;
          if (verifyOnly) assert.ok(recipient, `未关联本人${seed.code}/${seed.year}`);
          if (recipient) {
            assert.equal(recipient.rank, seed.rank);
            assert.equal(recipient.placement, seed.placement);
          } else if (edition && !validateOnly) {
            recipient = await tx.awardRecipient.create({
              data: {
                editionId: edition.id,
                targetType: AwardTargetType.PLAYER,
                playerId,
                rank: seed.rank,
                placement: seed.placement,
                externalUrl: seed.source,
                remark: `用户确认新增奖项并按现行分类计分。${seed.note}`
              }
            });
            createdRecipientIds.push(recipient.id);
          }
          if (recipient) targetIds.push(recipient.id);
        }
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual(
        { ...after, awardRecipients: before.awardRecipients },
        before,
        '仅新增获奖关联'
      );
      assert.equal(
        after.awardRecipients.length,
        before.awardRecipients.length + createdRecipientIds.length
      );
      assert.deepEqual(
        await tx.award.findMany({
          where: { id: { in: protectedAwards.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        protectedAwards,
        '已有奖项本体不变'
      );
      assert.deepEqual(
        await tx.awardEdition.findMany({
          where: { id: { in: protectedEditions.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        protectedEditions,
        '已有届次不变'
      );
      assert.deepEqual(
        await tx.awardRecipient.findMany({
          where: { id: { in: protectedRecipients.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        protectedRecipients,
        '已有获奖记录不变'
      );
      assert.deepEqual(await tx.awardRule.findMany({ orderBy: { id: 'asc' } }), protectedRules);
      assert.deepEqual(
        await tx.honorRule.findMany({ include: { coefficients: true }, orderBy: { id: 'asc' } }),
        protectedHonors
      );
      if (validateOnly) return { createdAwards, createdEditions, created: 0, scores: [] };
      assert.equal(targetIds.length, 8);
      assert.equal(after.awardRecipients.length, 9);
      const txService = new PlayersService(tx as unknown as PrismaService);
      const detail = await txService.findOne(playerId);
      const summary = (await txService.findHonorSummary({ keyword: uid })).items.find(
        (row) => row.id === playerId
      );
      assert.ok(summary);
      assert.equal(summary.awardCount, 9);
      assert.equal(summary.personalAwardScore, 19.37);
      assert.equal(summary.teamHonorScore, baseline.teamHonorScore);
      assert.equal(summary.totalScore, 79.92);
      assert.equal(detail.pa, before.pa);
      const scores = Object.entries(summary.scoreDetails)
        .filter(([key]) => key.endsWith('Award'))
        .flatMap(([, rows]) => rows);
      for (const seed of seeds) {
        const definition = definitions.find((row) => row.code === seed.code)!;
        const matching = scores.filter(
          (row) =>
            row.competitionName === definition.shortName &&
            row.label.replace(/年$/, '') === (seed.season ?? String(seed.year))
        );
        assert.equal(matching.length, 1, `计分明细缺失${seed.code}/${seed.year}`);
        assert.equal(matching[0].score, seed.score);
        assert.equal(matching[0].combinationCoefficient, 1);
        const honor = detail.personalHonors.find(
          (row) => row.edition.award.code === seed.code && row.edition.year === seed.year
        );
        assert.ok(honor?.isScoring);
        assert.equal(honor.rank, seed.rank);
        assert.equal(honor.placement, seed.placement);
      }
      if (!verifyOnly)
        await tx.player.update({
          where: { id: playerId },
          data: { awardCount: summary.awardCount, honorScore: summary.totalScore }
        });
      const saved = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual(
        { ...saved, awardRecipients: before.awardRecipients, updatedAt: before.updatedAt },
        { ...before, awardCount: summary.awardCount, honorScore: summary.totalScore },
        '只更新本人获奖和分数缓存，PA、基础资料、经历、奖杯、成就不变'
      );
      return { createdAwards, createdEditions, created: createdRecipientIds.length, scores };
    },
    { timeout: 60000 }
  );
  console.log(
    JSON.stringify(
      { mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入', ...result },
      null,
      2
    )
  );
  if (validateOnly) return;
  const summary = (await service.findHonorSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(summary.totalScore, 79.92);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(summary.teamHonorScore, baseline.teamHonorScore);
  assert.equal(summary.personalAwardScore, 19.37);
  assert.equal(summary.awardCount, 9);
  console.log(
    JSON.stringify(
      {
        awardCount: summary.awardCount,
        personalAwardScore: summary.personalAwardScore,
        teamHonorScore: summary.teamHonorScore,
        totalScore: summary.totalScore,
        pa: summary.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
