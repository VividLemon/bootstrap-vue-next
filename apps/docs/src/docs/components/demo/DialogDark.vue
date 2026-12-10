<template>
  <div>
    <BButton @click="open = !open">Open dark dialog</BButton>

    <BDialog v-model="open" title="Dark dialog" data-bs-theme="dark">
      <p>The dialog, its backdrop and everything inside it use the dark color mode.</p>
    </BDialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const open = ref(false)
</script>
