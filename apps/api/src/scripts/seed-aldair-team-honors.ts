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
const uid = '23038737';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://en.wikipedia.org/wiki/Aldair';
const roma = 'https://www.asroma.com/it/club/storia/hall-of-fame/15264/aldair';
const internationals = 'https://www.rsssf.org/miscellaneous/aldair-intl.html';
type Group = {
  code: string;
  periods: string[];
  placement: Placement;
  clubUid?: string;
  clubName?: string;
  olympic?: boolean;
  evidence: string;
};
const benfica = { clubUid: '1487', clubName: '本菲卡' };
const rome = { clubUid: '1100', clubName: '罗马' };
const groups: Group[] = [
  {
    code: 'BRAZIL_SERIE_A',
    periods: ['1987'],
    placement: Placement.THIRD_PLACE,
    clubUid: '322',
    clubName: '弗拉门戈',
    evidence: `本人当届7场出场。沿用库内CBF全国最终排名第三，不称季军赛获奖；另获Copa União绿组冠军，不改成巴甲全国冠军或共享冠军，不另建冠军计分项。全国冠军为累西腓体育，最高法院2024-08-23说明确认此裁定。排名来源：https://pt.wikipedia.org/wiki/Campeonato_Brasileiro_de_Futebol_de_1987；裁定：https://noticias.stf.jus.br/postsnoticias/stf-mantem-sport-como-unico-campeao-brasileiro-de-futebol-de-1987/；${wiki}#Career_statistics`
  },
  {
    ...benfica,
    code: 'PORTUGAL_SUPER_CUP',
    periods: ['1989'],
    placement: Placement.CHAMPION,
    evidence: `本人荣誉表列冠军，逐季统计当届超级杯1场。${wiki}#Honours；${wiki}#Career_statistics`
  },
  {
    ...benfica,
    code: 'UEFA_CHAMPIONS_LEAGUE',
    periods: ['1989-90'],
    placement: Placement.RUNNER_UP,
    evidence: `本人荣誉表列欧洲冠军杯亚军，当届欧战8场，参加决赛。${wiki}`
  },
  {
    ...benfica,
    code: 'PORTUGAL_PRIMEIRA_LIGA',
    periods: ['1989-90'],
    placement: Placement.RUNNER_UP,
    evidence: `当季联赛22场，匹配最终联赛亚军；不录加盟前1988-89冠军。${wiki}#Career_statistics`
  },
  {
    ...rome,
    code: 'ITALY_COPPA_ITALIA',
    periods: ['1990-91'],
    placement: Placement.CHAMPION,
    evidence: `本人荣誉表和罗马官方确认，当届杯赛9场。${wiki}；${roma}`
  },
  {
    ...rome,
    code: 'UEFA_EUROPA_LEAGUE',
    periods: ['1990-91'],
    placement: Placement.RUNNER_UP,
    evidence: `本人荣誉表列欧洲联盟杯亚军，当季欧战11场，复用欧联历史赛事。${wiki}`
  },
  {
    ...rome,
    code: 'ITALY_SUPER_CUP',
    periods: ['1991'],
    placement: Placement.RUNNER_UP,
    evidence: `逐季表在1991-92赛季列超级杯1场，官方生涯超级杯合计1场；这是1991亚军，不是2001冠军。2001本人未出场，按用户明确要求不录。${wiki}#Career_statistics；${roma}`
  },
  {
    ...rome,
    code: 'ITALY_COPPA_ITALIA',
    periods: ['1992-93', '2002-03'],
    placement: Placement.RUNNER_UP,
    evidence: `两季杯赛分别7场、1场，按整届实际参与匹配最终亚军，不宣称两次决赛均出场。${wiki}#Career_statistics`
  },
  {
    ...rome,
    code: 'ITALY_SERIE_A',
    periods: ['2000-01'],
    placement: Placement.CHAMPION,
    evidence: `官方确认意甲冠军，当季联赛15场。${wiki}；${roma}`
  },
  {
    ...rome,
    code: 'ITALY_SERIE_A',
    periods: ['2001-02'],
    placement: Placement.RUNNER_UP,
    evidence: `当季联赛16场，匹配最终联赛亚军。${wiki}#Career_statistics`
  },
  {
    code: 'SAN_MARINO_CHAMPIONSHIP',
    periods: ['2007-08'],
    placement: Placement.CHAMPION,
    clubUid: '1301133',
    clubName: '穆拉塔',
    evidence: `本人荣誉表明确列出该季联赛冠军，联赛10场；不自动扩录泰坦杯或2008/2009超级杯。${wiki}`
  },
  {
    code: 'COPA_AMERICA',
    periods: ['1989', '1997'],
    placement: Placement.CHAMPION,
    evidence: `本人荣誉表及罗马官方确认，两届美洲杯各6场。${internationals}；${roma}`
  },
  {
    code: 'COPA_AMERICA',
    periods: ['1995'],
    placement: Placement.RUNNER_UP,
    evidence: `本人荣誉表及逐场记录支持，当届6场。${internationals}；${wiki}`
  },
  {
    code: 'FIFA_WORLD_CUP',
    periods: ['1994'],
    placement: Placement.CHAMPION,
    evidence: `罗马官方及逐场记录确认世界杯冠军，当届实际出场7场。${roma}；${internationals}`
  },
  {
    code: 'FIFA_WORLD_CUP',
    periods: ['1998'],
    placement: Placement.RUNNER_UP,
    evidence: `本人荣誉表和逐场记录确认，当届实际出场6场，不写成7场。${wiki}；${internationals}`
  },
  {
    code: 'FIFA_CONFEDERATIONS_CUP',
    periods: ['1997'],
    placement: Placement.CHAMPION,
    evidence: `官方个人履历与逐场记录确认，当届5场。${roma}；${internationals}`
  },
  {
    code: 'OLYMPIC_MENS_FOOTBALL',
    periods: ['1996'],
    placement: Placement.THIRD_PLACE,
    olympic: true,
    evidence: `巴西国奥超龄球员身份，1996奥运铜牌，国奥6场；用户确认按库内现行奥运规则计分。countryId关联巴西以合并国家队展示，careerId留空，不冒充成年队赛事，不新增国奥经历、不把6场并入成年队81场。${wiki}；${roma}`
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
  assert.equal(seeds.length, 19);
  for (const [placement, count] of Object.entries({ CHAMPION: 8, RUNNER_UP: 9, THIRD_PLACE: 2 }))
    assert.equal(seeds.filter((seed) => seed.placement === placement).length, count);
  const playerId = await prisma.$transaction(
    async (tx) => {
      const players = await tx.player.findMany({ where: { uid }, include: snapshotInclude });
      assert.equal(players.length, 1, '阿尔代尔UID必须唯一');
      const before = players[0];
      assert.equal(before.chineseName, '阿尔代尔（Aldair）');
      assert.equal(before.englishName, 'Aldair Nascimento dos Santos');
      const existing = await tx.playerTeamHonor.findMany({ where: { playerId: before.id } });
      const prepared = [];
      for (const seed of seeds) {
        const label = `${seed.clubName ?? '巴西'}:${seed.code}/${seed.period}/${seed.placement}`;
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
              : { country: { uid: '1651', name: '巴西' } })
          },
          include: { club: true, country: true, edition: { include: { competition: true } } }
        });
        assert.equal(matches.length, 1, `${label}须唯一匹配已有名次`);
        const standing = matches[0];
        assert.equal(standing.edition.competition.includeInStats, true);
        const careers = before.careers.filter((career) =>
          seed.clubUid
            ? career.careerType === 'CLUB' && career.clubId === standing.clubId
            : career.careerType === 'COUNTRY' && career.countryId === standing.countryId
        );
        assert.equal(careers.length, 1, `${label}须唯一匹配经历`);
        const career = careers[0];
        assert.ok(career.startSeason && career.endSeason);
        if (seed.period.includes('-')) {
          assert.ok(
            seed.period >= career.startSeason && seed.period <= career.endSeason,
            `${label}超出已核赛季`
          );
        } else {
          const year = Number(seed.period);
          const start = Number(career.startSeason.slice(0, 4));
          const end =
            Number(career.endSeason.slice(0, 4)) + (career.endSeason.includes('-') ? 1 : 0);
          assert.ok(year >= start && year <= end, `${label}超出已核经历`);
        }
        const data = {
          playerId: before.id,
          standingId: standing.id,
          careerId: seed.olympic ? null : career.id,
          sourceType: PlayerTeamHonorSourceType.IMPORT,
          status: PlayerTeamHonorStatus.CONFIRMED,
          isScoring: true,
          remark: `2026-12-14用户确认19条奖杯清单（8冠9亚2季），沿用现行赛事规则；1986里约州冠军和未出场的2001意超杯冠军不录。${seed.evidence}`
        };
        const saved = existing.find((row) => row.standingId === standing.id);
        if (saved)
          for (const key of Object.keys(data) as Array<keyof typeof data>)
            assert.equal(saved[key], data[key], `${label}不覆盖已有不同记录`);
        if (verifyOnly) assert.ok(saved, `${label}尚未录入`);
        prepared.push({ data, standing, saved });
      }
      const ids = prepared.map((row) => row.standing.id);
      assert.equal(new Set(ids).size, 19);
      assert.ok(
        existing.every((row) => ids.includes(row.standingId)),
        '存在清单外个人团队荣誉，停止'
      );
      let created = 0;
      if (!validateOnly && !verifyOnly)
        for (const row of prepared)
          if (!row.saved) {
            await tx.playerTeamHonor.create({ data: row.data });
            created += 1;
          }
      const after = await tx.playerTeamHonor.findMany({ where: { playerId: before.id } });
      assert.equal(after.length, existing.length + created);
      if (!validateOnly) assert.equal(after.length, 19);
      for (const row of existing)
        assert.deepEqual(
          after.find((item) => item.id === row.id),
          row
        );
      assert.deepEqual(
        await tx.player.findUniqueOrThrow({ where: { id: before.id }, include: snapshotInclude }),
        before,
        '不得修改基本资料、经历、个人奖项、成就或PA'
      );
      const standings = await tx.competitionStanding.findMany({
        where: { id: { in: ids } },
        include: { club: true, country: true, edition: { include: { competition: true } } }
      });
      for (const row of prepared)
        assert.deepEqual(
          standings.find((item) => item.id === row.standing.id),
          row.standing,
          '不得改变球队赛事名次'
        );
      console.log(
        `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：19条球队荣誉，新增${created}条。`
      );
      return before.id;
    },
    { timeout: 30000 }
  );
  if (validateOnly) return;
  const service = new PlayersService(prisma);
  const summary = (await service.findHonorSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  const list = (await service.findHonorListSummary({ keyword: uid })).items.find(
    (row) => row.id === playerId
  );
  const detail = await service.findOne(playerId);
  assert.ok(summary && list);
  assert.equal(detail.teamHonors.length, 19);
  assert.equal(summary.teamHonorCount, 19);
  assert.equal(list.teamHonorCount, 19);
  assert.equal(summary.teamHonorScore, list.teamHonorScore);
  assert.equal(detail.honorScore, summary.totalScore);
  assert.equal(detail.careers.length, 6);
  const olympic = detail.teamHonors.find(
    (row) => row.standing.edition.competition.code === 'OLYMPIC_MENS_FOOTBALL'
  );
  assert.ok(olympic);
  assert.equal(olympic.careerId, null);
  assert.match(olympic.remark!, /国奥超龄/);
  assert.equal(detail.careers.find((row) => row.careerType === 'COUNTRY')?.appearances, 81);
  console.log(
    JSON.stringify({
      teamHonorCount: summary.teamHonorCount,
      teamHonorScore: summary.teamHonorScore,
      totalScore: summary.totalScore,
      personalAwardScore: summary.personalAwardScore,
      achievementScore: summary.achievementScore,
      pa: detail.pa,
      breakdown: Object.values(summary.scoreDetails)
        .flat()
        .map((row) => ({
          competition: row.competitionName,
          period: row.label,
          placement: row.placementLabel,
          score: row.score
        }))
    })
  );
}

void runSeed(prisma, main);
