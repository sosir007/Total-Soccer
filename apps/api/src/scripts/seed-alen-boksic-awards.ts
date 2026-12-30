import assert from 'node:assert/strict';
import { AwardScopeType as Scope, AwardTargetType, type Prisma } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbm00aiknm1pnf729y4';
const uid = '8075';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const scorerCode = 'FRANCE_LIGUE_1_TOP_SCORER';
const countryCode = 'CROATIA_FOOTBALLER_OF_THE_YEAR_VECERNJI_LIST';
const sources = {
  scorer: 'https://en.wikipedia.org/wiki/List_of_Ligue_1_top_scorers',
  country: 'https://www.rsssf.org/miscellaneous/vecernjipoy.html',
  onze: 'https://www.rsssf.org/miscellaneous/onze-awards.html',
  ballon: 'https://www.rsssf.org/miscellaneous/europa-poy93.html',
  boro: 'https://backpagefootball.com/alen-boksic-boro-hero/47145/'
};
type Seed = {
  code: string;
  scope: Scope;
  category: string;
  year: number;
  season: string | null;
  rank: number | null;
  placement: string;
  source: string;
  remark: string;
};
const seeds: Seed[] = [
  {
    code: scorerCode,
    scope: Scope.LEAGUE,
    category: '国联二级专项奖',
    year: 1993,
    season: '1992-93',
    rank: null,
    placement: '最佳射手',
    source: sources.scorer,
    remark:
      '用户确认录入。马赛，1992-93法甲23球、射手榜第一，37场；冠军撤销不影响个人金靴。现行基础2分乘法国系数0.85，计1.70分。'
  },
  ...(
    [
      [1993, 1, '第一名', '获奖名单列Alen Boksic；自然年跨马赛和拉齐奥经历，不强行绑定法甲届次'],
      [2000, 3, '第三名', '完整票表列第三、58票分，球队为Lazio、Middlesbrough'],
      [2001, 2, '第二名', '完整票表列第二、73票分，球队为Middlesbrough']
    ] as const
  ).map(([year, rank, placement, evidence]) => ({
    code: countryCode,
    scope: Scope.COUNTRY,
    category: '国家一级综合奖',
    year,
    season: null,
    rank,
    placement,
    source: sources.country,
    remark: `用户确认录入。Večernji list克罗地亚足球先生，评克罗地亚籍球员，包含海外效力者，不是克罗地亚联赛最佳球员；按国家一级综合奖及实际排名计分，不乘联赛系数。${evidence}。票分仅是评选结果，不作为项目荣誉积分；1999第五名不补录。`
  })),
  {
    code: 'ONZE_DOR',
    scope: Scope.CONFEDERATION,
    category: '洲际一级综合奖',
    year: 1993,
    season: null,
    rank: 2,
    placement: '银奖',
    source: sources.onze,
    remark:
      '用户确认录入。1993 Onze d’Argent银奖，年度评选第二名，巴乔金奖、博克希奇银奖、罗马里奥铜奖；不是France Football金球奖第二名。沿用既有规则计2分，与同年Onze阵容只取最高项，两条记录都保留。'
  },
  {
    code: 'ONZE_TEAM_OF_THE_YEAR',
    scope: Scope.MEDIA,
    category: '附加分',
    year: 1993,
    season: null,
    rank: null,
    placement: '入选',
    source: sources.onze,
    remark:
      '用户确认录入。1993 Onze de Onze年度最佳阵容前锋，与罗马里奥共同入选锋线；不是欧足联官方阵容。复用既有媒体白名单及Onze组合规则，同年银奖2分高于阵容1分，本条组合后0分展示，不修改奖项本体或全局规则。'
  }
];
const achievements = [
  {
    name: '金球奖第四名',
    season: '1993',
    score: 0,
    isScoring: false,
    sortOrder: 10,
    externalUrl: sources.ballon,
    remark:
      '用户确认仅展示、不计分。RSSSF完整票表列1993 France Football金球奖第四名、29票分，俱乐部Lazio Roma；结果刊于France Football第2490期（1993-12-28）。不按前三名计分，不建立可能误匹配默认获奖规则的AwardRecipient，不另建同义欧洲足球先生第四名。'
  },
  {
    name: '米德尔斯堡球迷年度最佳球员',
    season: '2000-01',
    score: 0,
    isScoring: false,
    sortOrder: 20,
    externalUrl: sources.boro,
    remark:
      '用户明确确认作为0分成就展示。Middlesbrough Supporters’ club player of the year，2000-01首季12球后获球迷年度最佳；人物荣誉表及2012-08-15独立媒体回顾交叉支持，尚未取得颁奖方当年原始公告。不写成英超最佳球员、PFA或FWA奖，不再建立重复AwardRecipient。人物页：https://en.wikipedia.org/wiki/Alen_Bok%C5%A1i%C4%87#Honours'
  },
  {
    name: '克罗地亚晨星勋章（弗拉尼奥·布恰尔像）',
    season: '1995',
    score: 0,
    isScoring: false,
    sortOrder: 30,
    externalUrl: 'https://narodne-novine.nn.hr/clanci/sluzbeni/1995_07_46_926.html',
    remark:
      '2026-12-24用户确认录入，仅展示不计分。克罗地亚国家公报NN 46/1995第926号决定，以体育方面的特殊功绩授予Red Danice hrvatske s likom Franje Bučara，名单第14位原文拼作Alen Bokšič。决定日期1995-05-28，公报刊登日期1995-07-07，不将刊登日当作实际授勋仪式日。国家勋章，不作为足球年度奖项或竞技成就计分。'
  },
  {
    name: '克罗地亚三叶勋章',
    season: '1998',
    score: 0,
    isScoring: false,
    sortOrder: 40,
    externalUrl: 'https://narodne-novine.nn.hr/clanci/sluzbeni/1998_07_96_1329.html',
    remark:
      '2026-12-24用户确认录入，仅展示不计分。克罗地亚国家公报NN 96/1998第1329号决定，Red hrvatskog trolista获授名单第14位明确为ALEN BOKŠIĆ。决定日期1998-07-12，公报刊登日期1998-07-15；HRT同日授勋新闻亦明确列名。本人因伤未入1998世界杯最终参赛名单，国家受勋不等于世界杯季军资格，不新增世界杯奖杯或重复计分。HRT：https://web.archive.org/web/20161108054336/http://www.hrt.hr/arhiv/98/07/12/h2_hrv.html'
  },
  {
    name: '《Football Italia》意甲历史50大外援第32名',
    season: '2010',
    score: 0,
    isScoring: false,
    sortOrder: 50,
    externalUrl:
      'https://web.archive.org/web/20160303222435/http://www.jutarnji.hr/alen-boksic-medu-najboljim-strancima-u-povijesti-serie-a---bio-je-cudoviste-u-napadu-/892741/',
    remark:
      '2026-12-24用户确认录入，仅展示不计分。Jutarnji list于2010-10-05刊载Totalsport同期报道，明确转述Football Italia意甲历史外援50人评选，并在当时已公布的第50至31名名单中列32. Alen Bokšić。已读取该同期报道及名单，未取得Football Italia原始完整50人榜和投票程序；2016是网页存档年份，不是评选年份。不称世界历史第32、意甲官方奖或IFFHS排名。'
  },
  {
    name: '入选IFFHS克罗地亚历史最佳阵容B队',
    season: '2021',
    score: 0,
    isScoring: false,
    sortOrder: 60,
    externalUrl:
      'https://www.facebook.com/IFFHSMEDIA/posts/iffhs-mens-all-time-croatia-dream-team-51-iffhs-all-time-dream-teams-today-croat/4374139599301141/',
    remark:
      '2026-12-24用户确认录入，仅展示不计分。IFFHS官方账号2021-09-19发布IFFHS MEN’S ALL TIME CROATIA DREAM TEAM - 51，明确在SUBSTITUTES - Team B列RW Alen Bokšić。属于国家历史第二阵容、右边锋，不写成第一阵容、世界或洲际历史最佳阵容，不按年度媒体附加奖计分。已读取官方发布全文，帖子所引旧官网https://www.iffhs.com/posts/1324本轮为404，保留可读的官方账号原帖作为来源。'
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
  assert.equal(before.uid, uid);
  assert.equal(before.chineseName, '阿伦·博克希奇');
  assert.equal(before.englishName, 'Alen Bokšić');
  assert.equal(before.teamHonors.length, 15);
  assert.ok(
    before.honors.every((row) => achievements.some((seed) => row.name === seed.name)),
    '发现清单外成就，停止以避免重复维护'
  );
  const result = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '预检后球员资料发生变化，停止覆盖'
      );
      const rules = await tx.awardRule.findMany({ orderBy: { id: 'asc' } });
      for (const [code, score] of [
        ['LEAGUE_TOP_LEVEL_2_SPECIALTY_RANK_1', 2],
        ['COUNTRY_ANNUAL_LEVEL_1_OVERALL_RANK_1', 2],
        ['COUNTRY_ANNUAL_LEVEL_1_OVERALL_RANK_2', 1],
        ['COUNTRY_ANNUAL_LEVEL_1_OVERALL_RANK_3', 0.6],
        ['CONFEDERATION_ANNUAL_LEVEL_1_OVERALL_RANK_2', 2],
        ['MEDIA_EXTRA_WHITELIST_SELECTED', 1]
      ] as const) {
        const rule = rules.find((row) => row.code === code);
        assert.ok(rule?.enabled && !rule.topAward, code);
        assert.equal(rule.baseScore * rule.coefficient, score, code);
      }
      const competition = await tx.competition.findUniqueOrThrow({
        where: { code: 'FRANCE_LIGUE_1' }
      });
      const france = await tx.country.findFirstOrThrow({ where: { uid: '769', name: '法国' } });
      const croatia = await tx.country.findFirstOrThrow({
        where: { uid: '761', name: '克罗地亚' }
      });
      const confederations = await tx.confederation.findMany({ where: { code: 'UEFA' } });
      assert.equal(confederations.length, 1, 'UEFA洲足联必须唯一');
      const uefa = confederations[0];
      assert.equal(competition.countryId, france.id);
      const leagueRule = await tx.honorRule.findUniqueOrThrow({
        where: { code: 'CLUB_DOMESTIC_LEVEL_1_LEAGUE' },
        include: { coefficients: true }
      });
      assert.equal(
        leagueRule.coefficients.find((row) => row.countryId === france.id)?.coefficient,
        0.85
      );
      const competitionEditions = await tx.competitionEdition.findMany({
        where: { competitionId: competition.id, season: '1992-93' }
      });
      assert.equal(competitionEditions.length, 1, '1992-93法甲届次必须唯一');
      const leagueEdition = competitionEditions[0];
      assert.equal(leagueEdition.year, 1993);

      const newAwards: Prisma.AwardUncheckedCreateInput[] = [
        {
          code: scorerCode,
          name: '法国足球甲级联赛最佳射手',
          englishName: 'Ligue 1 Top Scorer',
          shortName: '法甲最佳射手',
          targetType: AwardTargetType.PLAYER,
          scopeType: Scope.LEAGUE,
          category: '国联二级专项奖',
          level: '专项奖项',
          competitionId: competition.id,
          countryId: null,
          confederationId: null,
          externalUrl: sources.scorer,
          enabled: true,
          sortOrder: 7250,
          dataComplete: false,
          dataRemark: '仅补入博克希奇1992-93赛季，不表示历届最佳射手名单完整。',
          description:
            '法国顶级联赛历届最佳射手，覆盖Division 1及Ligue 1名称；关联实际赛事赛季，按国联二级专项奖及赛事系数计分。冠军被撤销不自动撤销个人最佳射手；并列第一可共同获奖，不补造射手榜第二第三奖。'
        },
        {
          code: countryCode,
          name: '克罗地亚足球先生',
          englishName: 'Croatian Footballer of the Year (Večernji list)',
          shortName: '克罗地亚足球先生',
          targetType: AwardTargetType.PLAYER,
          scopeType: Scope.COUNTRY,
          category: '国家一级综合奖',
          level: '综合奖项',
          countryId: croatia.id,
          competitionId: null,
          confederationId: null,
          externalUrl: sources.country,
          enabled: true,
          sortOrder: 8140,
          dataComplete: false,
          dataRemark:
            '仅补入博克希奇1993第一、2000第三、2001第二，不表示各届候选或历年获奖者已补齐。',
          description:
            'Večernji list自1991年起评选年度最佳克罗地亚籍球员，包含海外效力者；不是克罗地亚联赛最佳球员，也不与其他主办方年度评选合并。按国家一级综合奖及实际排名计分，不套联赛质量系数；1972-1990南斯拉夫时期名单不在本次新建范围。'
        }
      ];
      const awardsBefore = await tx.award.findMany({ orderBy: { id: 'asc' } });
      const targetCodes = [...new Set(seeds.map((seed) => seed.code))];
      const editionsBefore = await tx.awardEdition.findMany({
        where: { award: { code: { in: targetCodes } } },
        orderBy: { id: 'asc' }
      });
      const recipientsBefore = await tx.awardRecipient.findMany({
        where: { edition: { award: { code: { in: targetCodes } } } },
        orderBy: { id: 'asc' }
      });
      const awards = new Map(awardsBefore.map((award) => [award.code, award]));
      const created = { awards: 0, editions: 0, recipients: 0, achievements: 0 };
      for (const data of newAwards) {
        const aliases = awardsBefore.filter(
          (row) =>
            row.code !== data.code &&
            (row.name === data.name ||
              row.englishName === data.englishName ||
              row.shortName === data.shortName ||
              (data.code === scorerCode && /法[国甲].*(最佳射手|金靴)/.test(row.name)) ||
              (data.code === countryCode && /克罗地亚.*(足球先生|年度最佳球员)/.test(row.name)))
        );
        assert.equal(
          aliases.length,
          0,
          `发现同义奖项：${JSON.stringify(aliases.map((row) => row.code))}`
        );
        let award = awards.get(data.code);
        if (!award && verifyOnly) assert.fail(`${data.code}本体未录入`);
        if (!award && !validateOnly) {
          award = await tx.award.create({ data });
          awards.set(award.code, award);
          created.awards += 1;
        }
        if (award)
          for (const key of [
            'name',
            'englishName',
            'shortName',
            'scopeType',
            'category',
            'level',
            'competitionId',
            'countryId',
            'confederationId',
            'targetType',
            'enabled'
          ] as const)
            assert.equal(award[key], data[key], `${data.code}不覆盖既有不同本体：${key}`);
      }

      const targetIds: string[] = [];
      for (const seed of seeds) {
        const label = `${seed.code}/${seed.year}`;
        const award = awards.get(seed.code);
        if (!award) {
          assert.ok(validateOnly && newAwards.some((data) => data.code === seed.code), label);
          continue;
        }
        assert.equal(award.targetType, AwardTargetType.PLAYER, label);
        assert.equal(award.scopeType, seed.scope, label);
        assert.equal(award.category, seed.category, label);
        assert.ok(award.enabled, label);
        assert.equal(award.countryId, seed.scope === Scope.COUNTRY ? croatia.id : null, label);
        assert.equal(award.competitionId, seed.code === scorerCode ? competition.id : null, label);
        assert.equal(award.confederationId, seed.code === 'ONZE_DOR' ? uefa.id : null, label);
        const competitionEditionId = seed.code === scorerCode ? leagueEdition.id : null;
        const name = seed.season ?? `${seed.year}年`;
        const matches = editionsBefore.filter(
          (row) => row.awardId === award.id && (row.year === seed.year || row.name === name)
        );
        assert.ok(matches.length <= 1, `${label}届次不得重复`);
        let edition = matches[0];
        if (!edition && verifyOnly) assert.fail(`${label}届次未录入`);
        if (!edition && !validateOnly) {
          edition = await tx.awardEdition.create({
            data: {
              awardId: award.id,
              name,
              year: seed.year,
              season: seed.season,
              competitionEditionId,
              externalUrl: seed.source
            }
          });
          created.editions += 1;
        }
        if (!edition) continue;
        assert.equal(edition.year, seed.year, label);
        assert.equal(edition.season, seed.season, label);
        assert.equal(edition.month, null, label);
        assert.equal(edition.competitionEditionId, competitionEditionId, label);
        const data = {
          playerId,
          editionId: edition.id,
          targetType: AwardTargetType.PLAYER,
          rank: seed.rank,
          placement: seed.placement,
          externalUrl: seed.source,
          remark: seed.remark
        };
        let recipient = before.awardRecipients.find((row) => row.editionId === edition.id);
        if (!recipient && verifyOnly) assert.fail(`${label}本人记录缺失`);
        if (!recipient && !validateOnly) {
          recipient = await tx.awardRecipient.create({ data });
          created.recipients += 1;
        }
        if (recipient) {
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(recipient[key], data[key], `${label}保留人工修改并停止：${key}`);
          assert.equal(recipient.countryId, null, label);
          assert.equal(recipient.clubId, null, label);
          targetIds.push(recipient.id);
        }
      }
      assert.ok(
        before.awardRecipients.every((row) => targetIds.includes(row.id)),
        '发现清单外奖项，停止核对'
      );
      for (const data of achievements) {
        const matches = before.honors.filter((row) => row.name === data.name);
        assert.ok(matches.length <= 1, `${data.name}不得重复`);
        if (matches[0]) {
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(matches[0][key], data[key], `${data.name}保留人工修改并停止：${key}`);
        } else if (verifyOnly) assert.fail(`${data.name}未录入`);
        else if (!validateOnly) {
          await tx.playerHonor.create({ data: { playerId, ...data } });
          created.achievements += 1;
        }
      }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual(
        { ...after, awardRecipients: before.awardRecipients, honors: before.honors },
        before,
        '只增加确认的奖项及成就'
      );
      assert.equal(
        after.awardRecipients.length,
        before.awardRecipients.length + created.recipients
      );
      assert.equal(after.honors.length, before.honors.length + created.achievements);
      for (const row of awardsBefore)
        assert.deepEqual(await tx.award.findUniqueOrThrow({ where: { id: row.id } }), row);
      for (const row of editionsBefore)
        assert.deepEqual(await tx.awardEdition.findUniqueOrThrow({ where: { id: row.id } }), row);
      for (const row of recipientsBefore)
        assert.deepEqual(await tx.awardRecipient.findUniqueOrThrow({ where: { id: row.id } }), row);
      assert.deepEqual(await tx.awardRule.findMany({ orderBy: { id: 'asc' } }), rules);
      assert.deepEqual(
        await tx.competitionEdition.findUniqueOrThrow({ where: { id: leagueEdition.id } }),
        leagueEdition
      );
      if (validateOnly) return { created, summary: null };

      assert.equal(targetIds.length, 6);
      assert.equal(after.awardRecipients.length, 6);
      assert.equal(after.honors.length, achievements.length);
      const service = new PlayersService(tx as unknown as PrismaService);
      const summary = (await service.findHonorSummary({ keyword: uid })).items.find(
        (row) => row.id === playerId
      );
      assert.ok(summary);
      assert.equal(summary.awardCount, 6);
      assert.equal(summary.personalAwardScore, 7.3);
      assert.equal(summary.achievementScore, 0);
      assert.equal(summary.achievementCount, 0);
      assert.equal(summary.teamHonorCount, 15);
      assert.equal(summary.teamHonorScore, 71.45);
      assert.equal(summary.totalScore, 78.75);
      const details = Object.values(summary.scoreDetails).flat();
      const onzeScores = details.filter((row) => /Onze/i.test(row.competitionName ?? ''));
      assert.equal(onzeScores.length, 2);
      assert.deepEqual(
        onzeScores.map((row) => row.score).sort((a, b) => a - b),
        [0, 2]
      );
      const cache = { awardCount: 6, topAwardCount: 0, honorScore: summary.totalScore };
      if (
        !verifyOnly &&
        Object.entries(cache).some(([key, value]) => after[key as keyof typeof cache] !== value)
      )
        await tx.player.update({ where: { id: playerId }, data: cache });
      const saved = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual(
        {
          ...saved,
          awardRecipients: before.awardRecipients,
          honors: before.honors,
          updatedAt: before.updatedAt
        },
        { ...before, ...cache },
        '仅新增确认荣誉并更新统计缓存，PA、评定、经历、团队奖杯及其他资料不变'
      );
      return { created, summary };
    },
    { timeout: 30000 }
  );
  if (!validateOnly) {
    const service = new PlayersService(prisma);
    const detail = await service.findOne(playerId);
    const list = (await service.findHonorListSummary({ keyword: uid })).items.find(
      (row) => row.id === playerId
    );
    assert.ok(list);
    assert.equal(detail.honorScore, 78.75);
    assert.equal(list.totalScore, 78.75);
    assert.equal(list.awardScore, 7.3);
    assert.equal(detail.pa, before.pa);
    assert.equal(detail.teamHonors.length, 15);
    assert.equal(detail.personalHonors.length, 6);
    assert.equal(detail.honors.length, achievements.length);
    for (const data of achievements) {
      const saved = detail.honors.find((row) => row.name === data.name);
      assert.ok(saved);
      assert.equal(saved.score, 0);
      assert.equal(saved.isScoring, false);
      assert.ok(!JSON.stringify(list.cells).includes(data.name), '0分成就不进入计分荣誉列表');
    }
    assert.ok(!JSON.stringify(detail.personalHonors).includes('最佳外籍球员'));
  }
  console.log(
    JSON.stringify(
      {
        mode: validateOnly ? '预检' : verifyOnly ? '回读' : '录入',
        created: result.created,
        target: { awards: 6, displayOnlyAchievements: achievements.length },
        ...(result.summary
          ? {
              personalAwardScore: result.summary.personalAwardScore,
              achievementScore: result.summary.achievementScore,
              teamHonorScore: result.summary.teamHonorScore,
              totalScore: result.summary.totalScore
            }
          : {}),
        pa: before.pa
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
