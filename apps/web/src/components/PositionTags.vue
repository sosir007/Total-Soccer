<script setup lang="ts">
import { computed } from 'vue';
import SemanticTag from '@/components/SemanticTag.vue';
import { getPositionVariant } from '@/utils/tag-theme';
import type { SemanticTagVariant } from '@/utils/tag-theme';
import { parsePlayerPositions } from '@/utils/player-positions';

interface PositionSegment {
  label: string;
  variant?: SemanticTagVariant;
  muted?: boolean;
}

const props = withDefaults(
  defineProps<{
    value?: string | number | null;
    size?: 'small' | 'default';
    showRatings?: boolean;
  }>(),
  {
    value: '',
    size: 'small',
    showRatings: true
  }
);

const segments = computed<PositionSegment[]>(() => {
  const parsed = parsePlayerPositions(props.value);
  return [
    ...parsed.positions.map(({ code, rating }) => ({
      label: !props.showRatings || rating === undefined ? code : `${code} ${rating}`,
      variant: getPositionVariant(code)
    })),
    ...parsed.unknown.map((label) => ({ label, muted: true }))
  ];
});
</script>

<template>
  <span v-if="segments.length" class="position-tags">
    <template
      v-for="(segment, index) in segments"
      :key="`${segment.label}-${segment.variant ?? 'muted'}-${index}`"
    >
      <SemanticTag v-if="segment.variant" :variant="segment.variant" :size="size">
        {{ segment.label }}
      </SemanticTag>
      <span v-else class="position-tags__extra">{{ segment.label }}</span>
    </template>
  </span>
  <span v-else>-</span>
</template>

<style scoped lang="scss">
.position-tags {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 5px;
  align-items: center;
  max-width: 100%;
  vertical-align: middle;
}

.position-tags__extra {
  min-width: 0;
  overflow: hidden;
  color: var(--text-color-secondary);
  font-size: 12px;
  font-weight: 720;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
