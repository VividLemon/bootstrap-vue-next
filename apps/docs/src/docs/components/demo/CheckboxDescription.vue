<template>
  <!-- #region template -->
  <BFormCheckbox v-model="updates" description="Get notified when we ship new features.">
    Product updates
  </BFormCheckbox>
  <BFormCheckbox v-model="digest" card description="A summary of the week, every Monday.">
    Weekly digest
  </BFormCheckbox>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const updates = ref(true)
const digest = ref(false)
</script>
