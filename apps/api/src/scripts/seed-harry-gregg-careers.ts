import assert from 'node:assert/strict';
import { PlayerCareerType } from '@prisma/client';
import { ClubsService } from '../clubs/clubs.service.js';
import { CatalogStatsService } from '../common/catalog-stats.service.js';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const playerId = 'cmqf03hb900a6knm1aez0c0gv';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://en.wikipedia.org/wiki/Harry_Gregg';
const mufc =
  'https://www.mufcinfo.com/manupag/a-z_player_archive/a-z_player_archive_pages/gregg_harry.html';
const clubSeeds = [
  {
    uid: '646',
    name: '唐卡斯特流浪者',
    startYear: 1952,
    endYear: 1957,
    startSeason: '1952-53',
    endSeason: '1957-58',
    appearances: 99,
    note: '用户提供的逐季表为8、2、2、24、42、21场，总计99场（联赛94、足总杯5）。按用户确认采用全部正式比赛口径；1957年12月转会前仍参加1957-58赛季，不将末季截成1956-57。首末赛季依据用户所附维基逐季表核对。'
  },
  {
    uid: '680',
    name: '曼彻斯特联',
    startYear: 1957,
    endYear: 1966,
    startSeason: '1957-58',
    endSeason: '1966-67',
    appearances: 247,
    note: `用户确认采用全部正式比赛247场：联赛210、足总杯24、联赛杯2、欧洲冠军杯9、欧洲优胜者杯2。用户截图欧洲合计13与其他分项及总计不相符，欧洲采用MUFCInfo分项9+2=11，不影响247场总计。首场1957-12-21，末场1966-09-07，12月离队。1964-65一线队正式比赛0场但仍在队，连续效力段不拆成离队再加盟。247场对应球队比分汇总不直接作为门将本人失球及零封，均留空。来源：${mufc}`
  }
];
const snapshotInclude = {
  careers: { orderBy: { id: 'asc' as const } },
  teamHonors: { orderBy: { id: 'asc' as const } },
  awardRecipients: { orderBy: { id: 'asc' as const } },
  honors: { orderBy: { id: 'asc' as const } },
  paEvaluation: true,
  paAdjustmentEntries: { orderBy: { id: 'asc' as const } }
};

async function main() {
  await prisma.$transaction(async (tx) => {
    const player = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    assert.equal(player.uid, '41000550');
    assert.equal(player.chineseName, '哈里·格雷格');
    assert.equal(player.englishName, 'Harry Gregg');
    assert.equal(player.primaryRole, 'GK');
    const country = await tx.country.findUniqueOrThrow({ where: { id: player.countryId! } });
    assert.equal(country.uid, '785');
    assert.equal(country.name, '北爱尔兰');
    const clubs = await tx.club.findMany({
      where: { uid: { in: clubSeeds.map((seed) => seed.uid) } },
      include: { countryRef: true }
    });
    const seeds = [
      ...clubSeeds.map((seed, index) => {
        const matches = clubs.filter((club) => club.uid === seed.uid);
        assert.equal(matches.length, 1, `${seed.name}UID必须唯一`);
        const club = matches[0];
        assert.equal(club.name, seed.name);
        assert.equal(club.countryRef?.name, '英格兰');
        return {
          careerType: PlayerCareerType.CLUB,
          clubId: club.id,
          countryId: null,
          startYear: seed.startYear,
          endYear: seed.endYear,
          startSeason: seed.startSeason,
          endSeason: seed.endSeason,
          appearances: seed.appearances,
          isLegend: true,
          isRepresentative: seed.uid === '680',
          sortOrder: index + 1,
          remark: `2026-12-10按用户确认录入，失球、零封不录入，进球、助攻留空，不以0替代未知。${seed.note}来源：${wiki}`
        };
      }),
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: country.id,
        startYear: 1954,
        endYear: 1963,
        startSeason: '1954',
        endSeason: '1963',
        appearances: 25,
        isLegend: false,
        isRepresentative: false,
        sortOrder: 3,
        remark: `2026-12-10按用户确认录入北爱尔兰成年国家队1954-1963，仅25次出场，失球、零封、进球、助攻均留空；国家队采用自然年，不填写英格兰俱乐部跨年赛季。年份及次数采用用户确认资料，本轮未独立逐场复核国家队出场表。来源：${wiki}`
      }
    ].map((seed) => ({
      ...seed,
      goals: null,
      assists: null,
      goalsConceded: null,
      cleanSheets: null,
      position: 'GK',
      positionGroup: null,
      isLoan: false,
      showInProfile: true
    }));
    const prepared = seeds.map((data) => {
      const matches = player.careers.filter(
        (row) =>
          row.careerType === data.careerType &&
          row.clubId === data.clubId &&
          row.countryId === data.countryId &&
          row.startYear === data.startYear &&
          row.endYear === data.endYear
      );
      assert.ok(matches.length <= 1, '同一效力段不得重复');
      const existing = matches[0];
      if (existing)
        for (const [key, value] of Object.entries(data))
          assert.equal(existing[key as keyof typeof existing], value, `保留人工经历：${key}`);
      return { data, existing };
    });
    const matchedIds = new Set(prepared.flatMap(({ existing }) => (existing ? [existing.id] : [])));
    assert.ok(
      player.careers.every((row) => matchedIds.has(row.id)),
      '发现清单外经历，停止'
    );
    const initial = clubs.find((club) => club.uid === '646');
    const representative = clubs.find((club) => club.uid === '680');
    assert.ok(initial && representative);
    const playerData = {
      initialClubId: initial.id,
      initialClub: initial.name,
      clubId: representative.id,
      clubUid: representative.uid,
      primaryClub: representative.name
    };
    for (const { data, existing } of prepared) {
      if (verifyOnly) assert.ok(existing, '经历尚未录入');
      else if (!validateOnly && !existing)
        await tx.playerCareer.create({ data: { playerId, ...data } });
    }
    const differs = Object.entries(playerData).some(
      ([key, value]) => player[key as keyof typeof player] !== value
    );
    if (verifyOnly) assert.ok(!differs, '球队关联回读不一致');
    else if (!validateOnly && differs)
      await tx.player.update({ where: { id: playerId }, data: playerData });
    const after = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: snapshotInclude
    });
    if (!validateOnly) {
      assert.equal(after.careers.length, 3);
      for (const data of seeds)
        assert.ok(
          after.careers.some((row) =>
            Object.entries(data).every(([key, value]) => row[key as keyof typeof row] === value)
          )
        );
    }
    assert.deepEqual(
      { ...after, careers: player.careers, updatedAt: player.updatedAt },
      { ...player, ...(!validateOnly ? playerData : {}) },
      '仅修改经历和指定球队关联，不更改基本资料、球队摘要、PA或荣誉'
    );
    console.log(
      `${validateOnly ? '预检' : verifyOnly ? '回读' : '录入'}通过：唐卡斯特99、曼联247、北爱尔兰25场。`
    );
  });
  if (validateOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 3);
  assert.equal(detail.representativeClubCareer?.club?.uid, '680');
  assert.deepEqual(detail.profileClubNames, ['唐卡斯特流浪者', '曼彻斯特联']);
  assert.deepEqual(
    detail.careers
      .filter((row) => row.isLegend)
      .map((row) => row.club?.uid)
      .sort(),
    ['646', '680']
  );
  const service = new ClubsService(prisma, new CatalogStatsService(prisma));
  for (const seed of clubSeeds) {
    const detail = await service.findOne(seed.uid);
    const rows = detail.careerTimeline
      .flatMap((group) => group.items)
      .filter((row) => row.player.id === playerId);
    assert.equal(rows.length, 1);
    assert.deepEqual(rows[0].careerPeriods, [
      {
        startYear: seed.startYear,
        endYear: seed.endYear,
        startSeason: seed.startSeason,
        endSeason: seed.endSeason
      }
    ]);
    assert.equal(rows[0].appearances, seed.appearances);
    assert.equal(rows[0].isLegend, true);
    console.log(
      `${seed.name}球队时间线回读通过：${seed.startSeason}至${seed.endSeason}，${seed.appearances}场。`
    );
  }
}

void runSeed(prisma, main);
