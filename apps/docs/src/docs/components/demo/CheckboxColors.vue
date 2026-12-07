<template>
  <!-- #region template -->
  <BFormCheckbox v-model="a" :color="{ theme: 'success' }">Success checkbox</BFormCheckbox>
  <BFormCheckbox v-model="b" :color="{ theme: 'danger' }" switch>Danger switch</BFormCheckbox>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const a = ref(true)
const b = ref(true)
</script>
