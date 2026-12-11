<template>
  <!-- #region template -->
  <BDatepicker v-model="value" inline locale="en-US" aria-label="Event date" />
  <p class="mt-2">Value: {{ value }}</p>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const value = ref<string | null>('2026-12-10')
</script>
