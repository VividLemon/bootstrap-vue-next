<template>
  <div ref="container" class="overflow-auto border" style="height: 200px; width: 100%">
    <div style="height: 400px; padding: 100px">
      <BPopover
        triggers="hover"
        boundary="clippingAncestors"
        :boundary-padding="10"
        title="Constrained Popover"
      >
        <template #activator="{ props }">
          <BButton v-bind="props" :color="{ theme: 'primary' }">Scroll to see boundary</BButton>
        </template>
        This popover is constrained within its scrollable container
      </BPopover>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const container = ref<HTMLElement>()
</script>
