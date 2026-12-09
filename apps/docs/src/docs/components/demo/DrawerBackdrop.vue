<template>
  <div class="d-flex flex-wrap gap-2">
    <BButton @click="open({ withBackdrop: true, withScroll: false })">Default</BButton>
    <BButton @click="open({ withBackdrop: true, withScroll: true })">Page scrolling</BButton>
    <BButton @click="open({ withBackdrop: false, withScroll: true })"
      >Page scrolling, no backdrop (non-modal)</BButton
    >
  </div>

  <BDrawer v-model="show" :backdrop="backdrop" :scroll="scroll" title="Backdrop and scrolling">
    <p class="mb-0"><code>backdrop</code>: {{ backdrop }}, <code>scroll</code>: {{ scroll }}</p>
  </BDrawer>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const show = ref(false)
const backdrop = ref(true)
const scroll = ref(false)

const open = ({ withBackdrop, withScroll }: { withBackdrop: boolean; withScroll: boolean }) => {
  backdrop.value = withBackdrop
  scroll.value = withScroll
  show.value = true
}
</script>
