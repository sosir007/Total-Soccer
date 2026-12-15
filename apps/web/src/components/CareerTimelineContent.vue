<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import NoDataView from '@/components/NoDataView.vue';
import LineupBoardContent from '@/components/LineupBoardContent.vue';
import SimpleTabs from '@/components/SimpleTabs.vue';
import type { CareerTimelineGroup, LineupPositionGroup } from '@/services/types/catalog';
import {
  buildTimelineCalendarYears,
  buildServiceDecades,
  collectTimelinePlayers,
  formatTimelineSeason,
  getSeasonPresence,
  getTimelineBases,
  groupTimelineSeasons,
  groupTimelinePositions,
  sortTimelinePlayers,
  type SeasonBasis,
  type TimelineCalendar
} from '@/utils/club-timeline';
import CareerTimelinePlayer from './CareerTimelinePlayer.vue';

const props = withDefaults(
  defineProps<{
    groups?: CareerTimelineGroup[];
    entityId: string;
    lineupByPosition?: LineupPositionGroup[];
    calendar?: TimelineCalendar;
    decadesOnly?: boolean;
    seasonOnly?: boolean;
  }>(),
  {
    groups: () => [],
    lineupByPosition: () => [],
    calendar: () => ({ links: [], leagues: [] }),
    decadesOnly: false,
    seasonOnly: false
  }
);
const emit = defineEmits<{ openPlayer: [id: string] }>();
const mode = ref<'service' | 'birth'>('service');
const view = ref<'decade' | 'season'>('decade');
const basis = ref<SeasonBasis>('season');
const selectedYear = ref<number>();
const selectedDecade = ref<number>();
const players = computed(() => collectTimelinePlayers(props.groups));
const serviceGroups = computed(() => buildServiceDecades(players.value, props.seasonOnly));
const groups = computed(() =>
  (mode.value === 'birth' ? props.groups : serviceGroups.value).map((group) => ({
    ...group,
    items: [...group.items].sort((a, b) => (b.player.pa ?? 0) - (a.player.pa ?? 0))
  }))
);
const calendar = computed(() => props.calendar);
const calendarYears = computed(() =>
  buildTimelineCalendarYears(players.value, calendar.value, props.seasonOnly)
);
const seasonGroups = computed(() =>
  groupTimelineSeasons([...calendarYears.value.season, ...calendarYears.value.year])
);
const basisOptions = computed(() =>
  (['season', 'year'] as const)
    .filter((value) =>
      calendarYears.value[value].some((year) => Math.floor(year / 10) * 10 === selectedDecade.value)
    )
    .map((value) => ({ value, label: value === 'season' ? '跨年赛季' : '自然年' }))
);
const visibleSeasons = computed(() =>
  [...calendarYears.value[basis.value]]
    .filter((year) => Math.floor(year / 10) * 10 === selectedDecade.value)
    .sort((a, b) => a - b)
);
const confirmed = computed(() =>
  selectedYear.value === undefined
    ? []
    : sortTimelinePlayers(
        players.value.filter(
          (player) =>
            getSeasonPresence(player, selectedYear.value!, basis.value, props.seasonOnly) ===
            'confirmed'
        ),
        props.seasonOnly
      )
);
const boundary = computed(() =>
  selectedYear.value === undefined
    ? []
    : sortTimelinePlayers(
        players.value.filter(
          (player) =>
            getSeasonPresence(player, selectedYear.value!, basis.value, props.seasonOnly) ===
            'boundary'
        ),
        props.seasonOnly
      )
);
const positionOrder = computed(() => props.lineupByPosition.map((group) => group.position));
const positionGroups = computed(() => groupTimelinePositions(confirmed.value, positionOrder.value));
const boundaryGroups = computed(() => groupTimelinePositions(boundary.value, positionOrder.value));
const undatedCount = computed(
  () =>
    players.value.filter(
      (player) =>
        !serviceGroups.value.some(
          (group) =>
            group.decade !== '效力年代待补' &&
            group.items.some((item) => item.player.id === player.player.id)
        )
    ).length
);

watch(
  () => props.entityId,
  () => {
    mode.value = 'service';
    view.value = 'decade';
    selectedDecade.value = undefined;
    selectedYear.value = undefined;
  },
  { immediate: true }
);

watch(
  [seasonGroups, selectedDecade, basis, calendarYears],
  ([groups]) => {
    if (!groups.some((group) => group.decade === selectedDecade.value)) {
      const latest = groups.at(-1);
      selectedDecade.value = latest?.decade;
      basis.value = getTimelineBases(calendar.value, latest?.years.at(-1) ?? 0)[0];
    }
    if (!basisOptions.value.some((option) => option.value === basis.value))
      basis.value = basisOptions.value[0]?.value ?? basis.value;
    const values = visibleSeasons.value;
    if (selectedYear.value === undefined || !values.includes(selectedYear.value))
      selectedYear.value =
        values.find((year) =>
          players.value.some(
            (player) =>
              getSeasonPresence(player, year, basis.value, props.seasonOnly) === 'confirmed'
          )
        ) ?? values[0];
  },
  { immediate: true }
);

function formatDecade(decade: string) {
  return decade.replace(
    /^(\d{4})-(\d{4})$/,
    (_, start: string, end: string) => `${start}-${end.slice(-2)}`
  );
}
</script>

<template>
  <div class="career-timeline">
    <div class="timeline-toolbar">
      <SimpleTabs
        v-model="mode"
        aria-label="时间线类型"
        :options="[
          { label: '效力时间线', value: 'service' },
          { label: '出生时间线', value: 'birth' }
        ]"
      />
      <span v-if="mode === 'birth' || decadesOnly || view === 'decade'" class="timeline-total"
        >已录入球员 <strong>{{ players.length }}</strong> 人</span
      >
    </div>

    <div v-if="mode === 'service' && !decadesOnly" class="timeline-viewbar">
      <SimpleTabs
        v-model="view"
        aria-label="效力查看方式"
        :options="[
          { label: '年代', value: 'decade' },
          { label: '赛季', value: 'season' }
        ]"
      />
      <template v-if="view === 'season' && basisOptions.length > 1">
        <SimpleTabs v-model="basis" aria-label="时间口径" :options="basisOptions" />
      </template>
    </div>

    <NoDataView v-if="!players.length" text="暂无已录入球员经历" />
    <ol
      v-else-if="mode === 'birth' || decadesOnly || view === 'decade'"
      class="decade-timeline"
      aria-label="年代时间轴"
    >
      <li v-for="group in groups" :key="group.decade" class="decade-entry">
        <div class="decade-label">
          <strong>{{ formatDecade(group.decade) }}</strong>
          <span>{{ group.items.length }} 人</span>
        </div>
        <div class="timeline-player-grid">
          <CareerTimelinePlayer
            v-for="item in group.items"
            :key="item.player.id"
            :item="item"
            @open-player="emit('openPlayer', $event)"
          />
        </div>
      </li>
    </ol>
    <div v-else class="season-roster">
      <div v-if="seasonGroups.length" class="season-picker">
        <div class="period-row">
          <span class="period-label">年代</span>
          <SimpleTabs
            v-model="selectedDecade"
            class="period-options"
            aria-label="选择年代"
            wrap
            :options="
              seasonGroups.map((group) => ({
                label: formatDecade(`${group.decade}-${group.decade + 9}`),
                value: group.decade
              }))
            "
          />
        </div>
        <div class="period-row">
          <span class="period-label">{{ basis === 'year' ? '年份' : '赛季' }}</span>
          <SimpleTabs
            v-model="selectedYear"
            class="period-options"
            aria-label="选择赛季"
            wrap
            :options="
              visibleSeasons.map((year) => ({
                label: formatTimelineSeason(year, basis),
                value: year
              }))
            "
          />
          <div class="season-counts">
            <span>已录入球员 {{ confirmed.length }} 人</span>
            <el-tooltip
              v-if="boundary.length"
              content="仅有起止年份，加盟或离队赛季边界尚未确认，未计入已录入人数。"
              placement="top"
            >
              <span class="boundary-count">赛季待核 {{ boundary.length }} 人</span>
            </el-tooltip>
            <span v-if="undatedCount">效力时间待补 {{ undatedCount }} 人</span>
          </div>
        </div>
      </div>
      <NoDataView v-if="!confirmed.length" text="该赛季暂无可确认的已录入球员" />
      <LineupBoardContent
        v-else
        class="season-lineup"
        :groups="positionGroups"
        position-display="tags"
        meta-mode="period"
        @open-player="$event && emit('openPlayer', $event)"
      />
      <div v-if="boundary.length" class="boundary-roster">
        <h5>
          赛季待核 <span>{{ boundary.length }}</span>
        </h5>
        <LineupBoardContent
          :groups="boundaryGroups"
          position-display="tags"
          meta-mode="period"
          @open-player="$event && emit('openPlayer', $event)"
        />
      </div>
    </div>
  </div>
</template>

<style scoped lang="scss">
.timeline-toolbar,
.timeline-viewbar {
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.timeline-toolbar {
  justify-content: space-between;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--color-border-default);
}

.timeline-total,
.season-counts {
  color: var(--text-color-secondary);
  font-size: 13px;
}

.timeline-total strong {
  margin: 0 4px;
  color: var(--text-color-regular);
  font-variant-numeric: tabular-nums;
}

.timeline-viewbar {
  margin: 18px 0 6px;
}

.season-picker {
  display: grid;
  gap: 14px;
  padding: 20px 0;
  border-bottom: 1px solid var(--color-border-default);
}

.period-row {
  display: grid;
  grid-template-columns: 40px minmax(0, 1fr) auto;
  gap: 12px;
  align-items: start;
}

.period-label {
  padding-top: 8px;
  color: var(--text-color-secondary);
  font-size: 13px;
  line-height: 18px;
}

.period-options {
  justify-self: start;
}

.decade-timeline {
  padding: 24px 0 0;
  margin: 0;
  list-style: none;
}

.decade-entry {
  --timeline-axis-x: 118px;

  position: relative;
  display: grid;
  grid-template-columns: 112px minmax(0, 1fr);
  gap: 28px;
  padding: 0 0 28px;

  &::before,
  &::after {
    position: absolute;
    box-sizing: border-box;
    left: var(--timeline-axis-x);
    transform: translateX(-50%);
    content: '';
  }

  &::before {
    top: 13px;
    bottom: -13px;
    width: 2px;
    background: var(--color-border-default);
  }

  &::after {
    top: 8px;
    width: 10px;
    height: 10px;
    border: 2px solid var(--color-surface-default);
    border-radius: 50%;
    background: var(--color-brand-primary);
    box-shadow: 0 0 0 1px var(--color-border-brand-hover);
  }

  &:last-child {
    padding-bottom: 0;

    &::before {
      display: none;
    }
  }
}

.decade-label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 3px;

  strong {
    color: var(--text-color-primary);
    font-size: 16px;
    font-variant-numeric: tabular-nums;
    white-space: nowrap;
  }

  span {
    color: var(--text-color-secondary);
    font-size: 12px;
  }
}

.timeline-player-grid {
  display: flex;
  min-width: 0;
  flex-wrap: wrap;
  gap: 10px;
  align-items: flex-start;
}

.season-counts {
  display: flex;
  flex-wrap: wrap;
  gap: 8px 12px;
  align-self: center;
  justify-content: flex-end;
  text-align: right;

  > .boundary-count {
    color: var(--color-accent-gold);
    cursor: help;
  }
}

.season-lineup {
  padding-top: 20px;
}

.season-roster :deep(.lineup-row) {
  grid-template-columns: 58px minmax(0, 1fr);
}

.season-roster :deep(.lineup-player) {
  width: min(100%, 200px);
  min-width: 0;
}

.boundary-roster {
  padding: 18px 0;
  border-top: 1px solid var(--color-border-subtle);
}

h5 {
  display: flex;
  gap: 8px;
  align-items: baseline;
  margin: 0 0 12px;
  color: var(--text-color-regular);
  font-size: 14px;

  span {
    color: var(--text-color-secondary);
    font-size: 12px;
    font-weight: 400;
  }
}

.boundary-roster h5 {
  color: var(--color-accent-gold);
}

@media (max-width: 640px) {
  .timeline-toolbar {
    gap: 14px;
  }

  .timeline-viewbar {
    gap: 12px;
  }

  .period-row {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 8px;
  }

  .period-label {
    grid-column: 1 / -1;
    padding-top: 0;
  }

  .decade-entry {
    --timeline-axis-x: 5px;

    grid-template-columns: minmax(0, 1fr);
    gap: 12px;
    padding-left: 22px;
  }

  .decade-label {
    flex-direction: row;
    gap: 12px;
    align-items: baseline;
  }
}
</style>
