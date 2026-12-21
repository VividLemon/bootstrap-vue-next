<template>
  <BCard no-body>
    <BTabs v-model="activeTab" card>
      <BTab
        v-for="tab in tabs"
        :key="tab.value"
        :value="tab.value"
        :title="tab.title"
        :title-link-attrs="{
          class:
            tab.value === activeTab ? ['bg-primary', 'fg-contrast-primary'] : ['bg-1', 'fg-info'],
        }"
      >
        {{ tab.content }}
      </BTab>
    </BTabs>
  </BCard>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const tabs = [
  { value: 'tab-1', title: 'Tab 1', content: 'Tab contents 1' },
  { value: 'tab-2', title: 'Tab 2', content: 'Tab contents 2' },
  { value: 'tab-3', title: 'Tab 3', content: 'Tab contents 3' },
]

const activeTab = ref(tabs[0]?.value ?? undefined)
</script>
