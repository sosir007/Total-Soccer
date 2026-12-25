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
const playerId = 'cmqf2gjs800irknqc6pvm7002';
const uid = '9000000007';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly), '预检和回读模式不能同时使用');

const wiki = 'https://en.wikipedia.org/wiki/Alfredo_Foni';
const olympedia = 'https://www.olympedia.org/athletes/26050';
const archive =
  'https://web.archive.org/web/20130818125757/http://www.enciclopediadelcalcio.it/Foni.html';
const placings = 'https://www.rsssf.org/tablesi/italplall.html';
const juventus = { clubUid: '1139', team: '尤文图斯', careerStartYear: 1934 };
type Seed = {
  id: string;
  clubUid: string | null;
  team: string;
  careerStartYear: number;
  code: string;
  period: string;
  placement: Placement;
  evidence: string;
  remark?: string;
};

// 首批T01–T07、T10–T11为5冠2亚2季；后续用户明确追加6场的T09（1946-47亚军）。
// T08（1945-46、3场）仍待核，福尔纳里杯按用户决定不录。
// 首批9项数据库备注保留当时确认记录，T09后续决定单独记在新增记录中。
// 不录个人奖项、成就、执教荣誉，不关联加盟前的1933-34尤文冠军。
const seeds: Seed[] = [
  {
    ...juventus,
    id: 'cmsedr2mo004hkn1ggc06ln3k',
    code: 'ITALY_SERIE_A',
    period: '1934-35',
    placement: Placement.CHAMPION,
    evidence: `人物荣誉表及Olympedia明确列本人夺冠，逐季档案该季联赛27场。${wiki}；${olympedia}；${archive}`
  },
  {
    ...juventus,
    id: 'cmsehxmh2000rknkiid83s2hk',
    code: 'ITALY_COPPA_ITALIA',
    period: '1937-38',
    placement: Placement.CHAMPION,
    evidence: `人物荣誉表及Olympedia列本人夺冠，尤文官网记本届半决赛对国米罚入2–0点球。${wiki}；${olympedia}；https://www.juventus.com/it/news/articoli/black-white-stories-l-inter-sulla-strada-della-finale`
  },
  {
    ...juventus,
    id: 'cmsehxmhf001fknki2l4f18i9',
    code: 'ITALY_COPPA_ITALIA',
    period: '1941-42',
    placement: Placement.CHAMPION,
    evidence: `人物荣誉表及Olympedia明确列本人1942年意大利杯冠军，不以同季联赛出场替代杯赛归属证据。${wiki}；${olympedia}`
  },
  {
    id: 'cmsfiqj6f000zkn5e6gs5j37f',
    clubUid: '1154',
    team: '帕多瓦',
    careerStartYear: 1931,
    code: 'ITALY_SERIE_B',
    period: '1931-32',
    placement: Placement.RUNNER_UP,
    evidence: `用户确认补充；帕多瓦最终第2并升级，本人该季联赛30场15球，按持续参赛及球队最终亚军归属，不宣称已核实实物奖牌发放。${archive}；https://en.wikipedia.org/wiki/1931%E2%80%9332_Serie_B`
  },
  {
    ...juventus,
    id: 'cmsedr2n40057kn1gwuy7n4q7',
    code: 'ITALY_SERIE_A',
    period: '1937-38',
    placement: Placement.RUNNER_UP,
    evidence: `用户清单确认，本人该季联赛30场1球，按持续参赛及球队最终亚军归属，不宣称已核实实物奖牌发放。${archive}；${placings}`
  },
  {
    ...juventus,
    id: 'cmsedr2ne005pkn1g0eqhxkdx',
    code: 'ITALY_SERIE_A',
    period: '1939-40',
    placement: Placement.THIRD_PLACE,
    evidence: `用户清单确认，本人该季联赛30场1球，按持续参赛及球队最终第三归属，不宣称已核实实物奖牌发放。${archive}；${placings}`
  },
  {
    ...juventus,
    id: 'cmsedr2ns006dkn1gzunyr1a2',
    code: 'ITALY_SERIE_A',
    period: '1942-43',
    placement: Placement.THIRD_PLACE,
    evidence: `用户清单确认，本人该季联赛20场，按持续参赛及球队最终第三归属，不宣称已核实实物奖牌发放。${archive}；${placings}`
  },
  {
    ...juventus,
    id: 'cmsedr2nz006rkn1g6rf3e1n4',
    code: 'ITALY_SERIE_A',
    period: '1946-47',
    placement: Placement.RUNNER_UP,
    evidence:
      'NFT及尤文赛季球员统计交叉支持本人6场0球，尤文38场53分最终第2；本次按用户明确确认的参赛及最终名次归属补录。https://www.national-football-teams.com/player/21341/Alfredo_Foni.html；https://it.wikipedia.org/wiki/Juventus_Football_Club_1946-1947',
    remark:
      '用户明确确认补录福尼出场6次的1946-47赛季尤文意甲亚军，沿用现有规则计分。NFT及尤文赛季统计列本人6场0球、球队最终第二；个人亚军奖牌发放及当时具体资格规则尚未独立核实，不把6场设为通用最低门槛，也不宣称相关分歧已消除。1945-46的3场亚军仍暂缓，福尔纳里杯按用户决定不录。来源：https://www.national-football-teams.com/player/21341/Alfredo_Foni.html；https://it.wikipedia.org/wiki/Juventus_Football_Club_1946-1947'
  },
  {
    id: 'cmtbawnzy0013knj6w1d0ld15',
    clubUid: null,
    team: '意大利',
    careerStartYear: 1936,
    code: 'OLYMPIC_MENS_FOOTBALL',
    period: '1936',
    placement: Placement.CHAMPION,
    evidence: `Olympedia确认金牌，本人参加全部4场并担任决赛队长；绑定意大利成年队，沿用早期奥运规则，不另建U23经历或重复录个人金牌。${olympedia}；${wiki}`
  },
  {
    id: 'cmrtzht3i000lkn6xrqhqkwkb',
    clubUid: null,
    team: '意大利',
    careerStartYear: 1936,
    code: 'FIFA_WORLD_CUP',
    period: '1938',
    placement: Placement.CHAMPION,
    evidence: `人物荣誉表及Olympedia确认世界杯冠军；本人参加四分之一决赛、半决赛及决赛共3场，绑定意大利成年队。${wiki}；${olympedia}`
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
const standingInclude = {
  club: { include: { countryRef: true } },
  country: true,
  edition: { include: { competition: true } }
};

async function main() {
  assert.equal(seeds.length, 10);
  assert.equal(new Set(seeds.map((seed) => seed.id)).size, seeds.length);
  assert.deepEqual(
    placements.map((placement) => seeds.filter((seed) => seed.placement === placement).length),
    [5, 3, 2]
  );
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, uid);
  assert.equal(before.chineseName, '阿尔弗雷多·福尼');
  assert.equal(before.englishName, 'Alfredo Foni');
  assert.equal(before.careers.length, 6);
  const ids = seeds.map((seed) => seed.id);
  const query = {
    where: { id: { in: ids } },
    include: standingInclude,
    orderBy: { id: 'asc' as const }
  };
  const created = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '预检后资料发生变化，停止录入'
      );
      assert.ok(
        before.teamHonors.every((row) => ids.includes(row.standingId)),
        '存在清单外荣誉，停止核对'
      );
      const standings = await tx.competitionStanding.findMany(query);
      assert.equal(standings.length, seeds.length, '必须匹配10条已有赛事名次');
      const prepared = seeds.map((seed) => {
        const label = `${seed.team}/${seed.code}/${seed.period}/${seed.placement}`;
        const standing = standings.find((row) => row.id === seed.id)!;
        assert.equal(standing.edition.competition.code, seed.code, label);
        assert.equal(standing.edition.competition.enabled, true, label);
        assert.equal(standing.edition.competition.includeInStats, true, label);
        assert.equal(standing.placement, seed.placement, label);
        if (seed.period.includes('-')) assert.equal(standing.edition.season, seed.period, label);
        else assert.equal(standing.edition.year, Number(seed.period), label);
        if (seed.clubUid) {
          assert.equal(standing.club?.uid, seed.clubUid, label);
          assert.equal(standing.club?.name, seed.team, label);
          assert.equal(standing.club?.countryRef?.name, '意大利', label);
          assert.equal(standing.countryId, null, label);
        } else {
          assert.equal(standing.country?.uid, '776', label);
          assert.equal(standing.country?.name, seed.team, label);
          assert.equal(standing.countryId, before.countryId, label);
          assert.equal(standing.clubId, null, label);
        }
        const careers = before.careers.filter(
          (career) =>
            career.startYear === seed.careerStartYear &&
            (seed.clubUid
              ? career.careerType === 'CLUB' && career.clubId === standing.clubId
              : career.careerType === 'COUNTRY' &&
                career.countryId === standing.countryId &&
                career.nationalTeamLevel === 'SENIOR')
        );
        assert.equal(careers.length, 1, `${label}必须唯一匹配对应效力段`);
        const career = careers[0];
        if (seed.clubUid) {
          assert.ok(career.startSeason && career.endSeason);
          assert.ok(seed.period >= career.startSeason && seed.period <= career.endSeason, label);
        } else {
          assert.ok(career.startYear && career.endYear);
          assert.ok(
            Number(seed.period) >= career.startYear && Number(seed.period) <= career.endYear,
            label
          );
        }
        const data = {
          playerId,
          standingId: seed.id,
          careerId: career.id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark:
            seed.remark ??
            `用户确认9项团队荣誉（5冠2亚2季）；两届尤文晚期亚军继续待核，不录个人奖项、成就或执教荣誉。${seed.evidence}`
        } satisfies Prisma.PlayerTeamHonorUncheckedCreateInput;
        const existing = before.teamHonors.find((row) => row.standingId === seed.id);
        if (existing)
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(existing[key], data[key], `${label}不覆盖人工维护：${key}`);
        if (verifyOnly) assert.ok(existing, `${label}尚未录入`);
        return { data, existing };
      });
      let added = 0;
      if (!validateOnly && !verifyOnly)
        for (const row of prepared)
          if (!row.existing) {
            await tx.playerTeamHonor.create({ data: row.data });
            added += 1;
          }
      const after = await tx.player.findUniqueOrThrow({ where: { id: playerId }, include });
      assert.deepEqual({ ...after, teamHonors: before.teamHonors }, before, '只新增确认荣誉关联');
      for (const row of before.teamHonors)
        assert.deepEqual(
          after.teamHonors.find((item) => item.id === row.id),
          row
        );
      assert.equal(after.teamHonors.length, before.teamHonors.length + added);
      if (!validateOnly) assert.equal(after.teamHonors.length, seeds.length);
      assert.deepEqual(await tx.competitionStanding.findMany(query), standings, '不修改赛事结果');
      return added;
    },
    { timeout: 30000 }
  );
  console.log(
    `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：目标10条，新增${created}条，原有${before.teamHonors.length}条；PA=${before.pa}，个人奖项=${before.awardRecipients.length}，成就=${before.honors.length}。`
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
        ids.includes(row.standingId) &&
        row.status === 'CONFIRMED' &&
        row.isScoring &&
        row.competitionChampionScore !== null
    )
  );
  assert.deepEqual(
    placements.map(
      (placement) => detail.teamHonors.filter((row) => row.standing.placement === placement).length
    ),
    [5, 3, 2]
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
  assert.equal(summary.teamHonorScore, 65.2);
  const addedRunnerUp = breakdown.filter(
    (row) => row.sourceName === '尤文图斯' && row.label === '1946-47'
  );
  assert.equal(addedRunnerUp.length, 1);
  assert.equal(addedRunnerUp[0].placementLabel, '亚军');
  assert.equal(addedRunnerUp[0].score, 3.2);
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
    assert.equal(saved.honorScore, summary.totalScore);
    assert.deepEqual(
      { ...saved, teamHonors: before.teamHonors, updatedAt: before.updatedAt },
      { ...before, honorScore: summary.totalScore },
      '仅新增荣誉及更新分数缓存，基础资料、经历、PA、评定、奖项和成就不变'
    );
  });
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? '回读' : '录入',
        count: detail.teamHonors.length,
        champions: 5,
        runnersUp: 3,
        thirdPlaces: 2,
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
