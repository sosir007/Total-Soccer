import assert from 'node:assert/strict';
import {
  CompetitionStandingPlacement as Placement,
  PlayerTeamHonorSourceType,
  PlayerTeamHonorStatus
} from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hbt00aqknm16wuxr4vc';
const uid = '3100476';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const wiki = 'https://en.wikipedia.org/wiki/Gabriel_Milito';
const independiente = { uid: '89', team: '独立竞技', careerStartYear: 1997 };
const zaragoza = { uid: '1749', team: '皇家萨拉戈萨', careerStartYear: 2003 };
const barcelona = { uid: '1708', team: '巴塞罗那', careerStartYear: 2007 };
const argentina = { uid: '1649', team: '阿根廷', careerStartYear: 2000, country: true };
type Seed = {
  uid: string;
  team: string;
  careerStartYear: number;
  code: string;
  year: number;
  season?: string;
  placement: Placement;
  evidence: string;
  country?: boolean;
};

// 本轮确认范围T01至T12共7冠5亚已完成；以下事项保留，不因删除临时清单自动补录。
// H01 独立竞技2000 Clausura亚军：已核球队第二，1999-2000联赛34场2球，
// 尚未拆出该闭幕赛本人场次，个人名次归属待确认；库内名次cms6vpe2o00t9knquzgtmjpwm。
// https://en.wikipedia.org/wiki/1999%E2%80%932000_Argentine_Primera_Divisi%C3%B3n
// H02 巴萨2007-08西甲第三：本人27场1球，归属待确认；已有名次cms8iacfc00zfknlxj8wlqoig。
// H03 巴萨2007-08欧冠四强：本人9场，参加两场半决赛，个人归属待确认且库内缺四强名次。
// https://en.wikipedia.org/wiki/2007%E2%80%9308_FC_Barcelona_season
// https://www.uefa.com/news/01cd-0e6f5d27fc21-9ff2141383fd-1000--barcelona-s-milito-faces-lengthy-lay-off/
// H04 巴萨2009-10欧冠四强：本人5场，个人归属待确认且库内缺四强名次；不混哥哥迭戈的冠军。
// https://en.wikipedia.org/wiki/2009%E2%80%9310_FC_Barcelona_season
// Y01 阿根廷U20南美青年锦标赛1999冠军：个人荣誉表与最终名单6号确认，库内无赛事及U20经历。
// 事实成立但青年赛事、计分及经历范围尚未确认；不挂成年队，也不改成个人成就绕过缺口。
// https://en.wikipedia.org/wiki/1999_South_American_U-20_Championship
// https://en.wikipedia.org/wiki/1999_South_American_Youth_Championship_squads
// Y02 阿根廷U17南美锦标赛1997亚军：只核球队第二，未取得本人该届最终名单，暂不录。
// https://en.wikipedia.org/wiki/1997_South_American_U-17_Championship
// X01至X06 英语个人荣誉表列2008-09西甲/国王杯/欧冠及2009西超/欧超/世俱杯，
// 但本人对应赛事无正式出场，2010-01-05才正式比赛复出；按本轮口径暂不关联。
// 保留史料列法分歧，不据此断言本人没有奖牌；友谊赛复出不算世俱杯出场。
// https://en.wikipedia.org/wiki/Gabriel_Milito
// https://es.wikipedia.org/wiki/Gabriel_Milito
// 其他排除：2011巴萨三项超级杯/世俱杯及2011-12国王杯在离队后；
// 独立2010南美杯在回归前，2011骏河银行杯2011-08-03亦早于回归。
// https://en.wikipedia.org/wiki/2011%E2%80%9312_Club_Atl%C3%A9tico_Independiente_season
// 萨拉戈萨2000-01国王杯、2001西超及2002-03西乙在加盟前；
// 阿根廷2004美洲杯及奥运最终名单无本人，2008奥运无本人参赛依据，不与Gabriel Heinze混淆。
// https://en.wikipedia.org/wiki/2004_Copa_Am%C3%A9rica_squads
// https://en.wikipedia.org/wiki/Football_at_the_2004_Summer_Olympics_%E2%80%93_Men%27s_team_squads
// 1999南方共同市场杯独立止步八强，不是四强；2006世界杯及2011美洲杯八强不作奖杯。
// https://www.rsssf.org/sacups/mercosur99.html
// 巴萨2007-08国王杯四强不在国内一级杯赛仅冠亚军口径内；教练成果不混入球员荣誉。
const seeds: Seed[] = [
  {
    ...independiente,
    code: 'ARGENTINE_PRIMERA_DIVISION',
    year: 2002,
    season: '2002 Apertura',
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表列明2002开幕赛冠军，沿用既有championShare=2，不改成2002-03全年唯一冠军。${wiki}`
  },
  {
    ...zaragoza,
    code: 'SPAIN_COPA_DEL_REY',
    year: 2004,
    season: '2003-04',
    placement: Placement.CHAMPION,
    evidence:
      '个人荣誉表列项，决赛首发，球队加时3-2胜皇家马德里。https://en.wikipedia.org/wiki/2004_Copa_del_Rey_final'
  },
  {
    ...zaragoza,
    code: 'SPAIN_SUPER_CUP',
    year: 2004,
    placement: Placement.CHAMPION,
    evidence:
      '个人荣誉表列项，两回合均首发，总比分3-2胜瓦伦西亚。https://en.wikipedia.org/wiki/2004_Supercopa_de_Espa%C3%B1a'
  },
  ...[
    { year: 2010, season: '2009-10', appearances: 11 },
    { year: 2011, season: '2010-11', appearances: 10 }
  ].map(({ year, season, appearances }) => ({
    ...barcelona,
    code: 'SPAIN_LA_LIGA',
    year,
    season,
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表列项，本季联赛${appearances}场；2008-09伤停整季无出场的冠军不录入。${wiki}`
  })),
  {
    ...barcelona,
    code: 'SPAIN_SUPER_CUP',
    year: 2010,
    placement: Placement.CHAMPION,
    evidence:
      '首回合担任场上队长、首发至81分钟，次回合未出场，按本届实际参赛归属。https://en.wikipedia.org/wiki/2010_Supercopa_de_Espa%C3%B1a'
  },
  {
    ...barcelona,
    code: 'UEFA_CHAMPIONS_LEAGUE',
    year: 2011,
    season: '2010-11',
    placement: Placement.CHAMPION,
    evidence: `个人荣誉表列项，本届欧冠2场，不写成冠军主力；不关联2008-09伤停期冠军。${wiki}`
  },
  {
    ...zaragoza,
    code: 'SPAIN_COPA_DEL_REY',
    year: 2006,
    season: '2005-06',
    placement: Placement.RUNNER_UP,
    evidence:
      '决赛本人首发，球队0-4负西班牙人，用户确认补入亚军。https://en.wikipedia.org/wiki/2006_Copa_del_Rey_final'
  },
  {
    ...barcelona,
    code: 'SPAIN_COPA_DEL_REY',
    year: 2011,
    season: '2010-11',
    placement: Placement.RUNNER_UP,
    evidence:
      '个人荣誉表列亚军，本届杯赛4场1球，决赛为未登场替补。https://en.wikipedia.org/wiki/2011_Copa_del_Rey_final'
  },
  {
    ...independiente,
    careerStartYear: 2011,
    code: 'RECOPA_SUDAMERICANA',
    year: 2011,
    placement: Placement.RUNNER_UP,
    evidence:
      '2011年8月10日及24日两回合决赛均首发，总比分3-4负巴西国际；归回归后的第二段经历。https://en.wikipedia.org/wiki/2011_Recopa_Sudamericana'
  },
  {
    ...argentina,
    code: 'FIFA_CONFEDERATIONS_CUP',
    year: 2005,
    placement: Placement.RUNNER_UP,
    evidence: `个人荣誉表列项，进入阿根廷成年队最终名单并参与本届比赛。${wiki}；https://en.wikipedia.org/wiki/2005_FIFA_Confederations_Cup_final`
  },
  {
    ...argentina,
    code: 'COPA_AMERICA',
    year: 2007,
    placement: Placement.RUNNER_UP,
    evidence:
      '个人荣誉表列项，本届5场，决赛首发，阿根廷0-3负巴西。https://en.wikipedia.org/wiki/2007_Copa_Am%C3%A9rica_final'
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
const placements = [Placement.CHAMPION, Placement.RUNNER_UP];

async function main() {
  assert.equal(seeds.length, 12);
  assert.deepEqual(
    placements.map((placement) => seeds.filter((seed) => seed.placement === placement).length),
    [7, 5]
  );
  const before = await prisma.player.findUniqueOrThrow({ where: { id: playerId }, include });
  assert.equal(before.uid, uid);
  assert.equal(before.chineseName, '加布里埃尔·米利托');
  assert.equal(before.englishName, 'Gabriel Milito');
  assert.equal(before.careers.length, 5);

  const result = await prisma.$transaction(
    async (tx) => {
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include }),
        before,
        '预检后资料发生变化，停止覆盖'
      );
      const prepared = [];
      for (const seed of seeds) {
        const label = `${seed.team}/${seed.code}/${seed.season ?? seed.year}/${seed.placement}`;
        const standings = await tx.competitionStanding.findMany({
          where: {
            placement: seed.placement,
            ...(seed.country
              ? { country: { uid: seed.uid, name: seed.team }, clubId: null }
              : { club: { uid: seed.uid, name: seed.team }, countryId: null }),
            edition: {
              competition: { code: seed.code },
              year: seed.year,
              ...(seed.season ? { season: seed.season } : {})
            }
          },
          include: { edition: { include: { competition: true } } }
        });
        assert.equal(standings.length, 1, `${label}必须唯一匹配已有名次`);
        const standing = standings[0];
        assert.equal(standing.edition.competition.enabled, true, label);
        assert.equal(standing.edition.competition.includeInStats, true, label);
        if (seed.code === 'ARGENTINE_PRIMERA_DIVISION')
          assert.equal(standing.edition.championShare, 2, label);
        const careers = before.careers.filter(
          (career) =>
            career.startYear === seed.careerStartYear &&
            (seed.country
              ? career.careerType === 'COUNTRY' &&
                career.nationalTeamLevel === 'SENIOR' &&
                career.countryId === standing.countryId
              : career.careerType === 'CLUB' && career.clubId === standing.clubId)
        );
        assert.equal(careers.length, 1, `${label}必须唯一匹配对应效力段`);
        const career = careers[0];
        assert.ok(career.startYear && career.endYear);
        assert.ok(seed.year >= career.startYear && seed.year <= career.endYear, label);
        if (seed.season?.includes('-')) {
          assert.ok(career.startSeason && career.endSeason);
          assert.ok(seed.season >= career.startSeason && seed.season <= career.endSeason, label);
        }
        const data = {
          playerId,
          standingId: standing.id,
          careerId: career.id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `用户确认12项团队荣誉（7冠5亚），按个人荣誉及本人参赛记录归属；待确认及伤停期无出场项目暂不录入。${seed.evidence}`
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
      for (const existing of before.teamHonors)
        assert.deepEqual(
          after.teamHonors.find((row) => row.id === existing.id),
          existing
        );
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
    `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：新增${result.created}条，目标12条。`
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
    [7, 5]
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
        champions: 7,
        runnersUp: 5,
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
