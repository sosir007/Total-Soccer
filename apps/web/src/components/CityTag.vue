<script setup lang="ts">
import { computed, watch } from 'vue';
import SemanticTag from '@/components/SemanticTag.vue';
import { useOptionStore } from '@/stores/options';
import { getCountryVariant } from '@/utils/tag-theme';

interface CityCountry {
  id?: string;
  name?: string | null;
  shortName?: string | null;
  federation?: string | null;
  federationRef?: { name?: string | null; code?: string | null } | null;
}

const props = defineProps<{
  city?: { id?: string; name?: string | null; country?: CityCountry | null } | null;
  name?: string | null;
  country?: CityCountry | null;
}>();

const optionStore = useOptionStore();
const cachedCity = computed(() => optionStore.cities.find((city) => city.id === props.city?.id));
const label = computed(() => props.city?.name || cachedCity.value?.name || props.name);
const country = computed<CityCountry | null | undefined>(
  () => props.city?.country ?? cachedCity.value?.country ?? props.country
);
const cachedCountry = computed(() =>
  country.value?.id
    ? optionStore.countriesById.get(country.value.id)
    : optionStore.countriesByName.get(country.value?.name?.trim().toLowerCase() ?? '')
);
const variant = computed(() =>
  getCountryVariant(
    country.value,
    country.value?.federationRef?.name ??
      country.value?.federationRef?.code ??
      country.value?.federation ??
      cachedCountry.value?.federationRef?.name ??
      cachedCountry.value?.federation
  )
);

watch(
  () => [props.city, props.country, props.name],
  async () => {
    try {
      if (props.city?.id && !country.value) await optionStore.ensureCities();
      if (country.value && variant.value === 'neutral') await optionStore.ensureCountries();
    } catch {
      // A missing color reference must not hide the city name.
    }
  },
  { immediate: true }
);
</script>

<template>
  <SemanticTag v-if="label" :variant="variant" size="small" :title="country?.name || undefined">
    {{ label }}
  </SemanticTag>
  <span v-else>-</span>
</template>
