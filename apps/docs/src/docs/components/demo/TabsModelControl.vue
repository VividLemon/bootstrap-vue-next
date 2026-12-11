<template>
  <div>
    <!-- Tabs with card integration -->
    <BCard no-body>
      <BTabs ref="tabs" v-model="tabId" small card>
        <BTab id="tab-general" title="General">I'm the first fading tab</BTab>
        <BTab id="tab-edit-profile" title="Edit profile">
          I'm the second tab
          <BCard>I'm the card in tab</BCard>
        </BTab>
        <BTab id="tab-premium" title="Premium Plan" disabled>Sibzamini!</BTab>
        <BTab id="tab-info" title="Info">I'm the last tab</BTab>
      </BTabs>
    </BCard>

    <!-- Control buttons-->
    <div class="text-center">
      <BButtonGroup class="mt-2">
        <BButton @click="tabs?.prev()">Previous</BButton>
        <BButton @click="tabs?.next()">Next</BButton>
      </BButtonGroup>
      <BButtonGroup class="mt-2 ms-2">
        <BButton @click="tabId = 'tab-general'">General</BButton>
        <BButton @click="tabId = 'tab-info'">Info</BButton>
      </BButtonGroup>

      <div class="fg-2 mt-2">Current Tab: id = {{ tabId }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, useTemplateRef } from 'vue'
// Import BTabs explicitly to get the type of its exposed methods,
//  and use the full path to improve tree shaking
import { BTabs } from 'bootstrap-vue-next/components/BTabs'

const tabId = ref('tab-general')
const tabs = useTemplateRef<InstanceType<typeof BTabs>>('tabs')
</script>
