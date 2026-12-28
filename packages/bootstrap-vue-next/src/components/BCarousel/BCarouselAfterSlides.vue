<template>
  <slot />
</template>

<script setup lang="ts">
// Internal. A slot renders with the component that holds it, so what BCarousel puts in here (the
// indicators, the `controls` slot) renders after the slides before it registered: on the server and
// in the first client render it already has the slide count
defineSlots<{
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  default?: (props: Record<string, never>) => any
}>()
</script>
