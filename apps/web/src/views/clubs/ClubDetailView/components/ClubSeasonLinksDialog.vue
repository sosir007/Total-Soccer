<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import IconFont from '@/components/IconFont.vue';
import {
  createClubSeasonLink,
  updateClubSeasonLink,
  deleteClubSeasonLink
} from '@/services/modules/catalog';
import type { ClubDetail, ClubSeasonLink } from '@/services/types/catalog';

const visible = defineModel<boolean>({ default: false });
const props = defineProps<{ club: ClubDetail }>();
const emit = defineEmits<{ saved: [] }>();
const rows = ref<ClubSeasonLink[]>([]);
const editingId = ref('');
const saving = ref(false);
const deleting = ref('');
const busy = computed(() => saving.value || Boolean(deleting.value));
const error = ref('');
const form = reactive({
  season: '',
  externalUrl: '',
  sourceName: '',
  remark: ''
});
function reset(row?: ClubSeasonLink) {
  editingId.value = row?.id ?? '';
  Object.assign(form, {
    season: row?.season ?? '',
    externalUrl: row?.externalUrl ?? '',
    sourceName: row?.sourceName ?? '',
    remark: row?.remark ?? ''
  });
  error.value = '';
}
watch(visible, (open) => {
  if (open) {
    rows.value = (props.club.seasonLinks?.flatMap((group) => group.items) ?? []).sort(
      (a, b) => a.year - b.year || a.season.localeCompare(b.season)
    );
    reset();
  }
});
async function save() {
  if (busy.value) return;
  if (!form.season.trim()) {
    error.value = '请填写赛季。';
    return;
  }
  saving.value = true;
  error.value = '';
  try {
    const payload = { ...form, season: form.season.trim() };
    const row = editingId.value
      ? await updateClubSeasonLink(props.club.id, editingId.value, payload)
      : await createClubSeasonLink(props.club.id, payload);
    rows.value = [...rows.value.filter((item) => item.id !== row.id), row].sort(
      (a, b) => a.year - b.year || a.season.localeCompare(b.season)
    );
    reset();
    emit('saved');
    ElMessage.success('赛季资料已保存。');
  } catch (e) {
    error.value = e instanceof Error ? e.message : '保存失败，请重试。';
  } finally {
    saving.value = false;
  }
}
async function remove(row: ClubSeasonLink) {
  if (busy.value) return;
  try {
    await ElMessageBox.confirm(`确定删除${row.season}赛季资料？`, '删除赛季资料', {
      type: 'warning',
      confirmButtonText: '删除',
      cancelButtonText: '取消'
    });
  } catch {
    return;
  }
  deleting.value = row.id;
  error.value = '';
  try {
    await deleteClubSeasonLink(props.club.id, row.id);
    rows.value = rows.value.filter((item) => item.id !== row.id);
    if (editingId.value === row.id) reset();
    emit('saved');
    ElMessage.success('赛季资料已删除。');
  } catch (e) {
    error.value = e instanceof Error ? e.message : '删除失败，请重试。';
  } finally {
    deleting.value = '';
  }
}
</script>

<template>
  <el-dialog
    v-model="visible"
    title="维护赛季资料"
    width="min(860px, calc(100vw - 32px))"
    :close-on-click-modal="!busy"
    :close-on-press-escape="!busy"
    :show-close="!busy"
  >
    <el-alert v-if="error" :title="error" type="error" show-icon :closable="false" />
    <el-table :data="rows" border max-height="260" empty-text="暂无赛季资料">
      <el-table-column prop="season" label="赛季" width="110" />
      <el-table-column prop="externalUrl" label="资料链接" min-width="180" show-overflow-tooltip />
      <el-table-column prop="sourceName" label="来源" width="110" show-overflow-tooltip />
      <el-table-column prop="remark" label="备注" min-width="120" show-overflow-tooltip />
      <el-table-column label="操作" width="150" fixed="right">
        <template #default="{ row }">
          <el-button link type="primary" :disabled="busy" @click="reset(row)"
            ><IconFont name="edit" />编辑</el-button
          >
          <el-button
            link
            type="danger"
            :disabled="busy"
            :loading="deleting === row.id"
            @click="remove(row)"
            ><IconFont name="delete" />删除</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <el-form class="season-form" label-position="top" :disabled="busy" @submit.prevent="save">
      <el-form-item label="赛季" required
        ><el-input v-model="form.season" placeholder="1993 或 1993-94"
      /></el-form-item>
      <el-form-item label="资料链接"
        ><el-input v-model="form.externalUrl" placeholder="https://..."
      /></el-form-item>
      <el-form-item label="来源"><el-input v-model="form.sourceName" /></el-form-item>
      <el-form-item class="season-form-wide" label="备注"
        ><el-input v-model="form.remark" type="textarea" :rows="2"
      /></el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="busy" @click="visible = false">关闭</el-button>
      <el-button v-if="editingId" :disabled="busy" @click="reset"
        ><IconFont name="add" />新增</el-button
      >
      <el-button type="primary" :loading="saving" :disabled="Boolean(deleting)" @click="save"
        ><IconFont name="save" />{{ editingId ? '保存修改' : '新增资料' }}</el-button
      >
    </template>
  </el-dialog>
</template>

<style scoped lang="scss">
.season-form {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0 16px;
  margin-top: 16px;
}
.season-form-wide {
  grid-column: 1 / -1;
}
@media (max-width: 640px) {
  .season-form {
    grid-template-columns: 1fr;
  }
}
</style>
