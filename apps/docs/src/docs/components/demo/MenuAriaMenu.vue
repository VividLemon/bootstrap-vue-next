<template>
  <!-- #region template -->
  <BMenu text="Actions" :menu-attrs="{ role: 'menu', 'aria-label': 'Actions' }">
    <BMenuItem>Copy</BMenuItem>
    <BMenuItem>Paste</BMenuItem>
    <BSubmenu text="Paste special">
      <BMenuItem>Without formatting</BMenuItem>
      <BMenuItem>As link</BMenuItem>
    </BSubmenu>
    <BMenuDivider />
    <BMenuItem :selected="wrap" @click="wrap = !wrap">Word wrap</BMenuItem>
  </BMenu>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const wrap = ref(true)
</script>
