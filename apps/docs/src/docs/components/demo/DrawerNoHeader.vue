<template>
  <BButton v-bind="toggle">Toggle drawer</BButton>
  <BDrawer id="drawer-no-header" aria-labelledby="drawer-no-header-title" no-header>
    <template #default="{ hide }">
      <h4 id="drawer-no-header-title">Custom header drawer</h4>
      <p>
        Cras mattis consectetur purus sit amet fermentum. Cras justo odio, dapibus ac facilisis in,
        egestas eget quam. Morbi leo risus, porta ac consectetur ac, vestibulum at eros.
      </p>
      <BButton :color="{ theme: 'primary' }" @click="hide()">Close drawer</BButton>
    </template>
  </BDrawer>
</template>

<script setup lang="ts">
import { useComponentToggle } from 'bootstrap-vue-next/composables/useComponentToggle'

const { props: toggle } = useComponentToggle('drawer-no-header')
</script>
