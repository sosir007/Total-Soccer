import assert from 'node:assert/strict';
import { PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');

// 用户确认的资料修正与球队标记。生日采用AUF及国民档案的3月24日，
// 与Olympedia的5月24日有分歧；位置与教练任期参考球员维基资料。
// https://www.auf.org.uy/jose-nasazzi-yarza/
// https://atilio.uy/jugador:1267
// https://en.wikipedia.org/wiki/Jos%C3%A9_Nasazzi
async function main() {
  await prisma.$transaction(async (tx) => {
    const players = await tx.player.findMany({
      where: { uid: '41016118' },
      include: {
        careers: { include: { club: true } },
        nationalities: true,
        teamHonors: true,
        honors: true,
        awardRecipients: true,
        paEvaluation: true
      }
    });
    assert.equal(players.length, 1, '纳萨兹UID必须唯一');
    const player = players[0];
    assert.equal(player.chineseName, '何塞·纳萨兹');
    assert.equal(player.englishName, 'José Nasazzi');
    const clubCareers = player.careers.filter((career) => career.careerType === 'CLUB');
    assert.equal(clubCareers.length, 2, '只修改已核对的两段俱乐部经历');
    const bella = clubCareers.filter(
      (career) =>
        career.club?.uid === '1915' && career.startYear === 1922 && career.endYear === 1933
    );
    const nacional = clubCareers.filter(
      (career) =>
        career.club?.uid === '1921' && career.startYear === 1933 && career.endYear === 1937
    );
    assert.equal(bella.length, 1, '贝拉维斯塔经历必须唯一');
    assert.equal(nacional.length, 1, '国民经历必须唯一');
    const representativeClub = bella[0].club;
    assert.ok(representativeClub);
    assert.equal(representativeClub.name, '贝拉维斯塔');
    assert.equal(nacional[0].club?.name, '乌拉圭国民');
    assert.equal(representativeClub.countryId, player.countryId);
    assert.equal(nacional[0].club?.countryId, player.countryId);

    const profileData = {
      birthDate: Date.UTC(1901, 2, 24),
      positions: 'DC、DR',
      staffRoles: '乌拉圭国家队主教练（1942-1945）',
      clubId: representativeClub.id,
      clubUid: representativeClub.uid,
      primaryClub: representativeClub.name
    };
    if (!validateOnly && !verifyOnly) {
      const differs = Object.entries(profileData).some(
        ([key, value]) => player[key as keyof typeof player] !== value
      );
      if (differs) await tx.player.update({ where: { id: player.id }, data: profileData });
      for (const career of clubCareers) {
        const data = { isRepresentative: career.id === bella[0].id, isLegend: true };
        if (
          career.isRepresentative !== data.isRepresentative ||
          career.isLegend !== data.isLegend
        ) {
          await tx.playerCareer.update({ where: { id: career.id }, data });
        }
      }
    }

    if (!validateOnly) {
      const after = await tx.player.findUniqueOrThrow({
        where: { id: player.id },
        include: {
          careers: { include: { club: true } },
          nationalities: true,
          teamHonors: true,
          honors: true,
          awardRecipients: true,
          paEvaluation: true
        }
      });
      for (const [key, value] of Object.entries(profileData)) {
        assert.equal(after[key as keyof typeof after], value, `资料回读不一致：${key}`);
      }
      assert.equal(after.careers.length, player.careers.length);
      assert.equal(after.careers.filter((career) => career.isRepresentative).length, 1);
      for (const before of player.careers) {
        const saved = after.careers.find((career) => career.id === before.id);
        assert.ok(saved, '保留原经历ID');
        const expected =
          before.careerType === 'CLUB'
            ? { ...before, isRepresentative: before.id === bella[0].id, isLegend: true }
            : before;
        assert.deepEqual({ ...saved, updatedAt: before.updatedAt }, expected);
      }
      // 除本次批准的字段和两段球队标记外，所有资料与关联保持原值。
      assert.deepEqual(
        {
          ...after,
          ...Object.fromEntries(
            Object.keys(profileData).map((key) => [key, player[key as keyof typeof player]])
          ),
          careers: player.careers,
          updatedAt: player.updatedAt
        },
        player
      );
    }
    console.log(
      `${validateOnly ? '预检通过' : verifyOnly ? '回读通过' : '修改完成'}：生日1901-03-24，位置DC、DR，补充乌拉圭国家队主教练（1942-1945）；贝拉维斯塔为代表及传奇，国民仅传奇。`
    );
  });
}

void runSeed(prisma, main);
