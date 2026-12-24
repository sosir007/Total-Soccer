import assert from 'node:assert/strict';
import { NationalTeamLevel, PlayerCareerType, PrismaClient } from '@prisma/client';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const playerUid = '41026063';
const validateOnly = process.argv.includes('--validate-only');
const verifyOnly = process.argv.includes('--verify-only');
assert.ok(!(validateOnly && verifyOnly));

const clubSeeds = [
  ['侯赛因德尔胜利竞技', 1978, 1983, '1978-79', '1982-83', 104, 62, null, false],
  ['法国竞技', 1983, 1985, '1983-84', '1984-85', 60, 25, null, false],
  ['图尔', 1984, 1985, '1984-85', '1984-85', 7, 2, null, true],
  ['波尔图', 1985, 1991, '1985-86', '1990-91', 138, 71, null, false],
  ['瓦伦西亚', 1987, 1988, '1987-88', '1987-88', 14, 4, null, true],
  ['卡塔尔体育', 1991, 1992, '1991-92', '1991-92', 9, 6, null, false]
] as const;
const legendClubs = new Set<string>(['侯赛因德尔胜利竞技', '波尔图']);
const hiddenClubs = new Set<string>(['图尔', '卡塔尔体育']);

const countrySeed = {
  name: '阿尔及利亚',
  startYear: 1978,
  endYear: 1992,
  startSeason: '1978',
  endSeason: '1992',
  appearances: 87,
  goals: 28,
  assists: null
};

const source = 'https://en.wikipedia.org/wiki/Rabah_Madjer';
const frenchSource = 'https://fr.wikipedia.org/wiki/Rabah_Madjer';
const notes: Record<string, string> = {
  侯赛因德尔胜利竞技: '采用用户确认的104场62球，不混用英文信息框联赛94场58球口径。',
  法国竞技: '采用各项60场25球，联赛50场23球为另一统计范围；图尔租借另列。',
  图尔: '1984-85赛季从法国竞技租借加盟，7场2球。',
  波尔图:
    '保留1985-1991完整合同段及用户确认138场71球；瓦伦西亚租借另列，波尔图累计数据不含租借球队。官方专题另有147场74球口径，不据此覆盖用户确认值。https://www.fcporto.pt/pt/noticias/20241203-pt-vintage-madjer',
  瓦伦西亚: '1987-88赛季由波尔图租借，14场4球。',
  卡塔尔体育:
    '9场6球采用用户确认口径；RSSSF1991-92记联赛最佳射手12球，与此统计存在差异，不宣称9/6是完整联赛统计。https://www.rsssf.org/tablesq/qat92.html'
};

async function main() {
  const player = await prisma.player.findFirstOrThrow({ where: { uid: playerUid } });
  assert.equal(player.chineseName, '拉巴赫·马杰尔');
  const countries = await prisma.country.findMany({ where: { uid: '5', name: '阿尔及利亚' } });
  assert.equal(countries.length, 1);
  const algeria = countries[0];
  const clubs = await prisma.club.findMany({
    where: { name: { in: clubSeeds.map(([name]) => name) } }
  });
  assert.equal(clubs.length, clubSeeds.length, '经历所需俱乐部未全部入库');
  const clubByName = new Map(clubs.map((row) => [row.name, row]));
  assert.equal(clubByName.size, clubSeeds.length, '球队名称不得重复');
  const expectedCountries = ['阿尔及利亚', '法国', '法国', '葡萄牙', '西班牙', '卡塔尔'];
  clubSeeds.forEach(([name], index) =>
    assert.equal(clubByName.get(name)!.country, expectedCountries[index])
  );
  const expected = [
    ...clubSeeds.map(
      (
        [name, startYear, endYear, startSeason, endSeason, appearances, goals, assists, isLoan],
        index
      ) => ({
        careerType: PlayerCareerType.CLUB,
        nationalTeamLevel: NationalTeamLevel.SENIOR,
        clubId: clubByName.get(name)!.id,
        countryId: null,
        startYear,
        endYear,
        startSeason,
        endSeason,
        appearances,
        goals,
        assists,
        cleanSheets: null,
        goalsConceded: null,
        position: player.primaryRole,
        positionGroup: null,
        showInProfile: true,
        showInClubProfile: !hiddenClubs.has(name),
        isLoan,
        isRepresentative: name === '波尔图',
        isLegend: legendClubs.has(name),
        sortOrder: index + 1,
        remark: `按用户确认口径录入，未指定助攻留空；起止赛季按效力赛季核对。${notes[name]}来源：${source}；${frenchSource}`
      })
    ),
    {
      careerType: PlayerCareerType.COUNTRY,
      nationalTeamLevel: NationalTeamLevel.SENIOR,
      clubId: null,
      countryId: algeria.id,
      startYear: countrySeed.startYear,
      endYear: countrySeed.endYear,
      startSeason: countrySeed.startSeason,
      endSeason: countrySeed.endSeason,
      appearances: countrySeed.appearances,
      goals: countrySeed.goals,
      assists: countrySeed.assists,
      cleanSheets: null,
      goalsConceded: null,
      position: player.primaryRole,
      positionGroup: null,
      showInProfile: true,
      showInClubProfile: true,
      isLoan: false,
      isRepresentative: false,
      isLegend: false,
      sortOrder: clubSeeds.length + 1,
      remark: `按用户确认口径录入阿尔及利亚成年国家队87场28球，未指定助攻留空；RSSSF86场28球与NFT正式比赛75场26球另有统计范围，不混用。自然年1978至1992。来源：${source}；${frenchSource}`
    }
  ];
  const initialClub = clubByName.get('侯赛因德尔胜利竞技')!;
  const representativeClub = clubByName.get('波尔图')!;
  const profileData = {
    initialClubId: initialClub.id,
    initialClub: initialClub.name,
    clubId: representativeClub.id,
    clubUid: representativeClub.uid,
    primaryClub: representativeClub.name,
    clubs: clubSeeds
      .filter(([name]) => !hiddenClubs.has(name))
      .map(([name]) => name)
      .join('、')
  };
  const mutableCareerFields = new Set(['isLegend', 'isRepresentative', 'showInClubProfile']);
  const current = await prisma.playerCareer.findMany({ where: { playerId: player.id } });
  assert.ok(
    current.every((row) =>
      expected.some(
        (item) =>
          row.careerType === item.careerType &&
          row.clubId === item.clubId &&
          row.countryId === item.countryId
      )
    ),
    '发现清单外经历，停止写入'
  );
  for (const data of expected) {
    const matches = current.filter(
      (row) =>
        row.careerType === data.careerType &&
        row.clubId === data.clubId &&
        row.countryId === data.countryId
    );
    assert.ok(matches.length <= 1, '同一球队或国家队经历重复');
    if (matches[0]) {
      for (const [key, value] of Object.entries(data)) {
        if (mutableCareerFields.has(key)) continue;
        assert.equal(
          matches[0][key as keyof (typeof matches)[0]],
          value,
          `已有经历字段不一致：${key}`
        );
      }
    }
  }
  if (validateOnly) {
    console.log('预检通过：马杰尔6段俱乐部经历及1段国家队经历，图尔/瓦伦西亚标记租借。');
    return;
  }
  if (!verifyOnly) {
    await prisma.$transaction(async (tx) => {
      for (const data of expected) {
        const exists = await tx.playerCareer.findFirst({
          where: {
            playerId: player.id,
            careerType: data.careerType,
            clubId: data.clubId,
            countryId: data.countryId
          }
        });
        if (!exists) {
          await tx.playerCareer.create({ data: { playerId: player.id, ...data } });
        } else if (
          exists.isLegend !== data.isLegend ||
          exists.isRepresentative !== data.isRepresentative ||
          exists.showInClubProfile !== data.showInClubProfile
        ) {
          await tx.playerCareer.update({
            where: { id: exists.id },
            data: {
              isLegend: data.isLegend,
              isRepresentative: data.isRepresentative,
              showInClubProfile: data.showInClubProfile
            }
          });
        }
      }
      if (
        Object.entries(profileData).some(
          ([key, value]) => player[key as keyof typeof player] !== value
        )
      )
        await tx.player.update({ where: { id: player.id }, data: profileData });
      const after = await tx.player.findUniqueOrThrow({ where: { id: player.id } });
      assert.deepEqual(
        { ...after, updatedAt: player.updatedAt },
        { ...player, ...profileData },
        '只更新指定球队关联，不修改其他基础资料或PA'
      );
      for (const before of current) {
        const after = await tx.playerCareer.findUniqueOrThrow({ where: { id: before.id } });
        assert.deepEqual(
          {
            ...after,
            isLegend: before.isLegend,
            isRepresentative: before.isRepresentative,
            showInClubProfile: before.showInClubProfile,
            updatedAt: before.updatedAt
          },
          before,
          '只修改传奇、代表和球队展示，不覆盖统计、赛季、备注及其他开关'
        );
      }
    });
  }
  const saved = await prisma.playerCareer.findMany({
    where: { playerId: player.id },
    orderBy: { sortOrder: 'asc' }
  });
  assert.equal(saved.length, expected.length);
  for (const data of expected)
    assert.ok(
      saved.some((row) =>
        Object.entries(data).every(([key, value]) => row[key as keyof typeof row] === value)
      )
    );
  const savedPlayer = await prisma.player.findUniqueOrThrow({ where: { id: player.id } });
  for (const [key, value] of Object.entries(profileData))
    assert.equal(savedPlayer[key as keyof typeof savedPlayer], value, `球员关联字段未更新：${key}`);
  console.log(
    `${verifyOnly ? '回读' : '录入'}通过：马杰尔${saved.length}段经历，俱乐部6段、阿尔及利亚国家队1段。`
  );
}

void runSeed(prisma, main);
