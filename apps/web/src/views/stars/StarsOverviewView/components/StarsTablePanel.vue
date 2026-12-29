<script setup lang="ts">
import { toRef } from 'vue';
import dayjs from 'dayjs';
import CityTag from '@/components/CityTag.vue';
import HairColorTag from '@/components/HairColorTag.vue';
import EthnicityTag from '@/components/EthnicityTag.vue';
import PreferredFootTag from '@/components/PreferredFootTag.vue';
import IconFont from '@/components/IconFont.vue';
import AbilityBadge from '@/components/AbilityBadge.vue';
import EntityLink from '@/components/EntityLink.vue';
import EntityNameCell from '@/components/EntityNameCell.vue';
import NoDataView from '@/components/NoDataView.vue';
import PositionTags from '@/components/PositionTags.vue';
import SemanticTag from '@/components/SemanticTag.vue';
import type { PlayerListItem } from '@/services/types/catalog';
import type { NamedRef } from '@/services/types/common';
import { vStickyTableHeader } from '@/directives/sticky-table-header';
import { formatEntityName } from '@/utils/entity-name';
import { getPlayerClubHistoryNames } from '@/utils/player-club-history';
import {
  getCareerStatusLabel,
  getCareerStatusVariant,
  getConfederationVariant,
  getCountryVariant,
  getLifeStatusLabel,
  getLifeStatusVariant,
  getPlayerStatusLabel,
  getPlayerStatusVariant
} from '@/utils/tag-theme';

interface StarsFilters {
  page: number;
  pageSize: number;
}

const props = defineProps<{
  players: PlayerListItem[];
  total: number;
  loading: boolean;
  filters: StarsFilters;
}>();

const emit = defineEmits<{
  edit: [player: PlayerListItem];
  delete: [player: PlayerListItem];
}>();

const filters = toRef(props, 'filters');

function rowIndex(index: number) {
  return (filters.value.page - 1) * filters.value.pageSize + index + 1;
}

function formatRef(ref?: NamedRef | null) {
  return ref?.name ?? '-';
}

function formatConfederation(ref?: NamedRef | null) {
  return ref?.name ?? '';
}

function formatDate(value?: string | number | null) {
  return value ? dayjs(value).format('YYYY-MM-DD') : '-';
}

function formatBirthDecade(value?: string | number | null) {
  if (!value) {
    return '-';
  }

  const birthDate = dayjs(value);

  if (!birthDate.isValid()) {
    return '-';
  }

  const decadeStart = Math.floor(birthDate.year() / 10) * 10;
  const decadeEnd = String(decadeStart + 9).slice(-2);

  return `${decadeStart}-${decadeEnd}`;
}

function formatAge(player: PlayerListItem) {
  if (player.deceased || player.deathDate) {
    return '-';
  }

  if (!player.birthDate) {
    return formatText(player.age);
  }

  const birthDate = dayjs(player.birthDate);

  if (!birthDate.isValid()) {
    return formatText(player.age);
  }

  if (birthDate.isAfter(dayjs(), 'day')) {
    return formatText(player.age);
  }

  return dayjs().diff(birthDate, 'year');
}

function getNationalities(player: PlayerListItem) {
  if (player.nationalities?.length) return player.nationalities.map((item) => item.country);
  return (player.nationality?.split('、') ?? []).filter(Boolean).map((name) => ({ id: '', name }));
}

function getRepresentativeClub(player: PlayerListItem) {
  return player.representativeClubCareer?.club ?? player.club;
}

function formatRepresentativeClubName(player: PlayerListItem) {
  const club = getRepresentativeClub(player);
  return club
    ? formatEntityName(club)
    : (player.representativeClubName ?? player.primaryClub ?? '-');
}

function formatRepresentativeClubUid(player: PlayerListItem) {
  const club = getRepresentativeClub(player);

  return club?.uid ?? player.clubUid ?? '-';
}

function getInitialClub(player: PlayerListItem) {
  return player.initialClubRef?.exists === false ? null : player.initialClubRef;
}

function formatInitialClubName(player: PlayerListItem) {
  const club = getInitialClub(player);
  return club ? formatEntityName(club) : formatText(player.initialClub);
}

function formatInitialClubUid(player: PlayerListItem) {
  return getInitialClub(player)?.uid ?? '-';
}

function formatProfileClubs(player: PlayerListItem) {
  return formatText(getPlayerClubHistoryNames(player).join('、'));
}

function formatText(value?: string | number | null) {
  return value === null || value === undefined || value === '' ? '-' : value;
}

function formatScore(value?: number | null) {
  if (value === null || value === undefined) {
    return '-';
  }

  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/\.?0+$/, '');
}

function formatMarketValue(value?: number | null) {
  if (value === null || value === undefined) {
    return '-';
  }

  return new Intl.NumberFormat('zh-CN', {
    maximumFractionDigits: 2
  }).format(value);
}

function openExternalLink(row: PlayerListItem) {
  if (!row.externalUrl) {
    return;
  }

  window.open(row.externalUrl, '_blank');
}
</script>

<template>
  <div class="panel">
    <div class="panel-header">
      <h3>球员列表</h3>
      <span class="status-pill">{{ total }} 人</span>
    </div>

    <el-skeleton v-if="loading && !players.length" :rows="8" animated />

    <NoDataView
      v-else-if="!players.length"
      text="暂无巨星数据，可以先到天机阁导入数据，或调整当前筛选条件。"
    />

    <template v-else>
      <el-table v-sticky-table-header class="catalog-list-table" :data="players" border>
        <el-table-column label="序号" width="55" align="center" fixed>
          <template #default="{ $index }">{{ rowIndex($index) }}</template>
        </el-table-column>
        <el-table-column prop="uid" label="UID" width="110" class-name="catalog-list-uid" fixed>
          <template #default="{ row }">{{ row.uid || '-' }}</template>
        </el-table-column>
        <el-table-column
          prop="chineseName"
          label="球员"
          min-width="170"
          show-overflow-tooltip
          fixed
        >
          <template #default="{ row }">
            <EntityLink :id="row.id" type="player" :name="row.chineseName" class="player-name-link">
              <SemanticTag
                :variant="
                  getCountryVariant(
                    row.country ?? { name: row.representedCountry },
                    row.confederationRef?.name ?? row.confederationRef?.code
                  )
                "
                size="small"
              >
                <span class="player-name-label">{{ row.chineseName || '-' }}</span>
              </SemanticTag>
            </EntityLink>
          </template>
        </el-table-column>
        <el-table-column prop="pa" label="PA" width="80" align="center" sortable>
          <template #default="{ row }">
            <AbilityBadge type="PA" :value="row.pa" size="small" />
          </template>
        </el-table-column>
        <el-table-column prop="honorScore" label="荣誉分" min-width="91" align="center" sortable>
          <template #default="{ row }">
            <el-tooltip placement="top" effect="dark">
              <template #content>
                <div class="honor-score-tooltip">
                  <div>个人奖项分 {{ formatScore(row.awardScore) }}</div>
                  <div>团队荣誉分 {{ formatScore(row.teamHonorScore) }}</div>
                  <div>成就分 {{ formatScore(row.achievementScore) }}</div>
                </div>
              </template>
              <span class="honor-score-cell">{{ formatScore(row.honorScore) }}</span>
            </el-tooltip>
          </template>
        </el-table-column>
        <el-table-column prop="birthDate" label="年代" width="90" align="center" sortable>
          <template #default="{ row }">{{ formatBirthDecade(row.birthDate) }}</template>
        </el-table-column>
        <el-table-column prop="birthDate" label="生卒年龄" width="150" sortable>
          <template #default="{ row }">
            <div class="life-date-cell">
              <div class="life-date-cell__dates">
                <strong>{{ formatDate(row.birthDate) }}</strong>
                <span>{{ formatDate(row.deathDate) }}</span>
              </div>
              <span class="life-date-cell__age">{{ formatAge(row) }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="primaryRole" label="代表位置" width="90" align="center">
          <template #default="{ row }">
            <PositionTags :value="row.primaryRole" :show-ratings="false" />
          </template>
        </el-table-column>
        <el-table-column prop="positions" label="位置" min-width="270">
          <template #default="{ row }">
            <PositionTags :value="row.positions" :show-ratings="false" />
          </template>
        </el-table-column>
        <el-table-column prop="height" label="身高" width="80" align="center" sortable />
        <el-table-column prop="weight" label="体重" width="80" align="center" sortable />
        <el-table-column prop="shirtNumber" label="球衣" width="80" align="center" />
        <el-table-column prop="skinTone" label="肤色" width="80" align="center" />
        <el-table-column prop="hairColor" label="发色" width="100" show-overflow-tooltip>
          <template #default="{ row }">
            <HairColorTag :color="row.hairColorRef" :name="row.hairColor" />
          </template>
        </el-table-column>
        <el-table-column label="种族" width="160" show-overflow-tooltip>
          <template #default="{ row }">
            <EthnicityTag :ethnicity="row.ethnicityRef" :name="row.ethnicity" />
          </template>
        </el-table-column>
        <el-table-column label="惯用脚" width="100">
          <template #default="{ row }">
            <PreferredFootTag :foot="row.preferredFootRef" />
          </template>
        </el-table-column>
        <el-table-column label="足联" width="100">
          <template #default="{ row }">
            <SemanticTag
              v-if="formatConfederation(row.confederationRef)"
              :variant="getConfederationVariant(formatConfederation(row.confederationRef))"
            >
              {{ formatConfederation(row.confederationRef) }}
            </SemanticTag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="代表国籍" width="160">
          <template #default="{ row }">
            <EntityNameCell
              v-if="row.country"
              :id="row.country.id"
              type="country"
              :entity="{ ...row.country, federationRef: row.confederationRef }"
              :title="formatEntityName(row.country)"
              :subtitle="`UID ${row.country.uid || row.countryUid || '-'}`"
            />
            <EntityNameCell
              v-else
              type="country"
              :title="row.representedCountry || '-'"
              :entity="{ name: row.representedCountry, federationRef: row.confederationRef }"
              :subtitle="`UID ${row.countryUid || '-'}`"
              muted
            />
          </template>
        </el-table-column>
        <el-table-column label="国籍" min-width="160" show-overflow-tooltip>
          <template #default="{ row }">
            <div v-if="getNationalities(row).length" class="inline-entity-list">
              <EntityLink
                v-for="country in getNationalities(row)"
                :id="country.id"
                :key="country.id || country.name"
                type="country"
                :entity="country"
                :name="formatEntityName(country)"
              />
            </div>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="出生城市" width="160" show-overflow-tooltip>
          <template #default="{ row }">
            <CityTag :city="row.birthCityRef" :name="row.birthCity" :country="row.birthCountry" />
          </template>
        </el-table-column>
        <el-table-column label="代表球队" width="160" show-overflow-tooltip>
          <template #default="{ row }">
            <EntityNameCell
              v-if="getRepresentativeClub(row)"
              :id="getRepresentativeClub(row)?.id"
              type="club"
              :entity="getRepresentativeClub(row)"
              :title="formatRepresentativeClubName(row)"
              :subtitle="`UID ${formatRepresentativeClubUid(row)}`"
            />
            <EntityNameCell
              v-else
              type="club"
              :title="formatRepresentativeClubName(row)"
              :subtitle="`UID ${formatRepresentativeClubUid(row)}`"
              muted
            />
          </template>
        </el-table-column>
        <el-table-column prop="initialClub" label="初始球队" width="160" show-overflow-tooltip>
          <template #default="{ row }">
            <EntityNameCell
              v-if="getInitialClub(row)"
              :id="getInitialClub(row)?.id"
              type="club"
              :entity="getInitialClub(row)"
              :title="formatInitialClubName(row)"
              :subtitle="`UID ${formatInitialClubUid(row)}`"
            />
            <EntityNameCell v-else type="club" :title="formatInitialClubName(row)" muted />
          </template>
        </el-table-column>
        <el-table-column label="球队经历" min-width="260" show-overflow-tooltip>
          <template #default="{ row }">{{ formatProfileClubs(row) }}</template>
        </el-table-column>
        <el-table-column label="类型" min-width="120">
          <template #default="{ row }">{{ formatRef(row.playerTypeRef) }}</template>
        </el-table-column>
        <el-table-column label="市场价值" width="120">
          <template #default="{ row }">{{ formatMarketValue(row.marketValue) }}</template>
        </el-table-column>
        <el-table-column label="生涯" width="80" align="center">
          <template #default="{ row }">
            <SemanticTag
              v-if="row.retired !== null && row.retired !== undefined"
              :variant="getCareerStatusVariant(row.retired)"
              size="small"
            >
              {{ getCareerStatusLabel(row.retired) }}
            </SemanticTag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="生命" width="80" align="center">
          <template #default="{ row }">
            <SemanticTag
              v-if="row.deceased !== null && row.deceased !== undefined"
              :variant="getLifeStatusVariant(row.deceased)"
              size="small"
            >
              {{ getLifeStatusLabel(row.deceased) }}
            </SemanticTag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80" align="center">
          <template #default="{ row }">
            <SemanticTag :variant="getPlayerStatusVariant(row)" size="small">
              {{ getPlayerStatusLabel(row) }}
            </SemanticTag>
          </template>
        </el-table-column>
        <el-table-column
          prop="staffRoles"
          label="担任过职位"
          min-width="120"
          show-overflow-tooltip
        />
        <el-table-column prop="coreEvaluation" label="核心定评" width="400" show-overflow-tooltip />
        <el-table-column prop="remark" label="备注" width="320" show-overflow-tooltip />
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
        <el-table-column label="操作" min-width="150" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link @click.stop="emit('edit', row)">
              <IconFont name="edit" />
              编辑
            </el-button>
            <el-button type="danger" link @click.stop="emit('delete', row)">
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
</template>

<style scoped lang="scss">
.player-name-link {
  display: inline-flex;
  max-width: 100%;
  vertical-align: middle;

  &:hover {
    text-decoration: none;
  }
}

.player-name-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.life-date-cell {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 8px;
  min-width: 0;
  font-size: var(--list-font-size);
}

.life-date-cell__dates {
  display: grid;
  gap: 1px;
  min-width: 0;
  line-height: 1.45;

  strong,
  span {
    min-width: 0;
    overflow: hidden;
    color: var(--text-color-secondary);
    font-weight: 720;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  strong {
    color: var(--text-color-regular);
    font-weight: 820;
  }
}

.life-date-cell__age {
  min-width: 24px;
  color: var(--text-color-primary);
  font-size: 13px;
  font-weight: 820;
  text-align: right;
  white-space: nowrap;
}

.honor-score-cell {
  color: var(--text-color-primary);
  font-weight: 760;
  cursor: default;
}

.honor-score-tooltip {
  display: grid;
  gap: 4px;
  line-height: 1.5;
}
</style>
