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
const playerId = 'cmqf03hbm00aiknm1pnf729y4';
const uid = '8075';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const wiki = 'https://en.wikipedia.org/wiki/Alen_Bok%C5%A1i%C4%87';
const lazio = 'https://www.laziowiki.org/wiki/Boksic_Alen';
const hajduk = { uid: '433', team: '哈伊杜克斯普利特', careerStartYear: 1987 };
const juventus = { uid: '1139', team: '尤文图斯', careerStartYear: 1996 };
const firstLazio = { uid: '1140', team: '拉齐奥', careerStartYear: 1993 };
const secondLazio = { uid: '1140', team: '拉齐奥', careerStartYear: 1997 };
type Seed = {
  uid: string;
  team: string;
  careerStartYear: number;
  code: string;
  period: string;
  placement: Placement;
  evidence: string;
};

// 用户确认临时清单T01至T15，共8冠4亚3季；H01至H07仍暂缓。
const seeds: Seed[] = [
  {
    ...hajduk,
    code: 'YUGOSLAV_CUP',
    period: '1990-91',
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表列项，1991年决赛打入击败贝尔格莱德红星的制胜球。${wiki}`
  },
  {
    uid: '866',
    team: '马赛',
    careerStartYear: 1992,
    code: 'UEFA_CHAMPIONS_LEAGUE',
    period: '1992-93',
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表列项，本届进6球；被撤销的同季法甲冠军不录入。${wiki}`
  },
  {
    ...juventus,
    code: 'ITALY_SERIE_A',
    period: '1996-97',
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表列项，本季联赛22场3球。${wiki}`
  },
  {
    ...juventus,
    code: 'EUROPEAN_SOUTH_AMERICAN_CUP',
    period: '1996',
    placement: Placement.CHAMPION,
    evidence:
      '个人荣誉表列项，1996-11-26决赛首发；洲际杯、丰田杯及欧洲/南美洲杯只关联同一届次一次。https://en.wikipedia.org/wiki/1996_Intercontinental_Cup'
  },
  {
    ...juventus,
    code: 'UEFA_CHAMPIONS_LEAGUE',
    period: '1996-97',
    placement: Placement.RUNNER_UP,
    evidence:
      '决赛首发并助攻德尔·皮耶罗进球；不关联加盟前1995-96欧冠冠军。https://en.wikipedia.org/wiki/1997_UEFA_Champions_League_final'
  },
  {
    ...secondLazio,
    code: 'ITALY_COPPA_ITALIA',
    period: '1997-98',
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表列项，本届意大利杯6场5球。${wiki}；${lazio}`
  },
  {
    ...secondLazio,
    code: 'UEFA_CUP_WINNERS_CUP',
    period: '1998-99',
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表列项，半决赛客场对莫斯科火车头替补打入关键客场进球；未参加决赛不取消本届多轮参赛归属。${wiki}；https://en.wikipedia.org/wiki/1999_UEFA_Cup_Winners%27_Cup_final`
  },
  {
    ...secondLazio,
    code: 'ITALY_SERIE_A',
    period: '1999-00',
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表列项，本季联赛19场4球。1998-99意甲亚军继续暂缓。${wiki}；${lazio}`
  },
  {
    ...secondLazio,
    code: 'ITALY_COPPA_ITALIA',
    period: '1999-00',
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表列项，本届意大利杯4场3球。${wiki}；${lazio}`
  },
  ...['1988-89', '1989-90'].map((period, index) => ({
    ...hajduk,
    code: 'YUGOSLAV_FIRST_LEAGUE',
    period,
    placement: Placement.THIRD_PLACE,
    evidence: `逐季表联赛${['26场7球', '27场12球'][index]}，用户结合持续参与和球队最终第三确认归属；不宣称已核实实物奖牌发放。${wiki}#Career_statistics`
  })),
  {
    ...hajduk,
    code: 'YUGOSLAV_CUP',
    period: '1989-90',
    placement: Placement.RUNNER_UP,
    evidence: `逐季表杯赛7场1球，用户确认按本人参赛和球队最终亚军归属。${wiki}#Career_statistics`
  },
  {
    ...firstLazio,
    code: 'ITALY_SERIE_A',
    period: '1994-95',
    placement: Placement.RUNNER_UP,
    evidence: `本季联赛23场9球，生涯回顾明确参与争得亚军；绑定1993-1996第一段拉齐奥经历。${wiki}；${lazio}`
  },
  {
    ...firstLazio,
    code: 'ITALY_SERIE_A',
    period: '1995-96',
    placement: Placement.THIRD_PLACE,
    evidence: `本季联赛23场4球，用户确认按本人持续参与及球队最终第三归属；绑定第一段拉齐奥经历。${wiki}#Career_statistics`
  },
  {
    ...secondLazio,
    code: 'UEFA_EUROPA_LEAGUE',
    period: '1997-98',
    placement: Placement.RUNNER_UP,
    evidence: `本届联盟杯有6场参与记录，用户确认多轮参赛归属；决赛名单未见本人，不写成决赛出场。沿用库内联盟杯/欧联统一赛事本体。${wiki}#Career_statistics；${lazio}`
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
const placements = [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE];

async function main() {
  assert.equal(seeds.length, 15);
  assert.deepEqual(
    placements.map((placement) => seeds.filter((seed) => seed.placement === placement).length),
    [8, 4, 3]
  );
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, uid);
  assert.equal(before.chineseName, '阿伦·博克希奇');
  assert.equal(before.englishName, 'Alen Bokšić');
  assert.equal(before.careers.length, 8);

  const result = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '预检后资料发生变化，停止覆盖'
      );
      const prepared: Array<{
        standing: Prisma.CompetitionStandingGetPayload<{
          include: { edition: { include: { competition: true } } };
        }>;
        data: Prisma.PlayerTeamHonorUncheckedCreateInput;
        existing: (typeof before.teamHonors)[number] | undefined;
      }> = [];
      for (const seed of seeds) {
        const label = `${seed.team}/${seed.code}/${seed.period}/${seed.placement}`;
        const standings = await tx.competitionStanding.findMany({
          where: {
            placement: seed.placement,
            club: { uid: seed.uid, name: seed.team },
            countryId: null,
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
        assert.ok(standing.edition.competition.enabled, label);
        assert.equal(standing.edition.competition.includeInStats, true, label);
        const careers = before.careers.filter(
          (career) =>
            career.careerType === 'CLUB' &&
            career.clubId === standing.clubId &&
            career.startYear === seed.careerStartYear
        );
        assert.equal(careers.length, 1, `${label}必须唯一匹配对应效力段`);
        const career = careers[0];
        if (seed.period.includes('-')) {
          assert.ok(career.startSeason && career.endSeason);
          assert.ok(
            seed.period >= career.startSeason && seed.period <= career.endSeason,
            `${label}超出核实赛季`
          );
        } else {
          assert.ok(career.startYear && career.endYear);
          assert.ok(
            Number(seed.period) >= career.startYear && Number(seed.period) <= career.endYear,
            `${label}超出经历年份`
          );
        }
        const data = {
          playerId,
          standingId: standing.id,
          careerId: career.id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `用户确认15项团队荣誉（8冠4亚3季），按个人荣誉及本人参赛记录归属；暂缓项不录入。${seed.evidence}`
        };
        const existing = before.teamHonors.find((row) => row.standingId === standing.id);
        if (existing)
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(existing[key], data[key], `${label}不覆盖人工维护：${key}`);
        if (verifyOnly) assert.ok(existing, `${label}尚未录入`);
        prepared.push({ standing, data, existing });
      }
      const ids = prepared.map((row) => row.standing.id);
      assert.equal(new Set(ids).size, seeds.length);
      assert.ok(
        before.teamHonors.every((row) => ids.includes(row.standingId)),
        '存在清单外已有荣誉，停止核对'
      );
      let created = 0;
      if (!validateOnly && !verifyOnly)
        for (const row of prepared)
          if (!row.existing) {
            await tx.playerTeamHonor.create({ data: row.data });
            created += 1;
          }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual({ ...after, teamHonors: before.teamHonors }, before, '只增加确认荣誉关联');
      assert.equal(after.teamHonors.length, before.teamHonors.length + created);
      if (!validateOnly) assert.equal(after.teamHonors.length, seeds.length);
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: { id: { in: ids } },
          include: { edition: { include: { competition: true } } },
          orderBy: { id: 'asc' }
        }),
        prepared.map((row) => row.standing).sort((a, b) => a.id.localeCompare(b.id)),
        '不修改赛事、届次或球队名次'
      );
      return { created, ids };
    },
    { timeout: 30000 }
  );
  console.log(
    `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${result.created}条，目标15条。`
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
  assert.equal(detail.teamHonors.length, seeds.length);
  assert.equal(summary.teamHonorCount, seeds.length);
  assert.equal(list.teamHonorCount, summary.teamHonorCount);
  assert.equal(list.teamHonorScore, summary.teamHonorScore);
  assert.equal(list.totalScore, summary.totalScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, before.pa);
  assert.equal(detail.personalHonors.length, before.awardRecipients.length);
  assert.equal(detail.honors.length, before.honors.length);
  assert.ok(
    detail.teamHonors.every(
      (row) =>
        row.careerId &&
        result.ids.includes(row.standingId) &&
        row.status === 'CONFIRMED' &&
        row.isScoring &&
        row.competitionChampionScore !== null
    )
  );
  assert.deepEqual(
    placements.map(
      (placement) => detail.teamHonors.filter((row) => row.standing.placement === placement).length
    ),
    [8, 4, 3]
  );
  const breakdown = Object.entries(summary.scoreDetails)
    .filter(([key]) => key.endsWith('Trophy'))
    .flatMap(([, rows]) => rows)
    .filter((row) => row.placementLabel);
  assert.equal(breakdown.length, seeds.length);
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
      '更新分数缓存前再次校验资料未发生额外修改'
    );
    if (!verifyOnly && current.honorScore !== summary.totalScore)
      await tx.player.update({ where: { id: playerId }, data: { honorScore: summary.totalScore } });
    const saved = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual(
      { ...saved, teamHonors: before.teamHonors, updatedAt: before.updatedAt },
      { ...before, honorScore: summary.totalScore },
      '仅新增荣誉及更新分数缓存，PA、评定、经历、奖项、成就和基础资料不变'
    );
  });
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '录入',
        count: detail.teamHonors.length,
        champions: 8,
        runnersUp: 4,
        thirdPlaces: 3,
        teamHonorScore: summary.teamHonorScore,
        totalScore: summary.totalScore,
        pa: detail.pa,
        breakdown: breakdown.map((row) => ({
          team: row.sourceName,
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
