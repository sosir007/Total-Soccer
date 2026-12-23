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
const playerId = 'cmqf03hbo00akknm1gyccxi3u';
const keyword = '41048766';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const om = 'https://om1899.com/joueurs.php?id=1100';
const seeds = [
  ...['1989-90', '1990-91', '1991-92'].map((period, index) => ({
    uid: '866',
    name: '马赛',
    country: false,
    code: 'FRANCE_LIGUE_1',
    period,
    placement: Placement.CHAMPION,
    evidence: `OM1899个人荣誉明确列本人${1990 + index}法国联赛冠军；逐季联赛${[37, 35, 35][index]}场${[9, 6, 7][index]}球，不仅凭在队年份关联。${om}；https://en.wikipedia.org/wiki/Chris_Waddle#Career_statistics`
  })),
  {
    uid: '728',
    name: '托特纳姆热刺',
    country: false,
    code: 'ENGLAND_FA_CUP',
    period: '1986-87',
    placement: Placement.RUNNER_UP,
    evidence: `个人荣誉明确列项，决赛首发并助攻克莱夫·阿伦首球，加时2-3负考文垂。${om}；https://en.wikipedia.org/wiki/1987_FA_Cup_final`
  },
  {
    uid: '866',
    name: '马赛',
    country: false,
    code: 'UEFA_CHAMPIONS_LEAGUE',
    period: '1990-91',
    placement: Placement.RUNNER_UP,
    evidence: `个人荣誉明确列项，欧洲冠军杯决赛首发8号，0-0后点球负红星；不是国家队欧洲杯，不关联离队后的1992-93冠军。${om}；https://en.wikipedia.org/wiki/1991_European_Cup_final`
  },
  {
    uid: '866',
    name: '马赛',
    country: false,
    code: 'FRANCE_CUP',
    period: '1990-91',
    placement: Placement.RUNNER_UP,
    evidence: `个人荣誉明确列项，1991-06-08决赛首发8号，0-1负摩纳哥。${om}；https://en.wikipedia.org/wiki/1991_Coupe_de_France_final`
  },
  {
    uid: '709',
    name: '谢菲尔德星期三',
    country: false,
    code: 'ENGLAND_FA_CUP',
    period: '1992-93',
    placement: Placement.RUNNER_UP,
    evidence: `个人荣誉明确列项，决赛及重赛均首发；重赛打入扳平球，最终加时1-2负阿森纳。重赛不另算一届荣誉。${om}；https://en.wikipedia.org/wiki/1993_FA_Cup_final`
  },
  {
    uid: '709',
    name: '谢菲尔德星期三',
    country: false,
    code: 'ENGLAND_LEAGUE_CUP',
    period: '1992-93',
    placement: Placement.RUNNER_UP,
    evidence: `个人荣誉明确列项，1993-04-18决赛首发8号，1-2负阿森纳。${om}；https://en.wikipedia.org/wiki/1993_Football_League_Cup_final`
  },
  {
    uid: '688',
    name: '纽卡斯尔联',
    country: false,
    code: 'ENGLAND_SECOND_DIVISION',
    period: '1983-84',
    placement: Placement.THIRD_PLACE,
    evidence:
      '联赛42场18球、全勤，球队最终第三直接升级。用户结合持续参与及最终名次确认；不宣称已核实实物季军奖牌发放，不以少量出场自动判定。https://en.wikipedia.org/wiki/1983%E2%80%9384_Newcastle_United_F.C._season'
  },
  {
    uid: '728',
    name: '托特纳姆热刺',
    country: false,
    code: 'ENGLAND_FIRST_DIVISION',
    period: '1986-87',
    placement: Placement.THIRD_PLACE,
    evidence:
      '热刺官方名人堂报道明确本人为该季第三名阵容成员，联赛39场6球；用户结合官方记载及持续参与确认名次，不宣称实物奖牌发放已核实。https://www.tottenhamhotspur.com/news/1032068/hall-of-fame-special-on-spurs-tv-online；https://en.wikipedia.org/wiki/Chris_Waddle#Career_statistics'
  },
  {
    uid: '765',
    name: '英格兰',
    country: true,
    code: 'FIFA_WORLD_CUP',
    period: '1990',
    placement: Placement.FOURTH_PLACE,
    evidence:
      '世界杯最终正式参赛名单成员，RSSSF逐场表确认本人正赛全部7场出场，包括季军赛1-2负意大利，最终殿军。按国家队大赛最终名单规则，不混为季军。https://www.rsssf.org/miscellaneous/waddle-intl.html'
  }
];
const placements = [
  Placement.CHAMPION,
  Placement.RUNNER_UP,
  Placement.THIRD_PLACE,
  Placement.FOURTH_PLACE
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
  assert.equal(seeds.length, 11);
  assert.deepEqual(
    placements.map((p) => seeds.filter((s) => s.placement === p).length),
    [3, 5, 2, 1]
  );
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, keyword);
  assert.equal(before.englishName, 'Chris Waddle');
  assert.equal(before.chineseName, '克里斯·瓦德尔');
  assert.equal(before.careers.length, 11);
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
                ? { season: seed.period }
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
            : row.careerType === 'CLUB' && row.clubId === standing.clubId
        );
        assert.equal(careers.length, 1, `${label}必须匹配唯一经历`);
        const career = careers[0];
        assert.ok(career.startSeason && career.endSeason);
        assert.ok(
          seed.period >= career.startSeason && seed.period <= career.endSeason,
          `${label}须在已核实赛季内`
        );
        const data = {
          playerId,
          standingId: standing.id,
          careerId: career.id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `用户确认11项奖杯名次（3冠5亚2季1殿），劳斯杯暂不处理，个人奖项及成就另行确认。${seed.evidence}`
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
      assert.equal(new Set(ids).size, 11);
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
      if (!validateOnly) assert.equal(after.teamHonors.length, 11);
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
  assert.equal(detail.teamHonors.length, 11);
  assert.equal(summary.teamHonorCount, 11);
  assert.equal(list.teamHonorCount, 11);
  assert.ok(summary.teamHonorScore > 0);
  assert.equal(list.teamHonorScore, summary.teamHonorScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, before.pa);
  assert.equal(detail.personalHonors.length, before.awardRecipients.length);
  assert.equal(detail.honors.length, before.honors.length);
  assert.deepEqual(
    placements.map((p) => detail.teamHonors.filter((row) => row.standing.placement === p).length),
    [3, 5, 2, 1]
  );
  assert.equal(detail.teamHonors.filter((row) => row.standing.clubId).length, 10);
  assert.equal(detail.teamHonors.filter((row) => row.standing.countryId).length, 1);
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
  assert.equal(breakdown.length, 11);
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
        count: 11,
        champions: 3,
        runnersUp: 5,
        thirdPlaces: 2,
        fourthPlaces: 1,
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
