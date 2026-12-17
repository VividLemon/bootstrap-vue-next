<template>
  <!-- #region template -->
  <!-- At least three items stay visible -->
  <BNavOverflow :threshold="3" style="max-width: 300px">
    <BNav pills>
      <BNavItem v-for="item in items" :key="item" href="#nav-overflow-collapse">{{
        item
      }}</BNavItem>
    </BNav>
  </BNavOverflow>

  <!-- Every item moves to the menu while the wrapper is narrower than the md breakpoint -->
  <BNavOverflow collapse-below="md" class="mt-3" @overflow="last = $event">
    <BNav pills>
      <BNavItem v-for="item in items" :key="item" href="#nav-overflow-collapse">{{
        item
      }}</BNavItem>
    </BNav>
  </BNavOverflow>
  <p class="mt-2 small">Last overflow event: {{ last ?? 'none yet' }}</p>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const items = ['Home', 'Products', 'Services', 'About', 'Contact']
const last = ref<{ overflowCount: number; visibleCount: number }>()
</script>
