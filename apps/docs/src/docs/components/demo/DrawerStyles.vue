<template>
  <div class="d-flex flex-wrap gap-2">
    <BButton @click="sheet = true">Bottom sheet</BButton>
    <BButton @click="translucent = true">Translucent</BButton>
    <BButton @click="custom = true">Custom width and colors</BButton>
  </div>

  <BDrawer v-model="sheet" title="Bottom sheet" placement="bottom" sheet>
    A sheet sits flush against the edge of the viewport, without inset or rounded corners.
  </BDrawer>
  <BDrawer v-model="translucent" title="Translucent" placement="end" translucent>
    The page shows through the blurred background.
  </BDrawer>
  <BDrawer
    v-model="custom"
    title="Custom"
    class="bg-inverse fg-contrast-inverse"
    style="--bs-drawer-width: 18rem"
    :header-attrs="{ class: 'border-bottom' }"
    :body-attrs="{ class: 'small' }"
  >
    Set <code>--bs-drawer-width</code> (or <code>--bs-drawer-height</code> for top and bottom
    drawers) to change the size, and use utility classes for colors.
  </BDrawer>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const sheet = ref(false)
const translucent = ref(false)
const custom = ref(false)
</script>
