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
const playerId = 'cmqf03hb500a2knm1nz989evk';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://en.wikipedia.org/wiki/Frank_de_Boer#Honours';
const ajaxStats = 'https://www.afc-ajax.info/nl/voetballer/frank-de-boer/statistieken';
const internationals = 'https://www.rsssf.org/miscellaneous/fdeboer-intl.html';

type Group = {
  code: string;
  periods: string[];
  placement: Placement;
  clubUid?: string;
  clubName?: string;
  evidence: string;
};
const groups: Group[] = [
  {
    code: 'NETHERLANDS_EREDIVISIE',
    periods: ['1989-90', '1993-94', '1994-95', '1995-96', '1997-98'],
    placement: Placement.CHAMPION,
    clubUid: '992',
    clubName: '阿贾克斯',
    evidence: `个人荣誉表明确五冠；对应联赛出场24、34、34、32、31。${wiki}；${ajaxStats}`
  },
  {
    code: 'NETHERLANDS_KNVB_CUP',
    periods: ['1992-93', '1997-98'],
    placement: Placement.CHAMPION,
    clubUid: '992',
    clubName: '阿贾克斯',
    evidence: `两届各5次杯赛出场。1998-99虽然离队前出场1次，但个人归属尚待确认，本次不录。${ajaxStats}`
  },
  {
    code: 'NETHERLANDS_SUPER_CUP',
    periods: ['1993', '1994', '1995'],
    placement: Placement.CHAMPION,
    clubUid: '992',
    clubName: '阿贾克斯',
    evidence: `个人荣誉表明确三冠；不计1998未参赛及1999离队后亚军。${wiki}`
  },
  {
    code: 'UEFA_CHAMPIONS_LEAGUE',
    periods: ['1994-95'],
    placement: Placement.CHAMPION,
    clubUid: '992',
    clubName: '阿贾克斯',
    evidence: `个人荣誉表列出，当届有正式比赛出场。${wiki}；${ajaxStats}`
  },
  {
    code: 'UEFA_EUROPA_LEAGUE',
    periods: ['1991-92'],
    placement: Placement.CHAMPION,
    clubUid: '992',
    clubName: '阿贾克斯',
    evidence: `当届欧洲联盟杯12场，复用欧联历史，不重复建赛事。${ajaxStats}`
  },
  {
    code: 'UEFA_SUPER_CUP',
    periods: ['1995'],
    placement: Placement.CHAMPION,
    clubUid: '992',
    clubName: '阿贾克斯',
    evidence: `个人荣誉表明确1995欧洲超级杯冠军。${wiki}`
  },
  {
    code: 'EUROPEAN_SOUTH_AMERICAN_CUP',
    periods: ['1995'],
    placement: Placement.CHAMPION,
    clubUid: '992',
    clubName: '阿贾克斯',
    evidence: `个人荣誉表列洲际杯冠军；不另造丰田杯重复项。${wiki}`
  },
  {
    code: 'NETHERLANDS_EREDIVISIE',
    periods: ['1988-89', '1990-91', '1991-92'],
    placement: Placement.RUNNER_UP,
    clubUid: '992',
    clubName: '阿贾克斯',
    evidence: `对应联赛28、34、30场，关联最终联赛亚军。${ajaxStats}`
  },
  {
    code: 'NETHERLANDS_EREDIVISIE',
    periods: ['1992-93'],
    placement: Placement.THIRD_PLACE,
    clubUid: '992',
    clubName: '阿贾克斯',
    evidence: `当季联赛34场，关联最终第三。${ajaxStats}`
  },
  {
    code: 'UEFA_CHAMPIONS_LEAGUE',
    periods: ['1995-96'],
    placement: Placement.RUNNER_UP,
    clubUid: '992',
    clubName: '阿贾克斯',
    evidence: `当届有欧战出场，决赛负尤文图斯。${ajaxStats}；https://en.wikipedia.org/wiki/1996_UEFA_Champions_League_final`
  },
  {
    code: 'NETHERLANDS_SUPER_CUP',
    periods: ['1996'],
    placement: Placement.RUNNER_UP,
    clubUid: '992',
    clubName: '阿贾克斯',
    evidence:
      '1996-08-18阿贾克斯0-3PSV，本人首发90分钟。https://www.afc-ajax.info/nl/voetballer/frank-de-boer/wedstrijden'
  },
  {
    code: 'SPAIN_LA_LIGA',
    periods: ['1998-99'],
    placement: Placement.CHAMPION,
    clubUid: '1708',
    clubName: '巴塞罗那',
    evidence: `1999年1月加盟，当季联赛19场，个人荣誉表明确冠军。${wiki}`
  },
  {
    code: 'SPAIN_LA_LIGA',
    periods: ['1999-2000'],
    placement: Placement.RUNNER_UP,
    clubUid: '1708',
    clubName: '巴塞罗那',
    evidence: `当季联赛22场，关联最终亚军。${wiki}`
  },
  {
    code: 'SPAIN_SUPER_CUP',
    periods: ['1999'],
    placement: Placement.RUNNER_UP,
    clubUid: '1708',
    clubName: '巴塞罗那',
    evidence: `该项比赛2次出场，巴萨负瓦伦西亚。${wiki}`
  },
  {
    code: 'SCOTLAND_PREMIERSHIP',
    periods: ['2003-04'],
    placement: Placement.RUNNER_UP,
    clubUid: '1570',
    clubName: '格拉斯哥流浪者',
    evidence: `联赛15场，最终联赛亚军。${wiki}`
  },
  {
    code: 'QATAR_STARS_LEAGUE',
    periods: ['2004-05'],
    placement: Placement.RUNNER_UP,
    clubUid: '3400801',
    clubName: '赖扬',
    evidence:
      '当季联赛16场，最终亚军。球员条目误列的2005埃米尔杯冠军不录，实际冠军为萨德。https://www.rsssf.org/tablesq/qat05.html'
  },
  {
    code: 'FIFA_WORLD_CUP',
    periods: ['1998'],
    placement: Placement.FOURTH_PLACE,
    evidence: `当届7场，真实第四名，不改为季军。${internationals}`
  },
  {
    code: 'UEFA_EURO',
    periods: ['1992', '2000', '2004'],
    placement: Placement.SEMI_FINALIST,
    evidence: `三届正赛分别2、5、2场；2004四分之一决赛伤退不否定整届参赛。无三四名赛，使用四强而非季军。1996因伤未参赛不录。${internationals}`
  }
];
const seeds = groups.flatMap(({ periods, ...group }) =>
  periods.map((period) => ({ ...group, period }))
);
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  assert.equal(seeds.length, 29);
  for (const [placement, count] of Object.entries({
    CHAMPION: 15,
    RUNNER_UP: 9,
    THIRD_PLACE: 1,
    FOURTH_PLACE: 1,
    SEMI_FINALIST: 3
  }))
    assert.equal(seeds.filter((s) => s.placement === placement).length, count);
  await prisma.$transaction(
    async (tx) => {
      const before = await tx.player.findUniqueOrThrow({
        where: { id: playerId },
        include: snapshotInclude
      });
      assert.equal(before.uid, '354');
      assert.equal(before.chineseName, '弗兰克·德波尔');
      assert.equal(before.englishName, 'Frank de Boer');
      const existing = await tx.playerTeamHonor.findMany({ where: { playerId } });
      const prepared = [];
      for (const seed of seeds) {
        const label = `${seed.clubName ?? '荷兰'}:${seed.code}/${seed.period}/${seed.placement}`;
        const matches = await tx.competitionStanding.findMany({
          where: {
            placement: seed.placement,
            edition: {
              competition: { code: seed.code },
              ...(seed.period.includes('-')
                ? { season: seed.period }
                : { year: Number(seed.period) })
            },
            ...(seed.clubUid
              ? { club: { uid: seed.clubUid, name: seed.clubName } }
              : { country: { uid: '784', name: '荷兰' } })
          },
          include: { club: true, country: true, edition: { include: { competition: true } } }
        });
        assert.equal(matches.length, 1, `${label}须唯一匹配已有名次`);
        const standing = matches[0];
        assert.equal(standing.edition.competition.includeInStats, true);
        const careers = before.careers.filter((c) =>
          seed.clubUid
            ? c.careerType === 'CLUB' && c.clubId === standing.clubId
            : c.careerType === 'COUNTRY' && c.countryId === standing.countryId
        );
        assert.equal(careers.length, 1, `${label}须唯一匹配经历`);
        const career = careers[0];
        assert.ok(career.startSeason && career.endSeason);
        if (seed.period.includes('-'))
          assert.ok(
            seed.period >= career.startSeason && seed.period <= career.endSeason,
            `${label}超出已核赛季`
          );
        else
          assert.ok(
            Number(seed.period) >= Number(career.startSeason.slice(0, 4)) &&
              Number(seed.period) <= Number(career.endSeason.slice(0, 4)) + (seed.clubUid ? 1 : 0),
            `${label}超出经历`
          );
        const data = {
          playerId,
          standingId: standing.id,
          careerId: career.id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `2026-12-11用户确认本轮仅录团队荣誉15冠9亚1季1殿3四强，不改奖项、成就和PA。${seed.evidence}`
        };
        const saved = existing.find((r) => r.standingId === standing.id);
        if (saved)
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(saved[key], data[key], `${label}不覆盖人工记录`);
        if (verifyOnly) assert.ok(saved, `${label}尚未录入`);
        prepared.push({ standing, data, saved });
      }
      const ids = prepared.map((r) => r.standing.id);
      assert.equal(new Set(ids).size, 29);
      assert.ok(
        existing.every((r) => ids.includes(r.standingId)),
        '有清单外荣誉，停止以保护人工数据'
      );
      let created = 0;
      if (!validateOnly && !verifyOnly)
        for (const row of prepared)
          if (!row.saved) {
            await tx.playerTeamHonor.create({ data: row.data });
            created += 1;
          }
      const after = await tx.playerTeamHonor.findMany({ where: { playerId } });
      assert.equal(after.length, existing.length + created);
      if (!validateOnly) assert.equal(after.length, 29);
      for (const row of existing)
        assert.deepEqual(
          after.find((r) => r.id === row.id),
          row
        );
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: playerId }, include: snapshotInclude }),
        before,
        '不得改基本资料、经历、奖项、成就或PA'
      );
      const standings = await tx.competitionStanding.findMany({
        where: { id: { in: ids } },
        include: { club: true, country: true, edition: { include: { competition: true } } }
      });
      for (const row of prepared)
        assert.deepEqual(
          standings.find((s) => s.id === row.standing.id),
          row.standing,
          '不得修改已有赛事结果'
        );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：29条团队荣誉，新增${created}条。`
      );
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const service = new PlayersService(prisma);
  const summary = (await service.findHonorSummary({ keyword: '354' })).items.find(
    (r) => r.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: '354' })).items.find(
    (r) => r.id === playerId
  );
  const detail = await service.findOne(playerId);
  assert.ok(summary && list);
  assert.equal(detail.teamHonors.length, 29);
  assert.equal(summary.teamHonorCount, 29);
  assert.equal(list.teamHonorCount, 29);
  assert.equal(summary.teamHonorScore, list.teamHonorScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(summary.totalScore, summary.teamHonorScore);
  assert.equal(detail.pa, 174);
  assert.equal(summary.awardCount, 0);
  assert.equal(detail.honors.length, 0);
  assert.ok(summary.teamHonorScore > 0);
  console.log(
    JSON.stringify({
      teamHonorCount: summary.teamHonorCount,
      teamHonorScore: summary.teamHonorScore,
      totalScore: summary.totalScore,
      pa: detail.pa,
      scoreDetails: summary.scoreDetails
    })
  );
}

void runSeed(prisma, main);
