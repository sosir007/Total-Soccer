import assert from 'node:assert/strict';
import test from 'node:test';
import { CountriesService } from '../src/countries/countries.service.js';
import type { CatalogStatsService } from '../src/common/catalog-stats.service.js';
import type { PrismaService } from '../src/database/prisma.service.js';

const historical = { id: 'historical', name: '捷克斯洛伐克', uid: '585' };
const czech = { id: 'czech', name: '捷克', uid: '763' };
const slovak = { id: 'slovak', name: '斯洛伐克', uid: '794' };
const player = (id: string, countryId: string) => ({
  id,
  countryId,
  uid: id,
  chineseName: id,
  englishName: id,
  birthDate: Date.UTC(1909, 11, 26),
  primaryRole: 'AMC',
  positions: 'AMC',
  pa: 173,
  externalUrl: null
});
const nejedly = player('nejedly', czech.id);
const slovakPlayer = player('slovak-player', slovak.id);
const unrecorded = player('no-career', czech.id);
const foreign = player('foreign', 'other');
const career = (
  id: string,
  who: typeof nejedly,
  country = historical,
  startYear = 1931,
  endYear = 1939,
  appearances: number | null = 44,
  goals: number | null = 29
) => ({
  id,
  playerId: who.id,
  player: who,
  countryId: country.id,
  country,
  careerType: 'COUNTRY',
  nationalTeamLevel: 'SENIOR',
  showInProfile: true,
  startYear,
  endYear,
  startSeason: String(startYear),
  endSeason: String(endYear),
  position: 'AMC',
  positionGroup: null,
  appearances,
  goals,
  assists: null,
  cleanSheets: null,
  goalsConceded: null,
  remark: null
});

function fixture(rows: ReturnType<typeof career>[], hasInheritance = true) {
  const allPlayers = [nejedly, slovakPlayer, unrecorded, foreign];
  const queries: unknown[] = [];
  const service = new CountriesService(
    {
      countrySuccessor: {
        findMany: async ({ where }: { where: { successorCountryId: string } }) =>
          hasInheritance && [czech.id, slovak.id].includes(where.successorCountryId)
            ? [{ historicalCountryId: historical.id }]
            : []
      },
      playerCareer: {
        findMany: async ({
          where
        }: {
          where: {
            careerType: string;
            nationalTeamLevel: string;
            showInProfile: boolean;
            OR: Array<{
              countryId: string | { in: string[] };
              player?: { countryId: string };
            }>;
          };
        }) => {
          queries.push(where);
          return rows.filter(
            (row) =>
              row.careerType === where.careerType &&
              row.nationalTeamLevel === where.nationalTeamLevel &&
              row.showInProfile === where.showInProfile &&
              where.OR.some(
                (condition) =>
                  (typeof condition.countryId === 'string'
                    ? row.countryId === condition.countryId
                    : condition.countryId.in.includes(row.countryId)) &&
                  (!condition.player || row.player.countryId === condition.player.countryId)
              )
          );
        }
      },
      player: {
        findMany: async ({ where }: { where: { countryId: string } }) =>
          allPlayers.filter((row) => row.countryId === where.countryId)
      }
    } as unknown as PrismaService,
    {} as CatalogStatsService
  );
  return { service, queries };
}

test('捷克和斯洛伐克通用继承各自归属球员的历史经历，保留来源，不把国籍当作效力', async () => {
  const rows = [career('n', nejedly), career('s', slovakPlayer)];
  const before = structuredClone(rows);
  const { service, queries } = fixture(rows);
  for (const [country, expected] of [
    [czech, nejedly],
    [slovak, slovakPlayer]
  ] as const) {
    const profile = await service['getCountryCareerProfile'](country.id);
    const timeline = profile.careerTimeline.flatMap((group) => group.items);
    assert.deepEqual(
      timeline.map((line) => line.player.id),
      [expected.id]
    );
    assert.deepEqual(timeline[0].sourceCountries, [historical]);
    const lineup = profile.lineupByPosition.flatMap((group) => group.items);
    const line = lineup.find((line) => line.player.id === expected.id)!;
    assert.equal(line.appearances, 44);
    assert.equal(line.goals, 29);
    assert.deepEqual(line.sourceCountries, [historical]);
    assert.equal(
      timeline.some((line) => line.player.id === unrecorded.id),
      false
    );
  }
  assert.deepEqual(queries[0], {
    OR: [
      { countryId: czech.id },
      { countryId: { in: [historical.id] }, player: { countryId: czech.id } }
    ],
    careerType: 'COUNTRY',
    showInProfile: true,
    nationalTeamLevel: 'SENIOR'
  });
  assert.deepEqual(rows, before, '展示计算不修改原始经历或球员关联');
});

test('历史国家仍展示实际效力的所有球员；无继承关系的国家不带入历史经历', async () => {
  const rows = [career('n', nejedly), career('s', slovakPlayer)];
  const { service } = fixture(rows);
  const profile = await service['getCountryCareerProfile'](historical.id);
  const timeline = profile.careerTimeline.flatMap((group) => group.items);
  assert.deepEqual(
    timeline.map((line) => line.player.id),
    [nejedly.id, slovakPlayer.id]
  );
  assert.ok(timeline.every((line) => line.sourceCountries.length === 0));
  const unrelated = await fixture(rows, false).service['getCountryCareerProfile'](czech.id);
  assert.equal(unrelated.careerTimeline.length, 0);
});

test('直接经历不受代表国籍限制；隐藏、国奥和无关历史国家的经历不参与继承', async () => {
  const hidden = { ...career('hidden', nejedly), showInProfile: false };
  const olympic = { ...career('olympic', nejedly), nationalTeamLevel: 'OLYMPIC' };
  const unrelated = career('unrelated', nejedly, {
    id: 'unrelated',
    name: '其他历史国家',
    uid: 'x'
  });
  const direct = career('direct', foreign, czech, 2000, 2001, 2, 0);
  const { service } = fixture([hidden, olympic, unrelated, direct]);
  const timeline = (await service['getCountryCareerProfile'](czech.id)).careerTimeline.flatMap(
    (group) => group.items
  );
  assert.deepEqual(
    timeline.map((line) => line.player.id),
    [foreign.id]
  );
  assert.deepEqual(timeline[0].sourceCountries, []);
});

test('同一球员历史及直接多段经历只展示一次，时间和统计合并且来源去重', async () => {
  const rows = [
    career('first', nejedly, historical, 1931, 1934, 20, 10),
    career('second', nejedly, historical, 1935, 1939, 24, 19),
    career('third', nejedly, czech, 1940, 1941, 2, 1)
  ];
  const profile = await fixture(rows).service['getCountryCareerProfile'](czech.id);
  const timeline = profile.careerTimeline.flatMap((group) => group.items);
  assert.equal(timeline.length, 1);
  assert.equal(timeline[0].appearances, 46);
  assert.equal(timeline[0].goals, 30);
  assert.equal(timeline[0].assists, null);
  assert.equal(timeline[0].careerPeriods.length, 3);
  assert.deepEqual(timeline[0].sourceCountries, [historical]);
  const lineup = profile.lineupByPosition
    .flatMap((group) => group.items)
    .filter((line) => line.player.id === nejedly.id);
  assert.equal(lineup.length, 1);
  assert.equal(lineup[0].appearances, 46);
  assert.equal(lineup[0].goals, 30);
  assert.deepEqual(lineup[0].sourceCountries, [historical]);
  assert.equal(lineup[0].period, timeline[0].period);
});
