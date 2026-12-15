<script setup lang="ts">
import { computed } from 'vue';
import CareerTimelineContent from '@/components/CareerTimelineContent.vue';
import type { ClubDetail } from '@/services/types/catalog';

const props = defineProps<{ club: ClubDetail }>();
const emit = defineEmits<{ openPlayer: [id: string] }>();
const calendar = computed(() => ({
  links: props.club.seasonLinks?.flatMap((group) => group.items) ?? [],
  leagues: props.club.seasonCalendar ?? [],
  country: props.club.countryRef?.name ?? props.club.country
}));
</script>

<template>
  <CareerTimelineContent
    :entity-id="club.id"
    :groups="club.careerTimeline"
    :lineup-by-position="club.lineupByPosition"
    :calendar="calendar"
    season-only
    @open-player="emit('openPlayer', $event)"
  />
</template>
