<script setup lang="ts">
import { computed } from 'vue';
import SemanticTag from '@/components/SemanticTag.vue';
import { formatFootRatings, getPreferredFootTag } from '@/utils/preferred-foot';

const props = withDefaults(
  defineProps<{
    foot?: { code?: string | null; name?: string | null } | null;
    ratings?: string | null;
    showRatings?: boolean;
  }>(),
  { foot: null, ratings: null, showRatings: false }
);
const tag = computed(() => getPreferredFootTag(props.foot?.code));
const numbers = computed(() => (props.showRatings ? formatFootRatings(props.ratings) : null));
</script>

<template>
  <span v-if="tag" class="preferred-foot-value">
    <SemanticTag :variant="tag.variant" size="small">{{ tag.label }}</SemanticTag>
    <span v-if="numbers">（{{ numbers }}）</span>
  </span>
  <span v-else>-</span>
</template>

<style scoped lang="scss">
.preferred-foot-value {
  display: inline-flex;
  align-items: center;
  vertical-align: middle;
  white-space: nowrap;
}
</style>
