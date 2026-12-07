<script setup lang="ts">
import { computed } from 'vue';
import EntityLink, { type EntityTagRef } from '@/components/EntityLink.vue';

const props = defineProps<{
  type: 'country' | 'club' | 'player' | 'competition' | 'award';
  id?: string | null;
  title?: string | number | null;
  subtitle?: string | number | null;
  muted?: boolean;
  appearance?: 'auto' | 'text';
  entity?: EntityTagRef | null;
}>();

const isTeam = computed(
  () => props.appearance !== 'text' && (props.type === 'country' || props.type === 'club')
);
</script>

<template>
  <EntityLink v-if="isTeam" :id="id" :type="type" :name="title" :muted="muted" :entity="entity" />
  <EntityLink
    v-else
    :id="id"
    :type="type"
    :name="title"
    :muted="muted"
    :appearance="appearance"
    class="entity-name-cell"
  >
    <strong>{{ title || '-' }}</strong>
    <span v-if="subtitle !== null && subtitle !== undefined && subtitle !== ''">
      {{ subtitle }}
    </span>
  </EntityLink>
</template>
