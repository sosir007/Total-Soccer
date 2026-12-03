<script setup lang="ts">
import SemanticTag from '@/components/SemanticTag.vue';
import OverflowTooltip from '@/components/OverflowTooltip.vue';
import type { CountryDetail } from '@/services/types/catalog';
import type { NamedRef } from '@/services/types/common';
import { getBooleanLabel, getBooleanVariant, getConfederationVariant } from '@/utils/tag-theme';

defineProps<{
  country: CountryDetail;
}>();

function formatRef(ref?: NamedRef | null) {
  return ref?.name ?? '-';
}

function formatText(value?: string | number | null) {
  return value === null || value === undefined || value === '' ? '-' : value;
}
</script>

<template>
  <dl class="detail-list">
    <div>
      <dt>英文名</dt>
      <dd>{{ formatText(country.englishName) }}</dd>
    </div>
    <div>
      <dt>简称</dt>
      <dd>{{ formatText(country.shortName) }}</dd>
    </div>
    <div>
      <dt>足联</dt>
      <dd>
        <SemanticTag
          v-if="formatRef(country.federationRef) !== '-'"
          :variant="getConfederationVariant(formatRef(country.federationRef))"
        >
          {{ formatRef(country.federationRef) }}
        </SemanticTag>
        <span v-else>-</span>
      </dd>
    </div>
    <div>
      <dt>默认球队</dt>
      <dd>
        <SemanticTag :variant="getBooleanVariant((country.playerCount ?? 0) > 0)">
          {{ getBooleanLabel((country.playerCount ?? 0) > 0) }}
        </SemanticTag>
      </dd>
    </div>
    <div>
      <dt>备注</dt>
      <dd><OverflowTooltip :content="country.remark" :lines="2" /></dd>
    </div>
  </dl>
</template>
