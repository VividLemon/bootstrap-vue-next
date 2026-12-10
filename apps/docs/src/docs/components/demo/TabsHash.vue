<template>
  <!-- #region template -->
  <p>
    <a href="#tabs-hash-profile">#tabs-hash-profile</a> ·
    <a href="#tabs-hash-settings">#tabs-hash-settings</a>
  </p>
  <BTabs v-model="activeTab" hash :content-attrs="{ class: 'mt-3' }">
    <BTab id="tabs-hash-home" title="Home"><p>Home pane</p></BTab>
    <BTab id="tabs-hash-profile" title="Profile"><p>Profile pane</p></BTab>
    <BTab id="tabs-hash-settings" title="Settings"><p>Settings pane</p></BTab>
  </BTabs>
  <p>Active tab: {{ activeTab }}</p>
  <!-- #endregion template -->
</template>

<script setup lang="ts">
import { ref } from 'vue'

const activeTab = ref<string | undefined>()
</script>
