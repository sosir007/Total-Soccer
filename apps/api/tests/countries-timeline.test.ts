import assert from 'node:assert/strict';
import test from 'node:test';
import { CountriesService } from '../src/countries/countries.service.js';
import { CatalogStatsService } from '../src/common/catalog-stats.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';
import {
  buildServiceDecades,
  buildSeasonYears,
  collectTimelinePlayers,
  getSeasonPresence
} from '../../web/src/utils/club-timeline.js';
import type { CareerTimelineGroup } from '../../web/src/services/types/catalog.js';

function fixture() {
  const player = {
    id: 'player',
    uid: 'player',
    chineseName: '测试国脚',
    birthDate: new Date('1960-01-01').getTime(),
    primaryRole: 'MC',
    pa: 180
  };
  const spell = (id: string, startYear: number | null, endYear: number | null) => ({
    id,
    countryId: 'country',
    playerId: player.id,
    player,
    position: 'MC',
    positionGroup: null,
    startYear,
    endYear,
    startSeason: null,
    endSeason: null,
    appearances: 10,
    goals: 1,
    assists: null,
    cleanSheets: null,
    goalsConceded: null,
    remark: null
  });
  const careers = [spell('first', 1981, 1982), spell('second', 1995, 1997)];
  const prisma = {
    countrySuccessor: { findMany: async () => [] },
    playerCareer: { findMany: async () => careers },
    player: { findMany: async () => [] }
  } as unknown as PrismaService;
  const service = new CountriesService(prisma, new CatalogStatsService(prisma));
  return { careers, spell, read: () => service['getCountryCareerProfile']('country') };
}

test('国家队接口保留出生分组与各段结构化经历，复用俱乐部规则时不填补离队空档', async () => {
  const { read } = fixture();
  const { careerTimeline } = await read();
  assert.equal(careerTimeline.length, 1);
  assert.equal(careerTimeline[0].decade, '1960-1969');
  assert.equal(careerTimeline[0].items.length, 1);
  assert.equal(careerTimeline[0].items[0].appearances, 20);
  assert.deepEqual(careerTimeline[0].items[0].careerPeriods, [
    { startYear: 1981, endYear: 1982, startSeason: null, endSeason: null },
    { startYear: 1995, endYear: 1997, startSeason: null, endSeason: null }
  ]);
  const players = collectTimelinePlayers(careerTimeline as CareerTimelineGroup[]);
  assert.equal(players.length, 1);
  assert.deepEqual(
    buildServiceDecades(players).map((group) => group.decade),
    ['1990-1999']
  );
  assert.equal(getSeasonPresence(players[0], 1990, 'year'), 'none');
  assert.equal(getSeasonPresence(players[0], 1982, 'year'), 'confirmed');
  assert.equal(getSeasonPresence(players[0], 1997, 'year'), 'confirmed');
  assert.deepEqual(buildSeasonYears(players, 'year'), [1997, 1996, 1995, 1982, 1981]);
});

test('国家队缺失效力区间归入待补，不从出生年份或展示文字猜测', async () => {
  const { careers, spell, read } = fixture();
  careers.splice(0, careers.length, spell('unknown', null, null));
  const profile = await read();
  const players = collectTimelinePlayers(profile.careerTimeline as CareerTimelineGroup[]);
  assert.equal(profile.careerTimeline[0].decade, '1960-1969');
  assert.deepEqual(
    buildServiceDecades(players).map((group) => group.decade),
    ['效力年代待补']
  );
  assert.deepEqual(buildSeasonYears(players, 'year'), []);
});

test('意大利已录入的法切蒂与巴雷西按真实效力时间归入年代', async () => {
  const { careers, spell, read } = fixture();
  const facchetti = spell('facchetti', 1963, 1977);
  facchetti.playerId = 'facchetti';
  facchetti.player = {
    ...facchetti.player,
    id: 'facchetti',
    chineseName: '贾琴托·法切蒂',
    birthDate: new Date('1942-07-18').getTime()
  };
  const baresi = spell('baresi', 1982, 1994);
  baresi.playerId = 'baresi';
  baresi.player = { ...baresi.player, id: 'baresi', chineseName: '弗朗哥·巴雷西' };
  careers.splice(0, careers.length, facchetti, baresi);

  const { careerTimeline } = await read();
  assert.deepEqual(
    careerTimeline.map((group) => group.decade),
    ['1940-1949', '1960-1969']
  );
  const groups = buildServiceDecades(
    collectTimelinePlayers(careerTimeline as CareerTimelineGroup[])
  );
  assert.deepEqual(
    groups.map((group) => ({
      decade: group.decade,
      players: group.items.map((item) => item.player.chineseName)
    })),
    [
      { decade: '1960-1969', players: ['贾琴托·法切蒂'] },
      { decade: '1970-1979', players: ['贾琴托·法切蒂'] },
      { decade: '1980-1989', players: ['弗朗哥·巴雷西'] },
      { decade: '1990-1999', players: ['弗朗哥·巴雷西'] }
    ]
  );
});
