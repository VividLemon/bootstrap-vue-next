<template>
  <!-- #region template -->
  <BDatepicker v-model="value" button locale="en-US" placeholder="Choose a date" />
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const value = ref<string | null>(null)
</script>
