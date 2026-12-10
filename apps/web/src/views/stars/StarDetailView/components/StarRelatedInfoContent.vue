<script setup lang="ts">
import { computed } from 'vue';
import CityTag from '@/components/CityTag.vue';
import EntityLink from '@/components/EntityLink.vue';
import OverflowTooltip from '@/components/OverflowTooltip.vue';
import SemanticTag from '@/components/SemanticTag.vue';
import type { PlayerDetail } from '@/services/types/catalog';
import type { NamedRef } from '@/services/types/common';
import { formatEntityName } from '@/utils/entity-name';
import { getConfederationVariant } from '@/utils/tag-theme';

const props = defineProps<{
  player: PlayerDetail;
}>();

function formatRef(ref?: NamedRef | null) {
  return ref?.name ?? '-';
}

function formatText(value?: string | number | null) {
  return value === null || value === undefined || value === '' ? '-' : value;
}

function formatNationality() {
  const names = props.player.nationalities
    ?.map((item) => formatEntityName(item.country, true))
    .filter(Boolean);

  return names?.length ? names.join('、') : formatText(props.player.nationality);
}

const representativeClub = computed(
  () => props.player.representativeClubCareer?.club ?? props.player.club
);
const representativeClubName = computed(() =>
  representativeClub.value ? formatEntityName(representativeClub.value) : props.player.primaryClub
);
const initialClubName = computed(() =>
  props.player.initialClubRef
    ? formatEntityName(props.player.initialClubRef)
    : props.player.initialClub
);
const sameClub = computed(() => {
  if (representativeClub.value?.id && props.player.initialClubRef?.id) {
    return representativeClub.value.id === props.player.initialClubRef.id;
  }

  return Boolean(
    representativeClubName.value && representativeClubName.value === initialClubName.value
  );
});

const clubCareerLinks = computed(() => {
  const clubById = new Map<string, NonNullable<PlayerDetail['careers']>[number]['club']>();
  const getStartYear = (career: NonNullable<PlayerDetail['careers']>[number]) => {
    const year = career.startYear ?? Number(career.startSeason?.match(/^\s*(\d{4})/)?.[1]);
    return Number.isFinite(year) ? year : Number.POSITIVE_INFINITY;
  };
  const clubCareers = (props.player.careers ?? [])
    .filter((career) => career.careerType === 'CLUB')
    .sort((left, right) => {
      const leftYear = getStartYear(left);
      const rightYear = getStartYear(right);
      return leftYear === rightYear ? left.sortOrder - right.sortOrder : leftYear - rightYear;
    });

  clubCareers.forEach((career) => {
    if (career.club?.id && !clubById.has(career.club.id)) {
      clubById.set(career.club.id, career.club);
    }
  });

  return [...clubById.values()].filter(Boolean);
});
</script>

<template>
  <dl class="detail-list entity-detail-fields">
    <div>
      <dt>代表国籍</dt>
      <dd>
        <span class="country-with-federation">
          <SemanticTag
            v-if="formatRef(player.confederationRef) !== '-'"
            :variant="getConfederationVariant(formatRef(player.confederationRef))"
          >
            {{ formatRef(player.confederationRef) }}
          </SemanticTag>
          <EntityLink
            :id="player.country?.id"
            type="country"
            :entity="{ ...player.country, federationRef: player.confederationRef }"
            :name="formatText(player.representedCountry || player.country?.name)"
          />
        </span>
      </dd>
    </div>
    <div>
      <dt>国籍</dt>
      <dd>
        <span v-if="player.nationalities?.length" class="inline-entity-list">
          <EntityLink
            v-for="item in player.nationalities"
            :id="item.country.id"
            :key="item.country.id"
            type="country"
            :entity="item.country"
            :name="formatEntityName(item.country, true)"
          />
        </span>
        <span v-else>{{ formatNationality() }}</span>
      </dd>
    </div>
    <div>
      <dt>代表 / 初始</dt>
      <dd>
        <span class="related-club-links">
          <EntityLink
            :id="representativeClub?.id"
            type="club"
            :entity="representativeClub"
            :name="representativeClubName"
          />
          <template v-if="!sameClub">
            <span>/</span>
            <EntityLink
              :id="player.initialClubRef?.id"
              type="club"
              :entity="player.initialClubRef"
              :name="initialClubName"
            />
          </template>
        </span>
      </dd>
    </div>
    <div>
      <dt>球队经历</dt>
      <dd>
        <span v-if="clubCareerLinks.length" class="related-club-links">
          <template v-for="(club, index) in clubCareerLinks" :key="club?.id ?? index">
            <EntityLink :id="club?.id" type="club" :entity="club" :name="formatEntityName(club)" />
          </template>
        </span>
        <span v-else>{{ formatText(player.clubs) }}</span>
      </dd>
    </div>
    <div>
      <dt>出生城市</dt>
      <dd>
        <CityTag
          :city="player.birthCityRef"
          :name="player.birthCity"
          :country="player.birthCountry"
        />
      </dd>
    </div>
    <div>
      <dt>担任过职位</dt>
      <dd>{{ formatText(player.staffRoles) }}</dd>
    </div>
    <div>
      <dt>核心定评</dt>
      <dd><OverflowTooltip :content="player.paEvaluation?.coreEvaluation" :lines="2" /></dd>
    </div>
    <div>
      <dt>球员定位</dt>
      <dd><OverflowTooltip :content="player.paEvaluation?.playerPositioning" :lines="2" /></dd>
    </div>
    <div>
      <dt>球队贡献</dt>
      <dd><OverflowTooltip :content="player.paEvaluation?.teamContribution" :lines="2" /></dd>
    </div>
    <div>
      <dt>备注</dt>
      <dd><OverflowTooltip :content="player.remark" :lines="2" /></dd>
    </div>
  </dl>
</template>

<style scoped lang="scss">
.country-with-federation,
.related-club-links {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}
</style>
