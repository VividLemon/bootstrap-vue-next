<template>
  <div>
    <!-- Tabs with card integration -->
    <BCard no-body>
      <BTabs v-model="activeTab" small card>
        <BTab
          v-for="tab in tabs"
          :value="tab.value"
          :key="tab.value"
          :title="tab.title"
          :disabled="tab.disabled"
        >
          {{ tab.content }}
        </BTab>
      </BTabs>
    </BCard>

    <!-- Control buttons-->
    <div class="text-center">
      <BButtonGroup class="mt-2">
        <BButton @click="move(-1)">Previous</BButton>
        <BButton @click="move(1)">Next</BButton>
      </BButtonGroup>
      <BButtonGroup class="mt-2 ms-2">
        <BButton
          v-for="tab in tabs"
          :key="tab.value"
          :disabled="tab.disabled"
          @click="activeTab = tab.value"
        >
          {{ tab.title }}
        </BButton>
      </BButtonGroup>

      <div class="fg-2 mt-2">Current Tab: {{ activeTab }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const tabs = [
  { value: 'general', title: 'General', content: "I'm the first tab" },
  { value: 'edit-profile', title: 'Edit profile', content: "I'm the second tab" },
  { value: 'premium', title: 'Premium Plan', content: 'Sibzamini!', disabled: true },
  { value: 'info', title: 'Info', content: "I'm the last tab" },
]

const activeTab = ref(tabs[0]?.value ?? undefined)

// Your own list decides what "next" means: skip disabled tabs, stop at the ends
const move = (step: 1 | -1) => {
  const enabled = tabs.filter((tab) => !tab.disabled)
  const index = enabled.findIndex((tab) => tab.value === activeTab.value)
  const next = enabled[Math.min(enabled.length - 1, Math.max(0, index + step))]
  if (next) activeTab.value = next.value
}
</script>
