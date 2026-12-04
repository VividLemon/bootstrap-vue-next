<template>
  <!-- #region template -->
  <div class="d-flex flex-wrap gap-2">
    <BMenu
      v-for="placement in placements"
      :key="placement"
      :text="placement"
      :placement="placement"
    >
      <BMenuItem>Action</BMenuItem>
      <BMenuItem>Another action</BMenuItem>
    </BMenu>
  </div>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import type { BMenuProps } from 'bootstrap-vue-next'

const placements: NonNullable<BMenuProps['placement']>[] = [
  'bottom-start',
  'bottom-end',
  'top-start',
  'top-end',
  'left',
  'right',
]
</script>
