<template>
  <p v-for="thickness in thicknesses" :key="thickness">
    <BLink :underline="{ thickness: { xs: thickness, hover: 5 } }">
      Thickness {{ thickness }} link
    </BLink>
  </p>
</template>

<script setup lang="ts">
import type { UnderlineThickness } from 'bootstrap-vue-next'
const thicknesses: UnderlineThickness[] = [1, 2, 3, 4, 5]
</script>
