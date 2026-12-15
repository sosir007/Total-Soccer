<script setup lang="ts">
import AppTabs from '@/components/AppTabs.vue';
import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import dayjs from 'dayjs';
import { ElMessage } from 'element-plus';
import {
  createPlayerPaAdjustmentBatch,
  fetchPlayerPaAdjustments,
  fetchPlayerPaEvaluations,
  updatePlayerPaEvaluation
} from '@/services/modules/catalog';
import type {
  PlayerPaAdjustmentColumn,
  PlayerPaAdjustmentPayloadItem,
  PlayerPaAdjustmentRow,
  PlayerPaEvaluationPayload,
  PlayerPaEvaluationRow,
  PaSourceContext
} from '@/services/types/catalog';
import AbilityBadge from '@/components/AbilityBadge.vue';
import EntityNameCell from '@/components/EntityNameCell.vue';
import IconFont from '@/components/IconFont.vue';
import NoDataView from '@/components/NoDataView.vue';
import PositionTags from '@/components/PositionTags.vue';
import SemanticTag from '@/components/SemanticTag.vue';
import {
  ClubSelect,
  ConfederationSelect,
  CountrySelect,
  PositionSelect
} from '@/components/selects';
import { useAppStore } from '@/stores/app';
import { formatEntityName } from '@/utils/entity-name';
import { vStickyTableHeader } from '@/directives/sticky-table-header';

type ActiveTab = 'evaluation' | 'adjustment';
type SourceFieldKey =
  | 'reincarnationPa'
  | 'superDiamondPa'
  | 'websitePa'
  | 'doubaoPa'
  | 'dpPa'
  | 'yuanbaoPa'
  | 'qianwenPa'
  | 'geminiPa'
  | 'codexPa';

interface EvaluationForm {
  initialPa?: number;
  suggestedPa?: number;
  evidenceStatus: 'UNREVIEWED' | 'PARTIAL' | 'VERIFIED';
  careerAssessment: string;
  honorAssessment: string;
  comparisonAssessment: string;
  evaluationReason: string;
  reincarnationPa: string;
  superDiamondPa: string;
  websitePa: string;
  doubaoPa: string;
  dpPa: string;
  yuanbaoPa: string;
  qianwenPa: string;
  geminiPa: string;
  codexPa: string;
  coreEvaluation: string;
  playerPositioning: string;
  teamContribution: string;
}

interface BatchDraftItem {
  playerId: string;
  chineseName: string;
  englishName?: string | null;
  currentPa?: number | null;
  pa?: number;
  remark: string;
}

const sourceFields: Array<{ key: SourceFieldKey; label: string }> = [
  { key: 'reincarnationPa', label: '转世' },
  { key: 'superDiamondPa', label: '超钻石' },
  { key: 'websitePa', label: '网站' },
  { key: 'doubaoPa', label: '豆包' },
  { key: 'dpPa', label: 'DP' },
  { key: 'yuanbaoPa', label: '元宝' },
  { key: 'qianwenPa', label: '千问' },
  { key: 'geminiPa', label: 'Gemini' },
  { key: 'codexPa', label: 'Codex' }
];
const sourceScopes = [
  { value: 'UNKNOWN', label: '待核实' },
  { value: 'PEAK', label: '巅峰能力' },
  { value: 'POTENTIAL', label: 'FM潜力' },
  { value: 'CAREER', label: '生涯综合' }
];
const evidenceStates = [
  { value: 'UNREVIEWED', label: '未评定' },
  { value: 'PARTIAL', label: '已评定' },
  { value: 'VERIFIED', label: '已确认' }
];
const sourceContext = reactive<Required<PaSourceContext>>(
  Object.fromEntries(
    sourceFields.map(({ key }) => [key, { scope: 'UNKNOWN', url: '', note: '' }])
  ) as Required<PaSourceContext>
);
const sourceRows = sourceFields.map((field) => ({ ...field, context: sourceContext[field.key] }));
const evaluationTab = ref('assessment');
const canAdopt = computed(
  () =>
    evaluationForm.suggestedPa !== undefined &&
    evaluationForm.suggestedPa !== null &&
    Boolean(evaluationForm.careerAssessment.trim()) &&
    Boolean(evaluationForm.honorAssessment.trim()) &&
    Boolean(evaluationForm.comparisonAssessment.trim()) &&
    Boolean(evaluationForm.evaluationReason.trim())
);
const referenceCount = computed(
  () => sourceFields.filter(({ key }) => evaluationForm[key].trim()).length
);
const benchmarkText = '梅西 198 · 贝利 197 · 199–200 预留';
const honorFacts = computed(() => {
  const summary = editingRow.value?.honorSummary;
  return [
    { label: '荣誉总分', value: summary?.totalScore ?? '-' },
    { label: '奖杯分', value: summary?.teamHonorScore ?? '-' },
    { label: '奖项分', value: summary?.personalAwardScore ?? '-' },
    { label: '成就分', value: summary?.achievementScore ?? '-' },
    {
      label: '奖杯 / 奖项',
      value: `${summary?.teamHonorCount ?? '-'} / ${summary?.awardCount ?? '-'}`
    },
    { label: '计分成就', value: summary?.achievementCount ?? '-' }
  ];
});

const activeTab = ref<ActiveTab>('evaluation');
const appStore = useAppStore();
const loading = ref(false);
const saving = ref(false);
const batchSaving = ref(false);
const errorMessage = ref('');
const evaluationRows = ref<PlayerPaEvaluationRow[]>([]);
const adjustmentRows = ref<PlayerPaAdjustmentRow[]>([]);
const adjustmentColumns = ref<PlayerPaAdjustmentColumn[]>([]);
const total = ref(0);
const editDialogVisible = ref(false);
const editingRow = ref<PlayerPaEvaluationRow | null>(null);
const batchDialogVisible = ref(false);
const filters = reactive({
  page: 1,
  pageSize: 100,
  keyword: '',
  confederationId: '',
  countryId: '',
  clubId: '',
  position: ''
});
const evaluationForm = reactive<EvaluationForm>({
  initialPa: undefined,
  suggestedPa: undefined,
  evidenceStatus: 'UNREVIEWED',
  careerAssessment: '',
  honorAssessment: '',
  comparisonAssessment: '',
  evaluationReason: '',
  reincarnationPa: '',
  superDiamondPa: '',
  websitePa: '',
  doubaoPa: '',
  dpPa: '',
  yuanbaoPa: '',
  qianwenPa: '',
  geminiPa: '',
  codexPa: '',
  coreEvaluation: '',
  playerPositioning: '',
  teamContribution: ''
});
const batchForm = reactive({
  label: '',
  remark: '',
  items: [] as BatchDraftItem[]
});

const hasEvaluationRows = computed(() => evaluationRows.value.length > 0);
const hasAdjustmentRows = computed(() => adjustmentRows.value.length > 0);
let requestSeq = 0;

async function loadCalculation() {
  const requestId = ++requestSeq;
  loading.value = true;
  errorMessage.value = '';

  try {
    const params = {
      page: filters.page,
      pageSize: filters.pageSize,
      keyword: filters.keyword || undefined,
      confederationId: filters.confederationId || undefined,
      countryId: filters.countryId || undefined,
      clubId: filters.clubId || undefined,
      position: filters.position || undefined
    };
    const [evaluationResult, adjustmentResult] = await Promise.all([
      fetchPlayerPaEvaluations(params),
      fetchPlayerPaAdjustments(params)
    ]);
    if (requestId !== requestSeq) return;

    evaluationRows.value = evaluationResult.items;
    adjustmentRows.value = adjustmentResult.items;
    adjustmentColumns.value = adjustmentResult.columns;
    total.value = Math.max(evaluationResult.total, adjustmentResult.total);
  } catch (error) {
    if (requestId !== requestSeq) return;
    errorMessage.value = error instanceof Error ? error.message : '巨星演算数据加载失败。';
    ElMessage.error(errorMessage.value);
  } finally {
    if (requestId === requestSeq) loading.value = false;
  }
}

function submitFilters() {
  filters.page = 1;
  void loadCalculation();
}

function resetFilters() {
  filters.page = 1;
  filters.keyword = '';
  filters.confederationId = '';
  filters.countryId = '';
  filters.clubId = '';
  filters.position = '';
  void loadCalculation();
}

function rowIndex(index: number) {
  return (filters.page - 1) * filters.pageSize + index + 1;
}

function formatPaValue(value?: string | number | null) {
  return value === null || value === undefined || value === '' ? '-' : String(value);
}

function formatEvaluationValue(row: PlayerPaEvaluationRow, key: SourceFieldKey) {
  return formatPaValue(row.evaluation?.[key]);
}

function getEvaluationValueClass(
  value: string | number | null | undefined,
  officialPa: number | null | undefined
) {
  if (value == null || officialPa == null || !Number.isFinite(officialPa)) return '';
  const match = String(value)
    .trim()
    .match(/^(\d+(?:\.\d+)?)\s*(?:[-–—~～至]\s*(\d+(?:\.\d+)?))?$/);
  if (!match) return '';
  const lower = Number(match[1]);
  const upper = Number(match[2] ?? match[1]);
  if (lower > upper) return '';
  if (upper < officialPa) return 'is-down';
  if (lower > officialPa) return 'is-up';
  return '';
}

function formatLongText(value?: string | null) {
  return value?.trim() || '-';
}

function resetEvaluationForm(row: PlayerPaEvaluationRow) {
  const evaluation = row.evaluation;
  evaluationForm.initialPa = evaluation?.initialPa ?? row.pa ?? undefined;
  evaluationForm.suggestedPa = evaluation?.suggestedPa ?? undefined;
  evaluationForm.evidenceStatus = evaluation?.evidenceStatus ?? 'UNREVIEWED';
  for (const key of [
    'careerAssessment',
    'honorAssessment',
    'comparisonAssessment',
    'evaluationReason'
  ] as const) {
    evaluationForm[key] = evaluation?.[key] ?? '';
  }

  for (const field of sourceFields) {
    evaluationForm[field.key] = evaluation?.[field.key] ?? '';
    Object.assign(sourceContext[field.key], {
      scope: 'UNKNOWN',
      url: '',
      note: '',
      ...evaluation?.sourceContext?.[field.key]
    });
  }

  evaluationForm.coreEvaluation = evaluation?.coreEvaluation ?? '';
  evaluationForm.playerPositioning = evaluation?.playerPositioning ?? '';
  evaluationForm.teamContribution = evaluation?.teamContribution ?? '';
}

function openEditDialog(row: PlayerPaEvaluationRow) {
  editingRow.value = row;
  resetEvaluationForm(row);
  evaluationTab.value = 'assessment';
  editDialogVisible.value = true;
}

async function saveEvaluation(applySuggestedPa = false) {
  if (!editingRow.value || saving.value) {
    return;
  }
  if (evaluationForm.suggestedPa != null && !evaluationForm.evaluationReason.trim()) {
    ElMessage.warning('填写建议值时须补充评定理由。');
    return;
  }
  if (applySuggestedPa && !canAdopt.value) return;
  for (const { key, label } of sourceFields) {
    const url = sourceContext[key].url.trim();
    if (!url) continue;
    try {
      if (!['http:', 'https:'].includes(new URL(url).protocol)) throw new Error();
    } catch {
      ElMessage.warning(`${label}来源链接须为完整的 HTTP 或 HTTPS 地址。`);
      evaluationTab.value = 'sources';
      return;
    }
  }

  saving.value = true;

  try {
    const payload: PlayerPaEvaluationPayload = {
      applySuggestedPa,
      suggestedPa: evaluationForm.suggestedPa ?? null,
      evidenceStatus: evaluationForm.evidenceStatus,
      careerAssessment: evaluationForm.careerAssessment,
      honorAssessment: evaluationForm.honorAssessment,
      comparisonAssessment: evaluationForm.comparisonAssessment,
      evaluationReason: evaluationForm.evaluationReason,
      sourceContext,
      initialPa: evaluationForm.initialPa ?? null,
      reincarnationPa: evaluationForm.reincarnationPa,
      superDiamondPa: evaluationForm.superDiamondPa,
      websitePa: evaluationForm.websitePa,
      doubaoPa: evaluationForm.doubaoPa,
      dpPa: evaluationForm.dpPa,
      yuanbaoPa: evaluationForm.yuanbaoPa,
      qianwenPa: evaluationForm.qianwenPa,
      geminiPa: evaluationForm.geminiPa,
      codexPa: evaluationForm.codexPa,
      coreEvaluation: evaluationForm.coreEvaluation,
      playerPositioning: evaluationForm.playerPositioning,
      teamContribution: evaluationForm.teamContribution
    };

    await updatePlayerPaEvaluation(editingRow.value.id, payload);
    editDialogVisible.value = false;
    appStore.refreshPlayerList();
    ElMessage.success(applySuggestedPa ? '建议已采用，调整记录已保存。' : '评定已保存。');
    await loadCalculation();
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : 'PA评定保存失败。');
  } finally {
    saving.value = false;
  }
}

function openBatchDialog() {
  batchForm.label = createTodayLabel();
  batchForm.remark = '';
  batchForm.items = evaluationRows.value.map((row) => ({
    playerId: row.id,
    chineseName: row.chineseName,
    englishName: row.englishName,
    currentPa: row.pa,
    pa: row.pa ?? undefined,
    remark: ''
  }));
  batchDialogVisible.value = true;
}

async function saveBatch() {
  if (batchSaving.value) return;
  const items: PlayerPaAdjustmentPayloadItem[] = batchForm.items
    .filter((item) => item.pa !== undefined && item.pa !== null)
    .map((item) => ({
      playerId: item.playerId,
      pa: item.pa,
      remark: item.remark
    }));

  if (!items.length) {
    ElMessage.warning('请至少保留一名球员的 PA。');
    return;
  }

  batchSaving.value = true;

  try {
    await createPlayerPaAdjustmentBatch({
      label: batchForm.label,
      remark: batchForm.remark,
      items
    });
    batchDialogVisible.value = false;
    appStore.refreshPlayerList();
    ElMessage.success('PA调整批次已创建。');
    await loadCalculation();
  } catch (error) {
    ElMessage.error(error instanceof Error ? error.message : 'PA调整批次创建失败。');
  } finally {
    batchSaving.value = false;
  }
}

function createTodayLabel() {
  return dayjs().format('YY.MM.DD');
}

function resolveAdjustmentValue(row: PlayerPaAdjustmentRow, column: PlayerPaAdjustmentColumn) {
  return column.kind === 'initial' ? row.initialPa : row.values[column.key];
}

function getAdjustmentValueClass(row: PlayerPaAdjustmentRow, columnIndex: number) {
  const column = adjustmentColumns.value[columnIndex];

  if (!column) {
    return 'is-muted';
  }

  const value = resolveAdjustmentValue(row, column);

  if (column.kind === 'initial' || value === null || value === undefined) {
    return 'is-muted';
  }

  const initialValue = row.initialPa;

  if (initialValue === null || initialValue === undefined || value === initialValue) {
    return 'is-muted';
  }

  return value > initialValue ? 'is-up' : 'is-down';
}

watch(
  () => [filters.page, filters.pageSize],
  () => {
    void loadCalculation();
  }
);

watch(
  () => appStore.playerListRefreshKey,
  () => {
    void loadCalculation();
  }
);

onMounted(() => {
  void loadCalculation();
});
onBeforeUnmount(() => {
  requestSeq += 1;
});
</script>

<template>
  <section class="page-stack">
    <div class="panel">
      <div class="panel-header">
        <div>
          <h2>巨星演算</h2>
          <div class="benchmark-line">{{ benchmarkText }}</div>
        </div>
      </div>

      <el-form class="filter-grid" label-position="top" @submit.prevent="submitFilters">
        <el-form-item label="关键词">
          <el-input
            v-model="filters.keyword"
            clearable
            placeholder="球员 / UID / 国家 / 俱乐部"
            @keyup.enter="submitFilters"
          />
        </el-form-item>
        <el-form-item label="足联">
          <ConfederationSelect v-model="filters.confederationId" />
        </el-form-item>
        <el-form-item label="位置">
          <PositionSelect v-model="filters.position" />
        </el-form-item>
        <el-form-item label="国家">
          <CountrySelect v-model="filters.countryId" />
        </el-form-item>
        <el-form-item label="俱乐部">
          <ClubSelect v-model="filters.clubId" />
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

    <div v-if="errorMessage" class="panel">
      <el-alert type="error" :title="errorMessage" show-icon :closable="false" />
    </div>

    <div class="panel">
      <div class="panel-header">
        <h3>{{ activeTab === 'evaluation' ? 'PA评定' : 'PA调整' }}</h3>
        <div class="panel-actions">
          <span class="status-pill">{{ total }} 名球员</span>
          <el-button
            v-if="activeTab === 'adjustment'"
            type="primary"
            :disabled="loading || !hasEvaluationRows"
            @click="openBatchDialog"
          >
            <IconFont name="add" />
            新增调整批次
          </el-button>
        </div>
      </div>

      <AppTabs
        v-model="activeTab"
        class="calculation-tabs"
        :options="[
          { label: 'PA评定', value: 'evaluation' },
          { label: 'PA调整', value: 'adjustment' }
        ]"
      >
        <el-tab-pane label="PA评定" name="evaluation">
          <el-skeleton v-if="loading && !hasEvaluationRows" :rows="8" animated />
          <NoDataView v-else-if="!hasEvaluationRows" text="暂无球员 PA 评定数据。" />

          <el-table
            v-else
            v-sticky-table-header
            :data="evaluationRows"
            border
            class="calculation-table"
          >
            <el-table-column label="序号" width="55" fixed align="center">
              <template #default="{ $index }">
                {{ rowIndex($index) }}
              </template>
            </el-table-column>

            <el-table-column label="位置" width="80" fixed align="center">
              <template #default="{ row }">
                <PositionTags :value="row.primaryRole || row.positions" />
              </template>
            </el-table-column>

            <el-table-column prop="pa" label="正式PA" width="90" fixed align="center">
              <template #default="{ row }">
                <AbilityBadge type="PA" :value="row.pa" size="small" />
              </template>
            </el-table-column>

            <el-table-column label="国家" width="150" fixed>
              <template #default="{ row }">
                <EntityNameCell
                  :id="row.country?.id"
                  type="country"
                  :entity="row.country"
                  :title="formatEntityName(row.country)"
                  :subtitle="`UID ${row.country?.uid || '-'}`"
                />
              </template>
            </el-table-column>

            <el-table-column label="球员" width="180" fixed show-overflow-tooltip>
              <template #default="{ row }">
                <EntityNameCell
                  :id="row.id"
                  type="player"
                  :title="row.chineseName"
                  :subtitle="row.englishName || `UID ${row.uid}`"
                />
              </template>
            </el-table-column>

            <el-table-column label="建议PA" width="80" align="center">
              <template #default="{ row }">
                <span
                  class="evaluation-value"
                  :class="getEvaluationValueClass(row.evaluation?.suggestedPa, row.pa)"
                >
                  {{ formatPaValue(row.evaluation?.suggestedPa) }}
                </span>
              </template>
            </el-table-column>
            <el-table-column label="评定状态" width="100" align="center">
              <template #default="{ row }">
                <SemanticTag
                  :variant="
                    ['PARTIAL', 'VERIFIED'].includes(row.evaluation?.evidenceStatus ?? '')
                      ? 'status-included'
                      : 'status-excluded'
                  "
                >
                  {{
                    evidenceStates.find((state) => state.value === row.evaluation?.evidenceStatus)
                      ?.label || '未评定'
                  }}
                </SemanticTag>
              </template>
            </el-table-column>
            <el-table-column label="荣誉总分" width="90" align="center">
              <template #default="{ row }">{{ row.honorSummary?.totalScore ?? '-' }}</template>
            </el-table-column>

            <el-table-column
              v-for="field in sourceFields"
              :key="field.key"
              :label="field.label"
              width="80"
              align="center"
            >
              <template #default="{ row }">
                <el-tooltip
                  :content="
                    sourceScopes.find(
                      (scope) => scope.value === row.evaluation?.sourceContext?.[field.key]?.scope
                    )?.label || '口径待核实'
                  "
                >
                  <span
                    class="evaluation-value"
                    :class="getEvaluationValueClass(row.evaluation?.[field.key], row.pa)"
                    >{{ formatEvaluationValue(row, field.key) }}</span
                  >
                </el-tooltip>
              </template>
            </el-table-column>

            <el-table-column label="评定理由" width="400" show-overflow-tooltip>
              <template #default="{ row }">{{
                formatLongText(row.evaluation?.evaluationReason)
              }}</template>
            </el-table-column>
            <el-table-column label="核心定评" width="400" show-overflow-tooltip>
              <template #default="{ row }">
                {{ formatLongText(row.evaluation?.coreEvaluation) }}
              </template>
            </el-table-column>

            <el-table-column label="球员定位" width="400" show-overflow-tooltip>
              <template #default="{ row }">
                {{ formatLongText(row.evaluation?.playerPositioning) }}
              </template>
            </el-table-column>

            <el-table-column label="球队贡献" width="400" show-overflow-tooltip>
              <template #default="{ row }">
                {{ formatLongText(row.evaluation?.teamContribution) }}
              </template>
            </el-table-column>

            <el-table-column label="操作" width="90" fixed="right" align="center">
              <template #default="{ row }">
                <el-button link type="primary" :disabled="loading" @click="openEditDialog(row)"
                  >评定</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="PA调整" name="adjustment">
          <el-skeleton v-if="loading && !hasAdjustmentRows" :rows="8" animated />
          <NoDataView v-else-if="!hasAdjustmentRows" text="暂无 PA 调整记录。" />

          <el-table
            v-else
            v-sticky-table-header
            :data="adjustmentRows"
            border
            class="calculation-table adjustment-table"
          >
            <el-table-column label="序号" width="55" fixed align="center">
              <template #default="{ $index }">
                {{ rowIndex($index) }}
              </template>
            </el-table-column>

            <el-table-column label="位置" width="80" fixed align="center">
              <template #default="{ row }">
                <PositionTags :value="row.primaryRole || row.positions" />
              </template>
            </el-table-column>

            <el-table-column prop="currentPa" label="PA" width="80" fixed align="center" sortable>
              <template #default="{ row }">
                <AbilityBadge type="PA" :value="row.currentPa" size="small" />
              </template>
            </el-table-column>

            <el-table-column label="国家" width="150" fixed>
              <template #default="{ row }">
                <EntityNameCell
                  :id="row.country?.id"
                  type="country"
                  :entity="row.country"
                  :title="formatEntityName(row.country)"
                  :subtitle="`UID ${row.country?.uid || '-'}`"
                />
              </template>
            </el-table-column>

            <el-table-column label="球员" width="180" fixed show-overflow-tooltip>
              <template #default="{ row }">
                <EntityNameCell
                  :id="row.id"
                  type="player"
                  :title="row.chineseName"
                  :subtitle="row.englishName || `UID ${row.uid}`"
                />
              </template>
            </el-table-column>

            <el-table-column
              v-for="(column, columnIndex) in adjustmentColumns"
              :key="column.key"
              :label="column.label"
              :width="column.kind === 'initial' || column.key === 'input' ? 80 : 90"
              align="center"
            >
              <template #default="{ row }">
                <span class="adjustment-value" :class="getAdjustmentValueClass(row, columnIndex)">
                  {{ formatPaValue(resolveAdjustmentValue(row, column)) }}
                </span>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </AppTabs>

      <div class="pagination-row">
        <el-pagination
          v-model:current-page="filters.page"
          v-model:page-size="filters.pageSize"
          background
          layout="total, sizes, prev, pager, next"
          :page-sizes="[20, 50, 100]"
          :total="total"
        />
      </div>
    </div>

    <el-dialog
      v-model="editDialogVisible"
      :title="`${editingRow?.chineseName || ''} · 生涯综合评定`"
      width="min(1100px, 96vw)"
      top="5vh"
      :close-on-click-modal="false"
      :close-on-press-escape="!saving"
      :show-close="!saving"
      destroy-on-close
    >
      <div class="evaluation-overview">
        <span
          >正式PA <strong>{{ editingRow?.pa ?? '-' }}</strong></span
        >
        <span
          >初始PA <strong>{{ evaluationForm.initialPa ?? '-' }}</strong></span
        >
        <span>{{ benchmarkText }}</span>
      </div>
      <AppTabs
        v-model="evaluationTab"
        :options="[
          { label: '综合评定', value: 'assessment' },
          { label: `来源参考（${referenceCount}）`, value: 'sources' },
          { label: '定评摘要', value: 'summary' }
        ]"
      >
        <el-tab-pane label="综合评定" name="assessment">
          <dl class="honor-facts">
            <div v-for="fact in honorFacts" :key="fact.label">
              <dt>{{ fact.label }}</dt>
              <dd>{{ fact.value }}</dd>
            </div>
          </dl>
          <el-form label-position="top" :disabled="saving" @submit.prevent>
            <div class="assessment-grid">
              <el-form-item label="生涯表现与持续性">
                <el-input v-model="evaluationForm.careerAssessment" type="textarea" :rows="3" />
              </el-form-item>
              <el-form-item label="奖杯、奖项、成就与个人贡献">
                <el-input v-model="evaluationForm.honorAssessment" type="textarea" :rows="3" />
              </el-form-item>
            </div>
            <el-form-item label="同位置、同时代与标杆比较">
              <el-input v-model="evaluationForm.comparisonAssessment" type="textarea" :rows="3" />
            </el-form-item>
            <div class="assessment-grid">
              <el-form-item label="评定状态">
                <el-select v-model="evaluationForm.evidenceStatus">
                  <el-option
                    v-for="state in evidenceStates"
                    :key="state.value"
                    :value="state.value"
                    :label="state.label"
                  />
                </el-select>
              </el-form-item>
              <el-form-item label="建议PA（0–200）">
                <el-input-number
                  v-model="evaluationForm.suggestedPa"
                  :min="0"
                  :max="200"
                  :precision="0"
                />
              </el-form-item>
            </div>
            <el-form-item label="评定理由" :required="evaluationForm.suggestedPa != null">
              <el-input v-model="evaluationForm.evaluationReason" type="textarea" :rows="3" />
            </el-form-item>
          </el-form>
        </el-tab-pane>
        <el-tab-pane :label="`来源参考（${referenceCount}）`" name="sources">
          <el-table :data="sourceRows" border class="source-table">
            <el-table-column prop="label" label="来源" width="100" />
            <el-table-column label="原始数值" width="145">
              <template #default="{ row }"
                ><el-input
                  v-model="evaluationForm[row.key as SourceFieldKey]"
                  :disabled="saving"
                  maxlength="100"
              /></template>
            </el-table-column>
            <el-table-column label="评价口径" width="145">
              <template #default="{ row }">
                <el-select v-model="row.context.scope" :disabled="saving">
                  <el-option
                    v-for="scope in sourceScopes"
                    :key="scope.value"
                    :value="scope.value"
                    :label="scope.label"
                  />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="出处链接" min-width="190">
              <template #default="{ row }"
                ><el-input v-model="row.context.url" :disabled="saving" maxlength="2000"
              /></template>
            </el-table-column>
            <el-table-column label="版本、日期、依据与同源关系" min-width="240">
              <template #default="{ row }"
                ><el-input
                  v-model="row.context.note"
                  type="textarea"
                  :rows="2"
                  :disabled="saving"
                  maxlength="4000"
              /></template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
        <el-tab-pane label="定评摘要" name="summary">
          <el-form label-position="top" :disabled="saving" @submit.prevent>
            <el-form-item label="核心定评"
              ><el-input v-model="evaluationForm.coreEvaluation" type="textarea" :rows="3"
            /></el-form-item>
            <el-form-item label="球员定位"
              ><el-input v-model="evaluationForm.playerPositioning" type="textarea" :rows="3"
            /></el-form-item>
            <el-form-item label="球队贡献"
              ><el-input v-model="evaluationForm.teamContribution" type="textarea" :rows="3"
            /></el-form-item>
          </el-form>
        </el-tab-pane>
      </AppTabs>

      <template #footer>
        <el-button :disabled="saving" @click="editDialogVisible = false">取消</el-button>
        <el-button :loading="saving" @click="saveEvaluation(false)"
          ><IconFont name="save" />保存评定</el-button
        >
        <el-button
          type="primary"
          :loading="saving"
          :disabled="!canAdopt"
          @click="saveEvaluation(true)"
          >采用建议并保存</el-button
        >
      </template>
    </el-dialog>

    <el-dialog v-model="batchDialogVisible" title="新增 PA 调整批次" width="860px" destroy-on-close>
      <el-form label-position="top">
        <div class="batch-form-grid">
          <el-form-item label="批次">
            <el-input v-model="batchForm.label" placeholder="例如 26.05.21" />
          </el-form-item>
          <el-form-item label="备注">
            <el-input v-model="batchForm.remark" placeholder="例如 第三轮全库 PA 校准" />
          </el-form-item>
        </div>
      </el-form>

      <el-table :data="batchForm.items" border class="batch-table">
        <el-table-column label="球员" min-width="180" show-overflow-tooltip>
          <template #default="{ row }">
            <strong>{{ row.chineseName }}</strong>
            <span class="muted-text">{{ row.englishName || '-' }}</span>
          </template>
        </el-table-column>
        <el-table-column label="当前PA" width="90" align="center">
          <template #default="{ row }">
            {{ formatPaValue(row.currentPa) }}
          </template>
        </el-table-column>
        <el-table-column label="调整后PA" width="120" align="center">
          <template #default="{ row }">
            <el-input-number v-model="row.pa" :controls="false" :min="0" :max="200" />
          </template>
        </el-table-column>
        <el-table-column label="备注" min-width="180">
          <template #default="{ row }">
            <el-input v-model="row.remark" placeholder="可选" />
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button :disabled="batchSaving" @click="batchDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="batchSaving" @click="saveBatch">创建批次</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<style scoped>
.calculation-tabs {
  --el-table-header-bg-color: #fbfcfb;
  --el-table-header-text-color: var(--text-color-regular);
}

.panel-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.calculation-table {
  width: 100%;
}

.calculation-table :deep(.el-table__header th.el-table__cell),
.batch-table :deep(.el-table__header th.el-table__cell) {
  background: #fbfcfb;
}

.calculation-table :deep(.el-table__header .cell),
.batch-table :deep(.el-table__header .cell) {
  color: var(--text-color-regular);
  font-weight: 850;
}

.adjustment-value {
  color: #8a9291;
  font-weight: 700;
}

.adjustment-value.is-up,
.evaluation-value.is-up {
  color: var(--color-number-increase);
}

.adjustment-value.is-down,
.evaluation-value.is-down {
  color: var(--color-number-decrease);
}

.adjustment-value.is-muted {
  color: #8a9291;
}

.evaluation-value {
  white-space: nowrap;
}

.pagination-row {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

.assessment-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
}

.benchmark-line {
  margin-top: 8px;
  color: var(--text-color-regular);
  font-size: 13px;
}

.evaluation-overview {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  padding-bottom: 16px;
}

.honor-facts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
  gap: 12px 24px;
  margin: 0 0 20px;
}

.honor-facts > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.honor-facts dt {
  flex-shrink: 0;
  color: var(--text-color-regular);
  white-space: nowrap;
}

.honor-facts dd {
  flex-shrink: 0;
  margin: 0;
  font-weight: 600;
  white-space: nowrap;
}

.source-table {
  width: 100%;
}

.batch-form-grid {
  display: grid;
  grid-template-columns: minmax(160px, 220px) minmax(0, 1fr);
  gap: 12px;
}

.muted-text {
  display: block;
  margin-top: 2px;
  color: #999;
  font-size: 12px;
}

.batch-table :deep(.el-input-number) {
  width: 92px;
}

@media (max-width: 760px) {
  .assessment-grid,
  .batch-form-grid,
  .honor-facts {
    grid-template-columns: 1fr;
  }
}
</style>
