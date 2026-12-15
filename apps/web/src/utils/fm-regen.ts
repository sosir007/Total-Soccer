export const FM_POSITION_MAP = {
  GOALKEEPER: 'GK',
  DEFENDER_LEFT_SIDE: 'DL',
  DEFENDER_RIGHT_SIDE: 'DR',
  DEFENDER_CENTRAL: 'DC',
  MIDFIELDER_LEFT_SIDE: 'ML',
  MIDFIELDER_RIGHT_SIDE: 'MR',
  MIDFIELDER_CENTRAL: 'MC',
  ATTACKING_MIDFIELDER_LEFT_SIDE: 'AML',
  ATTACKING_MIDFIELDER_RIGHT_SIDE: 'AMR',
  ATTACKING_MIDFIELDER_CENTRAL: 'AMC',
  ATTACKER_CENTRAL: 'ST'
} as const;

const fieldNames = [
  'firstName',
  'commonName',
  'lastName',
  'birthDate',
  'nationUid',
  'favouriteTeamUid',
  'ethnicityCode',
  'skinTone',
  'hairColorCode',
  'height',
  'weight',
  'preferredFootCode',
  'position',
  'shirtNumber',
  'birthCityUid',
  'ca',
  'pa',
  'clubUid'
] as const;

export type FmRegenRecord = Record<(typeof fieldNames)[number], string>;

function assertInteger(value: string, label: string, min: number, max: number, optional = false) {
  if (optional && value === '') return;
  if (!/^-?\d+$/.test(value) || Number(value) < min || Number(value) > max) {
    throw new Error(`${label}须为${min}–${max}之间的整数。`);
  }
}

export function fmDateToIso(value: string): string {
  const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) throw new Error('出生日期须使用dd/mm/yyyy格式。');
  const [, day, month, year] = match;
  const iso = `${year}-${month}-${day}`;
  const date = new Date(`${iso}T00:00:00Z`);
  if (
    Number(year) < 100 ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== iso
  ) {
    throw new Error('出生日期不是有效日期。');
  }
  return iso;
}

export function isoDateToFm(value: string | null): string {
  const match = value?.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) throw new Error('请填写出生日期。');
  const date = `${match[3]}/${match[2]}/${match[1]}`;
  fmDateToIso(date);
  return date;
}

function validateRecord(record: FmRegenRecord) {
  if (![record.firstName, record.commonName, record.lastName].some((value) => value.trim())) {
    throw new Error('名、常用名、姓至少填写一项。');
  }
  fmDateToIso(record.birthDate);
  for (const [value, label, optional] of [
    [record.nationUid, '国籍UID', false],
    [record.favouriteTeamUid, '喜爱球队UID', true],
    [record.clubUid, '初始俱乐部UID', true]
  ] as const) {
    if (!(optional && value === '') && !/^\d+$/.test(value)) throw new Error(`${label}须为数字。`);
  }
  assertInteger(record.ethnicityCode, '种族编码', -1, 10);
  assertInteger(record.skinTone, '肤色', 1, 20);
  assertInteger(record.hairColorCode, '发色编码', 0, 7);
  assertInteger(record.height, '身高', 1, 300);
  assertInteger(record.weight, '体重', 1, 300);
  assertInteger(record.preferredFootCode, '惯用脚编码', 0, 4);
  assertInteger(record.shirtNumber, '球衣号码', 0, 99, true);
  assertInteger(record.ca, '游戏CA', 0, 200);
  assertInteger(record.pa, '转世PA', 0, 200);
  if (!Object.hasOwn(FM_POSITION_MAP, record.position))
    throw new Error(`不支持的FM位置：${record.position}。`);
}

export function parseFmRegen(code: string): FmRegenRecord {
  const values: string[] = [];
  let offset = 0;
  const token = /\s*"([^"\r\n]*)"/y;
  const source = code.trim().replace(/^\uFEFF/, '');
  while (offset < source.length) {
    token.lastIndex = offset;
    const match = token.exec(source);
    if (!match) throw new Error(`第${offset + 1}个字符附近格式错误，请检查双引号或多余内容。`);
    values.push(match[1]);
    offset = token.lastIndex;
  }
  if (values.length !== 19)
    throw new Error(`需要19段引号内容（命令和18项参数），当前为${values.length}段。`);
  if (values[0] !== 'DETAILED_FUTURE_REGEN') throw new Error('仅支持DETAILED_FUTURE_REGEN命令。');
  const record = Object.fromEntries(
    fieldNames.map((name, index) => [name, values[index + 1]])
  ) as FmRegenRecord;
  validateRecord(record);
  return record;
}

export function generateFmRegen(record: FmRegenRecord): string {
  validateRecord(record);
  const values = ['DETAILED_FUTURE_REGEN', ...fieldNames.map((name) => record[name])];
  if (values.some((value) => /["\r\n]/.test(value)))
    throw new Error('参数中不能包含双引号或换行。');
  const code = values.map((value) => `"${value}"`).join(' ');
  parseFmRegen(code);
  return code;
}

export function getFmPosition(position: string): string | null {
  const code = position === 'DMC' ? 'MC' : position;
  return Object.entries(FM_POSITION_MAP).find(([, value]) => value === code)?.[0] ?? null;
}

export function matchWorkshopUid<T extends { id: string; uid?: string | null }>(
  rows: T[],
  uid: string
): T | null {
  if (!uid.trim()) return null;
  const matches = rows.filter((row) => row.uid === uid.trim());
  return matches.length === 1 ? matches[0] : null;
}

export function workshopMissingNotes(
  uids: { nation?: string; city?: string; club?: string },
  ids: { nation?: string; city?: string; club?: string }
): string[] {
  return (['nation', 'city', 'club'] as const).flatMap((key) => {
    const label = { nation: '国籍', city: '出生城市', club: '初始俱乐部' }[key];
    return uids[key]?.trim() && !ids[key]
      ? [`FM代码${label}UID ${uids[key]!.trim()}未找到唯一对应记录。`]
      : [];
  });
}
