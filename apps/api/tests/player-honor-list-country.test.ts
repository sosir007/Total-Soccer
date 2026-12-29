import assert from 'node:assert/strict';
import test from 'node:test';
import { PlayerCareerType } from '@prisma/client';
import type { PrismaService } from '../src/database/prisma.service.js';
import { PlayersService } from '../src/players/players.service.js';

const germany = { id: 'germany', name: '德国' };
const westGermany = { id: 'west-germany', name: '西德' };
const argentina = { id: 'argentina', name: '阿根廷' };
const spain = { id: 'spain', name: '西班牙' };

function career(country: typeof germany) {
  return { careerType: PlayerCareerType.COUNTRY, countryId: country.id, country };
}

function trophy(
  country: typeof germany,
  year: number,
  placement: 'CHAMPION' | 'RUNNER_UP',
  linkedCareer: ReturnType<typeof career> | null
) {
  return {
    isScoring: true,
    career: linkedCareer,
    standing: {
      country,
      placement,
      edition: {
        id: `world-cup-${year}`,
        name: `${year}年`,
        year,
        season: null,
        competition: {
          id: 'world-cup',
          code: 'FIFA_WORLD_CUP',
          name: '世界杯',
          targetType: 'COUNTRY',
          scopeType: 'GLOBAL',
          category: '国际',
          level: '一级',
          format: '杯赛',
          sortOrder: 1
        }
      }
    }
  };
}

function list(careers: ReturnType<typeof career>[], teamHonors: ReturnType<typeof trophy>[]) {
  const service = new PlayersService({} as PrismaService);
  return service['buildPlayerHonorListRow'](
    {
      id: 'player',
      uid: 'player',
      countryId: careers[0]?.countryId,
      careers,
      teamHonors,
      awardRecipients: [],
      honors: []
    } as never,
    [],
    []
  );
}

test('西德荣誉属于同一段德国经历时，荣誉清单省略国名且保留年份和名次', () => {
  const germanCareer = career(germany);
  const honors = [
    trophy(westGermany, 1986, 'RUNNER_UP', germanCareer),
    trophy(westGermany, 1990, 'CHAMPION', germanCareer)
  ];
  const before = structuredClone(honors);
  const row = list([germanCareer], honors);
  assert.equal(row.cells.worldCupTrophy.text, '1986 亚军，1990');
  assert.doesNotMatch(row.cells.worldCupTrophy.text, /西德|德国/);
  assert.deepEqual(honors, before, '只调整展示，不改原赛事记录');
});

test('真实代表两个国家队时，仍显示各条荣誉所属国家', () => {
  const argentineCareer = career(argentina);
  const spanishCareer = career(spain);
  const row = list(
    [argentineCareer, spanishCareer],
    [
      trophy(argentina, 1986, 'CHAMPION', argentineCareer),
      trophy(spain, 2010, 'CHAMPION', spanishCareer)
    ]
  );
  assert.match(row.cells.worldCupTrophy.text, /1986 阿根廷/);
  assert.match(row.cells.worldCupTrophy.text, /2010 西班牙/);
});

test('未关联具体经历时保留原判断，不凭不同国家名称推定同一代表队', () => {
  const row = list(
    [career(germany)],
    [trophy(germany, 2014, 'CHAMPION', null), trophy(westGermany, 1990, 'CHAMPION', null)]
  );
  assert.match(row.cells.worldCupTrophy.text, /1990 西德/);
  assert.doesNotMatch(row.cells.worldCupTrophy.text, /2014 德国/);
});

test('国籍列只取成年国家队，国奥经历及奥运荣誉保持完整', () => {
  const cameroon = { id: 'cameroon', name: '喀麦隆' };
  const senior = {
    ...career(cameroon),
    nationalTeamLevel: 'SENIOR',
    showInProfile: true,
    startYear: 1995,
    endYear: 2004
  };
  const olympic = {
    ...career(cameroon),
    nationalTeamLevel: 'OLYMPIC',
    showInProfile: true,
    startYear: 2000,
    endYear: 2000
  };
  const honor = trophy(cameroon, 2000, 'CHAMPION', olympic);
  Object.assign(honor.standing.edition.competition, {
    id: 'olympics',
    code: 'OLYMPIC_GAMES',
    name: '奥运会',
    category: '其他'
  });
  const careers = [senior, olympic];
  const honors = [honor];
  const before = structuredClone({ careers, honors });
  const row = list(careers, honors);

  assert.deepEqual(
    row.countryTeams.map(({ id, name, period }) => ({ id, name, period })),
    [{ id: 'cameroon', name: '喀麦隆', period: '1995-2004' }]
  );
  assert.match(row.cells.otherCountryTrophy.text, /2000.*奥运会/);
  assert.deepEqual({ careers, honors }, before);
});

test('成年国家队多国经历及旧记录默认层级继续展示，隐藏经历仍排除', () => {
  const row = list(
    [
      { ...career(argentina), showInProfile: true, startYear: 1947, endYear: 1947 },
      {
        ...career(spain),
        nationalTeamLevel: 'SENIOR',
        showInProfile: true,
        startYear: 1957,
        endYear: 1961
      },
      { ...career(germany), nationalTeamLevel: 'SENIOR', showInProfile: false }
    ],
    []
  );
  assert.deepEqual(
    row.countryTeams.map(({ id }) => id),
    ['argentina', 'spain']
  );
});

test('只有国奥经历时回退基础国籍，不把国奥年份作为成年队经历', () => {
  const service = new PlayersService({} as PrismaService);
  const row = service['buildPlayerHonorListCountryTeams']({
    country: argentina,
    careers: [
      {
        ...career(argentina),
        nationalTeamLevel: 'OLYMPIC',
        showInProfile: true,
        startYear: 2008,
        endYear: 2008
      }
    ]
  } as never);
  assert.deepEqual(
    row.map(({ id, period }) => ({ id, period })),
    [{ id: 'argentina', period: null }]
  );
});
