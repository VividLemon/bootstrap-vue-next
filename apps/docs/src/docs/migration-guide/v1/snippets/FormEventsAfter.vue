<template>
  <!-- #region template -->
  <BFormInput :model-value="name" @update:model-value="name = $event" />
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const name = ref<string | number | null | undefined>('')
</script>
