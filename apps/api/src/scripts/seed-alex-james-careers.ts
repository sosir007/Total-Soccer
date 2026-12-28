import assert from 'node:assert/strict';
import { PlayerCareerType } from '@prisma/client';
import { PrismaService } from '../database/prisma.service.js';
import { PlayersService } from '../players/players.service.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaService();
const apply = process.argv.includes('--apply');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(apply && verifyOnly));
const playerId = 'cmqf2gjub00l5knqc99caczgc';
// 用户确认统计；拉茨98/27仅联赛，其他两家为全赛事。
// https://en.wikipedia.org/wiki/Alex_James_(footballer)
// https://www.arsenal.com/feature/greatest-50-players-46.-alex-james-aFW5j8M6LbQM
// 苏格兰8/3采用London Hearts历史归属，另有8/4版本。
// 录入后复核：维基Later years记载1939年9月为Drumcondra出赛两场，
// 对手均为St. James's Gate，分别属于League of Ireland Shield和Leinster Senior Cup。
// 该段引用Belfast Telegraph（1939-09-06）及Irish Press（1939-09-17）；
// 尚未取得原始报纸，具体比赛日期、比分及个人进球未独立确认，不把联赛0/0当作全赛事数据。
const seeds = [
  {
    uid: '1592',
    name: '拉茨流浪者',
    startYear: 1922,
    endYear: 1925,
    startSeason: '1922-23',
    endSeason: '1924-25',
    appearances: 98,
    goals: 27,
    assists: null,
    isLoan: false
  },
  {
    uid: '700',
    name: '普雷斯顿',
    startYear: 1925,
    endYear: 1929,
    startSeason: '1925-26',
    endSeason: '1928-29',
    appearances: 157,
    goals: 55,
    assists: null,
    isLoan: false
  },
  {
    uid: '602',
    name: '阿森纳',
    startYear: 1929,
    endYear: 1937,
    startSeason: '1929-30',
    endSeason: '1936-37',
    appearances: 261,
    goals: 27,
    assists: null,
    isLoan: false
  },
  {
    uid: '9000000005',
    name: '拉姆康德拉',
    startYear: 1939,
    endYear: 1939,
    startSeason: '1939-40',
    endSeason: '1939-40',
    appearances: 2,
    goals: null,
    assists: null,
    isLoan: false
  }
];

async function main() {
  await prisma.$transaction(async (tx) => {
    const before = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: { careers: true }
    });
    assert.equal(before.uid, '9000000008');
    assert.equal(before.englishName, 'Alex James');
    let drum = await tx.club.findUnique({ where: { importKey: 'manual:drumcondra' } });
    if (!drum) {
      assert.ok(!verifyOnly, '拉姆康德拉尚未创建');
      assert.equal(
        await tx.club.count({
          where: {
            OR: [
              { uid: '9000000005' },
              { englishName: 'Drumcondra FC' },
              { name: { in: ['拉姆康德拉', '德拉姆康德拉'] } }
            ]
          }
        }),
        0
      );
      const ireland = await tx.country.findFirstOrThrow({ where: { name: '爱尔兰' } });
      if (!apply) {
        console.log('预检：需创建拉姆康德拉，临时UID 9000000005');
        return;
      }
      drum = await tx.club.create({
        data: {
          importKey: 'manual:drumcondra',
          uid: '9000000005',
          name: '拉姆康德拉',
          englishName: 'Drumcondra FC',
          alias: '德拉姆康德拉',
          visibleInCatalog: false,
          exists: false,
          countryId: ireland.id,
          countryUid: ireland.uid,
          country: ireland.name,
          federation: ireland.federation,
          federationId: ireland.federationId,
          externalUrl: 'https://en.wikipedia.org/wiki/Drumcondra_F.C.',
          remark: '用户指定站内临时UID，后续确认正式UID后替换。历史球队，暂不展示。'
        }
      });
    }
    assert.equal(drum.alias, '德拉姆康德拉');
    assert.equal(drum.visibleInCatalog, false);
    const clubs = await tx.club.findMany({ where: { uid: { in: seeds.map((s) => s.uid) } } });
    const country = await tx.country.findUniqueOrThrow({ where: { id: before.countryId! } });
    assert.equal(country.name, '苏格兰');
    const common = {
      nationalTeamLevel: 'SENIOR' as const,
      position: before.primaryRole,
      showInProfile: true,
      showInClubProfile: true
    };
    const rows = seeds.map(({ uid, name, ...data }, index) => {
      const matches = clubs.filter((c) => c.uid === uid && c.name === name);
      assert.equal(matches.length, 1, name);
      return {
        ...common,
        ...data,
        showInProfile: uid !== '9000000005',
        showInClubProfile: uid !== '9000000005',
        careerType: PlayerCareerType.CLUB,
        clubId: matches[0].id,
        countryId: null,
        isLegend: ['1592', '700', '602'].includes(uid),
        isRepresentative: uid === '602',
        sortOrder: index + 1,
        remark:
          '按用户确认录入。拉茨98/27为联赛数据；普雷斯顿157/55、阿森纳261/27为全赛事；拉姆康德拉1939年9月两场杯赛，进球与助攻未知留空，隐藏此段展示。赛季按1922-23至1924-25、1925-26至1928-29、1929-30至1936-37；1939年9月对应1939-40。来源：https://en.wikipedia.org/wiki/Alex_James_(footballer)'
      };
    });
    const data = [
      ...rows,
      {
        ...common,
        careerType: PlayerCareerType.COUNTRY,
        clubId: null,
        countryId: country.id,
        startYear: 1925,
        endYear: 1932,
        startSeason: '1925',
        endSeason: '1932',
        appearances: 8,
        goals: 3,
        assists: null,
        isLoan: false,
        isLegend: false,
        isRepresentative: false,
        sortOrder: 5,
        remark:
          '用户确认苏格兰8场3球，1925-1932。1929年对爱尔兰进球有归属争议，采用London Hearts的3球版本。https://www.londonhearts.com/Scotland/players/alexanderwilsonjames.html'
      }
    ];
    assert.equal(
      before.careers.length,
      verifyOnly ? 5 : 0,
      '仅允许首次录入或回读，避免覆盖现有经历'
    );
    if (!apply && !verifyOnly) {
      console.log(JSON.stringify({ mode: 'validate-only', rows: data }, null, 2));
      return;
    }
    for (const row of data) {
      if (verifyOnly) {
        const existing = before.careers.find((c) => c.sortOrder === row.sortOrder);
        assert.ok(existing);
        for (const [key, value] of Object.entries(row))
          assert.equal(existing[key as keyof typeof existing], value, key);
      } else await tx.playerCareer.create({ data: { playerId, ...row } });
    }
    const arsenal = clubs.find((c) => c.uid === '602')!;
    const playerData = { clubId: arsenal.id, clubUid: arsenal.uid, primaryClub: arsenal.name };
    if (apply) await tx.player.update({ where: { id: playerId }, data: playerData });
    const after = await tx.player.findUniqueOrThrow({
      where: { id: playerId },
      include: { careers: true }
    });
    assert.equal(after.careers.length, 5);
    assert.deepEqual(
      { ...after, careers: before.careers, updatedAt: before.updatedAt },
      { ...before, ...playerData }
    );
  });
  if (!apply && !verifyOnly) return;
  const detail = await new PlayersService(prisma).findOne(playerId);
  assert.equal(detail.careers.length, 5);
  assert.equal(detail.profileClubCareers.length, 3);
  assert.equal(detail.representativeClubCareer?.club?.uid, '602');
  assert.deepEqual(
    [...new Set(detail.careers.filter((c) => c.isLegend).map((c) => c.club?.uid))].sort(),
    ['1592', '602', '700']
  );
  console.log(
    JSON.stringify(
      {
        mode: verifyOnly ? 'verify-only' : 'applied',
        name: detail.chineseName,
        careers: detail.careers.map((c) => ({
          club: c.club?.name,
          country: c.country?.name,
          startYear: c.startYear,
          endYear: c.endYear,
          startSeason: c.startSeason,
          endSeason: c.endSeason,
          appearances: c.appearances,
          goals: c.goals,
          assists: c.assists,
          isLegend: c.isLegend,
          isRepresentative: c.isRepresentative,
          isLoan: c.isLoan,
          showInProfile: c.showInProfile,
          showInClubProfile: c.showInClubProfile
        }))
      },
      null,
      2
    )
  );
}

void runSeed(prisma, main);
