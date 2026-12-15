<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import IconFont from '@/components/IconFont.vue';
import BaseOptionSelect from '@/components/selects/BaseOptionSelect.vue';
import { useOptionStore } from '@/stores/options';
import { fetchCountryHistory, updateCountryHistory } from '@/services/modules/catalog';
import type { CountryHistory } from '@/services/types/catalog';

const visible = defineModel<boolean>({ default: false });
const props = defineProps<{ countryId?: string }>();
const emit = defineEmits<{ saved: [] }>();
const options = useOptionStore();
const selectedId = ref('');
const loading = ref(false);
const saving = ref(false);
const error = ref('');
const loadedId = ref('');
const history = ref<CountryHistory | null>(null);
const form = reactive({
  isHistorical: false,
  successorCountryIds: [] as string[],
  detailRedirectCountryId: ''
});
let requestId = 0;
const countries = computed(() =>
  options.countries.map((row) => ({ id: row.id, value: row.id, label: row.name, uid: row.uid }))
);
const targets = computed(() => countries.value.filter((row) => row.value !== selectedId.value));
async function load() {
  const request = ++requestId;
  loadedId.value = '';
  history.value = null;
  error.value = '';
  loading.value = false;
  if (!selectedId.value) return;
  loading.value = true;
  try {
    const row = await fetchCountryHistory(selectedId.value);
    if (request !== requestId) return;
    history.value = row;
    loadedId.value = row.id;
    Object.assign(form, {
      isHistorical: row.isHistorical,
      successorCountryIds: row.successorCountries.map((item) => item.id),
      detailRedirectCountryId: row.detailRedirectCountryId ?? ''
    });
  } catch (e) {
    if (request === requestId) error.value = e instanceof Error ? e.message : '读取失败。';
  } finally {
    if (request === requestId) loading.value = false;
  }
}
watch(selectedId, () => {
  if (visible.value) void load();
});
watch(visible, async (open) => {
  if (!open) {
    requestId++;
    return;
  }
  selectedId.value = props.countryId ?? '';
  void load();
  try {
    await options.ensureCountries();
  } catch (e) {
    error.value = e instanceof Error ? e.message : '国家选项加载失败。';
  }
});
async function save() {
  if (saving.value || loading.value || loadedId.value !== selectedId.value || !loadedId.value)
    return;
  saving.value = true;
  error.value = '';
  try {
    history.value = await updateCountryHistory(loadedId.value, {
      ...form,
      detailRedirectCountryId: form.detailRedirectCountryId || null
    });
    options.invalidate('countries');
    emit('saved');
    ElMessage.success('国家历史关系已保存。');
    visible.value = false;
  } catch (e) {
    error.value = e instanceof Error ? e.message : '保存失败，请重试。';
  } finally {
    saving.value = false;
  }
}

async function retry() {
  error.value = '';
  try {
    await options.ensureCountries();
    await load();
  } catch (e) {
    error.value = e instanceof Error ? e.message : '读取失败。';
  }
}
</script>

<template>
  <el-dialog
    v-model="visible"
    title="国家历史关系"
    width="min(680px, calc(100vw - 32px))"
    :close-on-click-modal="!saving"
    :close-on-press-escape="!saving"
    :show-close="!saving"
  >
    <el-alert v-if="error" :title="error" type="error" show-icon :closable="false" />
    <el-form label-position="top" :disabled="saving">
      <el-form-item label="国家" required
        ><BaseOptionSelect
          v-model="selectedId"
          :options="countries"
          :loading="options.loading.countries"
          placeholder="选择国家（含历史国家）"
      /></el-form-item>
      <el-skeleton v-if="loading" :rows="4" animated />
      <template v-else-if="history && loadedId === selectedId">
        <el-form-item label="历史国家"><el-switch v-model="form.isHistorical" /></el-form-item>
        <el-form-item label="荣誉继承国家"
          ><BaseOptionSelect
            v-model="form.successorCountryIds"
            :options="targets"
            multiple
            placeholder="选择继承其荣誉的国家"
        /></el-form-item>
        <el-form-item label="详情跳转目标"
          ><BaseOptionSelect
            v-model="form.detailRedirectCountryId"
            :options="targets"
            placeholder="不跳转可留空"
        /></el-form-item>
        <el-form-item label="继承来源"
          ><span>{{
            history.inheritedFromCountries.map((row) => row.name).join('、') || '-'
          }}</span></el-form-item
        >
      </template>
    </el-form>
    <template #footer>
      <el-button :disabled="saving" @click="visible = false">取消</el-button>
      <el-button v-if="error" :disabled="saving || loading" @click="retry"
        ><IconFont name="refresh" />重试读取</el-button
      >
      <el-button
        type="primary"
        :loading="saving"
        :disabled="loading || !loadedId || loadedId !== selectedId"
        @click="save"
        ><IconFont name="save" />保存</el-button
      >
    </template>
  </el-dialog>
</template>
