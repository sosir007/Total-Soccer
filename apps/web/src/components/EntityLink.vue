<script setup lang="ts">
import { computed, watch } from 'vue';
import { useRouter } from 'vue-router';
import SemanticTag from '@/components/SemanticTag.vue';
import { useOptionStore } from '@/stores/options';
import { getCountryVariant } from '@/utils/tag-theme';

export interface EntityTagRef {
  name?: string | null;
  shortName?: string | null;
  countryRef?: { name?: string | null; shortName?: string | null } | null;
  federationRef?: { name?: string | null; code?: string | null } | null;
  federation?: string | null;
}

const props = withDefaults(
  defineProps<{
    type: 'country' | 'club' | 'player' | 'competition' | 'award';
    id?: string | null;
    toId?: string | null;
    name?: string | number | null;
    muted?: boolean;
    disabled?: boolean;
    appearance?: 'auto' | 'text';
    entity?: EntityTagRef | null;
  }>(),
  {
    id: null,
    toId: null,
    name: null,
    muted: false,
    disabled: false,
    appearance: 'auto',
    entity: null
  }
);

const router = useRouter();
const optionStore = useOptionStore();
const label = computed(() =>
  props.name === null || props.name === undefined || props.name === '' ? '-' : String(props.name)
);
const navigationId = computed(() => props.toId ?? props.id);
const canNavigate = computed(() => Boolean(navigationId.value) && !props.disabled);
const isTeamTag = computed(
  () =>
    props.appearance !== 'text' &&
    (props.type === 'country' || props.type === 'club') &&
    label.value !== '-'
);
const cachedEntity = computed<EntityTagRef | undefined>(() => {
  const name = (props.entity?.name ?? label.value).trim().toLowerCase();
  if (props.type === 'country') {
    return (
      (props.id ? optionStore.countriesById.get(props.id) : undefined) ??
      optionStore.countriesByName.get(name)
    );
  }
  if (props.type !== 'club') return undefined;
  if (props.id) return optionStore.clubsById.get(props.id);

  const matches = optionStore.clubs.filter((club) => club.name.trim().toLowerCase() === name);
  return matches.length === 1 ? matches[0] : undefined;
});
const tagCountry = computed(() =>
  props.type === 'country'
    ? {
        name: props.entity?.name ?? cachedEntity.value?.name ?? label.value,
        shortName: props.entity?.shortName ?? cachedEntity.value?.shortName
      }
    : (props.entity?.countryRef ?? cachedEntity.value?.countryRef)
);
const tagFederation = computed(
  () =>
    props.entity?.federationRef?.name ??
    props.entity?.federationRef?.code ??
    props.entity?.federation ??
    cachedEntity.value?.federationRef?.name ??
    cachedEntity.value?.federationRef?.code ??
    cachedEntity.value?.federation
);
const tagVariant = computed(() => getCountryVariant(tagCountry.value, tagFederation.value));

watch(
  () => [props.type, props.id, props.name, props.entity, props.appearance],
  async () => {
    if (!isTeamTag.value) return;

    try {
      // Reuse the shared, deduplicated cache when a compact reference has no color metadata.
      if (props.type === 'club' && !tagCountry.value && !cachedEntity.value) {
        await optionStore.ensureClubs();
      } else if (
        props.type === 'country' &&
        tagVariant.value === 'neutral' &&
        !cachedEntity.value
      ) {
        await optionStore.ensureCountries();
      }
    } catch {
      // Missing metadata must not prevent the label or its navigation from working.
    }
  },
  { immediate: true }
);

function openDetail() {
  if (!navigationId.value) {
    return;
  }

  if (props.type === 'country') {
    void router.push({ name: 'nations-detail-id', params: { id: navigationId.value } });
    return;
  }

  if (props.type === 'club') {
    void router.push({ name: 'clubs-detail-id', params: { id: navigationId.value } });
    return;
  }

  if (props.type === 'player') {
    void router.push({ name: 'stars-detail-id', params: { id: navigationId.value } });
    return;
  }

  if (props.type === 'competition') {
    void router.push({ name: 'tianji-competition-detail-id', params: { id: navigationId.value } });
    return;
  }

  void router.push({ name: 'tianji-award-detail-id', params: { id: navigationId.value } });
}
</script>

<template>
  <button
    v-if="canNavigate"
    class="entity-link"
    :class="{ muted, 'entity-tag-link': isTeamTag }"
    :title="isTeamTag ? label : undefined"
    type="button"
    @click.stop="openDetail"
  >
    <SemanticTag v-if="isTeamTag" :variant="tagVariant" size="small">
      <span class="entity-tag-label"
        ><slot>{{ label }}</slot></span
      >
    </SemanticTag>
    <slot v-else>{{ label }}</slot>
  </button>
  <span
    v-else
    class="entity-link-text"
    :class="{ muted, 'entity-tag-link': isTeamTag }"
    :title="isTeamTag ? label : undefined"
  >
    <SemanticTag v-if="isTeamTag" :variant="tagVariant" size="small">
      <span class="entity-tag-label"
        ><slot>{{ label }}</slot></span
      >
    </SemanticTag>
    <slot v-else>{{ label }}</slot>
  </span>
</template>

<style scoped lang="scss">
.entity-tag-link {
  display: inline-flex;
  max-width: 100%;
  vertical-align: middle;

  &:hover {
    text-decoration: none;
  }

  &:focus-visible {
    outline: 2px solid var(--color-brand-primary);
    outline-offset: 2px;
  }
}

.entity-tag-label {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
</style>
