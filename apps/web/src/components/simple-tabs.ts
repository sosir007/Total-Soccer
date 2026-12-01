export type SimpleTabValue = string | number | boolean;

export interface SimpleTabOption<T extends SimpleTabValue = SimpleTabValue> {
  label: string;
  value: T;
  disabled?: boolean;
}

export function resolveTabValue<T extends SimpleTabValue>(
  options: readonly SimpleTabOption<T>[],
  value?: T
) {
  return value ?? options.find((option) => !option.disabled)?.value;
}

export function getNextTabIndex<T extends SimpleTabValue>(
  options: readonly SimpleTabOption<T>[],
  index: number,
  key: string
) {
  const enabled = options
    .map((option, i) => ({ option, i }))
    .filter(({ option }) => !option.disabled);
  if (!enabled.length) return -1;
  if (key === 'Home') return enabled[0].i;
  if (key === 'End') return enabled[enabled.length - 1].i;
  const current = enabled.findIndex((item) => item.i === index);
  const direction = ['ArrowLeft', 'ArrowUp'].includes(key) ? -1 : 1;
  return enabled[(current + direction + enabled.length) % enabled.length].i;
}
