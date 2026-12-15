import assert from 'node:assert/strict';
import test from 'node:test';
import {
  FM_POSITION_MAP,
  fmDateToIso,
  generateFmRegen,
  getFmPosition,
  isoDateToFm,
  matchWorkshopUid,
  parseFmRegen,
  workshopMissingNotes
} from '../src/utils/fm-regen.ts';

const sample =
  '"DETAILED_FUTURE_REGEN" "Aaron" "" "Wan-Bissaka" "26/11/2027" "765" "" "3" "16" "5" "182" "72" "2" "DEFENDER_RIGHT_SIDE" "" "7940864" "102" "164" "642"';

test('用户示例保留空字段、出生城市UID及CA位置，解析后生成可完整还原', () => {
  const parsed = parseFmRegen(sample);
  assert.equal(parsed.firstName, 'Aaron');
  assert.equal(parsed.commonName, '');
  assert.equal(parsed.shirtNumber, '');
  assert.equal(parsed.preferredFootCode, '2');
  assert.equal(parsed.birthCityUid, '7940864');
  assert.equal(parsed.pa, '164');
  assert.equal(generateFmRegen(parsed), sample);
  assert.equal(
    generateFmRegen({
      ...parsed,
      hairColorCode: '0',
      ethnicityCode: '0',
      preferredFootCode: '0',
      pa: '0'
    }).includes('"0"'),
    true
  );
});

test('拒绝错位、引号缺失、额外语句、无效枚举、区间PA和错误日期', () => {
  for (const code of [
    sample.slice(0, -1),
    sample + ' extra',
    sample + '\n' + sample,
    sample.replace('"Aaron"', 'Aaron'),
    sample.replace('"164"', '"170–175"'),
    sample.replace('"2" "DEFENDER', '"5" "DEFENDER'),
    sample.replace('"16"', '"21"'),
    sample.replace('26/11/2027', '31/02/2027')
  ]) {
    assert.throws(() => parseFmRegen(code));
  }
  assert.throws(() => generateFmRegen({ ...parseFmRegen(sample), firstName: 'a"b' }), /双引号/);
  assert.throws(() => fmDateToIso('03/13/2027'), /有效日期/);
  assert.equal(fmDateToIso('29/02/2028'), '2028-02-29');
  assert.equal(isoDateToFm('2027-11-26'), '26/11/2027');
});

test('仅按唯一UID匹配，不猜名称；手动选择后移除对应自动备注', () => {
  const rows = [
    { id: '1', uid: '765' },
    { id: '2', uid: '642' }
  ];
  assert.equal(matchWorkshopUid(rows, '765')?.id, '1');
  assert.equal(matchWorkshopUid(rows, '英格兰'), null);
  assert.equal(matchWorkshopUid([...rows, { id: '3', uid: '765' }], '765'), null);
  assert.equal(workshopMissingNotes({ city: '7940864', club: '642' }, {}).length, 2);
  assert.equal(
    workshopMissingNotes({ city: '7940864', club: '642' }, { club: 'manually-selected' }).length,
    1
  );
  assert.deepEqual(
    workshopMissingNotes({ city: '7940864', club: '642' }, { city: 'city', club: 'club' }),
    []
  );
});

test('11个FM位置完整映射，后腰导出MC，翼卫不作为可生成的代表位置', () => {
  assert.equal(Object.keys(FM_POSITION_MAP).length, 11);
  assert.equal(getFmPosition('DMC'), 'MIDFIELDER_CENTRAL');
  assert.equal(getFmPosition('DR'), 'DEFENDER_RIGHT_SIDE');
  assert.equal(getFmPosition('WBL'), null);
  assert.equal(getFmPosition('WBR'), null);
});
