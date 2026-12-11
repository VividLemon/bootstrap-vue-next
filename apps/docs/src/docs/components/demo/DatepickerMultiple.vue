<template>
  <!-- #region template -->
  <BFormField v-slot="{ props }" label="Available days">
    <BDatepicker v-bind="props" v-model="value" selection-mode="multiple" locale="en-US" />
  </BFormField>
  <p class="mt-2">Value: {{ value }}</p>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const value = ref<string[]>(['2026-12-14', '2026-12-16'])
</script>
