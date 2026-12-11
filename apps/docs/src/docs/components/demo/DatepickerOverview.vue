<template>
  <!-- #region template -->
  <BFormField v-slot="{ props }" label="Departure date">
    <BDatepicker v-bind="props" v-model="value" locale="en-US" placeholder="Pick a date" />
  </BFormField>
  <p class="mt-2">Value: {{ value }}</p>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const value = ref<string | null>(null)
</script>
