import { inferAwardType } from '../awards/award-type.js';
import assert from 'node:assert/strict';
import { AwardScopeType, LifecycleStatus } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { DEFAULT_AWARD_RULES } from '../award-rules/default-award-rules.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const scorerRuleCode = 'CONFEDERATION_ANNUAL_LEVEL_2_SCORER_RANK_1';
const bdf = 'https://www.bdfutbol.com/en/j/j1040.html';
const mexico = 'https://www.rsssf.org/miscellaneous/mexpoy.html';
const spain = 'https://www.rsssf.org/miscellaneous/spanpoy.html';
const worldXi = 'https://beyondthelastman.com/wp-content/uploads/2014/01/1987-2-version-2.jpeg';
const playerAwards = 'https://en.wikipedia.org/wiki/Hugo_S%C3%A1nchez#Honours';
const mundoDeportivoEditions = [
  ['1984-85', 'https://hemeroteca.mundodeportivo.com/preview/1985/04/23/pagina-9/1121563/pdf.html'],
  [
    '1985-86',
    'https://hemeroteca.mundodeportivo.com/preview/1986/04/22/pagina-13/1141649/pdf.html'
  ],
  [
    '1986-87',
    'https://hemeroteca.mundodeportivo.com/preview/1987/06/23/pagina-17/1164507/pdf.html'
  ],
  [
    '1987-88',
    'https://hemeroteca.mundodeportivo.com/preview/1988/05/24/pagina-19/1437236/pdf.html'
  ],
  ['1989-90', 'https://hemeroteca.mundodeportivo.com/preview/1990/05/08/pagina-12/1212773/pdf.html']
] as const;

type Seed = {
  code: string;
  name: string;
  englishName: string;
  shortName: string;
  scopeType: AwardScopeType;
  category: string | null;
  level: string;
  competitionCode?: string;
  confederationCode?: string;
  sortOrder: number;
  externalUrl: string;
  discontinued?: boolean;
  existingOnly?: boolean;
  results: Array<{
    name: string;
    clubUid?: string;
    countryUid?: string;
    placement: string;
    score: number;
    remark: string;
    rank?: number | null;
    externalUrl?: string;
  }>;
};

const seeds: Seed[] = [
  {
    code: 'CONCACAF_GOLD_CUP_TOP_SCORER',
    name: '中北美及加勒比海金杯赛最佳射手',
    englishName: 'CONCACAF Championship / Gold Cup Top Scorer',
    shortName: '金杯赛最佳射手',
    scopeType: AwardScopeType.CONFEDERATION,
    category: '洲际杯二级专项奖',
    level: '专项奖项',
    competitionCode: 'CONCACAF_GOLD_CUP',
    confederationCode: 'CONCACAF',
    sortOrder: 3310,
    externalUrl: 'https://www.rsssf.org/tablesc/conca81det.html',
    results: [
      {
        name: '1981年',
        countryUid: '379',
        placement: '最佳射手',
        score: 0.65,
        remark:
          '当时为中北美及加勒比海锦标赛，1981决赛阶段4场3球（对古巴2球、对海地1球），单独最佳射手。此前误写与菲格罗亚共享，逐场复核其仅2球，现更正为独享；不声称当年授予实物金靴，不另录世界杯预选赛金靴。沿用洲际杯专项奖及赛事质量、频率、规模系数。'
      }
    ]
  },
  {
    code: 'SPAIN_LA_LIGA_TOP_SCORER',
    name: '西班牙足球甲级联赛最佳射手（皮奇奇奖）',
    englishName: 'Pichichi Trophy',
    shortName: '西甲最佳射手',
    scopeType: AwardScopeType.LEAGUE,
    category: '国联二级专项奖',
    level: '专项奖项',
    competitionCode: 'SPAIN_LA_LIGA',
    sortOrder: 7320,
    externalUrl: bdf,
    results: ['1984-85', '1985-86', '1986-87', '1987-88', '1989-90'].map((name) => ({
      name,
      clubUid: name === '1984-85' ? '1687' : '1736',
      placement: '最佳射手',
      score: 2,
      remark:
        '《马卡报》皮奇奇奖，获奖事实已核；不另建西甲金靴重复计分。1984-85进球统计有来源口径差异，本次不改经历或填入未统一的获奖球数。'
    }))
  },
  {
    code: 'EUROPEAN_GOLDEN_SHOE',
    name: '欧洲金靴奖',
    englishName: 'European Golden Shoe',
    shortName: '欧洲金靴',
    scopeType: AwardScopeType.CONFEDERATION,
    category: '洲际二级专项奖',
    level: '专项奖项',
    confederationCode: 'UEFA',
    sortOrder: 4300,
    externalUrl: 'https://www.rsssf.org/miscellaneous/gboot.html',
    results: [
      {
        name: '1989-90',
        clubUid: '1736',
        placement: '金靴奖',
        score: 4,
        remark:
          '皇家马德里，联赛38球，与斯托伊奇科夫共享。改制前由《队报》颁发，不倒套1997年后的联赛积分系数。按用户确认的洲际年度射手奖4分，共享不折半，不计顶级奖项数。'
      }
    ]
  },
  {
    code: 'MEXICO_LIGA_MX_PLAYER_OF_THE_SEASON',
    name: '墨西哥超级联赛赛季最佳球员',
    englishName: 'Mexican League Player of the Season (Citlalli)',
    shortName: '墨超赛季最佳球员',
    scopeType: AwardScopeType.LEAGUE,
    category: '国联一级综合奖',
    level: '综合奖项',
    competitionCode: 'MEXICO_LIGA_MX',
    sortOrder: 7125,
    externalUrl: mexico,
    results: [
      {
        name: '1978-79',
        clubUid: '1260',
        placement: '最佳球员',
        score: 1.5,
        remark:
          '墨西哥美洲狮，Citlalli奖Best player；不是欧洲金球奖或墨西哥全体海外球员的国家足球先生。'
      }
    ]
  },
  {
    code: 'MEXICO_LIGA_MX_TOP_SCORER',
    name: '墨西哥超级联赛最佳射手',
    englishName: 'Mexican League Top Scorer',
    shortName: '墨超最佳射手',
    scopeType: AwardScopeType.LEAGUE,
    category: '国联二级专项奖',
    level: '专项奖项',
    competitionCode: 'MEXICO_LIGA_MX',
    sortOrder: 7325,
    externalUrl: mexico,
    results: [
      {
        name: '1978-79',
        clubUid: '1260',
        placement: '最佳射手',
        score: 1,
        remark:
          '墨西哥美洲狮，与卡比尼奥共享常规赛最佳射手（26球）。不混用含季后赛的进球统计；共享第一各计完整分，该届为完整跨年赛季，不额外折半。'
      }
    ]
  },
  {
    code: 'SPAIN_LEAGUE_CUP_TOP_SCORER',
    name: '西班牙联赛杯最佳射手',
    englishName: 'Copa de la Liga Top Scorer',
    shortName: '西联杯最佳射手',
    scopeType: AwardScopeType.CLUB,
    category: '国杯一级奖',
    level: '专项奖项',
    competitionCode: 'SPAIN_LEAGUE_CUP',
    sortOrder: 8320,
    discontinued: true,
    externalUrl: 'https://www.besoccer.com/competition/info/copa_de_la_liga_de_espana/1984',
    results: [
      {
        name: '1984',
        clubUid: '1687',
        placement: '最佳射手',
        score: 1,
        remark:
          '马德里竞技，6球，该届最佳射手。仅作最佳射手统计，不捏造实物金靴；沿用赛事1984届次。'
      }
    ]
  },
  {
    code: 'SPAIN_COPA_DEL_REY_TOP_SCORER',
    name: '西班牙国王杯最佳射手',
    englishName: 'Copa del Rey Top Scorer',
    shortName: '国王杯最佳射手',
    scopeType: AwardScopeType.CLUB,
    category: '国杯一级奖',
    level: '专项奖项',
    competitionCode: 'SPAIN_COPA_DEL_REY',
    sortOrder: 7420,
    externalUrl: 'https://www.besoccer.com/competition/rankings/copa_del_rey/1987/top-scorers',
    results: [
      {
        name: '1986-87',
        clubUid: '1736',
        placement: '最佳射手',
        score: 1,
        remark: '皇家马德里，6球，与拉斯帕尔马斯的Narciso并列最佳射手，均为第一名，共享不折半。'
      }
    ]
  },
  {
    code: 'SPAIN_DON_BALON_BEST_FOREIGN_PLAYER',
    name: 'Don Balón最佳外籍球员',
    englishName: 'Don Balón Best Foreign Player',
    shortName: 'Don Balón最佳外籍球员',
    scopeType: AwardScopeType.LEAGUE,
    category: null,
    level: '综合奖项',
    competitionCode: 'SPAIN_LA_LIGA',
    sortOrder: 7510,
    externalUrl: spain,
    discontinued: true,
    results: ['1986-87', '1989-90'].map((name) => ({
      name,
      clubUid: '1736',
      placement: '最佳外籍球员',
      score: 0,
      remark:
        '皇家马德里，《Don Balón》杂志评选，仅外籍球员参评；不是西甲全体最佳球员。按用户确认仅展示，不计分。'
    }))
  },
  {
    code: 'MEXICO_LIGA_MX_BEST_WINGER',
    name: '墨西哥超级联赛最佳边锋',
    englishName: 'Mexican League Best Winger (Citlalli)',
    shortName: '墨超最佳边锋',
    scopeType: AwardScopeType.LEAGUE,
    category: null,
    level: '专项奖项',
    competitionCode: 'MEXICO_LIGA_MX',
    sortOrder: 7520,
    externalUrl: mexico,
    discontinued: true,
    results: ['1977-78', '1978-79'].map((name) => ({
      name,
      clubUid: '1260',
      placement: '最佳边锋',
      score: 0,
      remark:
        '墨西哥美洲狮，Citlalli奖Winger分支；与Forward不同，不当作全体最佳球员或完整最佳阵容。按用户确认仅展示，不计分。'
    }))
  },
  {
    code: 'SPAIN_MUNDO_DEPORTIVO_LA_LIGA_TEAM_OF_THE_YEAR',
    name: '《世界体育报》西甲赛季最佳阵容',
    englishName: 'Mundo Deportivo La Liga Team of the Year',
    shortName: '《世界体育报》西甲最佳阵容',
    scopeType: AwardScopeType.LEAGUE,
    category: null,
    level: '阵容奖项',
    competitionCode: 'SPAIN_LA_LIGA',
    sortOrder: 7220,
    externalUrl: playerAwards,
    results: mundoDeportivoEditions.map(([name, externalUrl]) => ({
      name,
      clubUid: name === '1984-85' ? '1687' : '1736',
      placement: '入选',
      rank: null,
      score: 0,
      externalUrl,
      remark:
        `《世界体育报》媒体选阵，非西甲官方最佳阵容；据球员百科荣誉表所列${Number(name.slice(0, 4)) + 1}年度映射至该赛季。` +
        `本次依据二手资料录入，仅展示、不计分；原刊链接来自百科引用，扫描正文受站点验证限制，尚未逐页复核，不填写未核实的位置或票数。二手资料：${playerAwards}`
    }))
  },
  {
    code: 'WORLD_SOCCER_WORLD_XI',
    name: '《世界足球》年度最佳阵容',
    englishName: 'World Soccer World XI (Eric Batty)',
    shortName: '《世界足球》年度最佳阵容',
    scopeType: AwardScopeType.WORLD,
    category: null,
    level: '阵容奖项',
    sortOrder: 2110,
    externalUrl: worldXi,
    existingOnly: true,
    results: [
      {
        name: '1987年',
        clubUid: '1736',
        placement: '入选',
        rank: null,
        score: 0,
        remark:
          '皇家马德里，前锋；Eric Batty个人选阵，非FIFPRO或官方年度最佳阵容。复用库内奖项，仅展示、不计分。'
      }
    ]
  }
];
const expectedCount = seeds.reduce((total, seed) => total + seed.results.length, 0);

async function main() {
  const expectedScores = new Map<string, { name: string; period: string; score: number }>();
  const playerId = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({
        where: { uid: '5660995' },
        include: { careers: true }
      });
      assert.equal(players.length, 1, '球员UID必须唯一');
      const player = players[0];
      assert.equal(player.chineseName, '乌戈·桑切斯');
      const protectedBefore = {
        player,
        trophies: await tx.playerTeamHonor.findMany({
          where: { playerId: player.id },
          orderBy: { id: 'asc' }
        }),
        achievements: await tx.playerHonor.findMany({
          where: { playerId: player.id },
          orderBy: { id: 'asc' }
        })
      };
      const definition = DEFAULT_AWARD_RULES.find((rule) => rule.code === scorerRuleCode);
      assert.ok(definition);
      const ruleData = {
        ...definition,
        rank: definition.rank ?? null,
        placement: definition.placement ?? null
      };
      const rule = await tx.awardRule.findUnique({ where: { code: scorerRuleCode } });
      if (rule) {
        for (const key of [
          'scopeType',
          'category',
          'rank',
          'baseScore',
          'coefficient',
          'topAward',
          'enabled'
        ] as const)
          assert.equal(rule[key], ruleData[key], `计分规则冲突：${key}`);
      } else if (verifyOnly) assert.fail('欧洲金靴规则未录入');
      else if (!validateOnly) await tx.awardRule.create({ data: ruleData });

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
          assert.equal(award.category, seed.category, '保留现有奖项，分类冲突时停止');
          assert.equal(award.competitionId, competition?.id ?? null);
          assert.equal(award.confederationId, confederation?.id ?? null);
        } else {
          assert.ok(!seed.existingOnly, '必须复用现有世界足球阵容奖');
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
                confederationId: confederation?.id,
                externalUrl: seed.externalUrl,
                sortOrder: seed.sortOrder,
                lifecycleStatus: seed.discontinued
                  ? LifecycleStatus.DISCONTINUED
                  : LifecycleStatus.CURRENT,
                dataComplete: false,
                dataUpdatedAt: new Date('2026-12-04T00:00:00Z'),
                dataRemark: '仅补入乌戈·桑切斯记录，证据及核查范围见获奖备注，未补齐历年获奖者。',
                description: seed.results[0].remark
              }
            });
        }
        for (const result of seed.results) {
          assert.ok(Boolean(result.clubUid) !== Boolean(result.countryUid), '必须指定唯一球队类型');
          const teams = result.clubUid
            ? await tx.club.findMany({ where: { uid: result.clubUid } })
            : await tx.country.findMany({ where: { uid: result.countryUid } });
          assert.equal(teams.length, 1, '球队UID必须唯一');
          const team = teams[0];
          const editions = competition
            ? await tx.competitionEdition.findMany({
                where: { competitionId: competition.id, name: result.name }
              })
            : [];
          if (competition)
            assert.equal(editions.length, 1, `${seed.code}/${result.name}赛事届次必须唯一`);
          const competitionEdition = editions[0];
          const year =
            competitionEdition?.year ??
            Number(result.name.match(/\d{4}$/)?.[0] ?? result.name.slice(0, 4));
          const endYear = result.name.includes('-')
            ? Number(result.name.slice(0, 2) + result.name.slice(-2))
            : year;
          assert.ok(
            player.careers.some(
              (c) =>
                (result.clubUid ? c.clubId === team.id : c.countryId === team.id) &&
                (c.startYear ?? 9999) <= endYear &&
                (c.endYear ?? 0) >= endYear
            ),
            '必须匹配已有球队经历'
          );
          const url = result.externalUrl ?? seed.externalUrl;
          const editionData = {
            competitionEditionId: competitionEdition?.id ?? null,
            name: result.name,
            season: competitionEdition?.season ?? (result.name.includes('-') ? result.name : null),
            year: competitionEdition?.year ?? endYear,
            externalUrl: url
          };
          let edition = award
            ? await tx.awardEdition.findUnique({
                where: { awardId_name: { awardId: award.id, name: result.name } }
              })
            : null;
          if (edition) {
            assert.equal(
              edition.competitionEditionId,
              editionData.competitionEditionId,
              '届次关联冲突时停止'
            );
          } else if (verifyOnly) assert.fail(`${seed.code}/${result.name}奖项届次未录入`);
          else if (!validateOnly) {
            assert.ok(award);
            edition = await tx.awardEdition.create({ data: { awardId: award.id, ...editionData } });
          }
          const data = {
            rank: result.rank === undefined ? 1 : result.rank,
            placement: result.placement
          };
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
            assert.equal(recipient.clubId, null, '个人奖项不能同时关联球队获奖主体');
            for (const key of ['rank', 'placement'] as const)
              assert.equal(recipient[key], data[key], '保留人工记录，冲突时停止');
          } else if (verifyOnly) assert.fail(`${seed.code}/${result.name}球员获奖未录入`);
          else if (!validateOnly) {
            assert.ok(edition);
            const saved = await tx.awardRecipient.create({
              data: {
                editionId: edition.id,
                playerId: player.id,
                targetType: 'PLAYER',
                ...data,
                externalUrl: url,
                remark: `${team.name}；${result.remark} 来源：${url}`
              }
            });
            expectedScores.set(saved.id, {
              name: seed.shortName,
              period: result.name,
              score: result.score
            });
            created++;
          }
          if (recipient)
            expectedScores.set(recipient.id, {
              name: seed.shortName,
              period: result.name,
              score: result.score
            });
          console.log(`${seed.name} ${result.name} ${team.name} ${result.score}分`);
        }
      }
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: player.id }, include: { careers: true } }),
        protectedBefore.player
      );
      assert.deepEqual(
        await tx.playerTeamHonor.findMany({
          where: { playerId: player.id },
          orderBy: { id: 'asc' }
        }),
        protectedBefore.trophies
      );
      assert.deepEqual(
        await tx.playerHonor.findMany({ where: { playerId: player.id }, orderBy: { id: 'asc' } }),
        protectedBefore.achievements
      );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}完成：目标${expectedCount}条，新增${created}条。`
      );
      return player.id;
    },
    { timeout: 20000 }
  );

  if (validateOnly) return;
  assert.equal(expectedScores.size, expectedCount);
  const summary = await new PlayersService(prisma).findHonorSummary({ keyword: '5660995' });
  assert.equal(summary.items.length, 1);
  const row = summary.items[0];
  const details = Object.values(row.scoreDetails).flat();
  for (const [id, { name, period, score }] of expectedScores) {
    const actual = details.find(
      (detail) => detail.competitionName === name && detail.label === period.replace(/年$/, '')
    );
    if (score) {
      assert.ok(actual, `缺少计分明细：${id}`);
      assert.equal(actual.score, score);
    } else assert.ok(!actual || actual.score === 0, '仅展示奖项不得计分');
  }
  assert.equal(row.personalAwardScore, 19.15);
  assert.equal(row.awardCount, expectedCount);
  assert.equal(row.teamHonorScore, 114.05);
  assert.equal(row.totalScore, Math.round((133.2 + row.achievementScore) * 100) / 100);
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.personalHonors.filter((h) => h.isScoring).length, 11);
  if (!verifyOnly) {
    const current = await prisma.player.findUniqueOrThrow({ where: { id: playerId } });
    if (
      current.awardCount !== expectedCount ||
      current.topAwardCount !== 0 ||
      current.honorScore !== row.awardScore
    ) {
      // Stored honorScore follows the existing award-plus-achievement cache; total includes trophies at read time.
      await prisma.player.update({
        where: { id: playerId },
        data: { awardCount: expectedCount, topAwardCount: 0, honorScore: row.awardScore }
      });
    }
  }
  const savedPlayer = await prisma.player.findUniqueOrThrow({ where: { id: playerId } });
  assert.equal(savedPlayer.awardCount, expectedCount);
  assert.equal(savedPlayer.honorScore, row.awardScore);
  console.log(
    `演算回读通过：${expectedCount}条奖项，11条计分、${expectedCount - 11}条仅展示；奖项19.15分，成就${row.achievementScore}分，奖杯114.05分，总分${row.totalScore}，PA ${detail.pa}。`
  );
}

void runSeed(prisma, main);
