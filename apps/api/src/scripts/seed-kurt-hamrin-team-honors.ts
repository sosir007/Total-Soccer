import assert from 'node:assert/strict';
import {
  CompetitionStandingPlacement as Placement,
  PlayerTeamHonorSourceType,
  PlayerTeamHonorStatus,
  type PlayerTeamHonor,
  type Prisma
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hdr00cmknm1eumjhnrt';
const keyword = 'Kurt Hamrin';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const stats = 'https://it.wikipedia.org/wiki/Kurt_Hamrin#Statistiche';
const fifa = 'https://inside.fifa.com/organisation/news/a-tribute-to-kurt-hamrin-1934-2024';
const league = 'https://www.rsssf.org/tablesi/italplall.html';
const cup = 'https://www.rsssf.org/tablesi/italcuphist.html';
type Seed = {
  code: string;
  period: string;
  placement: Placement;
  team: string;
  uid: string;
  country?: boolean;
  displayOnly?: boolean;
  evidence: string;
};
const fiorentina = { team: '佛罗伦萨', uid: '1129' };
const milan = { team: 'AC米兰', uid: '1099' };
const sweden = { team: '瑞典', uid: '797', country: true };
const seeds: Seed[] = [
  ...['1960-61', '1965-66'].map((period) => ({
    ...fiorentina,
    code: 'ITALY_COPPA_ITALIA',
    period,
    placement: Placement.CHAMPION,
    evidence: `FIFA回顾确认两冠，逐季统计确认对应赛事出场。${fifa}；${stats}`
  })),
  {
    ...fiorentina,
    code: 'UEFA_CUP_WINNERS_CUP',
    period: '1960-61',
    placement: Placement.CHAMPION,
    evidence: `本人本届6场6球，决赛次回合进球。${fifa}；${stats}`
  },
  {
    ...fiorentina,
    code: 'MITROPA_CUP',
    period: '1966',
    placement: Placement.CHAMPION,
    evidence: `1965-66逐季表记该杯2场1球，复用自然年1966届次，不重复建赛季届次。${stats}`
  },
  {
    ...milan,
    code: 'ITALY_SERIE_A',
    period: '1967-68',
    placement: Placement.CHAMPION,
    evidence: `FIFA确认冠军，本人当季联赛23场8球。${fifa}；${stats}`
  },
  {
    ...milan,
    code: 'UEFA_CUP_WINNERS_CUP',
    period: '1967-68',
    placement: Placement.CHAMPION,
    evidence: `本届8场4球，决赛2-0汉堡包办两球。${fifa}；${stats}`
  },
  {
    ...milan,
    code: 'UEFA_CHAMPIONS_LEAGUE',
    period: '1968-69',
    placement: Placement.CHAMPION,
    evidence: `欧洲冠军杯前身复用欧冠本体，本人本届6场1球。${fifa}；${stats}`
  },
  {
    ...sweden,
    code: 'FIFA_WORLD_CUP',
    period: '1958',
    placement: Placement.RUNNER_UP,
    evidence: `FIFA确认1958世界杯亚军，本届5场4球并参加决赛。${fifa}`
  },
  {
    team: 'AIK索尔纳',
    uid: '1780',
    code: 'SWEDEN_ALLSVENSKAN',
    period: '1954-55',
    placement: Placement.THIRD_PLACE,
    evidence: `球队最终第三，本人当季22场22球，不混同瑞典第四名铜牌。https://en.wikipedia.org/wiki/1954%E2%80%9355_Allsvenskan；${stats}`
  },
  {
    team: '帕多瓦',
    uid: '1154',
    code: 'ITALY_SERIE_A',
    period: '1957-58',
    placement: Placement.THIRD_PLACE,
    evidence: `租借当季联赛30场20球，球队最终第三；不关联佛罗伦萨同期亚军。${league}；${stats}`
  },
  ...['1958-59', '1959-60'].map((period) => ({
    ...fiorentina,
    code: 'ITALY_SERIE_A',
    period,
    placement: Placement.RUNNER_UP,
    evidence: `球队最终第二，两季本人分别32场26球、34场26球。${league}；${stats}`
  })),
  {
    ...fiorentina,
    code: 'ITALY_SERIE_A',
    period: '1961-62',
    placement: Placement.THIRD_PLACE,
    evidence: `球队最终第三，本人当季32场15球。${league}；${stats}`
  },
  {
    ...fiorentina,
    code: 'ITALY_COPPA_ITALIA',
    period: '1958',
    placement: Placement.RUNNER_UP,
    evidence: `夏季开赛、秋季结束的自然年杯赛；本人转会后9月代表佛罗伦萨3场3球，不据此改写1957-58联赛经历。${cup}；${stats}`
  },
  {
    ...fiorentina,
    code: 'ITALY_COPPA_ITALIA',
    period: '1959-60',
    placement: Placement.RUNNER_UP,
    evidence: `球队杯赛亚军，本届本人4场2球。${cup}；${stats}`
  },
  {
    ...fiorentina,
    code: 'UEFA_CUP_WINNERS_CUP',
    period: '1961-62',
    placement: Placement.RUNNER_UP,
    evidence: `本届7场6球，含延期至1962年9月的决赛重赛。https://en.wikipedia.org/wiki/1961%E2%80%9362_European_Cup_Winners%27_Cup；${stats}`
  },
  {
    ...milan,
    code: 'ITALY_COPPA_ITALIA',
    period: '1967-68',
    placement: Placement.RUNNER_UP,
    evidence: `最终循环赛第二，本人杯赛8场2球；不是1966-67冠军。${cup}；${stats}`
  },
  {
    ...milan,
    code: 'ITALY_SERIE_A',
    period: '1968-69',
    placement: Placement.THIRD_PLACE,
    evidence: `球队最终第三，本人联赛13场1球；当季冠军佛罗伦萨不归本人。${league}；${stats}`
  },
  {
    team: '那不勒斯',
    uid: '1150',
    code: 'ITALY_SERIE_A',
    period: '1970-71',
    placement: Placement.THIRD_PLACE,
    evidence: `球队最终第三，本人联赛17场2球。${league}；${stats}`
  },
  {
    ...sweden,
    code: 'NORDIC_FOOTBALL_CHAMPIONSHIP',
    period: '1952-55',
    placement: Placement.CHAMPION,
    displayOnly: true,
    evidence: `本人1953-1955期间实际参加该赛事并进球，关联整体届次一次，不拆年度冠军；赛事统一仅展示0分。https://www.rsssf.org/tablesn/nord5255.html；https://en.wikipedia.org/wiki/Kurt_Hamrin#International_career`
  }
];
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  nationalities: { orderBy: { countryId: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  const scoringSeeds = seeds.filter((seed) => !seed.displayOnly);
  assert.equal(seeds.length, 20);
  assert.equal(scoringSeeds.length, 19);
  assert.deepEqual(
    [Placement.CHAMPION, Placement.RUNNER_UP, Placement.THIRD_PLACE].map(
      (placement) => scoringSeeds.filter((seed) => seed.placement === placement).length
    ),
    [7, 7, 5]
  );
  const service = new PlayersService(prisma);
  const baseline = await service.findOne(playerId);
  await prisma.$transaction(
    async (tx) => {
      const snapshot = () =>
        tx.player.findUniqueOrThrow({ where: { id: playerId }, include: snapshotInclude });
      const player = await snapshot();
      assert.equal(player.uid, '93026448');
      assert.equal(player.englishName, keyword);
      assert.equal(player.chineseName, '库尔特·哈姆林');
      const before = await tx.playerTeamHonor.findMany({ where: { playerId } });
      const prepared: Array<{
        standing: Prisma.CompetitionStandingGetPayload<{
          include: { edition: { include: { competition: true } } };
        }>;
        data: Prisma.PlayerTeamHonorUncheckedCreateInput;
        saved: PlayerTeamHonor | undefined;
      }> = [];
      for (const seed of seeds) {
        const label = `${seed.team}/${seed.code}/${seed.period}/${seed.placement}`;
        const standings = await tx.competitionStanding.findMany({
          where: {
            placement: seed.placement,
            ...(seed.country
              ? { country: { uid: seed.uid, name: seed.team } }
              : { club: { uid: seed.uid, name: seed.team } }),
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
        assert.equal(standing.edition.competition.includeInStats, !seed.displayOnly);
        const careers = player.careers.filter((career) =>
          seed.country
            ? career.careerType === 'COUNTRY' &&
              career.nationalTeamLevel === 'SENIOR' &&
              career.countryId === standing.countryId
            : career.careerType === 'CLUB' && career.clubId === standing.clubId
        );
        assert.equal(careers.length, 1, `${label}必须匹配唯一经历`);
        const career = careers[0];
        assert.ok(career.startSeason && career.endSeason);
        // 北欧杯跨多年整体届次始于首秀之前，按实际参赛依据关联，不拆成年度冠军。
        if (!seed.displayOnly && seed.period.includes('-')) {
          assert.ok(seed.period >= career.startSeason && seed.period <= career.endSeason, label);
        } else {
          assert.ok(
            standing.edition.year! >= career.startYear! &&
              standing.edition.year! <= career.endYear!,
            label
          );
        }
        const data = {
          playerId,
          standingId: standing.id,
          careerId: career.id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: !seed.displayOnly,
          remark: `2026-12-17用户确认19条计分奖杯（7冠7亚5季）及1条北欧锦标赛仅展示冠军；1965米特罗帕亚军未核实不录。${seed.evidence}`
        };
        const saved = before.find((row) => row.standingId === standing.id);
        if (saved) {
          assert.equal(saved.careerId, career.id, `${label}不覆盖人工关联`);
          assert.equal(saved.status, data.status, label);
          assert.equal(saved.isScoring, data.isScoring, label);
        }
        if (verifyOnly) assert.ok(saved, `${label}尚未录入`);
        prepared.push({ standing, data, saved });
      }
      assert.equal(new Set(prepared.map((row) => row.standing.id)).size, 20);
      let created = 0;
      if (!validateOnly && !verifyOnly)
        for (const row of prepared)
          if (!row.saved) {
            await tx.playerTeamHonor.create({ data: row.data });
            created += 1;
          }
      const after = await tx.playerTeamHonor.findMany({ where: { playerId } });
      assert.equal(after.length, before.length + created);
      for (const row of before)
        assert.deepEqual(
          after.find((item) => item.id === row.id),
          row,
          '保留全部既有记录'
        );
      if (!validateOnly)
        assert.equal(
          after.filter((row) => prepared.some((item) => item.standing.id === row.standingId))
            .length,
          20
        );
      assert.deepEqual(await snapshot(), player, '不得修改基础资料、经历、奖项、成就或PA');
      const standings = await tx.competitionStanding.findMany({
        where: { id: { in: prepared.map((row) => row.standing.id) } },
        include: { edition: { include: { competition: true } } }
      });
      for (const row of prepared)
        assert.deepEqual(
          standings.find((item) => item.id === row.standing.id),
          row.standing
        );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过，新增${created}条。`
      );
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const detail = await service.findOne(playerId);
  const summary = (await service.findHonorSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword })).items.find(
    (row) => row.id === playerId
  );
  assert.ok(summary && list);
  assert.equal(detail.teamHonors.length, 20);
  assert.equal(summary.teamHonorCount, 19);
  assert.equal(list.teamHonorCount, 19);
  assert.equal(summary.teamHonorScore, 86.9);
  assert.equal(summary.teamHonorScore, list.teamHonorScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.pa, baseline.pa);
  const breakdown = Object.values(summary.scoreDetails).flat();
  assert.equal(breakdown.length, 19);
  assert.ok(!breakdown.some((row) => row.competitionName === '北欧足球锦标赛'));
  const nordic = detail.teamHonors.filter(
    (row) => row.standing.edition.competition.code === 'NORDIC_FOOTBALL_CHAMPIONSHIP'
  );
  assert.equal(nordic.length, 1);
  assert.equal(nordic[0].isScoring, false);
  assert.ok(nordic[0].careerId);
  assert.ok(
    !detail.teamHonors.some(
      (row) =>
        row.standing.edition.competition.code === 'MITROPA_CUP' &&
        row.standing.edition.year === 1965
    )
  );
  console.log(
    JSON.stringify(
      {
        records: detail.teamHonors.length,
        scoringCount: summary.teamHonorCount,
        teamHonorScore: summary.teamHonorScore,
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
