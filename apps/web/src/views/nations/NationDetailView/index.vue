<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { fetchCountryDetail } from '@/services/modules/catalog';
import type { CountryDetail } from '@/services/types/catalog';
import IconFont from '@/components/IconFont.vue';
import PageStatePanel from '@/components/PageStatePanel.vue';
import CountryFormDialog from '@/components/catalog/CountryFormDialog.vue';
import CountryHistoryDialog from '@/components/catalog/CountryHistoryDialog.vue';
import { useRouteTabsStore } from '@/stores/route-tabs';
import NationDetailContent from './components/NationDetailContent.vue';

defineOptions({
  name: 'NationDetailView'
});

const route = useRoute();
const router = useRouter();
const routeTabsStore = useRouteTabsStore();
const loading = ref(false);
const errorMessage = ref('');
const country = ref<CountryDetail | null>(null);
const countryDialogVisible = ref(false);
const historyDialogVisible = ref(false);
const countryId = computed(() => String(route.params.id ?? ''));

async function loadCountry() {
  if (!countryId.value) {
    country.value = null;
    return;
  }

  loading.value = true;
  errorMessage.value = '';

  try {
    const loadedCountry = await fetchCountryDetail(countryId.value);
    country.value = loadedCountry;
    routeTabsStore.setTitle(route.fullPath, loadedCountry.name);
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : '国家详情加载失败。';
    ElMessage.error(errorMessage.value);
  } finally {
    loading.value = false;
  }
}

function backToList() {
  void router.push({
    name: 'nations-overview'
  });
}

function openEditDialog() {
  countryDialogVisible.value = true;
}

function openPlayerDetail(id?: string | null) {
  if (!id) {
    return;
  }

  void router.push({
    name: 'stars-detail-id',
    params: { id }
  });
}

function handleCountrySaved(savedCountry: CountryDetail) {
  country.value = savedCountry;
  routeTabsStore.setTitle(route.fullPath, savedCountry.name);
  void loadCountry();
}

watch(countryId, () => {
  void loadCountry();
});

onMounted(() => {
  void loadCountry();
});
</script>

<template>
  <section class="page-stack">
    <PageStatePanel
      v-if="!countryId"
      title="请选择国家"
      description="从国家概览进入详情，可以查看国家队基础统计和荣誉摘要。"
    >
      <template #actions>
        <el-button type="primary" @click="backToList">
          <IconFont name="back" />
          返回国家概览
        </el-button>
      </template>
    </PageStatePanel>

    <PageStatePanel v-else-if="loading" type="loading" />

    <PageStatePanel v-else-if="errorMessage" type="error" :title="errorMessage">
      <template #actions>
        <el-button @click="backToList">
          <IconFont name="back" />
          返回国家概览
        </el-button>
        <el-button type="primary" @click="loadCountry">
          <IconFont name="refresh" />
          重试
        </el-button>
      </template>
    </PageStatePanel>

    <template v-else-if="country">
      <NationDetailContent
        :country="country"
        @edit="openEditDialog"
        @edit-history="historyDialogVisible = true"
        @back="backToList"
        @open-player="openPlayerDetail"
      />

      <CountryFormDialog
        v-model="countryDialogVisible"
        :country="country"
        @saved="handleCountrySaved"
      />
      <CountryHistoryDialog
        v-model="historyDialogVisible"
        :country-id="country.id"
        @saved="loadCountry"
      />
    </template>
  </section>
</template>
