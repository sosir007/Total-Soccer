import assert from 'node:assert/strict';
import { PlayerCareerType, PrismaClient } from '@prisma/client';
import { findInitialClubCareer } from '../players/initial-club.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
const wiki = 'https://en.wikipedia.org/wiki/Jos%C3%A9_Nasazzi';
const atilio = 'https://atilio.uy/jugador:1267';
const auf = 'https://www.auf.org.uy/jose-nasazzi-yarza/';

async function main() {
  await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({ where: { uid: '41016118' } });
    assert.equal(players.length, 1, '纳萨兹UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '何塞·纳萨兹');
    assert.equal(player.englishName, 'José Nasazzi');

    const clubs = await tx.club.findMany({ where: { uid: { in: ['1915', '1921'] } } });
    const bella = clubs.filter((club) => club.uid === '1915');
    const nacional = clubs.filter((club) => club.uid === '1921');
    assert.equal(bella.length, 1, '贝拉维斯塔UID必须唯一');
    assert.equal(nacional.length, 1, '国民UID必须唯一');
    assert.equal(bella[0].name, '贝拉维斯塔');
    assert.equal(nacional[0].name, '乌拉圭国民');
    const countries = await tx.country.findMany({ where: { uid: '1657' } });
    assert.equal(countries.length, 1, '乌拉圭UID必须唯一');
    const country = countries[0];
    assert.equal(country.name, '乌拉圭');
    assert.equal(player.countryId, country.id);
    assert.ok(clubs.every((club) => club.countryId === country.id));

    const before = await tx.playerCareer.findMany({ where: { playerId: player.id } });
    const honorsBefore = await tx.playerTeamHonor.findMany({ where: { playerId: player.id } });
    const seeds = [
      {
        careerType: PlayerCareerType.CLUB,
        clubId: bella[0].id,
        countryId: null,
        startYear: 1922,
        endYear: 1933,
        startSeason: '1922',
        endSeason: '1932',
        appearances: 322,
        goals: 17,
        sortOrder: 1,
        remark: `按用户确认保留322场17球，是否包含友谊赛尚未核清，不标作全部正式比赛统计。1933年转入国民，实际效力赛季为1922至1932；保留生涯年份1922-1933。1925年临时代表国民巡回比赛不另建经历，也不据此关联荣誉。助攻未知。来源：${wiki} ；${atilio} ；${auf}`
      },
      {
        careerType: PlayerCareerType.CLUB,
        clubId: nacional[0].id,
        countryId: null,
        startYear: 1933,
        endYear: 1937,
        startSeason: '1933',
        endSeason: '1937',
        appearances: 74,
        goals: 0,
        sortOrder: 2,
        remark: `按国民历史档案逐场汇总全部正式比赛74场0球：乌甲58场、竞赛锦标赛9场、荣誉锦标赛6场、贝卡尔-巴雷拉杯1场。正式首秀1933-04-23，最后正式比赛1937-05-02。档案含友谊赛总计111场10球，不混入本段；1925年临时巡回赛不并入本段。助攻未知。来源：${atilio} ；${auf}`
      },
      {
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: country.id,
        startYear: 1923,
        endYear: 1936,
        startSeason: '1923',
        endSeason: '1936',
        appearances: 40,
        goals: 0,
        sortOrder: 3,
        remark: `按用户确认采用乌拉圭足协官方成年国家队40场0球；首场1923-11-04对巴拉圭，末场按足协为1936-09-20对阿根廷，包含当时计入成年国家队的奥运比赛。RSSSF及部分其他来源列41场0球，末次日期亦有分歧，差额原因未核清。助攻未知。来源：${auf} ；https://www.rsssf.org/miscellaneous/uru-recintlp.html`
      }
    ].map((seed) => ({
      ...seed,
      assists: null,
      position: 'DC',
      showInProfile: true,
      isLoan: false
    }));

    const expected = seeds.map((data) => {
      const matches = before.filter(
        (career) =>
          career.careerType === data.careerType &&
          career.clubId === data.clubId &&
          career.countryId === data.countryId &&
          career.startYear === data.startYear &&
          career.endYear === data.endYear
      );
      assert.ok(matches.length <= 1, '同一效力段不得重复');
      return { data, existing: matches[0] };
    });
    const matchedIds = new Set(expected.flatMap((row) => (row.existing ? [row.existing.id] : [])));
    assert.ok(
      before.every((row) => matchedIds.has(row.id)),
      '发现清单外经历，停止以免覆盖人工数据'
    );

    for (const { data, existing } of expected) {
      const differs =
        !existing ||
        Object.entries(data).some(
          ([key, value]) => existing[key as keyof typeof existing] !== value
        );
      if (verifyOnly) assert.ok(!differs, '经历回读不一致');
      else if (!validateOnly && differs) {
        if (existing) await tx.playerCareer.update({ where: { id: existing.id }, data });
        else await tx.playerCareer.create({ data: { playerId: player.id, ...data } });
      }
    }

    const initial = findInitialClubCareer(seeds);
    assert.equal(initial?.clubId, bella[0].id);
    const playerData = { initialClubId: bella[0].id, initialClub: bella[0].name };
    if (verifyOnly) {
      assert.equal(player.initialClubId, playerData.initialClubId);
      assert.equal(player.initialClub, playerData.initialClub);
    } else if (
      !validateOnly &&
      (player.initialClubId !== playerData.initialClubId ||
        player.initialClub !== playerData.initialClub)
    ) {
      await tx.player.update({ where: { id: player.id }, data: playerData });
    }
    if (!validateOnly) {
      const after = await tx.playerCareer.findMany({ where: { playerId: player.id } });
      assert.equal(after.length, 3);
      for (const { data } of expected) {
        assert.ok(
          after.some((row) =>
            Object.entries(data).every(([key, value]) => row[key as keyof typeof row] === value)
          ),
          '保存后的经历与预期不一致'
        );
      }
    }
    assert.deepEqual(
      await tx.playerTeamHonor.findMany({ where: { playerId: player.id } }),
      honorsBefore,
      '录入经历不得改变荣誉关联'
    );
    console.log(
      `${verifyOnly ? '回读通过' : validateOnly ? '预检通过' : '录入完成'}：贝拉维斯塔1922-1933（赛季1922至1932）322/17、国民1933-1937 74/0、乌拉圭1923-1936 40/0；助攻留空，初始球队为贝拉维斯塔。`
    );
  });
}

void runSeed(prisma, main);
