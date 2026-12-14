import type { PreferredFootTagVariant } from './tag-theme';

const definitions: Record<string, { label: string; variant: PreferredFootTagVariant }> = {
  '0': { label: '仅右脚', variant: 'foot-right-only' },
  '1': { label: '仅左脚', variant: 'foot-left-only' },
  '2': { label: '惯用右脚', variant: 'foot-right-preferred' },
  '3': { label: '惯用左脚', variant: 'foot-left-preferred' },
  '4': { label: '双脚均衡', variant: 'foot-both' }
};

export function getPreferredFootTag(code?: string | null) {
  return code ? (definitions[code] ?? null) : null;
}

export function formatFootRatings(value?: string | null): string | null {
  const pair = value?.trim().match(/^(\d+)\s*[/／]\s*(\d+)$/);
  if (!pair) return null;
  const left = Number(pair[1]);
  const right = Number(pair[2]);
  return left >= 1 && left <= 20 && right >= 1 && right <= 20 ? `${left}/${right}` : null;
}
