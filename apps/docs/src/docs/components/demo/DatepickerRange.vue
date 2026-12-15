<template>
  <!-- #region template -->
  <BFormField v-slot="{ props }" label="Stay">
    <BDatepicker
      v-bind="props"
      v-model="value"
      selection-mode="multiple-ranged"
      :display-months-count="2"
      locale="en-US"
      placeholder="Check-in – check-out"
    />
  </BFormField>
  <p class="mt-2">Value: {{ value }}</p>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const value = ref<[] | [string, string]>([])
</script>
