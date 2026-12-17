<script setup lang="ts">
import { computed } from 'vue';
import ClubOverviewContent from '@/components/catalog/ClubOverviewContent.vue';
import CareerTimelineContent from '@/components/CareerTimelineContent.vue';
import DetailHero from '@/components/DetailHero.vue';
import HonorGroupList from '@/components/honors/HonorGroupList.vue';
import TeamBonusHonorList from '@/components/honors/TeamBonusHonorList.vue';
import IconFont from '@/components/IconFont.vue';
import LineupBoardContent from '@/components/LineupBoardContent.vue';
import SectionCard from '@/components/SectionCard.vue';
import SemanticTag from '@/components/SemanticTag.vue';
import type {
  CareerProfileLine,
  CountryDetail,
  LineupPositionGroup
} from '@/services/types/catalog';
import type { NamedRef } from '@/services/types/common';
import { buildExternalUrl } from '@/utils/external-link';
import { formatEntityName } from '@/utils/entity-name';
import NationBasicInfoContent from './NationBasicInfoContent.vue';
import NationDatabaseStatsContent from './NationDatabaseStatsContent.vue';

const props = defineProps<{
  country: CountryDetail;
}>();

const emit = defineEmits<{
  edit: [];
  editHistory: [];
  back: [];
  openPlayer: [id?: string | null];
}>();

const internationalHonorGroups = computed(() =>
  (props.country.honorGroups ?? []).filter((group) => group.competition.category === '国际')
);
const hasInternationalHonorGroups = computed(() => internationalHonorGroups.value.length > 0);
const otherHonorGroups = computed(() =>
  (props.country.honorGroups ?? []).filter((group) => group.competition.category !== '国际')
);

function displayCareerLine(item: CareerProfileLine): CareerProfileLine {
  return ['763', '794'].includes(props.country.uid) ? { ...item, sourceCountries: [] } : item;
}

const careerTimeline = computed(() =>
  (props.country.careerTimeline ?? []).map((group) => ({
    ...group,
    items: group.items.map(displayCareerLine)
  }))
);
const lineupByPosition = computed(() =>
  (props.country.lineupByPosition ?? []).map((group) => ({
    ...group,
    items: group.items.map(displayCareerLine)
  }))
);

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
  return ref?.name ?? '-';
}

function formatSubtitle(englishName?: string | null) {
  if (englishName) {
    return `${englishName} · UID ${props.country.uid}`;
  }

  return `UID ${props.country.uid}`;
}

function countryExternalUrl() {
  return buildExternalUrl(props.country.externalUrl, formatEntityName(props.country) || '国家队');
}

function countLineupItems(groups?: LineupPositionGroup[]) {
  return groups?.reduce((sum, group) => sum + group.items.length, 0) ?? 0;
}
</script>

<template>
  <DetailHero
    :kicker="formatRef(country.federationRef)"
    :title="formatEntityName(country)"
    :subtitle="formatSubtitle(country.englishName)"
    :external-url="countryExternalUrl()"
  >
    <template #tags>
      <div class="detail-tags">
        <SemanticTag variant="object-player">
          球员 {{ formatNumber(country.playerCount) }}
        </SemanticTag>
        <SemanticTag variant="status-legend">
          荣誉分 {{ formatNumber(country.honorScore, 2) }}
        </SemanticTag>
      </div>
    </template>

    <template #actions>
      <el-button @click="emit('editHistory')"><IconFont name="edit" />历史关系</el-button>
      <el-button type="primary" @click="emit('edit')">
        <IconFont name="edit" />
        编辑
      </el-button>
      <el-button @click="emit('back')">
        <IconFont name="back" />
        返回列表
      </el-button>
    </template>
  </DetailHero>

  <div class="metric-grid">
    <div class="metric-card">
      <span>总 PA</span>
      <strong>{{ formatNumber(country.totalPa) }}</strong>
      <em>国家队球员能力总量</em>
    </div>
    <div class="metric-card honor-score-card">
      <span>荣誉分</span>
      <strong>{{ formatNumber(country.honorScore, 2) }}</strong>
      <em>赛事分与附加分汇总</em>
    </div>
    <div class="metric-card gold">
      <span>冠军数 / 奖牌数</span>
      <strong class="metric-split-value">
        <span class="champion-count">{{ formatNumber(country.championCount) }}</span>
        <span class="metric-separator">/</span>
        <span class="medal-count">{{ formatNumber(country.medalCount) }}</span>
      </strong>
      <em>冠军 / 亚军 / 季军汇总</em>
    </div>
    <div class="metric-card gold">
      <span>大赛冠军</span>
      <strong>{{ formatNumber(country.majorChampionCount) }}</strong>
      <em>核心赛事冠军统计</em>
    </div>
  </div>

  <div class="detail-grid">
    <SectionCard title="基础资料" :badge="`UID ${country.uid}`">
      <NationBasicInfoContent :country="country" />
    </SectionCard>

    <SectionCard title="资料库关联" badge="真实数据">
      <NationDatabaseStatsContent :country="country" />
    </SectionCard>
  </div>

  <SectionCard title="荣誉明细" :badge="`${country.honorGroups?.length ?? 0} 项赛事`">
    <div
      class="nation-honor-layout"
      :class="{ 'nation-honor-layout--split': hasInternationalHonorGroups }"
    >
      <div class="nation-honor-section">
        <div v-if="hasInternationalHonorGroups" class="nation-honor-section-title">
          洲际与其他荣誉
        </div>
        <HonorGroupList :groups="otherHonorGroups" />
      </div>

      <div v-if="hasInternationalHonorGroups" class="nation-honor-section">
        <div class="nation-honor-section-title">国际荣誉</div>
        <HonorGroupList :groups="internationalHonorGroups" />
      </div>
    </div>
  </SectionCard>

  <SectionCard title="团队附加分" :badge="`${country.bonusHonorDetails?.length ?? 0} 项奖项`">
    <TeamBonusHonorList :details="country.bonusHonorDetails" />
  </SectionCard>

  <SectionCard title="时间线">
    <CareerTimelineContent
      :key="country.id"
      :entity-id="country.id"
      :groups="careerTimeline"
      :lineup-by-position="lineupByPosition"
      decades-only
      @open-player="emit('openPlayer', $event)"
    />
  </SectionCard>

  <SectionCard
    title="阵容"
    :badge="`${countLineupItems(country.lineupByPosition)} 人`"
    :empty="countLineupItems(country.lineupByPosition) === 0"
    empty-text="暂无代表国家球员"
  >
    <LineupBoardContent
      :groups="lineupByPosition"
      position-display="tags"
      @open-player="emit('openPlayer', $event)"
    />
  </SectionCard>

  <ClubOverviewContent :key="country.id" :country-id="country.id" />
</template>

<style scoped lang="scss">
.nation-honor-layout {
  display: grid;
  gap: 22px;
}

.nation-honor-layout--split {
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  gap: 28px;
  align-items: start;
}

.nation-honor-section {
  min-width: 0;
}

.nation-honor-layout--split .nation-honor-section + .nation-honor-section {
  padding-left: 28px;
  border-left: 1px solid var(--color-border-default);
}

.nation-honor-section-title {
  margin-bottom: 16px;
  color: var(--text-color-primary);
  font-size: 18px;
  font-weight: 850;
}

.metric-split-value {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.metric-split-value .champion-count,
.metric-split-value .metric-separator,
.metric-split-value .medal-count {
  display: inline;
  font-size: inherit;
  line-height: inherit;
}

.metric-card.honor-score-card strong {
  color: var(--color-brand-primary);
}

.metric-card.gold .metric-split-value > .champion-count {
  color: var(--color-accent-gold);
}

.metric-card.gold .metric-split-value > .metric-separator,
.metric-card.gold .metric-split-value > .medal-count {
  color: var(--text-color-primary);
}

@media (max-width: 1180px) {
  .nation-honor-layout--split {
    grid-template-columns: 1fr;
  }

  .nation-honor-layout--split .nation-honor-section + .nation-honor-section {
    padding-left: 0;
    border-left: 0;
  }
}
</style>
