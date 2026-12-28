import assert from 'node:assert/strict';
import {
  CompetitionStandingPlacement as Placement,
  PlayerTeamHonorSourceType,
  PlayerTeamHonorStatus,
  type Prisma
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbv00asknm1wvzlduir';
const keyword = '2018770';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const seeds = [
  {
    uid: '1871',
    name: '加拉塔萨雷',
    code: 'TURKEY_SUPER_LIG',
    period: '1996-97',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1871',
    name: '加拉塔萨雷',
    code: 'TURKEY_SUPER_LIG',
    period: '1997-98',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1871',
    name: '加拉塔萨雷',
    code: 'TURKEY_SUPER_LIG',
    period: '1998-99',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1871',
    name: '加拉塔萨雷',
    code: 'TURKEY_SUPER_LIG',
    period: '1999-00',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1871',
    name: '加拉塔萨雷',
    code: 'TURKEY_CUP',
    period: '1998-99',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1871',
    name: '加拉塔萨雷',
    code: 'TURKEY_CUP',
    period: '1999-00',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1871',
    name: '加拉塔萨雷',
    code: 'TURKEY_SUPER_CUP',
    period: '1997',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1871',
    name: '加拉塔萨雷',
    code: 'UEFA_EUROPA_LEAGUE',
    period: '1999-00',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1871',
    name: '加拉塔萨雷',
    code: 'UEFA_SUPER_CUP',
    period: '2000',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1135',
    name: '国际米兰',
    code: 'ITALY_COPPA_ITALIA',
    period: '2004-05',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '688',
    name: '纽卡斯尔联',
    code: 'UEFA_INTERTOTO_CUP',
    period: '2006',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1870',
    name: '费内巴切',
    code: 'TURKEY_SUPER_LIG',
    period: '2010-11',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1870',
    name: '费内巴切',
    code: 'TURKEY_SUPER_LIG',
    period: '2013-14',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1870',
    name: '费内巴切',
    code: 'TURKEY_CUP',
    period: '2011-12',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1870',
    name: '费内巴切',
    code: 'TURKEY_CUP',
    period: '2012-13',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1870',
    name: '费内巴切',
    code: 'TURKEY_SUPER_CUP',
    period: '2009',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1870',
    name: '费内巴切',
    code: 'TURKEY_SUPER_CUP',
    period: '2014',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '1687',
    name: '马德里竞技',
    code: 'UEFA_SUPER_CUP',
    period: '2012',
    placement: 'CHAMPION',
    country: false
  },
  {
    uid: '130343',
    name: '伊斯坦布尔巴萨克赛尔',
    code: 'TURKEY_SUPER_LIG',
    period: '2016-17',
    placement: 'RUNNER_UP',
    country: false
  },
  {
    uid: '130343',
    name: '伊斯坦布尔巴萨克赛尔',
    code: 'TURKEY_SUPER_LIG',
    period: '2018-19',
    placement: 'RUNNER_UP',
    country: false
  },
  {
    uid: '130343',
    name: '伊斯坦布尔巴萨克赛尔',
    code: 'TURKEY_SUPER_LIG',
    period: '2017-18',
    placement: 'THIRD_PLACE',
    country: false
  },
  {
    uid: '130343',
    name: '伊斯坦布尔巴萨克赛尔',
    code: 'TURKEY_CUP',
    period: '2016-17',
    placement: 'RUNNER_UP',
    country: false
  },
  {
    uid: '799',
    name: '土耳其',
    code: 'FIFA_WORLD_CUP',
    period: '2002',
    placement: 'THIRD_PLACE',
    country: true
  },
  {
    uid: '799',
    name: '土耳其',
    code: 'UEFA_EURO',
    period: '2008',
    placement: 'SEMI_FINALIST',
    country: true
  }
]
  .filter((s) => s.code !== 'UEFA_INTERTOTO_CUP')
  .map((s) => ({
    ...s,
    placement: s.placement as Placement,
    evidence:
      '用户确认采用个人荣誉清单关联；少量参赛及单场杯赛原始资格仍有来源缺口，不声称实物奖牌全部核实。2008欧洲杯最终名单成员，仅首战后伤缺；2015-16巴萨克赛尔为第四，不录。https://en.wikipedia.org/wiki/Emre_Bel%C3%B6zo%C4%9Flu#Honours；https://www.aa.com.tr/tr/futbol/turk-futbolundan-emre-belozoglu-gecti/1942881；https://www.inter.it/it/archivio_giocatore/G0721'
  }));

const placements = [
  Placement.CHAMPION,
  Placement.RUNNER_UP,
  Placement.THIRD_PLACE,
  Placement.FOURTH_PLACE,
  Placement.SEMI_FINALIST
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
  assert.equal(seeds.length, 23);
  assert.deepEqual(
    placements.map((p) => seeds.filter((s) => s.placement === p).length),
    [17, 3, 2, 0, 1]
  );
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, keyword);
  assert.equal(before.englishName, 'Emre Belözoğlu');
  assert.equal(before.chineseName, '埃姆雷·贝罗佐格鲁');
  assert.equal(before.careers.length, 9);
  const result = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '读取后资料发生变化，停止以免覆盖人工维护'
      );
      const prepared: Array<{
        standing: Prisma.CompetitionStandingGetPayload<{
          include: { edition: { include: { competition: true } } };
        }>;
        data: Prisma.PlayerTeamHonorUncheckedCreateInput;
        existing: (typeof before.teamHonors)[number] | undefined;
      }> = [];
      for (const seed of seeds) {
        const label = `${seed.name}/${seed.code}/${seed.period}/${seed.placement}`;
        const standings = await tx.competitionStanding.findMany({
          where: {
            placement: seed.placement,
            ...(seed.country
              ? { country: { uid: seed.uid, name: seed.name } }
              : { club: { uid: seed.uid, name: seed.name } }),
            edition: {
              competition: { code: seed.code },
              ...(seed.period.includes('-')
                ? {
                    season: {
                      in: [seed.period, seed.period === '1999-00' ? '1999-2000' : seed.period]
                    }
                  }
                : { year: Number(seed.period) })
            }
          },
          include: { edition: { include: { competition: true } } }
        });
        assert.equal(standings.length, 1, `${label}必须唯一匹配已有名次`);
        const standing = standings[0];
        assert.ok(
          standing.edition.competition.enabled && standing.edition.competition.includeInStats
        );
        const careers = before.careers.filter((row) =>
          seed.country
            ? row.careerType === 'COUNTRY' &&
              row.countryId === standing.countryId &&
              row.nationalTeamLevel === 'SENIOR'
            : row.careerType === 'CLUB' &&
              row.clubId === standing.clubId &&
              Number(seed.period.slice(0, 4)) >= Number(row.startSeason?.slice(0, 4)) &&
              Number(seed.period.slice(0, 4)) <= Number(row.endSeason?.slice(0, 4))
        );
        assert.equal(careers.length, 1, `${label}必须匹配唯一经历`);
        const career = careers[0];
        assert.ok(career.startSeason && career.endSeason);
        assert.ok(
          Number(seed.period.slice(0, 4)) >= Number(career.startSeason.slice(0, 4)) &&
            Number(seed.period.slice(0, 4)) <= Number(career.endSeason.slice(0, 4)),
          `${label}须在已核实赛季内`
        );
        const data = {
          playerId,
          standingId: standing.id,
          careerId: career.id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `用户确认24项（18冠3亚2季1四强），其他待核候选不扩录，个人奖项及成就另行确认。${seed.evidence}`
        };
        const existing = before.teamHonors.filter((row) => row.standingId === standing.id);
        assert.ok(existing.length <= 1, `${label}不得重复关联`);
        if (existing[0])
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(existing[0][key], data[key], `${label}不覆盖人工修改：${key}`);
        if (verifyOnly) assert.ok(existing[0], `${label}尚未录入`);
        prepared.push({ standing, data, existing: existing[0] });
      }
      const ids = prepared.map((row) => row.standing.id);
      assert.equal(new Set(ids).size, 23);
      assert.ok(
        before.teamHonors.every((row) => ids.includes(row.standingId)),
        '发现清单外荣誉，先核对'
      );
      let created = 0;
      if (!validateOnly && !verifyOnly)
        for (const row of prepared)
          if (!row.existing) {
            await tx.playerTeamHonor.create({ data: row.data });
            created += 1;
          }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual({ ...after, teamHonors: before.teamHonors }, before, '仅新增奖杯关联');
      assert.equal(after.teamHonors.length, before.teamHonors.length + created);
      for (const row of before.teamHonors)
        assert.deepEqual(
          after.teamHonors.find((r) => r.id === row.id),
          row
        );
      if (!validateOnly) assert.equal(after.teamHonors.length, 23);
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: { id: { in: ids } },
          include: { edition: { include: { competition: true } } },
          orderBy: { id: 'asc' }
        }),
        prepared.map((r) => r.standing).sort((a, b) => a.id.localeCompare(b.id)),
        '赛事、届次及球队名次保持不变'
      );
      return { created, ids };
    },
    { timeout: 30000 }
  );
  console.log(
    `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${result.created}条。`
  );
  if (validateOnly) return;

  const service = new PlayersService(prisma);
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(detail.teamHonors.length, 23);
  assert.equal(summary.teamHonorCount, 23);
  assert.equal(list.teamHonorCount, 23);
  assert.ok(summary.teamHonorScore > 0);
  assert.equal(list.teamHonorScore, summary.teamHonorScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, before.pa);
  assert.equal(detail.personalHonors.length, before.awardRecipients.length);
  assert.equal(detail.honors.length, before.honors.length);
  assert.deepEqual(
    placements.map((p) => detail.teamHonors.filter((row) => row.standing.placement === p).length),
    [17, 3, 2, 0, 1]
  );
  assert.equal(detail.teamHonors.filter((row) => row.standing.clubId).length, 21);
  assert.equal(detail.teamHonors.filter((row) => row.standing.countryId).length, 2);
  assert.ok(
    detail.teamHonors.every(
      (row) =>
        row.careerId &&
        result.ids.includes(row.standingId) &&
        row.isScoring &&
        row.status === 'CONFIRMED'
    )
  );
  const breakdown = Object.entries(summary.scoreDetails)
    .filter(([key]) => key.endsWith('Trophy'))
    .flatMap(([, rows]) => rows)
    .filter((row) => row.placementLabel);
  assert.equal(breakdown.length, 23);
  assert.ok(breakdown.every((row) => row.score > 0));
  assert.equal(
    Math.round(breakdown.reduce((sum, row) => sum + row.score, 0) * 100) / 100,
    summary.teamHonorScore
  );

  await prisma.$transaction(async (tx) => {
    const current = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual(
      { ...current, teamHonors: before.teamHonors },
      before,
      '写缓存前核对无额外修改'
    );
    if (!verifyOnly && current.honorScore !== summary.totalScore)
      await tx.player.update({ where: { id: playerId }, data: { honorScore: summary.totalScore } });
    const saved = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual(
      { ...saved, teamHonors: before.teamHonors, updatedAt: before.updatedAt },
      { ...before, honorScore: summary.totalScore },
      '只增加确认奖杯和荣誉分缓存，基础资料、经历、PA、奖项及成就不变'
    );
  });
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '录入',
        count: 23,
        champions: 17,
        runnersUp: 3,
        thirdPlaces: 2,
        fourthPlaces: 0,
        teamHonorScore: summary.teamHonorScore,
        totalScore: summary.totalScore,
        pa: detail.pa,
        breakdown: breakdown.map((row) => ({
          competition: row.competitionName,
          period: row.label,
          placement: row.placementLabel,
          score: row.score
        }))
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
