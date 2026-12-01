<script setup lang="ts" generic="T extends string | number">
import { ElTabs } from 'element-plus';
import SimpleTabs from './SimpleTabs.vue';
import type { SimpleTabOption } from './simple-tabs';

withDefaults(
  defineProps<{
    modelValue: T;
    options: readonly SimpleTabOption<T>[];
    ariaLabel?: string;
  }>(),
  { ariaLabel: '页面视图' }
);
const emit = defineEmits<{
  'update:modelValue': [value: T];
  tabChange: [value: string | number];
}>();
</script>

<template>
  <div class="app-tabs">
    <SimpleTabs
      :model-value="modelValue"
      :options="options"
      :aria-label="ariaLabel"
      class="app-tabs-nav"
      @update:model-value="emit('update:modelValue', $event)"
    />
    <ElTabs
      :model-value="modelValue"
      class="app-tabs-panels"
      @tab-change="emit('tabChange', $event)"
    >
      <slot />
    </ElTabs>
  </div>
</template>

<style scoped lang="scss">
.app-tabs {
  min-width: 0;
}

.app-tabs-nav {
  margin-bottom: 16px;
}

.app-tabs-panels {
  :deep(> .el-tabs__header) {
    display: none;
  }

  :deep(> .el-tabs__content) {
    overflow: visible;
  }
}
</style>
