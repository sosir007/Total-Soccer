import assert from 'node:assert/strict';
import {
  CompetitionStandingPlacement,
  PlayerTeamHonorSourceType,
  PlayerTeamHonorStatus,
  type Prisma
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf2gjs300ijknqccr7urjwa';
const keyword = 'Danny McGrain';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));
const wiki = 'https://en.wikipedia.org/wiki/Danny_McGrain#Honours';
const sfa = 'https://www.scottishfa.co.uk/en/teams/mens-team/danny-mcgrain';
const championSeeds = [
  ...['1972-73', '1973-74', '1976-77', '1978-79', '1980-81', '1981-82', '1985-86'].map(
    (season) => ({
      uid: '1569',
      team: '凯尔特人',
      code: 'SCOTLAND_PREMIERSHIP',
      season,
      evidence: `足协传记确认个人7次联赛冠军，球员荣誉表明确列出对应赛季；出场表仅作参赛补证，不以有出场自动获得冠军资格。${sfa}；${wiki}`
    })
  ),
  ...['1973-74', '1974-75', '1976-77', '1979-80', '1984-85'].map((season) => ({
    uid: '1569',
    team: '凯尔特人',
    code: 'SCOTLAND_CUP',
    season,
    evidence: `足协传记确认个人5次苏格兰杯冠军，球员荣誉表明确列出对应届次；不把1971-72仅1场出场当作个人获奖资格证明。${sfa}；${wiki}`
  })),
  ...['1974-75', '1982-83'].map((season) => ({
    uid: '1569',
    team: '凯尔特人',
    code: 'SCOTLAND_LEAGUE_CUP',
    season,
    evidence: `足协传记确认个人2次联赛杯冠军，球员荣誉表列此两届；使用赛季，不另录决赛所在自然年。${sfa}；${wiki}`
  })),
  {
    uid: '1572',
    team: '汉密尔顿学院',
    code: 'SCOTLAND_CHAMPIONSHIP',
    season: '1987-88',
    evidence: `个人荣誉表列冠军，生涯叙述确认帮助球队升级，联赛21场作为补证；当时First Division为第二级别。${wiki}`
  }
];
const stats = 'https://www.fitbastats.com/celtic/player.php?playerid=2692';
const seeds = [
  ...championSeeds.map((seed) => ({
    ...seed,
    placement: CompetitionStandingPlacement.CHAMPION
  })),
  ...['1975-76', '1979-80', '1982-83', '1983-84', '1984-85', '1986-87'].map((season, index) => ({
    uid: '1569',
    team: '凯尔特人',
    code: 'SCOTLAND_PREMIERSHIP',
    season,
    placement: CompetitionStandingPlacement.RUNNER_UP,
    evidence: `用户确认本届联赛亚军归属，联赛出场${[35, 34, 33, 33, 30, 26][index]}场，按本人长期参与及球队最终名次核对，不声称已核实个人实物奖牌。${stats}；https://www.rsssf.org/tabless/scothist.html`
  })),
  {
    uid: '1569',
    team: '凯尔特人',
    code: 'SCOTLAND_PREMIERSHIP',
    season: '1974-75',
    placement: CompetitionStandingPlacement.THIRD_PLACE,
    evidence: `用户确认联赛第三名归属，本人联赛30场；不是杯赛半决赛负者推定季军，也不声称实物奖牌资格已核实。${stats}；https://www.rsssf.org/tabless/scothist.html`
  },
  ...['1972-73', '1983-84'].map((season, index) => ({
    uid: '1569',
    team: '凯尔特人',
    code: 'SCOTLAND_CUP',
    season,
    placement: CompetitionStandingPlacement.RUNNER_UP,
    evidence: `用户确认本届苏格兰杯亚军归属，本人该届${[7, 5][index]}场；依据球队最终名次与赛事参与情况作本项目人工确认，未独立核实实物奖牌发放，不以统一场次门槛判定。${stats}；https://www.rsssf.org/tabless/scotcuphistfull.html`
  })),
  ...['1970-71', '1971-72', '1972-73', '1973-74', '1975-76', '1976-77', '1983-84'].map(
    (season, index) => ({
      uid: '1569',
      team: '凯尔特人',
      code: 'SCOTLAND_LEAGUE_CUP',
      season,
      placement: CompetitionStandingPlacement.RUNNER_UP,
      evidence: `用户确认本届联赛杯亚军归属，本人该届${[5, 4, 10, 13, 9, 10, 10][index]}场；依据球队最终名次与赛事参与情况作本项目人工确认，未独立核实实物奖牌发放，不以统一场次门槛判定。1977-78及1986-87仍待核、不录。${stats}；https://www.rsssf.org/tabless/scotleagcuphist.html`
    })
  )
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
  assert.equal(seeds.length, 31);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (placement) => seeds.filter((seed) => seed.placement === placement).length
    ),
    [15, 15, 1]
  );
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, '9000000006');
  assert.equal(before.englishName, keyword);
  assert.equal(before.chineseName, '丹尼·麦格雷恩');
  const standingIds = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '读取后数据有变化，停止'
      );
      const prepared: Array<{
        standing: Prisma.CompetitionStandingGetPayload<{
          include: { edition: { include: { competition: true } } };
        }>;
        data: Prisma.PlayerTeamHonorUncheckedCreateInput;
        existing: (typeof before.teamHonors)[number] | undefined;
      }> = [];
      for (const seed of seeds) {
        const label = `${seed.team}/${seed.code}/${seed.season}`;
        const standings = await tx.competitionStanding.findMany({
          where: {
            club: { uid: seed.uid, name: seed.team },
            placement: seed.placement,
            edition: { season: seed.season, competition: { code: seed.code } }
          },
          include: { edition: { include: { competition: true } } }
        });
        assert.equal(standings.length, 1, `${label}必须唯一匹配已有名次`);
        const standing = standings[0];
        assert.equal(standing.edition.competition.includeInStats, true);
        const careers = before.careers.filter(
          (row) => row.careerType === 'CLUB' && row.clubId === standing.clubId
        );
        assert.equal(careers.length, 1, `${label}必须匹配唯一俱乐部经历`);
        const career = careers[0];
        assert.ok(career.startSeason && career.endSeason);
        assert.ok(seed.season >= career.startSeason && seed.season <= career.endSeason);
        const existing = before.teamHonors.filter((row) => row.standingId === standing.id);
        assert.ok(existing.length <= 1);
        const data = {
          playerId,
          standingId: standing.id,
          careerId: career.id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `用户确认15项冠军及追加16项亚季军；早期3冠、1977-78及1986-87联赛杯亚军不录，本土锦标赛暂不扩录。${seed.evidence}`
        };
        if (existing[0]) {
          assert.equal(existing[0].careerId, career.id, '不覆盖已有人工关联');
          assert.equal(existing[0].status, data.status);
          assert.equal(existing[0].isScoring, true);
        }
        if (verifyOnly) assert.ok(existing[0], `${label}尚未录入`);
        prepared.push({ standing, data, existing: existing[0] });
      }
      const ids = new Set(prepared.map((row) => row.standing.id));
      assert.equal(ids.size, 31);
      assert.ok(
        before.teamHonors.every((row) => ids.has(row.standingId)),
        '有清单外荣誉，停止'
      );
      if (!validateOnly && !verifyOnly)
        for (const row of prepared)
          if (!row.existing) await tx.playerTeamHonor.create({ data: row.data });
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual({ ...after, teamHonors: before.teamHonors }, before);
      for (const row of before.teamHonors)
        assert.deepEqual(
          after.teamHonors.find((item) => item.id === row.id),
          row
        );
      if (!validateOnly) {
        assert.equal(after.teamHonors.length, 31);
        for (const row of after.teamHonors) {
          const expected = prepared.find((item) => item.standing.id === row.standingId)!;
          assert.equal(row.careerId, expected.data.careerId);
          assert.equal(row.status, PlayerTeamHonorStatus.CONFIRMED);
          assert.equal(row.isScoring, true);
        }
      }
      assert.deepEqual(
        await tx.competitionStanding.findMany({
          where: { id: { in: [...ids] } },
          include: { edition: { include: { competition: true } } },
          orderBy: { id: 'asc' }
        }),
        prepared.map((row) => row.standing).sort((a, b) => a.id.localeCompare(b.id)),
        '不得修改赛事、届次或球队冠军'
      );
      return [...ids];
    },
    { timeout: 30000 }
  );
  console.log(`${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：15冠、15亚、1季。`);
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
  assert.equal(detail.teamHonors.length, 31);
  assert.equal(summary.teamHonorCount, 31);
  assert.equal(list.teamHonorCount, 31);
  assert.equal(summary.teamHonorScore, 54.1);
  assert.equal(list.teamHonorScore, 54.1);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(summary.totalScore, 54.1);
  assert.equal(detail.pa, before.pa);
  assert.equal(detail.personalHonors.length, before.awardRecipients.length);
  assert.equal(detail.honors.length, before.honors.length);
  assert.ok(detail.teamHonors.every((row) => standingIds.includes(row.standingId)));
  if (!verifyOnly && before.honorScore !== summary.totalScore)
    await prisma.player.update({
      where: { id: playerId },
      data: { honorScore: summary.totalScore }
    });
  const saved = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.deepEqual(
    { ...saved, teamHonors: before.teamHonors, updatedAt: before.updatedAt },
    { ...before, honorScore: summary.totalScore },
    '除确认冠军及荣誉分缓存外，保留基础资料、经历、国籍、个人奖项、成就与全部PA字段'
  );
  const breakdown = Object.values(summary.scoreDetails).flat();
  assert.equal(breakdown.length, 31);
  assert.deepEqual(
    ['CHAMPION', 'RUNNER_UP', 'THIRD_PLACE'].map(
      (placement) => detail.teamHonors.filter((row) => row.standing.placement === placement).length
    ),
    [15, 15, 1]
  );
  assert.ok(
    !detail.teamHonors.some(
      (row) =>
        row.standing.edition.competition.code === 'SCOTLAND_LEAGUE_CUP' &&
        ['1977-78', '1986-87'].includes(row.standing.edition.season ?? '')
    )
  );
  console.log(JSON.stringify({ count: 31, teamHonorScore: 54.1, pa: saved.pa }, null, 2));
}

void runSeed(prisma, main);
