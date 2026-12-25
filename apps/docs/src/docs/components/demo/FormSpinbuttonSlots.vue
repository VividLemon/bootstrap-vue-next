<template>
  <label for="sb-content">Other icons in the built-in buttons</label>
  <BFormSpinbutton id="sb-content" v-model="value" class="mb-3">
    <template #decrement><ArrowDownIcon aria-hidden="true" /></template>
    <template #increment><ArrowUpIcon aria-hidden="true" /></template>
  </BFormSpinbutton>

  <label for="sb-wrapper">Your own buttons</label>
  <BFormSpinbutton
    id="sb-wrapper"
    v-model="value"
    :labels="{ decrement: 'Less', increment: 'More' }"
  >
    <template #decrement-wrapper="{ props }">
      <BButton v-bind="props" size="sm" :color="{ theme: 'danger' }">Less</BButton>
    </template>
    <template #increment-wrapper="{ props }">
      <BButton v-bind="props" size="sm" :color="{ theme: 'success' }">More</BButton>
    </template>
  </BFormSpinbutton>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import ArrowDownIcon from '~icons/bi/arrow-down'
import ArrowUpIcon from '~icons/bi/arrow-up'

const value = ref(5)
</script>
