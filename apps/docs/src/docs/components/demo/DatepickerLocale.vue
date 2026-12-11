<template>
  <!-- #region template -->
  <BFormField v-slot="{ props }" label="Datum">
    <BDatepicker
      v-bind="props"
      v-model="value"
      locale="de-DE"
      :date-format="{ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }"
    />
  </BFormField>
  <BFormField v-slot="{ props }" label="Date (week starts on Sunday)" class="mt-3">
    <BDatepicker v-bind="props" v-model="value" locale="en-US" :first-weekday="0" />
  </BFormField>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const value = ref<string | null>('2026-12-10')
</script>
