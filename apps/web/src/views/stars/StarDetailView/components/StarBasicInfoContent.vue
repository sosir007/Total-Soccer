<script setup lang="ts">
import dayjs from 'dayjs';
import HairColorTag from '@/components/HairColorTag.vue';
import EthnicityTag from '@/components/EthnicityTag.vue';
import PreferredFootTag from '@/components/PreferredFootTag.vue';
import PositionTags from '@/components/PositionTags.vue';
import SemanticTag from '@/components/SemanticTag.vue';
import type { PlayerDetail } from '@/services/types/catalog';
import { getCareerStatusLabel, getCareerStatusVariant } from '@/utils/tag-theme';
import { formatPlayerRetirementTime, hasPlayerRetirementTime } from '@/utils/player-retirement';

const props = defineProps<{
  player: PlayerDetail;
}>();

function formatDate(value?: string | number | null) {
  return value != null && value !== '' && dayjs(value).isValid()
    ? dayjs(value).format('YYYY-MM-DD')
    : '-';
}

function formatLifeDateRange() {
  const deceased = props.player.deceased || Boolean(props.player.deathDate);
  const dates = deceased
    ? `${formatDate(props.player.birthDate)} / ${formatDate(props.player.deathDate)}`
    : formatDate(props.player.birthDate);
  const age = formatAge();

  return age === null ? dates : `${dates}（${deceased ? '享年' : ''}${age}岁）`;
}

function formatText(value?: string | number | null) {
  return value === null || value === undefined || value === '' ? '-' : value;
}

function formatAge() {
  if (!props.player.birthDate) return null;

  const birthDate = dayjs(props.player.birthDate);
  const deceased = props.player.deceased || Boolean(props.player.deathDate);
  if (deceased && !props.player.deathDate) return null;
  const endDate = deceased ? dayjs(props.player.deathDate!) : dayjs();

  if (!birthDate.isValid() || !endDate.isValid() || birthDate.isAfter(endDate, 'day')) {
    return null;
  }

  return endDate.diff(birthDate, 'year');
}
</script>

<template>
  <dl class="detail-list entity-detail-fields">
    <div>
      <dt>{{ player.deceased || player.deathDate ? '生日 / 过世' : '生日' }}</dt>
      <dd>{{ formatLifeDateRange() }}</dd>
    </div>
    <div>
      <dt>生涯</dt>
      <dd class="career-status">
        <span v-if="hasPlayerRetirementTime(player)">
          {{ formatPlayerRetirementTime(player) }}
        </span>
        <SemanticTag
          v-if="hasPlayerRetirementTime(player) || player.retired != null"
          :variant="getCareerStatusVariant(hasPlayerRetirementTime(player) || player.retired)"
          size="small"
        >
          {{ getCareerStatusLabel(hasPlayerRetirementTime(player) || player.retired) }}
        </SemanticTag>
        <span v-else>-</span>
      </dd>
    </div>
    <div>
      <dt>身高 / 体重</dt>
      <dd>{{ formatText(player.height) }} cm / {{ formatText(player.weight) }} kg</dd>
    </div>
    <div>
      <dt>球衣</dt>
      <dd>{{ formatText(player.shirtNumber) }}</dd>
    </div>
    <div>
      <dt>代表位置</dt>
      <dd>
        <PositionTags :value="player.primaryRole" />
      </dd>
    </div>
    <div>
      <dt>位置</dt>
      <dd>
        <PositionTags :value="player.positions" />
      </dd>
    </div>
    <div>
      <dt>惯用脚</dt>
      <dd>
        <PreferredFootTag :foot="player.preferredFootRef" :ratings="player.foot" show-ratings />
      </dd>
    </div>
    <div>
      <dt>种族</dt>
      <dd><EthnicityTag :ethnicity="player.ethnicityRef" /></dd>
    </div>
    <div>
      <dt>发色</dt>
      <dd><HairColorTag :color="player.hairColorRef" /></dd>
    </div>
    <div>
      <dt>肤色</dt>
      <dd>{{ formatText(player.skinTone) }}</dd>
    </div>
  </dl>
</template>

<style scoped>
.career-status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
</style>
