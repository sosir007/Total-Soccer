import { inferAwardType } from '../awards/award-type.js';
import assert from 'node:assert/strict';
import {
  AwardScopeType,
  AwardTargetType,
  LifecycleStatus,
  type AwardEdition,
  type Prisma
} from '@prisma/client';
import { AwardsService } from '../awards/awards.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbp00amknm1l3lgxvhy';
const source = 'https://rapidarchiv.at/player-detail.php?id=1491';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const definitions = [
  {
    code: 'SPORTFUNK_MOST_POPULAR_FOOTBALLER',
    name: '《Sportfunk》最受欢迎足球运动员',
    englishName: 'Sportfunk Most Popular Footballer',
    shortName: 'Sportfunk最受欢迎球员',
    sortOrder: 11170,
    description:
      '历史媒体Sportfunk的最受欢迎足球运动员评选，快速官方档案原文为Populärsten Fußballer；不等同现代奥地利足球先生或联赛最佳球员。经用户确认纳入媒体附加奖白名单，每次获奖1分，不乘赛事或国家系数，不计顶级奖项数。',
    dataRemark:
      '仅据快速官方个人档案录入泽曼1951、1952、1953三次获奖，不代表历届完整。原始选票、评选办法和奖项完整起止年份未独立核全；不借用其他奖项本体。',
    records: [1951, 1952, 1953].map((year) => ({
      name: `${year}年`,
      year,
      season: null,
      placement: '获奖',
      remark:
        '快速官方档案Ehrungen明确列Sportfunk最受欢迎足球运动员1951、1952、1953。历史媒体人气评选，不改称官方年度足球先生；用户确认每次1分。'
    }))
  },
  {
    code: 'SPORTSCHAU_TEAM_OF_THE_SEASON',
    name: '《Sportschau》赛季最佳阵容',
    englishName: 'Sportschau Team of the Season',
    shortName: 'Sportschau赛季最佳阵容',
    sortOrder: 11171,
    description:
      '快速官方档案记载的历史Sportschau媒体赛季阵容。保留中性原名，不推定世界、欧洲或奥地利联赛正式评选范围，不等同现代德国ARD节目。经用户确认按媒体附加奖每次入选1分，不乘赛事或国家系数，不计顶级奖项数。',
    dataRemark:
      '仅据快速官方个人档案录入泽曼1948-49、1949-50、1950-51三次入选。原刊全文、完整阵容、地域范围和具体评选办法未独立核全，补核搜索未解决此缺口；不绑定未核实赛事，不标数据完整。',
    records: ['1948-49', '1949-50', '1950-51'].map((season) => ({
      name: season,
      season,
      year: Number(season.slice(0, 4)) + 1,
      placement: '入选',
      remark:
        '快速官方档案Ehrungen明确列Team der Saison 1948/49、1949/50、1950/51（Sportschau）。获选事实与赛季有官方俱乐部来源；原刊阵容全文、评选地域和办法未独立核全。用户确认按媒体附加奖每次1分，保留跨年赛季，不补造原刊日期或官方联赛身份。'
    }))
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
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, '41010515');
  assert.equal(before.chineseName, '沃尔特·泽曼');
  assert.equal(before.englishName, 'Walter Zeman');
  assert.equal(before.teamHonors.length, 20);
  const created = { awards: 0, editions: 0, recipients: 0 };

  await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '读取后球员资料变化，停止'
      );
      const rules = await tx.awardRule.findMany({ orderBy: { id: 'asc' } });
      const rule = rules.find((row) => row.code === 'MEDIA_EXTRA_WHITELIST_SELECTED');
      assert.ok(rule?.enabled && !rule.topAward);
      assert.equal(rule.scopeType, AwardScopeType.MEDIA);
      assert.equal(rule.category, '附加分');
      assert.equal(rule.baseScore * rule.coefficient, 1);
      assert.equal(rule.rank, null);
      assert.equal(rule.placement, null);
      const awardsBefore = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const editionsBefore = await tx.awardEdition.findMany({ orderBy: { id: 'asc' } });
      const recipientsBefore = await tx.awardRecipient.findMany({ orderBy: { id: 'asc' } });

      for (const definition of definitions) {
        const { records, ...fields } = definition;
        const term = definition.code.startsWith('SPORTFUNK') ? /sportfunk/i : /sportschau/i;
        assert.ok(
          !awardsBefore.some(
            (row) =>
              row.code !== definition.code &&
              term.test(`${row.code} ${row.name} ${row.englishName}`)
          ),
          '存在可能同义奖项，停止重复创建'
        );
        const data = {
          ...fields,
          targetType: AwardTargetType.PLAYER,
          scopeType: AwardScopeType.MEDIA,
          category: '附加分',
          level: inferAwardType({
            ...fields,
            targetType: AwardTargetType.PLAYER,
            category: '附加分'
          }),
          competitionId: null,
          countryId: null,
          confederationId: null,
          externalUrl: source,
          enabled: true,
          lifecycleStatus: LifecycleStatus.DISCONTINUED,
          dataComplete: false
        };
        let award = awardsBefore.find((row) => row.code === definition.code);
        if (!award && verifyOnly) assert.fail(`${definition.code}本体缺失`);
        if (!award && !validateOnly) {
          award = await tx.award.create({ data });
          created.awards += 1;
        }
        if (!award) continue;
        for (const key of Object.keys(data) as Array<keyof typeof data>)
          assert.equal(award[key], data[key], `不覆盖奖项定义：${definition.code}/${key}`);

        for (const record of records) {
          const matches: AwardEdition[] = await tx.awardEdition.findMany({
            where: {
              awardId: award.id,
              OR: [{ name: record.name }, { year: record.year }]
            }
          });
          assert.ok(matches.length <= 1, '同年奖项届次重复');
          const editionData: Prisma.AwardEditionUncheckedCreateInput = {
            awardId: award.id,
            name: record.name,
            season: record.season,
            year: record.year,
            competitionEditionId: null,
            externalUrl: source,
            remark: record.remark
          };
          let edition: AwardEdition | undefined = matches[0];
          if (!edition && verifyOnly) assert.fail(`${definition.code}/${record.name}届次缺失`);
          if (!edition && !validateOnly) {
            edition = await tx.awardEdition.create({ data: editionData });
            created.editions += 1;
          }
          if (!edition) continue;
          for (const key of [
            'awardId',
            'name',
            'season',
            'year',
            'competitionEditionId',
            'externalUrl',
            'remark'
          ] as const)
            assert.equal(edition[key], editionData[key], '不覆盖人工维护届次');
          const recipientData = {
            editionId: edition.id,
            targetType: AwardTargetType.PLAYER,
            playerId,
            clubId: null,
            countryId: null,
            rank: null,
            placement: record.placement,
            externalUrl: source,
            remark: record.remark
          };
          const existing = await tx.awardRecipient.findUnique({
            where: {
              editionId_targetType_playerId: {
                editionId: edition.id,
                targetType: AwardTargetType.PLAYER,
                playerId
              }
            }
          });
          if (existing)
            for (const key of Object.keys(recipientData) as Array<keyof typeof recipientData>)
              assert.equal(existing[key], recipientData[key], '不覆盖人工获选记录');
          else if (verifyOnly) assert.fail(`${definition.code}/${record.name}获选记录缺失`);
          else if (!validateOnly) {
            await tx.awardRecipient.create({ data: recipientData });
            created.recipients += 1;
          }
        }
      }
      assert.deepEqual(
        await tx.award.findMany({
          where: { id: { in: awardsBefore.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        awardsBefore
      );
      assert.deepEqual(
        await tx.awardEdition.findMany({
          where: { id: { in: editionsBefore.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        editionsBefore
      );
      assert.deepEqual(
        await tx.awardRecipient.findMany({
          where: { id: { in: recipientsBefore.map((row) => row.id) } },
          orderBy: { id: 'asc' }
        }),
        recipientsBefore
      );
      assert.equal(await tx.award.count(), awardsBefore.length + created.awards);
      assert.equal(await tx.awardEdition.count(), editionsBefore.length + created.editions);
      assert.equal(await tx.awardRecipient.count(), recipientsBefore.length + created.recipients);
      assert.deepEqual(await tx.awardRule.findMany({ orderBy: { id: 'asc' } }), rules);
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.equal(
        after.awardRecipients.length,
        before.awardRecipients.length + created.recipients
      );
      assert.deepEqual({ ...after, awardRecipients: before.awardRecipients }, before);
    },
    { timeout: 30000 }
  );
  console.log(
    `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：${JSON.stringify(created)}`
  );
  if (validateOnly) return;

  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: before.uid })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(summary.awardCount, 6);
  assert.equal(summary.personalAwardScore, 6);
  assert.equal(summary.teamHonorCount, 20);
  assert.equal(summary.teamHonorScore, 55.45);
  assert.equal(summary.totalScore, 61.45);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(list.awardCount, 6);
  assert.equal(list.awardScore, 6);
  assert.equal(detail.pa, before.pa);
  assert.equal(detail.topAwardCount, before.topAwardCount);
  const details = Object.values(summary.scoreDetails).flat();
  const records = detail.personalHonors.filter((row) =>
    definitions.some((d) => d.code === row.edition.award.code)
  );
  assert.equal(records.length, 6);
  for (const record of records) {
    assert.equal(record.isScoring, true);
    assert.equal(record.rank, null);
    const definition = definitions.find((row) => row.code === record.edition.award.code)!;
    assert.equal(record.placement, definition.records[0].placement);
    const period = record.edition.season ?? String(record.edition.year);
    const score = details.find(
      (row) => row.competitionName === definition.shortName && row.label === period
    );
    assert.ok(score, `计分明细缺失：${definition.code}/${period}`);
    assert.equal(score.score, 1);
    assert.equal(score.combinationCoefficient, 1);
    assert.equal(score.placementLabel, record.placement);
  }
  for (const definition of definitions) {
    const award = await prisma.award.findUniqueOrThrow({ where: { code: definition.code } });
    assert.equal((await new AwardsService(prisma).findOne(award.id)).score, 1);
  }
  const cache = { awardCount: 6, honorScore: 61.45 };
  await prisma.$transaction(async (tx) => {
    const current = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual({ ...current, awardRecipients: before.awardRecipients }, before);
    if (
      !verifyOnly &&
      (current.awardCount !== cache.awardCount || current.honorScore !== cache.honorScore)
    )
      await tx.player.update({ where: { id: playerId }, data: cache });
    const saved = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.equal(saved.awardCount, 6);
    assert.equal(saved.honorScore, 61.45);
    assert.deepEqual(
      {
        ...saved,
        awardRecipients: before.awardRecipients,
        awardCount: before.awardCount,
        honorScore: before.honorScore,
        updatedAt: before.updatedAt
      },
      before,
      '只新增六次获选和派生缓存，不改变其他资料、奖杯、成就或PA'
    );
  });
  console.log(
    JSON.stringify(
      {
        created,
        records: records.map((row) => ({
          award: row.edition.award.name,
          period: row.edition.season ?? row.edition.year,
          result: row.placement,
          score: 1
        })),
        awardScore: summary.personalAwardScore,
        teamHonorScore: summary.teamHonorScore,
        totalScore: summary.totalScore,
        topAwardCount: detail.topAwardCount,
        pa: detail.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
