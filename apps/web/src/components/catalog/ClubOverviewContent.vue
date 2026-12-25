<script setup lang="ts">
import SimpleTabs from '@/components/SimpleTabs.vue';
import { vStickyTableHeader } from '@/directives/sticky-table-header';
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { deleteClub, fetchClubDetail, fetchClubs } from '@/services/modules/catalog';
import type { ClubDetail, ClubListItem } from '@/services/types/catalog';
import type { NamedRef } from '@/services/types/common';
import IconFont from '@/components/IconFont.vue';
import ClubFormDialog from '@/components/catalog/ClubFormDialog.vue';
import EntityNameCell from '@/components/EntityNameCell.vue';
import NoDataView from '@/components/NoDataView.vue';
import SemanticTag from '@/components/SemanticTag.vue';
import { ConfederationSelect, CountrySelect } from '@/components/selects';
import { useOptionStore } from '@/stores/options';
import { formatEntityName } from '@/utils/entity-name';
import { getBooleanLabel, getBooleanVariant, getConfederationVariant } from '@/utils/tag-theme';

const props = withDefaults(defineProps<{ countryId?: string }>(), { countryId: '' });
const optionStore = useOptionStore();
const loading = ref(false);
const errorMessage = ref('');
const clubs = ref<ClubListItem[]>([]);
const total = ref(0);
const clubDialogVisible = ref(false);
const editingClub = ref<ClubDetail | null>(null);
const filters = reactive({
  page: 1,
  pageSize: 100,
  keyword: '',
  confederationId: '',
  countryId: '',
  includeHidden: false,
  sortBy: 'lineupTotalPa',
  sortOrder: 'desc' as 'asc' | 'desc'
});
let loadRequestId = 0;

const hasRows = computed(() => clubs.value.length > 0);

async function loadClubs() {
  const requestId = ++loadRequestId;
  loading.value = true;
  errorMessage.value = '';

  try {
    const result = await fetchClubs({
      page: filters.page,
      pageSize: filters.pageSize,
      keyword: filters.keyword || undefined,
      confederationId: filters.confederationId || undefined,
      countryId: props.countryId || filters.countryId || undefined,
      includeHidden: filters.includeHidden,
      sortBy: filters.sortBy,
      sortOrder: filters.sortOrder
    });
    if (requestId !== loadRequestId) return;
    clubs.value = result.items;
    total.value = result.total;
  } catch (error) {
    if (requestId !== loadRequestId) return;
    errorMessage.value = error instanceof Error ? error.message : '豪门数据加载失败。';
    ElMessage.error(errorMessage.value);
  } finally {
    if (requestId === loadRequestId) loading.value = false;
  }
}

function submitFilters() {
  if (filters.page === 1) void loadClubs();
  else filters.page = 1;
}

function resetFilters() {
  filters.keyword = '';
  filters.confederationId = '';
  filters.countryId = '';
  filters.includeHidden = false;
  submitFilters();
}

function changeListMode(includeHidden: boolean) {
  filters.includeHidden = includeHidden;
  submitFilters();
}

function openCreateDialog() {
  editingClub.value = null;
  clubDialogVisible.value = true;
}

function handleClubSaved() {
  void loadClubs();
}

async function openEditDialog(club: ClubListItem) {
  try {
    editingClub.value = await fetchClubDetail(club.id);
    clubDialogVisible.value = true;
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : '俱乐部详情加载失败。');
  }
}

async function confirmDelete(club: ClubListItem) {
  try {
    await ElMessageBox.confirm(
      `确定要删除「${formatEntityName(club)}」吗？如果已有球员、经历、赛事或荣誉关联，系统会阻止删除。`,
      '删除俱乐部',
      {
        confirmButtonText: '确认删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );
    await deleteClub(club.id);
    ElMessage.success('俱乐部已删除。');
    optionStore.invalidate('clubs');
    await loadClubs();
  } catch (error) {
    if (error === 'cancel') {
      return;
    }

    ElMessage.error(error instanceof Error ? error.message : '俱乐部删除失败。');
  }
}

function rowIndex(index: number) {
  return (filters.page - 1) * filters.pageSize + index + 1;
}

function handleSortChange({
  prop,
  order
}: {
  prop?: string;
  order?: 'ascending' | 'descending' | null;
}) {
  filters.sortBy = prop || 'lineupTotalPa';
  filters.sortOrder = order === 'ascending' ? 'asc' : 'desc';
  submitFilters();
}

function formatNumber(value?: number | null, digits = 0) {
  if (value === null || value === undefined) {
    return '-';
  }

  return new Intl.NumberFormat('zh-CN', {
    maximumFractionDigits: digits,
    minimumFractionDigits: digits
  }).format(value);
}

function formatRef(ref?: NamedRef | null) {
  return formatEntityName(ref);
}

function formatConfederation(ref?: NamedRef | null) {
  return ref?.name ?? '';
}

function formatClubSubtitle(row: ClubListItem) {
  return `UID ${row.uid}`;
}

function openExternalLink(row: ClubListItem) {
  if (!row.externalUrl) {
    return;
  }

  window.open(row.externalUrl, '_blank');
}

watch(
  () => props.countryId,
  () => {
    clubs.value = [];
    total.value = 0;
    filters.sortBy = 'lineupTotalPa';
    filters.sortOrder = 'desc';
    resetFilters();
  }
);

watch(
  () => [filters.page, filters.pageSize],
  () => {
    void loadClubs();
  }
);

onMounted(() => {
  void loadClubs();
});

onBeforeUnmount(() => {
  loadRequestId += 1;
});
</script>

<template>
  <section class="page-stack">
    <div v-if="!countryId" class="panel">
      <div class="panel-header">
        <div>
          <h2>豪门概览</h2>
          <p>浏览俱乐部基础统计、国家归属、足联归属和荣誉分表现。</p>
        </div>
        <div class="panel-actions">
          <el-button type="primary" @click="openCreateDialog">
            <IconFont name="add" />
            新增俱乐部
          </el-button>
        </div>
      </div>

      <el-form class="filter-grid" label-position="top" @submit.prevent="submitFilters">
        <el-form-item label="关键词">
          <el-input
            v-model="filters.keyword"
            clearable
            placeholder="俱乐部 / UID / 国家 / 足联"
            @keyup.enter="submitFilters"
          />
        </el-form-item>
        <el-form-item label="足联">
          <ConfederationSelect v-model="filters.confederationId" />
        </el-form-item>
        <el-form-item label="国家">
          <CountrySelect v-model="filters.countryId" />
        </el-form-item>
        <el-form-item label="列表范围">
          <SimpleTabs
            :model-value="filters.includeHidden ? 'all' : 'default'"
            :options="[
              { label: '默认球队', value: 'default' },
              { label: '全部球队', value: 'all' }
            ]"
            @change="changeListMode($event === 'all')"
          />
        </el-form-item>
        <div class="filter-actions">
          <el-button type="primary" :loading="loading" @click="submitFilters">
            <IconFont name="filter" />
            筛选
          </el-button>
          <el-button :disabled="loading" @click="resetFilters">
            <IconFont name="reset" />
            重置
          </el-button>
        </div>
      </el-form>
    </div>

    <div class="panel">
      <div class="panel-header">
        <h3>{{ countryId ? '豪门概览' : '豪门列表' }}</h3>
        <div class="panel-actions">
          <SimpleTabs
            v-if="countryId"
            :model-value="filters.includeHidden ? 'all' : 'default'"
            :options="[
              { label: '默认球队', value: 'default' },
              { label: '全部球队', value: 'all' }
            ]"
            :disabled="loading"
            aria-label="豪门列表范围"
            @change="changeListMode($event === 'all')"
          />
          <span class="status-pill">{{ total }} 家俱乐部</span>
        </div>
      </div>

      <template v-if="errorMessage">
        <el-alert type="error" :title="errorMessage" show-icon :closable="false" />
        <div class="detail-actions">
          <el-button type="primary" :loading="loading" @click="loadClubs">
            <IconFont name="refresh" />
            重试
          </el-button>
        </div>
      </template>

      <el-skeleton v-else-if="loading && !hasRows" :rows="8" animated />

      <NoDataView
        v-else-if="!hasRows"
        :text="
          countryId
            ? '当前国家暂无符合条件的俱乐部，可切换默认球队或全部球队查看。'
            : '暂无豪门数据，可以先到天机阁导入数据，或调整当前筛选条件。'
        "
      />

      <template v-else>
        <el-table
          v-sticky-table-header
          v-loading="loading"
          class="catalog-list-table"
          :data="clubs"
          border
          :default-sort="{ prop: 'lineupTotalPa', order: 'descending' }"
          @sort-change="handleSortChange"
        >
          <el-table-column label="序号" width="55" align="center" fixed>
            <template #default="{ $index }">{{ rowIndex($index) }}</template>
          </el-table-column>
          <el-table-column prop="uid" label="UID" width="110" class-name="catalog-list-uid" fixed>
            <template #default="{ row }">{{ row.uid || '-' }}</template>
          </el-table-column>
          <el-table-column v-if="!countryId" label="足联" width="100" fixed>
            <template #default="{ row }">
              <SemanticTag
                v-if="formatConfederation(row.federationRef)"
                :variant="getConfederationVariant(formatConfederation(row.federationRef))"
              >
                {{ formatConfederation(row.federationRef) }}
              </SemanticTag>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column v-if="!countryId" label="国家" width="160" fixed>
            <template #default="{ row }">
              <EntityNameCell
                :id="row.countryRef?.id"
                type="country"
                :entity="{ ...row.countryRef, federationRef: row.federationRef }"
                :title="formatRef(row.countryRef)"
                :subtitle="`UID ${row.countryRef?.uid || '-'}`"
              />
            </template>
          </el-table-column>
          <el-table-column prop="name" label="俱乐部" width="160" fixed>
            <template #default="{ row }">
              <EntityNameCell
                :id="row.id"
                type="club"
                :entity="row"
                :title="formatEntityName(row)"
                :subtitle="formatClubSubtitle(row)"
              />
            </template>
          </el-table-column>
          <el-table-column
            prop="exists"
            label="是否存在"
            width="90"
            align="center"
            header-align="center"
          >
            <template #default="{ row }">
              <SemanticTag :variant="getBooleanVariant(row.exists)">
                {{ getBooleanLabel(row.exists) }}
              </SemanticTag>
            </template>
          </el-table-column>
          <el-table-column
            prop="lineupPlayerCount"
            label="阵容球员"
            width="110"
            sortable="custom"
          />
          <el-table-column prop="playerCount" label="代表球员" width="110" sortable="custom" />
          <el-table-column prop="lineupTotalPa" label="阵容总 PA" width="120" sortable="custom" />
          <el-table-column prop="totalPa" label="代表总 PA" width="120" sortable="custom" />
          <el-table-column prop="lineupAveragePa" label="平均 PA" width="110" sortable="custom">
            <template #default="{ row }">{{ formatNumber(row.lineupAveragePa, 2) }}</template>
          </el-table-column>
          <el-table-column prop="trophyCount" label="奖杯数" width="100" sortable="custom" />
          <el-table-column prop="championCount" label="冠军数" width="100" sortable="custom" />
          <el-table-column prop="honorScore" label="荣誉分" width="120" sortable="custom">
            <template #default="{ row }">{{ formatNumber(row.honorScore, 2) }}</template>
          </el-table-column>
          <el-table-column label="外链" width="86" align="center" header-align="center">
            <template #default="{ row }">
              <a
                v-if="row.externalUrl"
                class="external-text-link"
                :href="row.externalUrl"
                target="_blank"
                rel="noopener noreferrer"
                @click.prevent.stop="openExternalLink(row)"
              >
                打开
              </a>
              <span v-else>-</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150" fixed="right">
            <template #default="{ row }">
              <el-button link type="primary" @click.stop="openEditDialog(row)">
                <IconFont name="edit" />
                编辑
              </el-button>
              <el-button link type="danger" @click.stop="confirmDelete(row)">
                <IconFont name="delete" />
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>

        <div class="table-footer">
          <el-pagination
            v-model:current-page="filters.page"
            v-model:page-size="filters.pageSize"
            :page-sizes="[10, 20, 50, 100]"
            layout="total, sizes, prev, pager, next"
            :total="total"
          />
        </div>
      </template>
    </div>

    <ClubFormDialog v-model="clubDialogVisible" :club="editingClub" @saved="handleClubSaved" />
  </section>
</template>
