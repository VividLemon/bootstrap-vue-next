<template>
  <!-- #region template -->
  <BFormField v-slot="{ props }" label="Delivery date">
    <BDatepicker
      v-bind="props"
      v-model="value"
      locale="en-US"
      date-min="2026-12-01"
      date-max="2026-12-31"
      :disabled-dates="['2026-12-24:2026-12-26']"
      :disabled-weekdays="[0, 6]"
    />
  </BFormField>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const value = ref<string | null>('2026-12-10')
</script>
