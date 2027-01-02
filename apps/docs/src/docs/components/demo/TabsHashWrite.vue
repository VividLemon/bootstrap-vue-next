<template>
  <!-- #region template -->
  <BTabs v-model="activeTab" hash="write" :content-attrs="{ class: 'mt-3' }">
    <BTab id="tabs-write-home" title="Home"><p>Home pane</p></BTab>
    <BTab id="tabs-write-profile" title="Profile"><p>Profile pane</p></BTab>
    <BTab id="tabs-write-settings" title="Settings"><p>Settings pane</p></BTab>
  </BTabs>
  <p>Active tab: {{ activeTab }}</p>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const activeTab = ref<string | undefined>()
</script>
