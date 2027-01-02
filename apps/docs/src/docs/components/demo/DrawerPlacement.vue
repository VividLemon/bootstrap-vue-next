<template>
  <div class="d-flex flex-wrap gap-2">
    <BButton v-for="item in placements" :key="item" @click="open(item)">
      {{ item }}
    </BButton>
  </div>

  <BDrawer v-model="show" :title="`Drawer ${placement}`" :placement="placement">
    On a touch screen, swipe {{ placement === 'fullscreen' ? 'left' : 'towards the edge' }} to
    dismiss it.
  </BDrawer>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import type { DrawerPlacement } from 'bootstrap-vue-next'

const placements: DrawerPlacement[] = ['start', 'end', 'top', 'bottom', 'fullscreen']
const show = ref(false)
const placement = ref<DrawerPlacement>('start')

const open = (value: DrawerPlacement) => {
  placement.value = value
  show.value = true
}
</script>
