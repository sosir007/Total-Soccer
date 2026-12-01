<script setup lang="ts" generic="T extends SimpleTabValue">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import type { SimpleTabOption, SimpleTabValue } from './simple-tabs';
import { getNextTabIndex, resolveTabValue } from './simple-tabs';

const props = withDefaults(
  defineProps<{
    modelValue?: T;
    options: readonly SimpleTabOption<T>[];
    type?: 'primary' | 'default';
    block?: boolean;
    wrap?: boolean;
    tabWidth?: number;
    disabled?: boolean;
    ariaLabel?: string;
  }>(),
  {
    modelValue: undefined,
    type: 'primary',
    block: false,
    wrap: false,
    tabWidth: undefined,
    disabled: false,
    ariaLabel: '视图切换'
  }
);
const emit = defineEmits<{
  'update:modelValue': [value: T];
  change: [value: T];
}>();
const track = ref<HTMLElement>();
const slider = ref({ left: 0, top: 0, width: 0, height: 0 });
const activeValue = computed(() => resolveTabValue(props.options, props.modelValue));
const activeIndex = computed(() =>
  props.options.findIndex((item) => item.value === activeValue.value)
);
const tabFocusIndex = computed(() =>
  activeIndex.value >= 0 && !props.options[activeIndex.value]?.disabled
    ? activeIndex.value
    : props.options.findIndex((item) => !item.disabled)
);
const sliderStyle = computed(() => ({
  transform: `translate(${slider.value.left}px, ${slider.value.top}px)`,
  width: `${slider.value.width}px`,
  height: `${slider.value.height}px`,
  opacity: activeIndex.value >= 0 && slider.value.width > 0 ? 1 : 0
}));
let observer: ResizeObserver | undefined;

function buttons() {
  return Array.from(track.value?.querySelectorAll<HTMLButtonElement>('.simple-tabs-item') ?? []);
}

function measure() {
  const item = buttons()[activeIndex.value];
  if (!item) {
    slider.value = { left: 0, top: 0, width: 0, height: 0 };
    return;
  }
  slider.value = {
    left: item.offsetLeft,
    top: item.offsetTop,
    width: item.offsetWidth,
    height: item.offsetHeight
  };
}

function select(option: SimpleTabOption<T>) {
  if (props.disabled || option.disabled || option.value === activeValue.value) return;
  emit('update:modelValue', option.value);
  emit('change', option.value);
}

async function moveFocus(event: KeyboardEvent, index: number) {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(event.key))
    return;
  event.preventDefault();
  const next = getNextTabIndex(props.options, index, event.key);
  if (next < 0 || props.disabled) return;
  select(props.options[next]);
  await nextTick();
  buttons()[next]?.focus();
}

watch(
  () => [props.modelValue, props.options, props.block, props.wrap, props.tabWidth],
  async () => {
    await nextTick();
    measure();
    if (observer && track.value) {
      observer.disconnect();
      observer.observe(track.value);
      buttons().forEach((button) => observer!.observe(button));
    }
  },
  { deep: true, flush: 'post' }
);

onMounted(() => {
  measure();
  if (typeof ResizeObserver !== 'undefined' && track.value) {
    observer = new ResizeObserver(measure);
    observer.observe(track.value);
    buttons().forEach((button) => observer!.observe(button));
  }
});
onBeforeUnmount(() => observer?.disconnect());
</script>

<template>
  <div
    class="simple-tabs"
    :class="{
      'is-block': block,
      'is-wrap': wrap,
      'is-primary': type === 'primary',
      'is-disabled': disabled
    }"
  >
    <div
      ref="track"
      class="simple-tabs-track"
      role="tablist"
      :aria-label="ariaLabel"
      :aria-disabled="disabled || undefined"
    >
      <span class="simple-tabs-slider" :style="sliderStyle" aria-hidden="true" />
      <button
        v-for="(option, index) in options"
        :key="`${typeof option.value}:${option.value}`"
        class="simple-tabs-item"
        :class="{ 'is-selected': option.value === activeValue }"
        :style="tabWidth && !block ? { minWidth: `${tabWidth}px` } : undefined"
        :data-label="option.label"
        type="button"
        role="tab"
        :aria-selected="option.value === activeValue"
        :tabindex="index === tabFocusIndex ? 0 : -1"
        :disabled="disabled || option.disabled"
        @click="select(option)"
        @keydown="moveFocus($event, index)"
      >
        <span class="simple-tabs-label"
          ><slot name="item" :item="option">{{ option.label }}</slot></span
        >
      </button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.simple-tabs {
  display: inline-flex;
  min-width: 0;
  max-width: 100%;
  padding: 2px;
  overflow-x: auto;
  border: 1px solid var(--color-tabs-border);
  border-radius: 8px;
  background: var(--color-tabs-track);
  scrollbar-width: thin;
}

.simple-tabs-track {
  position: relative;
  display: flex;
  min-width: 0;
  flex: 0 0 auto;
  gap: 2px;
  align-items: stretch;
}

.simple-tabs-slider {
  position: absolute;
  top: 0;
  left: 0;
  z-index: 0;
  border-radius: 6px;
  background: var(--color-surface-default);
  pointer-events: none;
  transition:
    transform 0.25s cubic-bezier(0.4, 0, 0.2, 1),
    width 0.25s,
    height 0.25s,
    opacity 0.15s;
}

.simple-tabs-item {
  position: relative;
  z-index: 1;
  display: inline-grid;
  min-width: 80px;
  min-height: 28px;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  padding: 4px 14px;
  border: 0;
  border-radius: 6px;
  color: var(--text-color-regular);
  font: inherit;
  font-size: 13px;
  font-variant-numeric: tabular-nums;
  line-height: 20px;
  white-space: nowrap;
  background: transparent;
  cursor: pointer;
  transition: color 0.2s;

  &:hover:not(:disabled),
  &.is-selected {
    color: var(--color-brand-primary);
  }

  &.is-selected {
    font-weight: 700;
  }

  &:focus-visible {
    outline: 2px solid var(--color-brand-primary);
    outline-offset: -2px;
  }

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  &::after {
    grid-area: 1 / 1;
    height: 0;
    overflow: hidden;
    font-weight: 700;
    visibility: hidden;
    content: attr(data-label);
  }
}

.simple-tabs-label {
  grid-area: 1 / 1;
}

.is-primary {
  .simple-tabs-slider {
    background: var(--color-brand-primary);
  }

  .simple-tabs-item.is-selected {
    color: var(--text-color-white);
  }
}

.is-block {
  display: flex;
  width: 100%;

  .simple-tabs-track {
    flex: 1 1 auto;
  }

  .simple-tabs-item {
    flex: 1 0 0;
  }
}

.is-wrap {
  overflow: visible;

  .simple-tabs-track {
    flex: 1 1 auto;
    flex-wrap: wrap;
  }
}

@media (prefers-reduced-motion: reduce) {
  .simple-tabs-slider {
    transition: none;
  }
}
</style>
