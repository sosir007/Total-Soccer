export const PLAYER_POSITION_CODES = [
  'WBR',
  'WBL',
  'DMC',
  'AMC',
  'AMR',
  'AML',
  'ST',
  'MC',
  'ML',
  'MR',
  'DL',
  'DC',
  'DR',
  'GK'
] as const;

export interface PlayerPosition {
  code: (typeof PLAYER_POSITION_CODES)[number];
  rating?: number;
}

export function parsePlayerPositions(value?: string | number | null) {
  let remaining = String(value ?? '')
    .trim()
    .normalize('NFKC');
  const positions: PlayerPosition[] = [];
  const legacyNotes: string[] = [];
  const unknown: string[] = [];
  const seen = new Set<string>();
  let error = '';

  if (remaining === '-') remaining = '';
  while (remaining) {
    const separator = remaining.match(/^[、,，/／|｜;；\s]+/);
    if (separator) {
      remaining = remaining.slice(separator[0].length);
      continue;
    }
    const note = remaining.match(/^\([^)]*\)/);
    if (note) {
      legacyNotes.push(note[0]);
      remaining = remaining.slice(note[0].length);
      continue;
    }
    const word = remaining.match(/^[a-z]+/i)?.[0];
    if (!word || !PLAYER_POSITION_CODES.includes(word.toUpperCase() as PlayerPosition['code'])) {
      const token = remaining.match(/^[^、,，/／|｜;；\s()]+/)?.[0] ?? remaining[0];
      unknown.push(token);
      error ||= `无法识别位置“${token}”，请填写有效位置代码。`;
      remaining = remaining.slice(token.length);
      continue;
    }
    const code = word.toUpperCase() as PlayerPosition['code'];
    remaining = remaining.slice(word.length);
    const numeric = remaining.match(/^\s*[:：]?\s*([+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?)/i);
    let rating: number | undefined;
    if (numeric) {
      remaining = remaining.slice(numeric[0].length);
      const number = Number(numeric[1]);
      if (/^\d+$/.test(numeric[1]) && number >= 1 && number <= 20) rating = number;
      else error ||= `${code}的位置数值须为1–20的整数。`;
    }
    if (seen.has(code)) error ||= `位置${code}重复，请只保留一项。`;
    seen.add(code);
    positions.push({ code, ...(rating === undefined ? {} : { rating }) });
  }

  // Stable sorting keeps equal ratings and all unrated positions in their input order.
  positions.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
  const text = positions
    .map(({ code, rating }) => (rating === undefined ? code : `${code} ${rating}`))
    .join('、');
  return { positions, legacyNotes, unknown, text, error };
}

export function preparePlayerPositions(value: string, original?: string | null) {
  const parsed = parsePlayerPositions(value);
  const hasLegacy = parsed.legacyNotes.length > 0;
  const unchanged = original != null && value === original;
  const error = parsed.error || (hasLegacy ? '请将括号说明改为每个位置单独填写数值。' : '');
  return {
    value: unchanged && error ? value.trim() : parsed.text,
    error: unchanged ? '' : error
  };
}
