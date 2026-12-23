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
const playerId = 'cmqf03hbp00amknm1l3lgxvhy';
const keyword = 'Walter Zeman';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const rapid = 'https://rapidarchiv.at/player-detail.php?id=1491';
const intl = 'https://www.rsssf.org/miscellaneous/zeman-intl.html';
const seeds = [
  ...['1945-46', '1947-48', '1950-51', '1951-52', '1953-54', '1955-56', '1956-57', '1959-60'].map(
    (period, index) => ({
      code: 'AUSTRIA_FOOTBALL_CHAMPIONSHIP',
      period,
      country: false,
      placement: Placement.CHAMPION,
      evidence: `快速官方个人档案明确列入本人8次联赛冠军；联赛${[19, 9, 15, 10, 21, 2, 17, 19][index]}场。${period === '1955-56' ? '本季仅2场，但有官方个人冠军归属依据，不以有出场自动归属，也不臆造奖牌门槛。' : ''}${rapid}`
    })
  ),
  {
    code: 'AUSTRIA_CUP',
    period: '1945-46',
    country: false,
    placement: Placement.CHAMPION,
    evidence: `官方个人档案列本人杯赛冠军；本届4场，1946-06-20决赛首发，快速2-1第一维也纳。${rapid}；https://rapidarchiv.at/match-search.php?search=1&team=men&competition=CU&season=1945%2F46&competitive_only=1&competition_detail=%C3%96FB-Cup&player1=1491`
  },
  {
    code: 'MITROPA_CUP',
    period: '1951',
    country: false,
    placement: Placement.CHAMPION,
    evidence: `官方个人档案明确列本人Zentropa Cup冠军；只参加1951-07-03半决赛，首发5-0拉齐奥，未踢决赛；以官方个人归属为依据，不仅凭1次出场自动判定。沿用赛事库1951届，不另造1950-51届。${rapid}；https://rapidarchiv.at/match-search.php?search=1&team=men&competition=MC&season=1950%2F51&competitive_only=1&competition_detail=Zentropa+Cup&player1=1491`
  },
  ...['1946-47', '1948-49', '1949-50', '1957-58', '1958-59'].map((period, index) => ({
    code: 'AUSTRIA_FOOTBALL_CHAMPIONSHIP',
    period,
    country: false,
    placement: Placement.RUNNER_UP,
    evidence: `官方个人逐季表列本季亚军，联赛${[8, 16, 21, 19, 25][index]}场；用户结合持续参与与最终名次确认本项目归属，不宣称已核实实物奖牌发放。${rapid}`
  })),
  {
    code: 'AUSTRIA_CUP',
    period: '1958-59',
    country: false,
    placement: Placement.RUNNER_UP,
    evidence: `本人本届5场，1959-06-24决赛首发，快速0-2维也纳AC（WAC）；用户确认亚军归属。${rapid}；https://rapidarchiv.at/match-search.php?search=1&team=men&competition=CU&season=1958%2F59&competitive_only=1&competition_detail=%C3%96FB-Cup&player1=1491`
  },
  ...['1952-53', '1954-55'].map((period, index) => ({
    code: 'AUSTRIA_FOOTBALL_CHAMPIONSHIP',
    period,
    country: false,
    placement: Placement.THIRD_PLACE,
    evidence: `官方个人逐季表列最终第三，联赛${[18, 12][index]}场；用户结合持续参与及球队最终名次确认，不称实物季军奖牌已核实。${rapid}`
  })),
  {
    code: 'FIFA_WORLD_CUP',
    period: '1954',
    country: true,
    placement: Placement.THIRD_PLACE,
    evidence: `正式参赛阵容成员，本届正赛1场，为对西德的半决赛；按世界杯最终正式名单口径录季军，不因缺席季军赛取消，也不称本届主力门将。${rapid}；${intl}`
  },
  {
    code: 'CENTRAL_EUROPEAN_INTERNATIONAL_CUP',
    period: '1948-53',
    country: true,
    placement: Placement.THIRD_PLACE,
    evidence: `RSSSF逐场记录确认本人参加本届8场中的7场（1948-05-02、1948-10-31、1949-04-03、1949-05-08、1949-05-22、1950-03-19、1950-04-02），奥地利最终第三。不是按效力年份推定，也不套世界杯名单例外。${intl}；https://www.rsssf.org/tablesd/drgero5.html`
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
  assert.equal(seeds.length, 20);
  assert.deepEqual(
    [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE].map(
      (placement) => seeds.filter((seed) => seed.placement === placement).length
    ),
    [10, 6, 4]
  );
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, '41010515');
  assert.equal(before.englishName, keyword);
  assert.equal(before.chineseName, '沃尔特·泽曼');
  assert.equal(before.careers.length, 2);

  const result = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '读取后数据发生变化，停止以免覆盖人工维护'
      );
      const prepared: Array<{
        standing: Prisma.CompetitionStandingGetPayload<{
          include: { edition: { include: { competition: true } } };
        }>;
        data: Prisma.PlayerTeamHonorUncheckedCreateInput;
        existing: (typeof before.teamHonors)[number] | undefined;
      }> = [];

      for (const seed of seeds) {
        const label = `${seed.code}/${seed.period}/${seed.placement}`;
        const standings = await tx.competitionStanding.findMany({
          where: {
            placement: seed.placement,
            ...(seed.country
              ? { country: { uid: '755', name: '奥地利' } }
              : { club: { uid: '155', name: '维也纳快速' } }),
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
        assert.equal(standing.edition.competition.enabled, true);
        assert.equal(standing.edition.competition.includeInStats, true);
        const careers = before.careers.filter((row) =>
          seed.country
            ? row.careerType === 'COUNTRY' &&
              row.countryId === standing.countryId &&
              row.nationalTeamLevel === 'SENIOR'
            : row.careerType === 'CLUB' && row.clubId === standing.clubId
        );
        assert.equal(careers.length, 1, `${label}必须匹配唯一经历`);
        const career = careers[0];
        if (!seed.country && seed.period.includes('-')) {
          assert.ok(career.startSeason && career.endSeason);
          assert.ok(seed.period >= career.startSeason && seed.period <= career.endSeason);
        } else {
          assert.ok(standing.edition.year && career.startYear && career.endYear);
          assert.ok(
            standing.edition.year >= career.startYear && standing.edition.year <= career.endYear
          );
        }
        const data = {
          playerId,
          standingId: standing.id,
          careerId: career.id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `用户确认20项奖杯（10冠6亚4季），1959-60奥地利杯亚军仍待确认、不录；个人媒体奖与成就另行处理。${seed.evidence}`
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
      assert.equal(new Set(ids).size, 20);
      assert.ok(
        before.teamHonors.every((row) => ids.includes(row.standingId)),
        '有清单外荣誉，停止'
      );
      let created = 0;
      if (!validateOnly && !verifyOnly)
        for (const row of prepared)
          if (!row.existing) {
            await tx.playerTeamHonor.create({ data: row.data });
            created += 1;
          }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual({ ...after, teamHonors: before.teamHonors }, before);
      assert.equal(after.teamHonors.length, before.teamHonors.length + created);
      for (const row of before.teamHonors)
        assert.deepEqual(
          after.teamHonors.find((item) => item.id === row.id),
          row
        );
      if (!validateOnly) assert.equal(after.teamHonors.length, 20);
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: { id: { in: ids } },
          include: { edition: { include: { competition: true } } },
          orderBy: { id: 'asc' }
        }),
        prepared.map((row) => row.standing).sort((a, b) => a.id.localeCompare(b.id)),
        '赛事、届次及球队名次必须保持不变'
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
  assert.equal(detail.teamHonors.length, 20);
  assert.equal(summary.teamHonorCount, 20);
  assert.equal(list.teamHonorCount, 20);
  assert.equal(summary.teamHonorScore, 55.45);
  assert.equal(list.teamHonorScore, summary.teamHonorScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, before.pa);
  assert.equal(detail.personalHonors.length, before.awardRecipients.length);
  assert.equal(detail.honors.length, before.honors.length);
  assert.deepEqual(
    [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE].map(
      (placement) => detail.teamHonors.filter((row) => row.standing.placement === placement).length
    ),
    [10, 6, 4]
  );
  assert.equal(detail.teamHonors.filter((row) => row.standing.clubId).length, 18);
  assert.equal(detail.teamHonors.filter((row) => row.standing.countryId).length, 2);
  assert.ok(detail.teamHonors.every((row) => row.careerId && result.ids.includes(row.standingId)));

  await prisma.$transaction(async (tx) => {
    const current = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual(
      { ...current, teamHonors: before.teamHonors },
      before,
      '写缓存前再次校验未发生额外修改'
    );
    if (!verifyOnly && current.honorScore !== summary.totalScore)
      await tx.player.update({ where: { id: playerId }, data: { honorScore: summary.totalScore } });
    const saved = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual(
      { ...saved, teamHonors: before.teamHonors, updatedAt: before.updatedAt },
      { ...before, honorScore: summary.totalScore },
      '只增加确认奖杯和荣誉分缓存；经历、国籍、基础资料、个人奖项、成就及PA全部保留'
    );
  });
  const breakdown = Object.values(summary.scoreDetails).flat();
  assert.equal(breakdown.filter((row) => row.placementLabel).length, 20);
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '录入',
        count: 20,
        champions: 10,
        runnersUp: 6,
        thirdPlaces: 4,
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
