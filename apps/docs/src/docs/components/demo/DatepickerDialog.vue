<template>
  <!-- #region template -->
  <BButton @click="open = !open">Book a table</BButton>
  <BDialog v-model="open" title="Book a table">
    <BFormField v-slot="{ props }" label="Date">
      <BDatepicker v-bind="props" v-model="value" locale="en-US" />
    </BFormField>
  </BDialog>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const open = ref(false)
const value = ref<string | null>(null)
</script>
