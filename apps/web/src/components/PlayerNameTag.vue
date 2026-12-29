<script setup lang="ts">
import { computed } from 'vue';
import EntityLink, { type EntityTagRef } from '@/components/EntityLink.vue';
import SemanticTag from '@/components/SemanticTag.vue';
import { getCountryVariant } from '@/utils/tag-theme';

const props = defineProps<{
  id?: string | null;
  name?: string | null;
  country?: EntityTagRef | null;
}>();

const variant = computed(() =>
  getCountryVariant(
    props.country,
    props.country?.federationRef?.name ?? props.country?.federationRef?.code
  )
);
</script>

<template>
  <EntityLink :id="id" type="player" :name="name" class="player-name-link">
    <SemanticTag :variant="variant" size="small">
      <span class="player-name-label">{{ name || '-' }}</span>
    </SemanticTag>
  </EntityLink>
</template>

<style scoped lang="scss">
.player-name-link {
  display: inline-flex;
  max-width: 100%;
  vertical-align: middle;

  &:hover {
    text-decoration: none;
  }
}

.player-name-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
