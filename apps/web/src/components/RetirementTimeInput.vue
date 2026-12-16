<script setup lang="ts">
import { ref, watch } from 'vue';

const date = defineModel<string>('date', { default: '' });
const year = defineModel<number | null>('year', { default: null });
const mode = ref<'date' | 'year'>('date');

watch(
  [date, year],
  ([dateValue, yearValue]) => {
    if (dateValue) mode.value = 'date';
    else if (yearValue != null) mode.value = 'year';
  },
  { immediate: true, flush: 'sync' }
);

function changeMode(value: 'date' | 'year') {
  if (value === mode.value) return;
  date.value = '';
  year.value = null;
  mode.value = value;
}

function setDate(value: string | null) {
  year.value = null;
  date.value = value || '';
}

function setYear(value: string | null) {
  date.value = '';
  year.value = value ? Number(value) : null;
}
</script>

<template>
  <div class="retirement-time-input">
    <el-select
      :model-value="mode"
      class="retirement-time-mode"
      aria-label="退役时间精度"
      @update:model-value="changeMode"
    >
      <el-option label="完整日期" value="date" />
      <el-option label="年份" value="year" />
    </el-select>
    <el-date-picker
      v-if="mode === 'year'"
      :model-value="year == null ? '' : String(year)"
      type="year"
      value-format="YYYY"
      format="YYYY"
      aria-label="退役年份"
      clearable
      placeholder="选择退役年份"
      @update:model-value="setYear"
    />
    <el-date-picker
      v-else
      :model-value="date"
      type="date"
      value-format="YYYY-MM-DD"
      aria-label="退役日期"
      clearable
      placeholder="选择退役日期"
      @update:model-value="setDate"
    />
  </div>
</template>

<style scoped lang="scss">
.retirement-time-input {
  display: flex;
  gap: 8px;
  width: 100%;
  min-width: 0;

  .retirement-time-mode {
    flex: 0 0 108px;
  }

  :deep(.el-date-editor) {
    flex: 1;
    width: 0;
    min-width: 0;
  }
}
</style>
