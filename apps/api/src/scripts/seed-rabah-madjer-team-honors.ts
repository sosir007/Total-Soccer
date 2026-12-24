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
const playerId = 'cmqf03hbf00acknm136v27zd2';
const keyword = '41026063';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const personal = 'https://en.wikipedia.org/wiki/Rabah_Madjer';
const nahd = 'https://en.wikipedia.org/wiki/NA_Hussein_Dey';
const intl = 'https://www.rsssf.org/miscellaneous/madjer-intlg.html';
type Seed = {
  uid: string;
  name: string;
  country: boolean;
  code: string;
  period: string;
  placement: Placement;
  isScoring: boolean;
  evidence: string;
};
const porto = { uid: '1478', name: '波尔图', country: false, isScoring: true };
const algeria = { uid: '5', name: '阿尔及利亚', country: true, isScoring: true };
const seeds: Seed[] = [
  {
    uid: '5360150',
    name: '侯赛因德尔胜利竞技',
    country: false,
    code: 'ALGERIA_CUP',
    period: '1978-79',
    placement: Placement.CHAMPION,
    isScoring: true,
    evidence: `个人荣誉表列项，1979-06-19决赛2-1胜JS Kabylie，本人进球。${personal}；${nahd}`
  },
  {
    uid: '5360150',
    name: '侯赛因德尔胜利竞技',
    country: false,
    code: 'CAF_CUP_WINNERS_CUP',
    period: '1978',
    placement: Placement.RUNNER_UP,
    isScoring: true,
    evidence: `个人荣誉表列项，两回合决赛均出场，球队负于Horoya；沿用库内1978自然年届次。${personal}；${nahd}`
  },
  ...['1985-86', '1987-88', '1989-90'].map((period, index) => ({
    ...porto,
    code: 'PORTUGAL_PRIMEIRA_LIGA',
    period,
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表列该季联赛冠军；联赛${[19, 11, 26][index]}场。1987-88中途租借不否定已明确列本人的冠军记录，不混入葡萄牙杯。${personal}`
  })),
  ...['1986-87', '1988-89'].map((period, index) => ({
    ...porto,
    code: 'PORTUGAL_PRIMEIRA_LIGA',
    period,
    placement: Placement.RUNNER_UP,
    evidence: `联赛${[20, 24][index]}场，用户结合持续参与与球队最终第二确认归属，不宣称已核实实物亚军奖牌发放；1990-91仅8场的联赛亚军继续暂缓。${personal}#Career_statistics；https://en.wikipedia.org/wiki/${period.replace('-', '%E2%80%93')}_Primeira_Divis%C3%A3o`
  })),
  ...['1987-88', '1990-91'].map((period) => ({
    ...porto,
    code: 'PORTUGAL_CUP',
    period,
    placement: Placement.CHAMPION,
    evidence: `用户确认按德转个人荣誉页所列1988、1991两次葡萄牙杯冠军归属录入。维基个人荣誉表也列项，但无来源标注的逐季统计为杯赛0场，决赛首发/替补出场名单未见本人；保留资料分歧，不宣称已核实实际出场，也不因缺席决赛自动否定个人冠军记录。https://www.transfermarkt.pt/rabah-madjer/erfolge/spieler/117747；${personal}`
  })),
  {
    ...porto,
    code: 'PORTUGAL_SUPER_CUP',
    period: '1985',
    placement: Placement.RUNNER_UP,
    evidence:
      '1985-11-20和12-04两回合均首发，波尔图总比分0-1负本菲卡；不是加盟前的1984-85联赛或杯赛。https://en.wikipedia.org/wiki/1985_Superta%C3%A7a_C%C3%A2ndido_de_Oliveira'
  },
  ...['1986', '1990'].map((period) => ({
    ...porto,
    code: 'PORTUGAL_SUPER_CUP',
    period,
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表列项，逐季统计有对应超级杯参与，按所属届次记录，不因跨年重赛重复计分。${personal}`
  })),
  {
    ...porto,
    code: 'UEFA_CHAMPIONS_LEAGUE',
    period: '1986-87',
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表列项，欧冠决赛对拜仁打入脚后跟扳平球并助攻制胜球。${personal}；https://en.wikipedia.org/wiki/1987_European_Cup_final`
  },
  {
    ...porto,
    code: 'EUROPEAN_SOUTH_AMERICAN_CUP',
    period: '1987',
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表列项，1987-12-13对佩纳罗尔决赛加时进球夺冠；不与其他世俱杯实体重复关联。${personal}；https://www.rsssf.org/tablest/toyota87.html`
  },
  {
    uid: '9000000007',
    name: '卡塔尔体育',
    country: false,
    code: 'QATAR_STARS_LEAGUE',
    period: '1991-92',
    placement: Placement.RUNNER_UP,
    isScoring: true,
    evidence:
      'RSSSF同时列卡塔尔SC第二（24分）及马杰尔12球联赛最佳射手，用户结合重要参与及最终名次确认归属。经历保留用户已定9场6球，不将差异统计写回经历，不宣称实物奖牌资格已核实；球队不展示开关不阻止球员荣誉绑定。https://www.rsssf.org/tablesq/qat92.html'
  },
  {
    ...algeria,
    code: 'AFRICA_CUP',
    period: '1980',
    placement: Placement.RUNNER_UP,
    evidence: `决赛圈5场，包括1980-03-22决赛0-3尼日利亚；按正式国家队大赛名单口径归属。${intl}`
  },
  {
    ...algeria,
    code: 'AFRICA_CUP',
    period: '1982',
    placement: Placement.FOURTH_PLACE,
    evidence: `决赛圈5场，包括1982-03-18季军赛0-2赞比亚，最终第四，不误记为季军。${intl}`
  },
  {
    ...algeria,
    code: 'AFRICA_CUP',
    period: '1984',
    placement: Placement.THIRD_PLACE,
    evidence: `决赛圈4场，包括1984-03-17季军赛3-1埃及，本人进球；与用户截图季军一致。${intl}`
  },
  {
    ...algeria,
    code: 'AFRICA_CUP',
    period: '1990',
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表列项，本人队长，决赛圈4场，包括1990-03-16决赛1-0尼日利亚。${personal}；${intl}`
  },
  {
    ...algeria,
    code: 'AFRO_ASIAN_CUP_OF_NATIONS',
    period: '1991',
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表列项，1991-09-27及10-13两回合均参赛，对伊朗总比分2-2依客场进球夺冠。${personal}；${intl}`
  },
  {
    ...algeria,
    code: 'AFRICAN_GAMES_MENS_FOOTBALL',
    period: '1978',
    placement: Placement.CHAMPION,
    isScoring: false,
    evidence: `个人荣誉表明确列本人冠军，RSSSF记录1978-07-13对埃及参赛；本赛事库内仅展示不计分，不套成年非洲杯分值。${personal}；${intl}`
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
const placements = [
  Placement.CHAMPION,
  Placement.RUNNER_UP,
  Placement.THIRD_PLACE,
  Placement.FOURTH_PLACE
];

async function main() {
  assert.equal(seeds.length, 21);
  assert.equal(seeds.filter((row) => row.isScoring).length, 20);
  assert.deepEqual(
    placements.map((p) => seeds.filter((s) => s.placement === p).length),
    [13, 6, 1, 1]
  );
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, keyword);
  assert.equal(before.englishName, 'Rabah Madjer');
  assert.equal(before.chineseName, '拉巴赫·马杰尔');
  assert.equal(before.careers.length, 7);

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
        assert.equal(standings.length, 1, `${label}必须唯一匹配既有名次`);
        const standing = standings[0];
        assert.ok(standing.edition.competition.enabled);
        assert.equal(
          standing.edition.competition.includeInStats,
          seed.isScoring,
          `${label}计分开关须符合赛事规则`
        );
        const careers = before.careers.filter((row) =>
          seed.country
            ? row.careerType === 'COUNTRY' &&
              row.countryId === standing.countryId &&
              row.nationalTeamLevel === 'SENIOR'
            : row.careerType === 'CLUB' && row.clubId === standing.clubId
        );
        assert.equal(careers.length, 1, `${label}必须绑定唯一经历`);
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
          isScoring: seed.isScoring,
          remark:
            seed.code === 'PORTUGAL_CUP'
              ? `用户追加确认两次葡萄牙杯冠军并计分，按个人获奖记录归属；不修改其他荣誉、经历、PA或个人奖项成就。${seed.evidence}`
              : `用户确认19项团队荣誉（18项计分、1978非洲运动会仅展示）；待核及冲突项目暂缓，不新增个人奖项或成就。${seed.evidence}`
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
        '发现清单外荣誉，停止核对'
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
    `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${result.created}条，目标21条。`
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
  assert.equal(detail.teamHonors.length, seeds.length);
  assert.equal(detail.teamHonors.filter((row) => row.isScoring).length, 20);
  assert.equal(detail.teamHonors.filter((row) => !row.isScoring).length, 1);
  assert.equal(detail.teamHonors.filter((row) => row.standing.clubId).length, 15);
  assert.equal(detail.teamHonors.filter((row) => row.standing.countryId).length, 6);
  assert.ok(
    detail.teamHonors.every(
      (row) => row.careerId && result.ids.includes(row.standingId) && row.status === 'CONFIRMED'
    )
  );
  assert.equal(list.teamHonorCount, summary.teamHonorCount);
  assert.equal(list.teamHonorScore, summary.teamHonorScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, before.pa);
  assert.equal(detail.personalHonors.length, before.awardRecipients.length);
  assert.equal(detail.honors.length, before.honors.length);
  assert.deepEqual(
    placements.map((p) => detail.teamHonors.filter((row) => row.standing.placement === p).length),
    [13, 6, 1, 1]
  );
  const breakdown = Object.entries(summary.scoreDetails)
    .filter(([key]) => key.endsWith('Trophy'))
    .flatMap(([, rows]) => rows)
    .filter((row) => row.placementLabel);
  assert.equal(breakdown.filter((row) => row.score > 0).length, 20);
  assert.equal(
    Math.round(breakdown.reduce((sum, row) => sum + row.score, 0) * 100) / 100,
    summary.teamHonorScore
  );
  await prisma.$transaction(async (tx) => {
    const current = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual(
      { ...current, teamHonors: before.teamHonors },
      before,
      '更新缓存前再次校验未发生额外修改'
    );
    if (!verifyOnly && current.honorScore !== summary.totalScore)
      await tx.player.update({ where: { id: playerId }, data: { honorScore: summary.totalScore } });
    const saved = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
    assert.deepEqual(
      { ...saved, teamHonors: before.teamHonors, updatedAt: before.updatedAt },
      { ...before, honorScore: summary.totalScore },
      '仅新增荣誉及更新分数缓存，PA、经历、奖项、成就、基础资料不变'
    );
  });
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '录入',
        count: detail.teamHonors.length,
        scoring: 20,
        displayOnly: 1,
        champions: 13,
        runnersUp: 6,
        thirdPlaces: 1,
        fourthPlaces: 1,
        teamHonorCount: summary.teamHonorCount,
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
