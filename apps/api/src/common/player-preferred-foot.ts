export const PREFERRED_FOOT_DEFINITIONS = [
  { code: '0', name: 'Right only', label: '仅右脚', description: '仅用右脚。' },
  { code: '1', name: 'Left only', label: '仅左脚', description: '仅用左脚。' },
  {
    code: '2',
    name: 'Right preferred',
    label: '惯用右脚',
    description: '惯用右脚，也能使用左脚。'
  },
  { code: '3', name: 'Left preferred', label: '惯用左脚', description: '惯用左脚，也能使用右脚。' },
  { code: '4', name: 'Both', label: '双脚均衡', description: '双脚均衡，左右脚都能熟练使用。' }
] as const;

export type PreferredFootCode = (typeof PREFERRED_FOOT_DEFINITIONS)[number]['code'];
export interface PreferredFootValue {
  code: PreferredFootCode;
  ratings: string | null;
}

// 项目暂定口径（2026-12-14用户确认）：顺序为左/右；仅20/20为双脚均衡。
// 缺失返回null，非法或尚无分类规则的数值返回undefined；不虚构脚力数值。
export function resolvePreferredFootValue(
  value?: string | number | null
): PreferredFootValue | null | undefined {
  const text = String(value ?? '').trim();
  if (!text || text === '-') return null;
  const pair = text.match(/^(\d+)\s*[/／]\s*(\d+)$/);
  if (pair) {
    const left = Number(pair[1]);
    const right = Number(pair[2]);
    if (left < 1 || left > 20 || right < 1 || right > 20) return undefined;
    const ratings = `${left}/${right}`;
    if (left === 20 && right === 20) return { code: '4', ratings };
    if (left === right) return undefined;
    const only = Math.min(left, right) < 10;
    return { code: left > right ? (only ? '1' : '3') : only ? '0' : '2', ratings };
  }
  const aliases: Record<string, PreferredFootCode> = {
    右: '0',
    右脚: '0',
    仅右脚: '0',
    仅用右脚: '0',
    左: '1',
    左脚: '1',
    仅左脚: '1',
    仅用左脚: '1',
    惯用右脚: '2',
    惯用左脚: '3',
    双脚: '4',
    双脚均衡: '4'
  };
  const definition = PREFERRED_FOOT_DEFINITIONS.find(
    (item) => item.code === text || item.name.toLowerCase() === text.toLowerCase()
  );
  const code = definition?.code ?? aliases[text];
  return code ? { code, ratings: null } : undefined;
}
