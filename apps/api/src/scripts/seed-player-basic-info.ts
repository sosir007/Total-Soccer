import { Prisma, PrismaClient } from '@prisma/client';
import { findInitialClubCareer } from '../players/initial-club.js';
import { runSeed } from './helpers/competition-seed.js';

const prisma = new PrismaClient();
const validateOnly = process.argv.includes('--validate-only');

// 按用户确认的基础资料修正；城市译名与 UID 采用用户指定值，不补录经历或荣誉。
const patches: Array<{ uid: string; data: Prisma.PlayerUncheckedUpdateInput }> = [
  {
    uid: '52',
    data: {
      deathDate: Date.UTC(2026, 6, 31),
      deceased: true,
      staffRoles: '足球总监、青年队主教练、市场部门主管、俱乐部品牌大使、名誉副主席'
    }
  },
  { uid: '7740170', data: { height: 191, staffRoles: '俱乐部主席' } },
  { uid: '65025628', data: { staffRoles: '主教练（临时）' } },
  { uid: '41043865', data: { height: 198, staffRoles: '市场总监、首席执行官' } },
  { uid: '108658', data: { height: 185 } }
];

async function main() {
  await prisma.$transaction(async (tx) => {
    const countries = await tx.country.findMany({ where: { uid: '776' } });
    const country = countries[0];
    if (countries.length !== 1 || country?.name !== '意大利') {
      throw new Error('意大利国家记录不唯一或名称不匹配。');
    }
    const cities = await tx.city.findMany({ where: { uid: '43000424' } });
    if (
      cities.length > 1 ||
      (cities[0] && (cities[0].countryId !== country.id || cities[0].name !== '特雷维尼亚诺'))
    ) {
      throw new Error('出生城市 UID 已关联其他资料，请先人工核对。');
    }
    const city = validateOnly
      ? cities[0]
      : (cities[0] ??
        (await tx.city.create({
          data: {
            importKey: 'manual:city:43000424',
            uid: '43000424',
            name: '特雷维尼亚诺',
            countryId: country.id
          }
        })));

    for (const patch of patches) {
      const players = await tx.player.findMany({ where: { uid: patch.uid } });
      const player = players[0];
      if (players.length !== 1 || !player) {
        throw new Error(`球员 UID ${patch.uid} 不存在或不唯一。`);
      }
      const data = {
        ...patch.data,
        ...(patch.uid === '7740170'
          ? {
              birthCityId: city?.id,
              birthCityUid: '43000424',
              birthCity: '特雷维尼亚诺',
              birthCountryId: country.id
            }
          : {})
      };
      if (!validateOnly) {
        await tx.player.update({ where: { id: player.id }, data });
      }
      console.log(JSON.stringify({ player: player.chineseName, data, validateOnly }));
    }

    const players = await tx.player.findMany({
      where: { careers: { some: { careerType: 'CLUB' } } },
      include: { careers: { include: { club: { select: { id: true, name: true } } } } }
    });
    let synced = 0;
    for (const player of players) {
      const club = findInitialClubCareer(player.careers)?.club;
      if (!club || (player.initialClubId === club.id && player.initialClub === club.name)) {
        continue;
      }
      if (!validateOnly) {
        await tx.player.update({
          where: { id: player.id },
          data: { initialClubId: club.id, initialClub: club.name }
        });
      }
      synced += 1;
      console.log(`${player.chineseName}: 初始球队 ${player.initialClub ?? '-'} -> ${club.name}`);
    }
    console.log(
      `初始球队检查 ${players.length} 人，${validateOnly ? '待同步' : '已同步'} ${synced} 人。`
    );

    const brehme = players.find((player) => player.uid === '41060321');
    if (findInitialClubCareer(brehme?.careers ?? [])?.club?.name !== '萨尔布吕肯') {
      throw new Error('布雷默最早已录入经历与萨尔布吕肯不符，取消本次更新。');
    }
  });
}

void runSeed(prisma, main);
