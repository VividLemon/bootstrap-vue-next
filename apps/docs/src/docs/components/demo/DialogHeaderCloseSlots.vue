<template>
  <div class="d-flex gap-2">
    <BButton @click="content = true">Fill the button</BButton>
    <BButton @click="wrapper = true">Replace the button</BButton>
  </div>

  <BDialog v-model="content" title="Built-in button" :header-close="{ attrs: { size: 'sm' } }">
    <template #header-close>Done</template>
    The text is inside the built-in button.
  </BDialog>

  <BDialog v-model="wrapper" title="Own button">
    <template #header-close-wrapper="{ props }">
      <BButton v-bind="props" variant="outline" size="sm" pill>Done</BButton>
    </template>
    The whole button is yours.
  </BDialog>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const content = ref(false)
const wrapper = ref(false)
</script>
