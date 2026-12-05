<template>
  <BButton v-bind="toggle">Toggle drawer</BButton>
  <BDrawer id="drawer-basic" title="Drawer">
    <p>
      Cras mattis consectetur purus sit amet fermentum. Cras justo odio, dapibus ac facilisis in,
      egestas eget quam. Morbi leo risus, porta ac consectetur ac, vestibulum at eros.
    </p>
    <BImg src="https://picsum.photos/500/500/?image=54" fluid thumbnail />
  </BDrawer>
</template>

<script setup lang="ts">
import { useComponentToggle } from 'bootstrap-vue-next/composables/useComponentToggle'

const { props: toggle } = useComponentToggle('drawer-basic')
</script>
