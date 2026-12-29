<template>
  <BButton v-bind="toggle">Toggle drawer</BButton>
  <BDrawer id="drawer-footer" title="Drawer with a footer">
    <p>
      Cras mattis consectetur purus sit amet fermentum. Cras justo odio, dapibus ac facilisis in,
      egestas eget quam. Morbi leo risus, porta ac consectetur ac, vestibulum at eros.
    </p>
    <template #footer="{ hide }">
      <BButton variant="outline" @click="hide('close')">Cancel</BButton>
      <BButton :color="{ theme: 'primary' }" @click="hide('close')">Save</BButton>
    </template>
  </BDrawer>
</template>

<script setup lang="ts">
import { useComponentToggle } from 'bootstrap-vue-next/composables/useComponentToggle'

const { props: toggle } = useComponentToggle('drawer-footer')
</script>
