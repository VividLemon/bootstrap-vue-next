<template>
  <BCard no-body>
    <BTabs v-model="activeTab" card>
      <BTab
        v-for="tab in tabs"
        :id="tab.id"
        :key="tab.id"
        :title="tab.title"
        :title-link-attrs="{
          class: tab.id === activeTab ? ['bg-primary', 'fg-contrast-primary'] : ['bg-1', 'fg-info'],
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
  { id: 'custom-link-tab-1', title: 'Tab 1', content: 'Tab contents 1' },
  { id: 'custom-link-tab-2', title: 'Tab 2', content: 'Tab contents 2' },
  { id: 'custom-link-tab-3', title: 'Tab 3', content: 'Tab contents 3' },
]

const activeTab = ref(tabs[0]!.id)
</script>
