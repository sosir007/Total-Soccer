<script setup lang="ts">
import { computed } from 'vue';
import SemanticTag from '@/components/SemanticTag.vue';
import { getHairColorVariant } from '@/utils/tag-theme';

const props = defineProps<{
  color?: { code?: string | null; name: string; description?: string | null } | null;
  name?: string | null;
}>();

const displayColor = computed(() =>
  props.color === undefined && props.name ? { name: props.name } : props.color
);
</script>

<template>
  <SemanticTag
    v-if="displayColor?.name"
    :variant="getHairColorVariant(displayColor.code, displayColor.name)"
    :title="displayColor.description || undefined"
    size="small"
  >
    {{ displayColor.name }}
  </SemanticTag>
  <span v-else>-</span>
</template>
