<template>
  <!-- #region template -->
  <BFormField v-slot="{ props }" label="Opening hours">
    <div class="d-flex gap-2">
      <BFormInput v-bind="props" v-model="start" type="time" aria-label="From" />
      <BFormInput v-model="end" type="time" aria-label="To" />
    </div>
  </BFormField>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const start = ref('09:00')
const end = ref('17:00')
</script>
