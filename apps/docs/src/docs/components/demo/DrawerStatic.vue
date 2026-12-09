<template>
  <BButton @click="open = true">Open static drawer</BButton>

  <BDrawer
    v-model="open"
    backdrop="static"
    :keyboard="false"
    title="Static backdrop"
    @hide-prevented="refused++"
  >
    Clicking the backdrop or pressing <kbd>Esc</kbd> does not close this drawer. It bounces instead.
    <p class="mb-0">Refused close requests: {{ refused }}</p>
  </BDrawer>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const open = ref(false)
const refused = ref(0)
</script>
