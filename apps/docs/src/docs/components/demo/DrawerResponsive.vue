<template>
  <BButton class="lg:d-none" @click="show = true">Show sidebar</BButton>
  <!-- #region template -->
  <BDrawer v-model="show" responsive="lg" title="Responsive drawer">
    <BNav vertical>
      <BNavItem href="#drawer-responsive">Link</BNavItem>
      <BNavItem href="#drawer-responsive">Another link</BNavItem>
    </BNav>
  </BDrawer>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const show = ref(false)
</script>
