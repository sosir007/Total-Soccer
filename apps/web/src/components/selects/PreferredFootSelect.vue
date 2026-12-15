<script setup lang="ts">
import { computed, onMounted } from 'vue';
import BaseOptionSelect from './BaseOptionSelect.vue';
import { useOptionStore } from '@/stores/options';
import { getPreferredFootTag } from '@/utils/preferred-foot';

const model = defineModel<string>({ default: '' });
const props = withDefaults(
  defineProps<{
    placeholder?: string;
    clearable?: boolean;
    disabled?: boolean;
    chineseLabels?: boolean;
  }>(),
  {
    placeholder: '全部惯用脚',
    clearable: true,
    disabled: false,
    chineseLabels: false
  }
);

const optionStore = useOptionStore();
const footOptions = computed(() =>
  optionStore.preferredFootOptions.map((option) => ({
    ...option,
    label: props.chineseLabels
      ? (getPreferredFootTag(option.code)?.label ?? option.label)
      : option.label,
    keywords: [...(option.keywords ?? []), option.label]
  }))
);

onMounted(() => {
  void optionStore.ensurePreferredFeet();
});
</script>

<template>
  <BaseOptionSelect
    v-model="model"
    :options="footOptions"
    :loading="optionStore.loading.preferredFeet"
    :placeholder="placeholder"
    :clearable="clearable"
    :disabled="disabled"
  />
</template>
