<script setup lang="ts">
import { computed } from 'vue';
import SemanticTag from '@/components/SemanticTag.vue';
import { getEthnicityVariant } from '@/utils/tag-theme';

const props = defineProps<{
  ethnicity?: { code?: string | null; name: string; description?: string | null } | null;
  name?: string | null;
}>();

const label = computed(() => props.ethnicity?.name || props.name);
</script>

<template>
  <SemanticTag
    v-if="label && label !== '-'"
    :variant="getEthnicityVariant(ethnicity?.code)"
    :title="ethnicity?.description || label"
    size="small"
  >
    {{ label }}
  </SemanticTag>
  <span v-else>-</span>
</template>
