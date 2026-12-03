<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    content?: string | number | null;
    disabled?: boolean;
    lines?: number;
    placement?: 'top' | 'top-start' | 'top-end' | 'bottom' | 'bottom-start' | 'bottom-end';
  }>(),
  {
    content: '',
    disabled: false,
    lines: 1,
    placement: 'top'
  }
);

const textRef = ref<HTMLElement | null>(null);
const isOverflow = ref(false);
let resizeObserver: ResizeObserver | null = null;

const displayContent = computed(() => {
  if (props.content === null || props.content === undefined || props.content === '') {
    return '-';
  }

  return String(props.content);
});

function updateOverflow() {
  const el = textRef.value;

  if (!el) {
    isOverflow.value = false;
    return;
  }

  isOverflow.value = el.scrollWidth > el.clientWidth || el.scrollHeight > el.clientHeight;
}

onMounted(() => {
  nextTick(updateOverflow);

  if (textRef.value) {
    resizeObserver = new ResizeObserver(updateOverflow);
    resizeObserver.observe(textRef.value);
  }
});

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
});

watch([displayContent, () => props.lines], () => {
  nextTick(updateOverflow);
});

const multilineTooltipStyle = {
  maxWidth: 'min(560px, calc(100vw - 32px))',
  maxHeight: 'min(60vh, 480px)',
  overflowY: 'auto' as const,
  overflowWrap: 'anywhere' as const,
  whiteSpace: 'pre-wrap' as const,
  lineHeight: '1.6'
};
</script>

<template>
  <el-tooltip
    :content="displayContent"
    :disabled="disabled || !isOverflow"
    :placement="placement"
    :show-after="180"
    :popper-style="lines > 1 ? multilineTooltipStyle : undefined"
  >
    <span
      ref="textRef"
      class="overflow-tooltip-text"
      :class="{ 'is-multiline': lines > 1 }"
      :style="lines > 1 ? { '-webkit-line-clamp': lines } : undefined"
    >
      <slot>{{ displayContent }}</slot>
    </span>
  </el-tooltip>
</template>

<style scoped lang="scss">
.overflow-tooltip-text {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  vertical-align: bottom;
  white-space: nowrap;

  &.is-multiline {
    display: -webkit-box;
    width: 100%;
    white-space: pre-wrap;
    overflow-wrap: anywhere;
    -webkit-box-orient: vertical;
  }
}
</style>
