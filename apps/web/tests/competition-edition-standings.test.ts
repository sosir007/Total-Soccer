import assert from 'node:assert/strict';
import test from 'node:test';
import type { CompetitionEdition, CompetitionStanding } from '../src/services/types/competitions';
import type { PlacementField } from '../src/views/tianji/CompetitionDetailView/components/types';
import { getEditionStanding } from '../src/views/tianji/CompetitionDetailView/components/edition-standings';

const third: PlacementField = {
  key: 'THIRD_PLACE',
  label: '季军',
  placement: 'THIRD_PLACE',
  standingOrder: 0
};
const third1 = { ...third, key: 'THIRD_PLACE_1', standingOrder: 1 };
const third2 = { ...third, key: 'THIRD_PLACE_2', standingOrder: 2 };
const fourth: PlacementField = {
  key: 'FOURTH_PLACE',
  label: '殿军',
  placement: 'FOURTH_PLACE',
  standingOrder: 0
};
function standing(
  id: string,
  placement: CompetitionStanding['placement'],
  standingOrder = 0
): CompetitionStanding {
  return { id, placement, standingOrder, countryId: id, country: { id, name: id } };
}
function edition(
  standingMode: CompetitionEdition['standingMode'],
  standings: CompetitionStanding[]
) {
  return { standingMode, standings };
}

test('正常前四只显示季军和殿军，不重复填季军1和2', () => {
  const row = edition('THIRD_PLACE_MATCH', [
    standing('荷兰', 'THIRD_PLACE'),
    standing('瑞典', 'FOURTH_PLACE')
  ]);
  assert.equal(getEditionStanding(row, third)?.country?.name, '荷兰');
  assert.equal(getEditionStanding(row, fourth)?.country?.name, '瑞典');
  assert.equal(getEditionStanding(row, third1), undefined);
  assert.equal(getEditionStanding(row, third2), undefined);
});

test('1900、1904只有前三的届次也只填普通季军', () => {
  const row = edition('LEAGUE_TOP_THREE', [standing('比利时', 'THIRD_PLACE')]);
  assert.equal(getEditionStanding(row, third)?.country?.name, '比利时');
  for (const field of [fourth, third1, third2])
    assert.equal(getEditionStanding(row, field), undefined);
});

test('1972并列季军只填季军1和2，普通季军和殿军均留空', () => {
  const row = edition('DOUBLE_THIRD_PLACE', [
    standing('苏联', 'THIRD_PLACE', 1),
    standing('东德', 'THIRD_PLACE', 2)
  ]);
  assert.equal(getEditionStanding(row, third), undefined);
  assert.equal(getEditionStanding(row, fourth), undefined);
  assert.equal(getEditionStanding(row, third1)?.country?.name, '苏联');
  assert.equal(getEditionStanding(row, third2)?.country?.name, '东德');
});

test('旧并列数据的零序号只兼容季军1，不回填普通季军', () => {
  const row = edition('DOUBLE_THIRD_PLACE', [
    standing('苏联', 'THIRD_PLACE'),
    standing('东德', 'THIRD_PLACE', 2)
  ]);
  assert.equal(getEditionStanding(row, third1)?.country?.name, '苏联');
  assert.equal(getEditionStanding(row, third), undefined);
});

test('仅冠亚军或四强模式不显示普通或并列季军，冠军和亚军查询保持正常', () => {
  for (const mode of ['FINAL_ONLY', 'SEMI_FINALISTS'] as const) {
    const row = edition(mode, [standing('冠军', 'CHAMPION'), standing('亚军', 'RUNNER_UP')]);
    for (const field of [third, fourth, third1, third2])
      assert.equal(getEditionStanding(row, field), undefined);
    const champion: PlacementField = {
      key: 'CHAMPION',
      label: '冠军',
      placement: 'CHAMPION',
      standingOrder: 0
    };
    assert.equal(getEditionStanding(row, champion)?.country?.name, '冠军');
  }
});
