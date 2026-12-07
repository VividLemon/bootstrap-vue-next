<template>
  <!-- #region template -->
  <div class="d-flex gap-3 align-items-center">
    <BCloseButton @click="closed++" />
    <BCloseButton disabled />
    <BCloseButton aria-label="Dismiss notification" />
    <div data-bs-theme="dark" class="p-2 rounded bg-body">
      <BCloseButton />
    </div>
  </div>
  <p class="mt-2 mb-0">Clicked {{ closed }} times</p>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const closed = ref(0)
</script>
