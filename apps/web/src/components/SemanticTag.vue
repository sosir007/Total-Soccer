<script setup lang="ts">
import { computed } from 'vue';
import type { SemanticTagVariant } from '@/utils/tag-theme';
import { getSemanticTagStyle } from '@/utils/tag-theme';

const props = withDefaults(
  defineProps<{
    variant?: SemanticTagVariant | string | null;
    size?: 'small' | 'default';
    round?: boolean;
  }>(),
  {
    variant: 'neutral',
    size: 'default',
    round: false
  }
);

const tagStyle = computed(() => getSemanticTagStyle(props.variant));
</script>

<template>
  <span
    class="semantic-tag"
    :class="[`semantic-tag--${size}`, { 'is-round': round }]"
    :style="tagStyle"
  >
    <slot />
  </span>
</template>

<style scoped lang="scss">
.semantic-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  max-width: 100%;
  height: 24px;
  padding: 0 var(--tag-padding-x);
  overflow: hidden;
  border: 1px solid;
  border-radius: var(--tag-border-radius);
  font-size: var(--tag-font-size);
  font-weight: 760;
  line-height: 1;
  text-overflow: ellipsis;
  vertical-align: middle;
  white-space: nowrap;
}
</style>
