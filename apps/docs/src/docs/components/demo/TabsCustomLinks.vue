<template>
  <BCard no-body>
    <BTabs v-model="tabId" card>
      <BTab id="custom-link-tab-1" title="Tab 1" :title-link-attrs="linkAttrs[0]"
        >Tab contents 1</BTab
      >
      <BTab id="custom-link-tab-2" title="Tab 2" :title-link-attrs="linkAttrs[1]"
        >Tab contents 2</BTab
      >
      <BTab id="custom-link-tab-3" title="Tab 3" :title-link-attrs="linkAttrs[2]"
        >Tab contents 3</BTab
      >
    </BTabs>
  </BCard>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue'

const tabId = ref('custom-link-tab-1')

const linkAttrs = computed(() =>
  [1, 2, 3].map((n) => ({
    class:
      tabId.value === `custom-link-tab-${n}`
        ? ['bg-primary', 'fg-contrast-primary']
        : ['bg-1', 'fg-info'],
  })),
)
</script>
