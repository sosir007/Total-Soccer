<script setup lang="ts">
import { computed } from 'vue';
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

const birthCityName = computed(() => props.player.birthCityRef?.name ?? props.player.birthCity);
const birthCityCountry = computed(
  () => props.player.birthCityRef?.country ?? props.player.birthCountry ?? null
);

function formatBirthCityName() {
  return birthCityName.value || '-';
}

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
  <dl class="detail-list">
    <div>
      <dt>代表国籍</dt>
      <dd>
        <span class="country-with-federation">
          <EntityLink
            :id="player.country?.id"
            type="country"
            :entity="{ ...player.country, federationRef: player.confederationRef }"
            :name="formatText(player.representedCountry || player.country?.name)"
          />
          <SemanticTag
            v-if="formatRef(player.confederationRef) !== '-'"
            :variant="getConfederationVariant(formatRef(player.confederationRef))"
          >
            {{ formatRef(player.confederationRef) }}
          </SemanticTag>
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
      <dt>代表球队</dt>
      <dd>
        <EntityLink
          :id="player.representativeClubCareer?.club?.id ?? player.club?.id"
          type="club"
          :entity="player.representativeClubCareer?.club ?? player.club"
          :name="
            player.representativeClubCareer?.club
              ? formatEntityName(player.representativeClubCareer.club)
              : formatText(player.primaryClub)
          "
        />
      </dd>
    </div>
    <div>
      <dt>初始球队</dt>
      <dd>
        <EntityLink
          :id="player.initialClubRef?.id"
          type="club"
          :entity="player.initialClubRef"
          :name="
            player.initialClubRef ? formatEntityName(player.initialClubRef) : player.initialClub
          "
        />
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
        <span v-if="birthCityName" class="birth-city-with-country">
          {{ formatBirthCityName() }}
          <EntityLink
            v-if="birthCityCountry"
            :id="birthCityCountry.id"
            type="country"
            :entity="birthCityCountry"
            :name="formatEntityName(birthCityCountry, true)"
          />
        </span>
        <span v-else>-</span>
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
.related-club-links,
.birth-city-with-country {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
}
</style>
