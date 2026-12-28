<template>
  <BButton class="lg:d-none" @click="show = true">Show filters</BButton>
  <!-- #region template -->
  <BDrawer v-model="show" responsive="lg" title="Filters">
    <template #default="{ inline, hide }">
      <BFormCheckbox v-model="inStock">In stock</BFormCheckbox>
      <!-- Only a drawer needs a button that closes it -->
      <BButton v-if="!inline" class="mt-3" @click="hide('close')">Show results</BButton>
    </template>
  </BDrawer>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const show = ref(false)
const inStock = ref(false)
</script>
