<script setup lang="ts">
import { computed } from 'vue';
import AbilityBadge from '@/components/AbilityBadge.vue';
import OverflowTooltip from '@/components/OverflowTooltip.vue';
import PositionTags from '@/components/PositionTags.vue';
import SemanticTag from '@/components/SemanticTag.vue';
import type { CareerProfileLine } from '@/services/types/catalog';
import { formatTimelinePeriod } from '@/utils/club-timeline';

const props = defineProps<{ item: CareerProfileLine }>();
const period = computed(() => formatTimelinePeriod(props.item));
const emit = defineEmits<{ openPlayer: [id: string] }>();
</script>

<template>
  <button
    class="lineup-player timeline-player"
    type="button"
    @click="emit('openPlayer', item.player.id)"
  >
    <strong><OverflowTooltip :content="item.player.chineseName" /></strong>
    <div v-if="item.sourceCountries?.length" class="timeline-source-countries">
      <SemanticTag v-for="country in item.sourceCountries" :key="country.id" size="small">
        {{ country.name }}
      </SemanticTag>
    </div>
    <div class="lineup-player-meta">
      <AbilityBadge type="PA" :value="item.player.pa" size="small" />
      <em><OverflowTooltip :content="period || '效力时间待补'" /></em>
      <PositionTags :value="item.position" />
    </div>
  </button>
</template>

<style scoped lang="scss">
.timeline-source-countries {
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
  margin-block: 4px;
}

.timeline-player {
  width: min(100%, 200px);
  min-width: 0;

  &:focus-visible {
    outline: 2px solid var(--color-brand-primary);
    outline-offset: 2px;
  }
}
</style>
